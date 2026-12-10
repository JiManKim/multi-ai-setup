// Parse command-line options. Unknown options are reported instead of silently ignored.
const KNOWN = {
  "--help": "help", "-h": "help",
  "--version": "version", "-v": "version",
  "--dry-run": "dryRun",
  "--yes": "yes", "-y": "yes",
  "--uninstall": "uninstall",
};

export function parseArgs(argv) {
  const opts = { help: false, version: false, dryRun: false, yes: false, uninstall: false, unknown: [] };
  for (const a of argv) {
    if (KNOWN[a]) opts[KNOWN[a]] = true;
    else opts.unknown.push(a);
  }
  return opts;
}

export const HELP = `multi-ai-setup — Claude Code + ChatGPT + Gemini 교차 확인 환경 설치

사용법:  npx multi-ai-setup [옵션]

  --dry-run     아무것도 바꾸지 않고 할 일만 보여 줍니다
  -y, --yes     설치 질문에 모두 '예'로 답합니다 (로그인은 직접 해야 함)
  --uninstall   ~/.claude/CLAUDE.md 에 넣은 규칙만 지웁니다 (프로그램은 그대로)
  -v, --version 버전을 보여 줍니다
  -h, --help    이 도움말을 보여 줍니다`;
