import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, MessageCircle, Share2, Truck } from "lucide-react";
import Nameplate from "../components/Nameplate";
import { Button, LinkButton } from "../components/UI";
import SiteFooter from "../components/SiteFooter";
import StatusBadge from "../components/StatusBadge";
import { API_BASE, imageUrl, productPath } from "../lib/api";
import { publicAvailability } from "../lib/availability";
import { whatsappOrderLink } from "../lib/whatsapp";

function Producto() {
  const { slug, productId } = useParams();
  return (
    <ProductDetail
      key={productPath(slug, productId)}
      slug={slug}
      productId={productId}
    />
  );
}

function ProductDetail({ slug, productId }) {
  const [product, setProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [active, setActive] = useState(0);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [shared, setShared] = useState(false);
  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(
          `${API_BASE}/api/products/public/${encodeURIComponent(slug)}/${encodeURIComponent(productId)}`,
        );
        if (!r.ok) {
          setMessage("No se encontró el producto.");
          return;
        }
        const p = await r.json();
        setProduct(p);
        const [ir, cr] = await Promise.all([
          fetch(`${API_BASE}/api/products/${p.id}/images`),
          fetch(`${API_BASE}/api/categories`),
        ]);
        if (ir.ok) setImages(await ir.json());
        if (cr.ok) setCategories(await cr.json());
      } catch {
        setMessage("No se pudo cargar el producto.");
      } finally {
        setLoading(false);
      }
    })();
  }, [slug, productId]);
  async function share() {
    const url = new URL(productPath(slug, product.id), window.location.origin)
      .href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShared(true);
      setTimeout(() => setShared(false), 1800);
    } catch {
      return;
    }
  }
  if (loading)
    return (
      <>
        <Nameplate />
        <main className="mx-auto max-w-6xl px-5 py-20 text-center text-sm text-text-muted">
          Cargando producto…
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
            <LinkButton
              to={`/catalogo/${encodeURIComponent(slug)}`}
              variant="dark"
              className="mt-5 py-3"
            >
              Volver
            </LinkButton>
          </div>
        </main>
      </>
    );
  if (!product) return null;
  const a = publicAvailability(product);
  const category =
    categories.find((c) => c.id === product.category_id)?.name ||
    "General / Otros";
  const main = images[active] || images[0];
  return (
    <div className="min-h-screen bg-background text-text">
      <Nameplate />
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-6">
        <Link
          to={`/catalogo/${encodeURIComponent(slug)}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-text-muted hover:text-text"
        >
          <ArrowLeft size={16} /> Volver al catálogo
        </Link>
        <div className="mt-7 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <section className="lg:col-span-7">
            <div className="overflow-hidden rounded-[28px] border border-border-subtle bg-surface shadow-sm">
              <div className="aspect-square sm:aspect-[4/3]">
                {main ? (
                  <img
                    src={imageUrl(main.url)}
                    alt={product.name}
                    className="h-full w-full object-contain object-center"
                  />
                ) : (
                  <div className="grid h-full place-items-center text-sm font-semibold text-text-muted">
                    Sin foto
                  </div>
                )}
              </div>
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={img.id}
                    aria-label={`Ver imagen ${i + 1}`}
                    aria-pressed={i === active}
                    onClick={() => setActive(i)}
                    className={`size-20 shrink-0 overflow-hidden rounded-xl border-2 ${i === active ? "border-primary" : "border-transparent"}`}
                  >
                    <img
                      src={imageUrl(img.url)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>
          <section className="lg:col-span-5 lg:py-4">
            <p className="text-xs font-bold uppercase tracking-[.16em] text-primary">
              {category}
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl">
              {product.name}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="font-display text-3xl font-bold">
                ${product.price}
              </span>
              <StatusBadge label={a.label} variant={a.variant} />
            </div>
            {product.description && (
              <p className="mt-6 text-[15px] leading-7 text-text-muted">
                {product.description}
              </p>
            )}
            {(product.characteristics ||
              product.color ||
              product.size ||
              product.shipping) && (
              <div className="mt-7 divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-surface">
                {product.characteristics && (
                  <div className="p-4">
                    <span className="text-xs font-bold uppercase tracking-wide text-text-muted">
                      Características
                    </span>
                    <p className="mt-1 text-sm">{product.characteristics}</p>
                  </div>
                )}
                {product.color && (
                  <div className="p-4">
                    <span className="text-xs font-bold uppercase tracking-wide text-text-muted">
                      Color
                    </span>
                    <p className="mt-1 text-sm">{product.color}</p>
                  </div>
                )}
                {product.size && (
                  <div className="p-4">
                    <span className="text-xs font-bold uppercase tracking-wide text-text-muted">
                      Talla
                    </span>
                    <p className="mt-1 text-sm">{product.size}</p>
                  </div>
                )}
                {product.shipping && (
                  <div className="flex gap-3 p-4">
                    <Truck size={18} className="text-primary" />
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wide text-text-muted">
                        Entrega
                      </span>
                      <p className="mt-1 text-sm">A domicilio disponible</p>
                    </div>
                  </div>
                )}
              </div>
            )}
            <div className="mt-7 space-y-3">
              {product.whatsapp && (
                <LinkButton
                  variant="whatsapp"
                  href={whatsappOrderLink(product.whatsapp, product.name)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full py-3.5 font-bold shadow-lg shadow-whatsapp-shadow/10"
                >
                  <MessageCircle size={18} /> Pedir por WhatsApp
                </LinkButton>
              )}
              <Button
                variant="outline"
                onClick={share}
                className="flex w-full py-3.5"
              >
                {shared ? <Check size={17} /> : <Share2 size={17} />}{" "}
                {shared ? "Enlace copiado" : "Compartir producto"}
              </Button>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
export default Producto;
