/**
 * Сбрасывает базу данных: удаляет файл, при следующем запуске сайта
 * таблицы и учебные данные создадутся заново.  npm run db:reset
 */
import fs from "node:fs";
import path from "node:path";

const file = process.env.TROPA_DB_PATH ?? path.join(process.cwd(), "data", "tropa.db");
for (const f of [file, `${file}-wal`, `${file}-shm`]) {
  if (fs.existsSync(f)) fs.rmSync(f);
}
console.log(`База ${path.relative(process.cwd(), file)} удалена. Она создастся заново при запуске сайта.`);
