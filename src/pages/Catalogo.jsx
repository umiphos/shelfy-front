import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Search, SlidersHorizontal, Star, Store } from "lucide-react";
import Nameplate from "../components/Nameplate";
import { Input } from "../components/UI";
import SiteFooter from "../components/SiteFooter";
import StatusBadge from "../components/StatusBadge";
import { API_BASE, DEMO_CATALOG_SLUG, imageUrl, productPath } from "../lib/api";
import { featuredProducts } from "../lib/featured";
import { publicAvailability } from "../lib/availability";

function Filters({ options, selected, onSelect }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {[[null, "Todos"], ...options].map(([id, name]) => (
        <button
          key={id ?? "all"}
          aria-pressed={selected === id}
          onClick={() => onSelect(id)}
          className="shrink-0 rounded-full border border-border-subtle bg-surface px-4 py-2 text-xs font-bold text-text-muted transition hover:border-border-hover aria-pressed:border-0 aria-pressed:bg-primary aria-pressed:text-on-primary"
        >
          {name}
        </button>
      ))}
    </div>
  );
}

function Catalogo() {
  const { slug } = useParams();
  const [catalog, setCatalog] = useState(null);
  const [products, setProducts] = useState([]);
  const [images, setImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState(null);
  const [subcategory, setSubcategory] = useState(null);
  function chooseCategory(id) {
    setCategory(id);
    setSubcategory(null);
  }
  const [query, setQuery] = useState("");
  useEffect(() => {
    (async () => {
      try {
        const cr = await fetch(
          `${API_BASE}/api/catalogs/public/${encodeURIComponent(slug)}`,
        );
        if (!cr.ok) {
          setMessage("No encontramos este catálogo. Revisa el enlace.");
          return;
        }
        const c = await cr.json();
        if (!c) {
          setMessage("No encontramos este catálogo. Revisa el enlace.");
          return;
        }
        setCatalog(c);
        const pr = await fetch(
          `${API_BASE}/api/products/public/${encodeURIComponent(c.slug)}`,
        );
        if (!pr.ok) {
          setMessage("No se pudieron cargar los productos.");
          return;
        }
        const ps = await pr.json();
        chooseCategory(null);
        setProducts(ps);
        const map = {};
        await Promise.all(
          ps.map(async (p) => {
            const r = await fetch(`${API_BASE}/api/products/${p.id}/images`);
            if (r.ok) map[p.id] = await r.json();
          }),
        );
        setImages(map);
      } catch {
        setMessage("No se pudo cargar el catálogo.");
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);
  const cats = new Map();
  const subs = new Map();
  for (const p of products) {
    if (p.category) cats.set(p.category_id, p.category);
    if (category !== null && p.category_id === category && p.subcategory) {
      subs.set(p.subcategory_id, p.subcategory);
    }
  }
  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          (category === null || p.category_id === category) &&
          (subcategory === null || p.subcategory_id === subcategory) &&
          (!query || p.name.toLowerCase().includes(query.toLowerCase())),
      ),
    [products, category, subcategory, query],
  );
  const { selected, limit } = featuredProducts(products);
  const featured = category === null && subcategory === null && !query
    ? selected.slice(0, limit).filter((p) => publicAvailability(p).variant !== "soldout")
    : [];

  function renderProduct(p) {
    const a = publicAvailability(p);
    const cover = images[p.id]?.[0];
    return (
      <Link
        to={productPath(catalog.slug, p.id)}
        key={p.id}
        className="group overflow-hidden rounded-2xl border border-border-subtle bg-surface transition hover:-translate-y-1 hover:border-border-hover hover:shadow-xl hover:shadow-text/8"
      >
        <div className="relative aspect-square overflow-hidden bg-text/5">
          {cover ? (
            <img
              src={imageUrl(cover.url)}
              alt={p.name}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="grid h-full place-items-center text-xs font-bold uppercase text-text-muted">
              Sin foto
            </div>
          )}
          {a.variant !== "available" && (
            <StatusBadge
              label={a.label}
              variant={a.variant}
              className="absolute bottom-3 right-3"
            />
          )}
        </div>
        <div className="p-4">
          <p className="line-clamp-2 min-h-10 font-display text-sm font-bold leading-5 sm:text-base">
            {p.name}
          </p>
          <div className="mt-3 flex items-end justify-between gap-2">
            <span className="font-display text-lg font-bold">
              ${p.price}
            </span>
            <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-text-muted">
              {p.subcategory || p.category}
            </span>
          </div>
        </div>
      </Link>
    );
  }

  if (loading)
    return (
      <>
        <Nameplate />
        <main className="mx-auto max-w-6xl px-5 py-20 text-center text-sm text-text-muted">
          Abriendo el catálogo…
        </main>
      </>
    );
  if (message)
    return (
      <>
        <Nameplate />
        <main className="mx-auto max-w-6xl px-5 py-20">
          <div className="rounded-3xl border border-border-subtle bg-surface p-10 text-center">
            <h2 className="font-display text-2xl font-bold">{message}</h2>
          </div>
        </main>
      </>
    );
  return (
    <div className="min-h-screen bg-background text-text">
      <Nameplate />
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-6">
        <section className="rounded-[28px] bg-secondary p-7 text-on-secondary sm:p-10">
          <div className="flex items-start justify-between gap-5">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-on-secondary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[.15em] text-on-secondary/70">
                <Store size={13} /> Catálogo
              </span>
              <h1 className="mt-5 font-display text-4xl font-bold leading-tight sm:text-5xl">
                {catalog.name}
              </h1>
              <p className="mt-3 text-sm text-on-secondary/60">
                {products.length}{" "}
                {products.length === 1 ? "producto" : "productos"} en el catálogo.
              </p>
              {catalog.slug === DEMO_CATALOG_SLUG && (
                <p className="mt-2 text-sm text-on-secondary/80">
                  Explora este catálogo de ejemplo. Los productos y precios son ficticios.
                </p>
              )}
            </div>
          </div>
        </section>
        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 space-y-2">
            <Filters options={cats} selected={category} onSelect={chooseCategory} />
            {subs.size > 0 && (
              <Filters options={subs} selected={subcategory} onSelect={setSubcategory} />
            )}
          </div>
          <label className="relative block lg:w-64">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"
            />
            <Input
              aria-label="Buscar producto"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar producto"
              className="rounded-full py-2.5 pl-10"
            />
          </label>
        </div>
        {featured.length > 0 && (
          <>
            <section className="mt-7 rounded-2xl bg-primary/5 py-4" aria-label="Productos destacados">
              <h2 className="mb-3 flex items-center gap-2 px-3 font-display text-xl font-bold">
                <Star size={19} className="text-primary" fill="currentColor" aria-hidden="true" />
                Productos destacados
              </h2>
              <div className="grid auto-cols-[calc((100%_-_0.75rem)/2)] grid-flow-col gap-3 overflow-x-auto py-2 sm:auto-cols-[calc((100%_-_1.5rem)/3)] lg:auto-cols-auto lg:grid-flow-row lg:grid-cols-4 lg:gap-5">
                {featured.map(renderProduct)}
              </div>
            </section>
            <h2 className="mt-7 font-display text-xl font-bold">Todos los productos</h2>
          </>
        )}
        {filtered.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-border-subtle bg-surface p-12 text-center">
            <SlidersHorizontal className="mx-auto text-text-muted" />
            <h2 className="mt-4 font-display text-xl font-bold">
              {products.length ? "No encontramos coincidencias" : "Aún no hay productos publicados"}
            </h2>
            <p className="mt-2 text-sm text-text-muted">
              {products.length
                ? "Prueba con otro nombre o cambia los filtros."
                : "Guarda este enlace para volver a consultar el catálogo."}
            </p>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {filtered.map(renderProduct)}
          </div>
        )}
      </main>
      <SiteFooter note={`precioinbox.com/catalogo/${catalog.slug}`} />
    </div>
  );
}
export default Catalogo;
