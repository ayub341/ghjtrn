// Готовит фотографии для сайта заранее: public/photos/*.jpg → public/photos-web/<имя>-<ширина>.webp.
// Почему не во время визита: встроенный оптимизатор Next.js читает исходник через соединение первого
// посетителя. Если тот уйдёт раньше времени, чтение обрывается молча, и этот размер фото
// «зависает» для всех до перезапуска сервера. Готовые файлы этой ошибки лишены
// и не нагружают слабый процессор бесплатного тарифа.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";


const PHOTO_WIDTHS = JSON.parse(fs.readFileSync("src/lib/photo-widths.json", "utf8")); // те же ширины — в next.config.ts
const from = "public/photos";
const to = "public/photos-web";
fs.mkdirSync(to, { recursive: true });
let made = 0;
for (const file of fs.readdirSync(from).filter((f) => f.endsWith(".jpg"))) {
  const src = path.join(from, file);
  for (const width of PHOTO_WIDTHS) {
    const out = path.join(to, `${path.parse(file).name}-${width}.webp`);
    if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs) continue;
    // Через временный файл: прерванная сборка не оставит половину картинки
    const buffer = await sharp(src).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 75 }).toBuffer();
    fs.writeFileSync(`${out}.tmp`, buffer);
    fs.renameSync(`${out}.tmp`, out);
    made++;
  }
}
console.log(`Фотографии: подготовлено ${made}, размеры ${PHOTO_WIDTHS.join(", ")}`);
