// Вспомогательный процесс для теста: открывает базу точно так же, как сайт (src/server/db.ts).
import { DatabaseSync } from "node:sqlite";
import { setupDatabase } from "../../src/server/schema";

const db = new DatabaseSync(process.argv[2]);
setupDatabase(db);
db.close();
