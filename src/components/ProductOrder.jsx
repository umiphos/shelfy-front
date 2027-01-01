import { useState } from "react";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { API_BASE, imageUrl, sessionFetch } from "../lib/api";
import { Button, Card, ErrorMessage } from "./UI";

export default function ProductOrder({
  catalogId,
  products,
  images,
  onCancel,
  onSave,
}) {
  const [draft, setDraft] = useState(products);
  const [dragged, setDragged] = useState(null);
  const [target, setTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const changed = draft.some((p, index) => p.id !== products[index].id);

  function move(from, to) {
    if (saving || from === null || from === to) return;
    const next = [...draft];
    const [product] = next.splice(from, 1);
    next.splice(to, 0, product);
    setDraft(next);
  }

  function endDrag() {
    setDragged(null);
    setTarget(null);
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const response = await sessionFetch(
        `${API_BASE}/api/products/${catalogId}/order`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            previous: products.map((p) => p.id),
            ordered: draft.map((p) => p.id),
          }),
        },
      );
      if (response.status === 409) {
        setError(
          "El catálogo cambió. Recarga la página antes de volver a ordenar.",
        );
        return;
      }
      if (!response.ok) throw new Error();
      onSave(draft);
      window.scrollTo({ top: 0 });
    } catch {
      setError("No se pudo confirmar el orden. Intenta guardar de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-6 space-y-2">
      <p className="mb-4 text-sm text-text-muted">
        Arrastra los productos o usa las flechas. Los nuevos se agregan al
        final.
      </p>
      {draft.map((p, index) => {
        const cover = images[p.id]?.[0];
        return (
          <Card
            key={p.id}
            draggable={!saving}
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", p.id);
              setDragged(index);
            }}
            onDragOver={(event) => {
              if (dragged === null) return;
              event.preventDefault();
              setTarget(index);
            }}
            onDrop={(event) => {
              event.preventDefault();
              move(dragged, index);
              endDrag();
            }}
            onDragEnd={endDrag}
            className={`flex cursor-grab items-center gap-2 p-2 active:cursor-grabbing sm:gap-4 ${target === index ? "ring-2 ring-primary" : ""}`}
          >
            <GripVertical size={18} className="shrink-0 text-text-muted" />
            <span className="text-sm font-bold tabular-nums">{index + 1}</span>
            {cover && (
              <img
                src={imageUrl(cover.url)}
                draggable={false}
                alt=""
                className="size-10 rounded-lg object-cover"
              />
            )}
            <div className="min-w-0 flex-1 text-sm font-semibold">
              <p className="break-words">{p.name}</p>
              {p.status === "hidden" && (
                <span className="text-xs text-text-muted">Oculto</span>
              )}
            </div>
            <div className="flex shrink-0">
              <button
                className="grid size-11 place-items-center rounded-full hover:bg-primary/10 disabled:opacity-25"
                aria-label={`Subir ${p.name}`}
                disabled={saving || index === 0}
                onClick={() => move(index, index - 1)}
              >
                <ArrowUp size={18} />
              </button>
              <button
                className="grid size-11 place-items-center rounded-full hover:bg-primary/10 disabled:opacity-25"
                aria-label={`Bajar ${p.name}`}
                disabled={saving || index === draft.length - 1}
                onClick={() => move(index, index + 1)}
              >
                <ArrowDown size={18} />
              </button>
            </div>
          </Card>
        );
      })}
      <div className="sticky bottom-0 border-t border-border bg-background py-3">
        {error && <ErrorMessage className="mb-2">{error}</ErrorMessage>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" disabled={saving} onClick={onCancel}>
            Cancelar
          </Button>
          <Button disabled={saving || !changed} onClick={save}>
            {saving ? "Guardando…" : "Guardar orden"}
          </Button>
        </div>
      </div>
    </section>
  );
}
