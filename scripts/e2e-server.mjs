// Собирает сайт и запускает его для автотестов на отдельной, каждый раз новой базе data/test.db.
import fs from "node:fs";
import { spawn, spawnSync } from "node:child_process";

const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
const next = "node_modules/next/dist/bin/next";

if (!process.env.E2E_SKIP_BUILD) {
  const photos = spawnSync(process.execPath, ["scripts/photos.mjs"], { stdio: "inherit", env });
  if (photos.status !== 0) process.exit(photos.status ?? 1);
  const build = spawnSync(process.execPath, [next, "build"], { stdio: "inherit", env });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const db = "data/test.db";
for (const f of [db, `${db}-wal`, `${db}-shm`]) fs.rmSync(f, { force: true });
const child = spawn(process.execPath, [next, "start", "-p", "3100"], { stdio: "inherit", env: { ...env, TROPA_DB_PATH: db } });
for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => child.kill(sig));
child.on("exit", (code) => process.exit(code ?? 0));
