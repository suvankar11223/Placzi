import { spawn } from "node:child_process";

const isWindows = process.platform === "win32";
const npmCmd = isWindows ? "npm.cmd" : "npm";

const startProcess = (name, args) => {
  const child = spawn(npmCmd, args, {
    stdio: "inherit",
    shell: isWindows,
  });

  child.on("exit", (code) => {
    if (code !== 0 && code !== null) {
      console.error(`${name} exited with code ${code}`);
    }
  });

  return child;
};

const backend = startProcess("Backend", ["--prefix", "Backend", "run", "dev"]);
const frontend = startProcess("Frontend", ["--prefix", "Frontend", "run", "dev"]);

const shutdown = () => {
  backend.kill("SIGINT");
  frontend.kill("SIGINT");
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
