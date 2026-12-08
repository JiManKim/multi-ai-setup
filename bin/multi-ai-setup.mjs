#!/usr/bin/env node
import { homedir } from "node:os";
import { makeSteps } from "../src/steps.mjs";
import { runSteps, makeAsk } from "../src/runner.mjs";

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log(`multi-ai-setup — Claude Code + ChatGPT + Gemini 교차 확인 환경 설치

사용법:  npx github:JiManKim/multi-ai-setup [--dry-run]
  --dry-run   아무것도 바꾸지 않고 할 일만 보여 줍니다`);
  process.exit(0);
}
const dryRun = args.includes("--dry-run");

console.log(`\n🤝 Claude가 메인, ChatGPT·Gemini가 확인하는 환경을 설치합니다.${dryRun ? "  (미리보기: 아무것도 바꾸지 않음)" : ""}
   단계마다 무엇을 하는지 보여 주고 물어봅니다. 엔터 = 예.\n   API 키나 비밀번호는 묻지 않습니다.`);

const results = await runSteps(makeSteps({ dryRun, home: homedir() }), {
  ask: dryRun ? async () => true : makeAsk(process.stdin, process.stdout),
  log: console.log,
});

const icon = { already: "✔ 이미 완료", done: "✔ 완료", failed: "✖ 실패", declined: "– 건너뜀" };
console.log("\n──────── 결과 ────────");
for (const r of results) console.log(`${icon[r.status].padEnd(8)}  ${r.title}`);

const ok = results.length > 0 && results.every((r) => r.status === "already" || r.status === "done");
console.log(ok
  ? `\n🎉 준비 끝! 다음 할 일:
  1. Claude Code를 껐다가 다시 켜세요.
  2. Claude Code에서 /codex:setup 을 입력해 Codex 연결을 확인하세요.
  3. 다른 폴더에서 Gemini를 처음 쓸 때는 그 폴더에서 gemini 를 실행해 '신뢰'를 눌러 주세요.`
  : "\n⚠️ 끝나지 않은 단계가 있습니다. 위 결과를 보고 해결한 뒤 다시 실행하면 이미 된 단계는 건너뜁니다.");
process.exit(ok ? 0 : 1);
