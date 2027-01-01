import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpDown, Edit3, Plus, Trash2, ExternalLink } from "lucide-react";
import Nameplate from "../components/Nameplate";
import SiteFooter from "../components/SiteFooter";
import StatusBadge from "../components/StatusBadge";
import { API_BASE, getStoredUser, imageUrl, sessionFetch } from "../lib/api";
import { ownerAvailability } from "../lib/availability";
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
    const r = await sessionFetch(`${API_BASE}/api/products/${id}`, {
      method: "DELETE",
    });
    if (!r.ok) {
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
            catalogId={catalog.id}
            products={products}
            images={images}
            onCancel={() => setOrdering(false)}
            onSave={(ordered) => {
              setProducts(ordered);
              setOrdering(false);
            }}
          />
        ) : (
          <div className="mt-8 space-y-3">
            {products.length > 1 && (
              <Button
                variant="outline"
                className="border-primary/40 bg-primary/10 hover:border-primary hover:bg-primary/20"
                onClick={() => setOrdering(true)}
              >
                <ArrowUpDown size={18} className="text-primary" aria-hidden="true" />
                Ordenar productos
              </Button>
            )}
            {products.map((p) => {
              const a = ownerAvailability(p);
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
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Link
                        to={`/productos/${p.id}/editar`}
                        className="grid size-10 place-items-center rounded-full text-text-muted hover:bg-primary/10 hover:text-primary"
                        title="Editar"
                      >
                        <Edit3 size={17} />
                      </Link>
                      <button
                        onClick={() => del(p.id, p.name)}
                        className="grid size-10 place-items-center rounded-full text-text-muted hover:bg-error-soft hover:text-error"
                        title="Eliminar"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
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
