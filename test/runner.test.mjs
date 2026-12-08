import { test } from "node:test";
import assert from "node:assert/strict";
import { runSteps, makeAsk } from "../src/runner.mjs";

const io = (answer = true) => ({ ask: async () => answer, log: () => {}, asked: 0 });
const step = (id, o = {}) => ({ id, title: id, why: "", check: async () => false, run: async () => true, ...o });

test("already done: skipped without asking or running", async () => {
  let ran = false, asked = false;
  const r = await runSteps([step("a", { check: async () => true, run: async () => (ran = true) })],
    { ask: async () => (asked = true), log: () => {} });
  assert.equal(r[0].status, "already");
  assert.equal(ran, false);
  assert.equal(asked, false);
});
test("not done + yes + success = done", async () => {
  const r = await runSteps([step("a")], io());
  assert.equal(r[0].status, "done");
});
test("failure continues to next step", async () => {
  const r = await runSteps([step("a", { run: async () => false }), step("b")], io());
  assert.deepEqual(r.map((x) => x.status), ["failed", "done"]);
});
test("fatal failure stops later steps", async () => {
  const r = await runSteps([step("a", { fatal: true, run: async () => false }), step("b")], io());
  assert.deepEqual(r.map((x) => x.id), ["a"]);
});
test("declined: run not called", async () => {
  let ran = false;
  const r = await runSteps([step("a", { run: async () => (ran = true) })], io(false));
  assert.equal(r[0].status, "declined");
  assert.equal(ran, false);
});
test("non-TTY input answers no without reading", async () => {
  const ask = makeAsk({ isTTY: false }, { write() {} });
  assert.equal(await ask("계속할까요?"), false);
});
