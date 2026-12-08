import { spawn } from "node:child_process";

// shell:true is safe here: every command string is a constant from this package, never user input.
export function run(command, { dryRun = false, interactive = false, cwd, log = console.log } = {}) {
  log(`▶ ${command}`);
  if (dryRun) return Promise.resolve({ ok: true, code: 0, stdout: "" });
  return new Promise((resolve) => {
    let stdout = "";
    const child = spawn(command, { shell: true, cwd, stdio: interactive ? "inherit" : "pipe", windowsHide: true });
    child.stdout?.on("data", (d) => (stdout += d));
    child.stderr?.resume(); // drain so a chatty command can't block
    child.on("error", () => resolve({ ok: false, code: null, stdout }));
    child.on("close", (code) => resolve({ ok: code === 0, code, stdout }));
  });
}

export const exists = async (command) => (await run(`${command} --version`, { log: () => {} })).ok;
