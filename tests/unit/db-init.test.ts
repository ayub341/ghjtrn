import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { destinations, tours } from "../../src/server/seed-data";

/**
 * Регрессия: при первой сборке `next build` несколько процессов одновременно
 * открывали пустую базу и все пытались её заполнить → UNIQUE constraint failed.
 */
test("база безопасно создаётся несколькими процессами одновременно", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tropa-db-"));
  const file = path.join(dir, "race.db");
  const worker = path.join(__dirname, "db-init-worker.ts");
  const runs = Array.from({ length: 6 }, () => new Promise<number>((resolve) => {
    const p = spawn(process.execPath, ["--disable-warning=ExperimentalWarning", "--import", "tsx", worker, file], { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d));
    p.on("exit", (code) => { if (code !== 0) console.error(err); resolve(code ?? 1); });
  }));
  const codes = await Promise.all(runs);
  assert.deepEqual(codes, [0, 0, 0, 0, 0, 0], "все процессы должны завершиться без ошибок");

  const db = new DatabaseSync(file);
  const count = (t: string) => (db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get() as { n: number }).n;
  assert.equal(count("destinations"), destinations.length);
  assert.equal(count("tours"), tours.length);
  db.close();
  fs.rmSync(dir, { recursive: true, force: true });
});
