/** Runs the production build the same way the Docker image does (standalone server). */
import { cp, access } from "node:fs/promises";
import { spawn } from "node:child_process";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const app = join(root, ".next/standalone");
await access(join(app, "server.js")).catch(() => {
  console.error("No production build found. Run: npm run build");
  process.exit(1);
});
await cp(join(root, ".next/static"), join(app, ".next/static"), { recursive: true });
await cp(join(root, "public"), join(app, "public"), { recursive: true });

const child = spawn(process.execPath, ["server.js"], {
  cwd: app,
  stdio: "inherit",
  env: { ...process.env, PORT: process.env.PORT ?? "3000", HOSTNAME: process.env.HOSTNAME_BIND ?? "127.0.0.1" },
});
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => child.kill(s));
child.on("exit", (code) => process.exit(code ?? 0));
