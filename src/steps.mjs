import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import path, { join } from "node:path";
import { run, exists } from "./run.mjs";
import { mergeRules, hasRules, RULES_PATH } from "./claudeMd.mjs";

export const GEMINI_MODEL = "gemini-3.5-flash-lite";

// Gemini stores trusted folders as lowercase forward-slash paths on Windows.
// Use the path rules of the target platform (not the host), so this also behaves the same in CI on Linux/macOS.
const norm = (p, platform) => {
  const P = platform === "win32" ? path.win32 : path.posix;
  const r = P.resolve(p).split(P.sep).join("/");
  return platform === "win32" ? r.toLowerCase() : r;
};
export function isTrusted(trustedJson, dir, platform = process.platform) {
  let map;
  try { map = JSON.parse(trustedJson); } catch { return false; }
  const target = norm(dir, platform);
  return Object.entries(map).some(([key, v]) => {
    const k = norm(key, platform);
    return v === "TRUST_FOLDER" && (target === k || target.startsWith(k.endsWith("/") ? k : k + "/"));
  });
}

const readOr = (file, fallback) => (existsSync(file) ? readFileSync(file, "utf8") : fallback);

export function makeSteps({ dryRun = false, home, log = console.log }) {
  const opts = { dryRun, log };
  const work = join(home, ".multi-ai-setup");
  const claudeMd = join(home, ".claude", "CLAUDE.md");
  const npmInstall = (pkg) => async () => (await run(`npm install -g ${pkg}`, opts)).ok;

  return [
    {
      id: "node", title: "Node.js 20 이상 확인", fatal: true,
      why: "Codex·Gemini 프로그램은 Node.js 20 이상에서만 돌아갑니다.",
      check: async () => Number(process.versions.node.split(".")[0]) >= 20,
      run: async () => {
        log("  👉 https://nodejs.org 에서 LTS 버전을 설치한 뒤 이 명령을 다시 실행하세요.");
        return false;
      },
    },
    {
      id: "claude", title: "Claude Code 설치",
      why: "메인 AI입니다. ChatGPT와 Gemini를 불러 답을 확인합니다.",
      check: () => exists("claude"),
      run: npmInstall("@anthropic-ai/claude-code"),
    },
    {
      id: "codex", title: "Codex(ChatGPT) 프로그램 설치",
      why: "Claude가 ChatGPT에게 물어볼 때 쓰는 공식 프로그램입니다.",
      check: () => exists("codex"),
      run: npmInstall("@openai/codex"),
    },
    {
      id: "codexLogin", title: "ChatGPT 계정 로그인",
      why: "브라우저가 열리면 ChatGPT 계정으로 로그인하세요. 끝나면 여기로 돌아옵니다.",
      check: async () => (await run("codex login status", { log: () => {} })).ok,
      run: async () => (await run("codex login", { ...opts, interactive: true })).ok,
    },
    {
      id: "gemini", title: "Gemini 프로그램 설치",
      why: "Claude가 Gemini에게 물어볼 때 쓰는 공식 프로그램입니다.",
      check: () => exists("gemini"),
      run: npmInstall("@google/gemini-cli"),
    },
    {
      id: "geminiLogin", title: "Google 로그인 + 작업 폴더 신뢰",
      why: `Gemini가 열리면 ① Google 계정으로 로그인 ② '이 폴더 신뢰(Trust folder)' 선택 ③ /quit 입력. 신뢰하는 폴더: ${work}`,
      check: async () =>
        existsSync(join(home, ".gemini", "oauth_creds.json")) &&
        isTrusted(readOr(join(home, ".gemini", "trustedFolders.json"), "{}"), work),
      run: async () => {
        if (!dryRun) mkdirSync(work, { recursive: true });
        return (await run("gemini", { ...opts, interactive: true, cwd: dryRun ? undefined : work })).ok;
      },
    },
    {
      id: "codexPlugin", title: "Claude Code에 Codex 플러그인 설치",
      why: "Claude Code 안에서 ChatGPT에게 큰 작업을 맡길 수 있게 해 줍니다.",
      check: async () => (await run("claude plugin list", { log: () => {} })).stdout.includes("codex@openai-codex"),
      run: async () =>
        (await run("claude plugin marketplace add openai/codex-plugin-cc", opts)).ok &&
        (await run("claude plugin install codex@openai-codex", opts)).ok,
    },
    {
      id: "rules", title: "Claude 전역 규칙 추가 (CLAUDE.md)",
      why: `Claude가 매 질문마다 ChatGPT·Gemini에게 확인받고 짧게 답하도록 ${claudeMd} 에 규칙을 넣습니다. 기존 내용은 그대로 두고 백업합니다.`,
      check: async () => hasRules(readOr(claudeMd, "")),
      run: async () => {
        const rules = readFileSync(RULES_PATH, "utf8");
        log(`▶ ${claudeMd} 에 규칙 추가`);
        if (dryRun) return true;
        mkdirSync(join(home, ".claude"), { recursive: true });
        const bak = `${claudeMd}.bak-multi-ai-setup`;
        if (existsSync(claudeMd) && !existsSync(bak)) copyFileSync(claudeMd, bak); // keep the very first original
        writeFileSync(claudeMd, mergeRules(readOr(claudeMd, ""), rules));
        return true;
      },
    },
    {
      id: "verify", title: "ChatGPT·Gemini 실제 응답 확인",
      why: "두 AI에게 짧은 질문을 보내 대답하는지 봅니다 (10~30초).",
      check: async () => false,
      run: async () => {
        const cwd = dryRun || !existsSync(work) ? undefined : work;
        const [gpt, gem] = await Promise.all([
          run('codex exec --skip-git-repo-check "Reply with exactly: OK"', { ...opts, cwd }),
          run(`gemini -m ${GEMINI_MODEL} -p "Reply with exactly: OK"`, { ...opts, cwd }),
        ]);
        if (dryRun) log("  (미리보기라 실제로 묻지 않았습니다)");
        else log(`  ChatGPT: ${gpt.ok ? "✔ 응답함" : "✖ 실패"}   Gemini: ${gem.ok ? "✔ 응답함" : "✖ 실패"}`);
        return gpt.ok && gem.ok;
      },
    },
  ];
}
