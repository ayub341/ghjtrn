"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { Photo } from "@/components/ui/Photo";
import { PHOTOS, type PhotoId } from "@/lib/photos";
import { cn } from "@/lib/cn";

/** Фотогалерея: мозаика на странице и просмотр во весь экран (стрелки, Esc). */
export function Gallery({ photos }: { photos: PhotoId[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const step = (d: number) => setIndex((i) => (i + d + photos.length) % photos.length);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  const show = (i: number) => { setIndex(i); setOpen(true); };
  const tiles = photos.slice(0, photos.length >= 5 ? 5 : 3);
  return (
    <>
      <div className={cn("relative grid h-[260px] gap-2 overflow-hidden rounded-xl sm:h-[400px] md:h-[460px]", tiles.length === 5 ? "sm:grid-cols-4 sm:grid-rows-2" : "sm:grid-cols-3 sm:grid-rows-2")}>
        {tiles.map((id, i) => (
          <button
            key={id}
            type="button"
            onClick={() => show(i)}
            aria-label={`Открыть фото: ${PHOTOS[id].alt}`}
            className={cn("group relative overflow-hidden", i === 0 ? "sm:col-span-2 sm:row-span-2" : "hidden sm:block")}
          >
            <Photo id={id} sizes={i === 0 ? "(min-width: 640px) 640px, 100vw" : "300px"} priority={i === 0} className="transition-opacity group-hover:opacity-90" />
          </button>
        ))}
        <button type="button" onClick={() => show(0)} className="absolute right-3 bottom-3 inline-flex min-h-10 items-center gap-2 rounded-md bg-card px-4 text-[14px] font-semibold shadow-card hover:bg-surface">
          <Images className="size-4" aria-hidden /> Все фото: {photos.length}
        </button>
      </div>
      {open && (
        <dialog
          ref={dialog}
          aria-label="Просмотр фотографий"
          onClose={() => setOpen(false)}
          onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
          className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-black text-white"
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-4 py-2">
              <p className="text-[15px]" aria-live="polite">{index + 1} / {photos.length}</p>
              <button type="button" onClick={() => dialog.current?.close()} aria-label="Закрыть" className="flex size-11 items-center justify-center rounded-md hover:bg-white/15"><X /></button>
            </div>
            <div className="relative min-h-0 flex-1">
              <Photo id={photos[index]} sizes="100vw" className="bg-black object-contain" />
              <button type="button" onClick={() => step(-1)} aria-label="Предыдущее фото" className="absolute top-1/2 left-2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 hover:bg-black/80"><ChevronLeft /></button>
              <button type="button" onClick={() => step(1)} aria-label="Следующее фото" className="absolute top-1/2 right-2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 hover:bg-black/80"><ChevronRight /></button>
            </div>
            <p className="px-4 py-4 text-center text-[15px] text-white/85">{PHOTOS[photos[index]].alt}. Автор: {PHOTOS[photos[index]].author}, {PHOTOS[photos[index]].license}</p>
          </div>
        </dialog>
      )}
    </>
  );
}
