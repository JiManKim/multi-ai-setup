import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeRules, hasRules, START, END } from "../src/claudeMd.mjs";

const count = (s, sub) => s.split(sub).length - 1;

test("empty file gets just the block", () => {
  assert.equal(mergeRules("", "R"), `${START}\nR\n${END}\n`);
});
test("keeps existing content before the block", () => {
  const out = mergeRules("# Mine\n", "R");
  assert.ok(out.startsWith("# Mine\n"));
  assert.equal(count(out, START), 1);
});
test("rerun replaces the block instead of duplicating", () => {
  const out = mergeRules(mergeRules("a\n", "R1"), "R2");
  assert.ok(out.includes("R2"));
  assert.ok(!out.includes("R1"));
  assert.equal(count(out, START), 1);
});
test("CRLF content outside the block is preserved", () => {
  assert.ok(mergeRules("x\r\ny\r\n", "R").startsWith("x\r\ny\r\n"));
});
test("missing trailing newline gets a separator", () => {
  assert.ok(mergeRules("abc", "R").startsWith(`abc\n${START}`));
});
test("hasRules", () => {
  assert.equal(hasRules(mergeRules("", "R")), true);
  assert.equal(hasRules("plain"), false);
});
