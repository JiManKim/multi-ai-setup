import { createInterface } from "node:readline/promises";

// Y/n question. Default yes on a real terminal; with no terminal (pipe/CI) answer no instead of hanging.
export function makeAsk(input, output) {
  return async (question) => {
    if (!input.isTTY) {
      output.write(`${question} [Y/n] → 터미널이 아니라서 '아니오'로 처리\n`);
      return false;
    }
    const rl = createInterface({ input, output });
    const answer = (await rl.question(`${question} [Y/n] `)).trim().toLowerCase();
    rl.close();
    return answer === "" || answer === "y" || answer === "yes" || answer === "예" || answer === "ㅇ";
  };
}

export async function runSteps(steps, { ask, log }) {
  const results = [];
  for (const s of steps) {
    log(`\n■ ${s.title}`);
    let status;
    if (await s.check()) status = "already";
    else {
      if (s.why) log(`  ${s.why}`);
      if (!(await ask("  진행할까요?"))) status = "declined";
      else status = (await s.run()) ? "done" : "failed";
    }
    results.push({ id: s.id, title: s.title, status });
    if (s.fatal && status !== "already" && status !== "done") break;
  }
  return results;
}
