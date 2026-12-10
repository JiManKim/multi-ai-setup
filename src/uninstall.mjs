import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { hasRules, removeRules } from "./claudeMd.mjs";

// Removes only what this tool added to ~/.claude/CLAUDE.md. Installed programs and logins are left alone.
export function uninstall({ home, dryRun = false, log = console.log }) {
  const claudeMd = join(home, ".claude", "CLAUDE.md");
  const text = existsSync(claudeMd) ? readFileSync(claudeMd, "utf8") : "";
  if (!hasRules(text)) {
    log(`✔ ${claudeMd} 에 multi-ai-setup 규칙이 없습니다. 지울 것이 없어요.`);
    return "none";
  }
  log(`▶ ${claudeMd} 에서 multi-ai-setup 규칙만 지웁니다 (나머지 내용은 그대로).`);
  if (!dryRun) writeFileSync(claudeMd, removeRules(text));
  return "removed";
}
