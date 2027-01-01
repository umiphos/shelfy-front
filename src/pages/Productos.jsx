import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpDown, Star, Edit3, Plus, Trash2, ExternalLink } from "lucide-react";
import Nameplate from "../components/Nameplate";
import SiteFooter from "../components/SiteFooter";
import StatusBadge from "../components/StatusBadge";
import { API_BASE, getStoredUser, imageUrl, sessionFetch } from "../lib/api";
import { ownerAvailability } from "../lib/availability";
import { featuredProducts } from "../lib/featured";
import ProductOrder from "../components/ProductOrder";
import { Button, Card, ErrorMessage, LinkButton } from "../components/UI";

function Productos() {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState(null);
  const [products, setProducts] = useState([]);
  const [ordering, setOrdering] = useState(false);
  const [images, setImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const { selected, limit } = featuredProducts(products);
  const isFeatured = ordering === "featured";

  async function saveOrder(kind, ordered) {
    const previous = kind === "featured" ? selected : products;
    const response = await sessionFetch(
      `${API_BASE}/api/products/${catalog.id}/${kind}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          previous: previous.map((p) => p.id),
          ordered: ordered.map((p) => p.id),
        }),
      },
    ).catch(() => null);
    if (response?.status === 409) {
      throw new Error("El catálogo cambió. Recarga la página.");
    }
    if (!response?.ok) throw new Error("No se pudo guardar. Recarga e intenta de nuevo.");
    if (kind === "featured") {
      const positions = new Map(ordered.map((p, i) => [p.id, i + 1]));
      setProducts((items) => items.map((p) => ({
        ...p,
        featured_position: positions.get(p.id) ?? null,
      })));
    } else {
      setProducts(ordered);
    }
    setOrdering(false);
    setNotice(null);
  }

  async function toggleFeatured(product) {
    const remove = selected.includes(product);
    if (!remove && selected.length >= limit) {
      setNotice({
        id: product.id,
        text: limit === 5
          ? "Ya ocupaste los 5 espacios. Quita un destacado para elegir otro."
          : "Cupo completo. Quita un destacado o publica más productos.",
      });
      return;
    }
    setBusy(true);
    try {
      await saveOrder("featured", remove
        ? selected.filter((p) => p !== product)
        : [...selected, product]);
    } catch (err) {
      setNotice({ id: product.id, text: err.message });
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const u = getStoredUser();
    if (!u) {
      navigate("/login");
      return;
    }
    sessionFetch(`${API_BASE}/api/catalogs/${u.id}`)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((d) => {
        if (!d) {
          navigate("/panel");
          return;
        }
        setCatalog(d);
        return sessionFetch(`${API_BASE}/api/products/${d.id}`);
      })
      .then((r) => {
        if (r && !r.ok) throw new Error();
        return r ? r.json() : null;
      })
      .then(async (d) => {
        if (!d) return;
        setProducts(d);
        const map = {};
        await Promise.all(
          d.map(async (p) => {
            const r = await sessionFetch(
              `${API_BASE}/api/products/${p.id}/images`,
            );
            if (r.ok) map[p.id] = await r.json();
          }),
        );
        setImages(map);
      })
      .catch(() => setMessage("No se pudieron cargar los productos."))
      .finally(() => setLoading(false));
  }, [navigate]);
  async function del(id, name) {
    if (
      !window.confirm(
        `¿Quieres eliminar «${name}»? Esta acción no se puede deshacer.`,
      )
    )
      return;
    setBusy(true);
    const r = await sessionFetch(`${API_BASE}/api/products/${id}`, {
      method: "DELETE",
    }).catch(() => null);
    setBusy(false);
    setNotice(null);
    if (!r?.ok) {
      setMessage("No se pudo eliminar el producto.");
      return;
    }
    setProducts((p) => p.filter((x) => x.id !== id));
  }
  return (
    <div className="min-h-screen bg-background text-text">
      <Nameplate catalog={catalog}>
        {!ordering && (
          <LinkButton to="/productos/nuevo" className="px-4 py-2">
            <Plus size={16} /> Agregar producto
          </LinkButton>
        )}
      </Nameplate>
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-primary">
              {catalog?.name || "Catálogo"}
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold">
              Mis productos
            </h1>
            <p className="mt-2 text-sm text-text-muted">
              Actualiza fotos, precios y existencias desde aquí.
            </p>
          </div>
          {catalog && (
            <Link
              to={`/catalogo/${catalog.slug}`}
              target="_blank"
              className="inline-flex items-center gap-2 text-sm font-semibold text-text-muted hover:text-text"
            >
              Ver catálogo público <ExternalLink size={15} />
            </Link>
          )}
        </div>
        {message && (
          <ErrorMessage className="mt-6">{message}</ErrorMessage>
        )}
        {loading ? (
          <p className="py-16 text-center text-sm text-text-muted">
            Cargando productos…
          </p>
        ) : message && !products.length ? null : products.length === 0 ? (
          <Card className="mt-8 p-10 text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
              <Plus />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold">
              ¿Qué te gustaría mostrar primero?
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-muted">
              Elige un producto y ten a la mano una foto, el precio y la cantidad disponible.
            </p>
            <LinkButton to="/productos/nuevo" className="mt-6 py-3">
              Agregar producto
            </LinkButton>
          </Card>
        ) : ordering ? (
          <ProductOrder
            featuredLimit={isFeatured ? limit : undefined}
            products={isFeatured ? selected : products}
            images={images}
            onCancel={() => setOrdering(false)}
            onSave={(ordered) => saveOrder(ordering, ordered)}
          />
        ) : (
          <div className="mt-8 space-y-3">
            <div className="flex flex-wrap gap-2">
              {products.length > 1 && (
                <Button
                  variant="outline"
                  disabled={busy}
                  className="border-primary/40 bg-primary/10 hover:border-primary hover:bg-primary/20"
                  onClick={() => setOrdering("order")}
                >
                  <ArrowUpDown size={18} className="text-primary" aria-hidden="true" />
                  Ordenar productos
                </Button>
              )}
              <Button
                variant="outline"
                disabled={busy || !selected.length}
                className="border-primary/40 bg-primary/10 hover:border-primary hover:bg-primary/20"
                onClick={() => setOrdering("featured")}
              >
                <Star size={18} className="text-primary" aria-hidden="true" />
                Destacados ({Math.min(selected.length, limit)}/{limit})
              </Button>
            </div>
            <p className="text-sm text-text-muted">
              Usa la estrella para destacar un producto por cada 10 publicados o fracción, hasta 5.
              {selected.length > limit && ` Suspendidos por límite: ${selected.length - limit}.`}
            </p>
            {products.map((p) => {
              const a = ownerAvailability(p);
              const index = selected.indexOf(p);
              const action = index < 0 ? "Destacar" : "Quitar de destacados";
              const cover = images[p.id]?.[0];
              return (
                <Card key={p.id} className="group p-3 sm:p-4">
                  <div className="flex items-center gap-4">
                    <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-text/5 sm:size-24">
                      {cover ? (
                        <img
                          src={imageUrl(cover.url)}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="grid h-full place-items-center text-[10px] font-bold uppercase text-text-muted">
                          Sin foto
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate font-display text-lg font-bold">
                          {p.name}
                        </h2>
                        <StatusBadge label={a.label} variant={a.variant} />
                      </div>
                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-text-muted">
                        <span className="font-semibold text-text">
                          ${p.price}
                        </span>
                        <span>{[p.category, p.subcategory].filter(Boolean).join(" · ")}</span>
                      </div>
                      {index >= limit && (
                        <p className="text-xs font-semibold">Suspendido por límite</p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col items-center gap-1 sm:flex-row">
                      {p.status !== "hidden" && (
                        <button
                          title={action}
                          aria-label={`${action}: ${p.name}`}
                          aria-pressed={index >= 0}
                          disabled={busy}
                          onClick={() => toggleFeatured(p)}
                          className="grid size-10 place-items-center rounded-full text-text-muted hover:bg-primary/10 aria-pressed:text-primary"
                        >
                          <Star size={19} fill={index >= 0 ? "currentColor" : "none"} />
                        </button>
                      )}
                      <Link
                        to={`/productos/${p.id}/editar`}
                        className="grid size-10 place-items-center rounded-full text-text-muted hover:bg-primary/10 hover:text-primary"
                        title="Editar"
                      >
                        <Edit3 size={17} />
                      </Link>
                      <button
                        disabled={busy}
                        onClick={() => del(p.id, p.name)}
                        className="grid size-10 place-items-center rounded-full text-text-muted hover:bg-error-soft hover:text-error"
                        title="Eliminar"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                  {notice?.id === p.id && (
                    <ErrorMessage className="mt-2">{notice.text}</ErrorMessage>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
export default Productos;
