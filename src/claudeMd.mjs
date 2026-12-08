export const START = "<!-- multi-ai-setup:start -->";
export const END = "<!-- multi-ai-setup:end -->";
export const RULES_PATH = new URL("./rules.md", import.meta.url);

export const hasRules = (existing) => existing.includes(START) && existing.includes(END);

// Put our rules between the markers; everything outside them is kept byte-for-byte.
export function mergeRules(existing, rules) {
  const block = `${START}\n${rules.trim()}\n${END}`;
  const s = existing.indexOf(START);
  const e = existing.indexOf(END, s);
  if (s !== -1 && e !== -1) return existing.slice(0, s) + block + existing.slice(e + END.length);
  const sep = existing === "" || existing.endsWith("\n") ? "" : "\n";
  return `${existing}${sep}${block}\n`;
}
