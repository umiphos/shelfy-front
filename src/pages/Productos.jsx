import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Edit3, Plus, Trash2, ExternalLink } from "lucide-react";
import Nameplate from "../components/Nameplate";
import SiteFooter from "../components/SiteFooter";
import StatusBadge from "../components/StatusBadge";
import { API_BASE, getStoredUser, imageUrl, sessionFetch } from "../lib/api";
import { ownerAvailability } from "../lib/availability";
import { Button, Card } from "../components/UI";

function Productos() {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState(null);
  const [products, setProducts] = useState([]);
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
        `Eliminar "${name}" es permanente y no se puede deshacer. ¿Continuar?`,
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
    <div className="min-h-screen bg-paper text-ink">
      <Nameplate>
        <Link
          to="/panel"
          className="rounded-full px-3.5 py-2 text-sm font-medium text-ink/60 hover:bg-ink/5"
        >
          <ArrowLeft size={15} /> Panel
        </Link>
        <Link
          to="/productos/nuevo"
          className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-paper"
        >
          <Plus size={16} /> Agregar
        </Link>
      </Nameplate>
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-brand">
              {catalog?.name || "Catálogo"}
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold">
              Mis productos
            </h1>
            <p className="mt-2 text-sm text-ink-soft">
              Administra lo que aparece en tu catálogo público.
            </p>
          </div>
          {catalog && (
            <Link
              to={`/catalogo/${catalog.slug}`}
              target="_blank"
              className="inline-flex items-center gap-2 text-sm font-semibold text-ink/60 hover:text-ink"
            >
              Ver público <ExternalLink size={15} />
            </Link>
          )}
        </div>
        {message && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {message}
          </div>
        )}
        {loading ? (
          <p className="py-16 text-center text-sm text-ink/50">
            Cargando productos…
          </p>
        ) : products.length === 0 ? (
          <Card className="mt-8 p-10 text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
              <Plus />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold">
              Todavía no tienes productos
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-soft">
              Agrega el primero y aparecerá en tu catálogo público.
            </p>
            <Link
              to="/productos/nuevo"
              className="mt-6 inline-flex rounded-full bg-brand px-5 py-3 text-sm font-semibold text-paper"
            >
              Agregar producto
            </Link>
          </Card>
        ) : (
          <div className="mt-8 space-y-3">
            {products.map((p) => {
              const a = ownerAvailability(p);
              const cover = images[p.id]?.[0];
              return (
                <Card key={p.id} className="group p-3 sm:p-4">
                  <div className="flex items-center gap-4">
                    <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-ink/5 sm:size-24">
                      {cover ? (
                        <img
                          src={imageUrl(cover.url)}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="grid h-full place-items-center text-[10px] font-bold uppercase text-ink/30">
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
                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/55">
                        <span className="font-semibold text-ink">
                          ${p.price}
                        </span>
                        <span>{p.category}</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Link
                        to={`/productos/${p.id}/editar`}
                        className="grid size-10 place-items-center rounded-full text-ink/50 hover:bg-brand-soft hover:text-brand"
                        title="Editar"
                      >
                        <Edit3 size={17} />
                      </Link>
                      <button
                        onClick={() => del(p.id, p.name)}
                        className="grid size-10 place-items-center rounded-full text-ink/40 hover:bg-red-50 hover:text-red-600"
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
