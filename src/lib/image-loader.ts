"use client";

/** Адрес готовой фотографии нужной ширины (файлы создаёт scripts/photos.mjs). */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  return src.replace(/^\/photos\/(.+)\.jpg$/, `/photos-web/$1-${width}.webp`);
}
