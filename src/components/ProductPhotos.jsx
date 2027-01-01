import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, GripVertical, X } from "lucide-react";
import { imageUrl } from "../lib/api";

function Preview({ photo, index }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!photo.file) return;
    const url = URL.createObjectURL(photo.file);
    ref.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [photo.file]);

  return (
    <img
      ref={ref}
      src={photo.file ? undefined : imageUrl(photo.url)}
      draggable={false}
      alt={`Foto ${index + 1}`}
      className="aspect-square w-full rounded-xl bg-background object-contain"
    />
  );
}

export default function ProductPhotos({ photos, onChange, saving }) {
  const [drag, setDrag] = useState(null);

  function move(from, to) {
    if (saving || from === to || to < 0 || to >= photos.length) return;
    const next = [...photos];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  }

  function target(event) {
    const card = document.elementFromPoint(event.clientX, event.clientY)
      ?.closest("[data-photo-index]");
    return card ? Number(card.dataset.photoIndex) : -1;
  }

  if (!photos.length) return null;
  return (
    <fieldset disabled={saving} className="mt-4 min-w-0">
      <legend className="text-sm text-text-muted">
        Arrastra desde el asa o usa las flechas para ordenar las fotos.
      </legend>
      <ol className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {photos.map((photo, i) => (
          <li
            key={photo.id ?? photo.key}
            data-photo-index={i}
            className={`min-w-0 rounded-2xl border border-border p-1 ${drag?.to === i ? "ring-2 ring-primary" : ""} ${drag?.from === i ? "opacity-60" : ""}`}
          >
            <div className="relative">
              <Preview photo={photo} index={i} />
              <button
                type="button"
                aria-label={`Eliminar foto ${i + 1}`}
                className="absolute right-1 top-1 grid size-10 place-items-center rounded-full bg-surface/95 text-error shadow"
                onClick={() => onChange(photos.filter((item) => item !== photo))}
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-3 place-items-stretch text-text-muted">
              <button
                type="button"
                aria-label={`Mover foto ${i + 1} antes`}
                disabled={i === 0}
                className="grid h-11 place-items-center disabled:opacity-25"
                onClick={() => move(i, i - 1)}
              >
                <ChevronLeft size={18} />
              </button>
              <span
                aria-hidden="true"
                className="grid touch-none select-none place-items-center cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => {
                  if (saving || !e.isPrimary || e.button !== 0) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDrag({ from: i, to: i });
                }}
                onPointerMove={(e) => {
                  if (drag?.from !== i) return;
                  const to = target(e);
                  if (drag.to !== to) setDrag({ from: i, to });
                }}
                onPointerUp={(e) => {
                  if (drag?.from === i) move(i, target(e));
                  setDrag(null);
                }}
                onLostPointerCapture={() => setDrag(null)}
              >
                <GripVertical size={18} />
              </span>
              <button
                type="button"
                aria-label={`Mover foto ${i + 1} después`}
                disabled={i === photos.length - 1}
                className="grid h-11 place-items-center disabled:opacity-25"
                onClick={() => move(i, i + 1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
            <button
              type="button"
              className={`min-h-10 w-full rounded-xl text-xs font-semibold ${i === 0 ? "bg-secondary text-on-secondary" : "bg-primary/10 text-primary"}`}
              disabled={i === 0}
              onClick={() => move(i, 0)}
            >
              {i === 0 ? "Principal" : "Hacer principal"}
            </button>
          </li>
        ))}
      </ol>
    </fieldset>
  );
}
