import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "../src/cli.mjs";
import { removeRules, mergeRules, START } from "../src/claudeMd.mjs";
import { uninstall } from "../src/uninstall.mjs";

const BIN = fileURLToPath(new URL("../bin/multi-ai-setup.mjs", import.meta.url));

test("parseArgs: known short and long options", () => {
  const o = parseArgs(["-y", "--dry-run", "--uninstall"]);
  assert.equal(o.yes, true);
  assert.equal(o.dryRun, true);
  assert.equal(o.uninstall, true);
  assert.deepEqual(o.unknown, []);
});
test("parseArgs: unknown options are collected", () => {
  assert.deepEqual(parseArgs(["--dryrun"]).unknown, ["--dryrun"]);
});
test("removeRules undoes mergeRules exactly", () => {
  for (const original of ["", "# Mine\n", "x\r\ny\r\n", "a\n\nb\n"]) {
    assert.equal(removeRules(mergeRules(original, "R")), original);
  }
});
test("removeRules keeps text after the block", () => {
  const withTail = mergeRules("top\n", "R") + "tail\n";
  assert.equal(removeRules(withTail), "top\ntail\n");
});
test("removeRules leaves files without the block untouched", () => {
  assert.equal(removeRules("plain\n"), "plain\n");
});
test("uninstall removes only our block; dry run changes nothing", () => {
  const home = mkdtempSync(join(tmpdir(), "mas-un-"));
  mkdirSync(join(home, ".claude"));
  const md = join(home, ".claude", "CLAUDE.md");
  writeFileSync(md, mergeRules("# Mine\n", "R"));
  assert.equal(uninstall({ home, dryRun: true, log: () => {} }), "removed");
  assert.ok(readFileSync(md, "utf8").includes(START));
  assert.equal(uninstall({ home, log: () => {} }), "removed");
  assert.equal(readFileSync(md, "utf8"), "# Mine\n");
  assert.equal(uninstall({ home, log: () => {} }), "none");
});
test("uninstall with no CLAUDE.md at all", () => {
  const home = mkdtempSync(join(tmpdir(), "mas-un-"));
  assert.equal(uninstall({ home, log: () => {} }), "none");
});
test("cli: --version prints package version", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(execFileSync(process.execPath, [BIN, "--version"], { encoding: "utf8" }).trim(), pkg.version);
});
test("cli: --help exits 0 and lists options", () => {
  const out = execFileSync(process.execPath, [BIN, "--help"], { encoding: "utf8" });
  assert.match(out, /--uninstall/);
});
test("cli: unknown option exits 2", () => {
  const r = spawnSync(process.execPath, [BIN, "--nope"], { encoding: "utf8" });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /--nope/);
});
