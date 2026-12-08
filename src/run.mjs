import { spawn } from "node:child_process";

// shell:true is safe here: every command string is a constant from this package, never user input.
export function run(command, { dryRun = false, interactive = false, cwd, log = console.log } = {}) {
  log(`▶ ${command}`);
  if (dryRun) return Promise.resolve({ ok: true, code: 0, stdout: "" });
  return new Promise((resolve) => {
    let stdout = "", stderr = "";
    const child = spawn(command, { shell: true, cwd, stdio: interactive ? "inherit" : "pipe", windowsHide: true });
    child.stdout?.on("data", (d) => (stdout += d));
    child.stderr?.on("data", (d) => (stderr = (stderr + d).slice(-2000))); // keep the tail only
    const fail = (code) => {
      // show why it failed, so a beginner has something to search for
      const tail = (stderr || stdout).trim().split(/\r?\n/).slice(-5);
      for (const line of tail) if (line) log(`  ${line}`);
      resolve({ ok: false, code, stdout });
    };
    child.on("error", () => fail(null));
    child.on("close", (code) => (code === 0 ? resolve({ ok: true, code, stdout }) : fail(code)));
  });
}

export const exists = async (command) => (await run(`${command} --version`, { log: () => {} })).ok;
