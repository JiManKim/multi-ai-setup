import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { run, exists } from "../src/run.mjs";

const quiet = () => {};

test("runs a command and captures stdout", async () => {
  const r = await run("node --version", { log: quiet });
  assert.equal(r.ok, true);
  assert.match(r.stdout, /^v\d+/);
});
test("missing command resolves ok:false, never throws", async () => {
  const r = await run("definitely-not-a-cmd-xyz", { log: quiet });
  assert.equal(r.ok, false);
});
test("dry run logs but does not execute", async () => {
  const lines = [];
  const r = await run("node --version", { dryRun: true, log: (s) => lines.push(s) });
  assert.deepEqual(r, { ok: true, code: 0, stdout: "" });
  assert.ok(lines.includes("▶ node --version"));
});
test("cwd with Korean and spaces works", async () => {
  const dir = join(mkdtempSync(join(tmpdir(), "mas-")), "한글 폴더");
  mkdirSync(dir);
  const r = await run('node -e "console.log(process.cwd())"', { cwd: dir, log: quiet });
  assert.ok(r.stdout.includes("한글 폴더"), r.stdout);
});
test("exists", async () => {
  assert.equal(await exists("node"), true);
  assert.equal(await exists("definitely-not-a-cmd-xyz"), false);
});
test("failed command shows its error output", async () => {
  const lines = [];
  const r = await run('node -e "console.error(\'boom-err\'); process.exit(3)"', { log: (s) => lines.push(s) });
  assert.equal(r.ok, false);
  assert.ok(lines.slice(1).some((l) => l.includes("boom-err")), lines.join("|"));
});
