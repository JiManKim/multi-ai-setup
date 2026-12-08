import { test } from "node:test";
import assert from "node:assert/strict";
import { isTrusted, makeSteps } from "../src/steps.mjs";

const json = JSON.stringify({ "c:/users/김 철수/.multi-ai-setup": "TRUST_FOLDER", "d:/proj": "TRUST_PARENT" });

test("trusted: exact Windows path, case and slashes ignored", () => {
  assert.equal(isTrusted(json, "C:\\Users\\김 철수\\.multi-ai-setup", "win32"), true);
});
test("trusted: subfolder of a trusted folder", () => {
  assert.equal(isTrusted(json, "C:\\Users\\김 철수\\.multi-ai-setup\\x", "win32"), true);
});
test("not trusted: sibling with same prefix, other values, bad json", () => {
  assert.equal(isTrusted(json, "C:\\Users\\김 철수\\.multi-ai-setup2", "win32"), false);
  assert.equal(isTrusted(json, "D:\\proj", "win32"), false);
  assert.equal(isTrusted("not json", "C:\\x", "win32"), false);
});
test("steps are in spec order", () => {
  const ids = makeSteps({ home: "/tmp/h", dryRun: true, log: () => {} }).map((s) => s.id);
  assert.deepEqual(ids, ["node", "claude", "codex", "codexLogin", "gemini", "geminiLogin", "codexPlugin", "rules", "verify"]);
});
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
test("re-run keeps the first backup (original file)", async () => {
  const home = mkdtempSync(join(tmpdir(), "mas-home-"));
  mkdirSync(join(home, ".claude"));
  const md = join(home, ".claude", "CLAUDE.md");
  writeFileSync(md, "original\n");
  const rules = () => makeSteps({ home, log: () => {} }).find((s) => s.id === "rules");
  await rules().run();
  writeFileSync(md, "changed\n"); // user removed our block and edited the file
  await rules().run();
  assert.equal(readFileSync(md + ".bak-multi-ai-setup", "utf8"), "original\n");
});
