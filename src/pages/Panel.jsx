import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ExternalLink,
  LogOut,
  PackagePlus,
  ShoppingBag,
  Store,
  Copy,
  Check,
} from "lucide-react";
import Nameplate from "../components/Nameplate";
import SiteFooter from "../components/SiteFooter";
import { API_BASE, getStoredUser, sessionFetch } from "../lib/api";
import { Button, Card, Field, Input } from "../components/UI";

function Panel() {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState(null);
  const [count, setCount] = useState(null);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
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
        setCatalog(d);
        if (d)
          return sessionFetch(`${API_BASE}/api/products/${d.id}`)
            .then((r) => (r.ok ? r.json() : []))
            .then((p) => setCount(p.length));
      })
      .catch(() => setMessage("No se pudo cargar tu catálogo."))
      .finally(() => setLoading(false));
  }, [navigate]);
  async function create(e) {
    e.preventDefault();
    setMessage("");
    setSaving(true);
    try {
      const r = await sessionFetch(`${API_BASE}/api/catalogs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const d = await r.json();
      if (!r.ok) {
        setMessage(d.detail || "No fue posible crear el catálogo.");
        return;
      }
      setCatalog(d);
      setCount(0);
      setName("");
    } catch {
      setMessage("No se pudo conectar con el servidor.");
    } finally {
      setSaving(false);
    }
  }
  async function logout() {
    try {
      const response = await sessionFetch(`${API_BASE}/api/logout`, {
        method: "POST",
      });
      if (!response.ok) throw new Error();
      localStorage.removeItem("user");
      navigate("/login");
    } catch {
      setMessage("No se pudo cerrar la sesión. Intenta de nuevo.");
    }
  }
  function copy() {
    navigator.clipboard?.writeText(
      `${window.location.origin}/catalogo/${catalog.slug}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }
  if (loading)
    return (
      <>
        <Nameplate />
        <main className="mx-auto max-w-6xl px-5 py-20 text-center text-sm text-ink/55">
          Cargando tu panel…
        </main>
      </>
    );
  return (
    <div className="min-h-screen bg-paper text-ink">
      <Nameplate>
        {catalog && (
          <Link
            to={`/catalogo/${catalog.slug}`}
            className="rounded-full px-4 py-2 text-sm font-medium text-ink/60 hover:bg-ink/5"
          >
            Ver catálogo
          </Link>
        )}
        <button
          onClick={logout}
          className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-ink/60 hover:bg-ink/5"
        >
          <LogOut size={15} /> Cerrar sesión
        </button>
      </Nameplate>
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-6">
        {!catalog ? (
          <div className="mx-auto max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.16em] text-brand">
              Primer paso
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold">
              Crea tu catálogo.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-ink-soft">
              Elige el nombre público con el que tus clientes te encontrarán.
              Después podrás agregar productos.
            </p>
            <Card className="mt-8 p-6 sm:p-8">
              <form onSubmit={create} className="space-y-5">
                <Field label="Nombre del catálogo">
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Tortillería Doña Lupe"
                    required
                  />
                </Field>
                {message && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {message}
                  </div>
                )}
                <Button type="submit" disabled={saving}>
                  {saving ? "Creando..." : "Crear catálogo"}
                </Button>
              </form>
            </Card>
          </div>
        ) : (
          <>
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.16em] text-brand">
                  Panel
                </p>
                <h1 className="mt-2 font-display text-4xl font-bold">
                  {catalog.name}
                </h1>
                <p className="mt-2 text-sm text-ink-soft">
                  Tu mostrador digital está listo.
                </p>
              </div>
              <LinkButton
                to={`/catalogo/${catalog.slug}`}
                target="_blank"
                variant="dark"
              >
                <ExternalLink size={16} /> Ver público
              </LinkButton>
            </div>
            {message && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {message}
              </div>
            )}
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-ink/45">
                    Estado
                  </span>
                  <Store size={18} className="text-brand" />
                </div>
                <p className="mt-4 font-display text-2xl font-bold">
                  {catalog.active === false ? "Inactivo" : "Activo"}
                </p>
              </Card>
              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-ink/45">
                    Productos
                  </span>
                  <ShoppingBag size={18} className="text-brand" />
                </div>
                <p className="mt-4 font-display text-2xl font-bold">
                  {count ?? "—"}
                </p>
              </Card>
              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-ink/45">
                    Enlace público
                  </span>
                  <button onClick={copy} className="text-ink/45 hover:text-ink">
                    {copied ? <Check size={17} /> : <Copy size={17} />}
                  </button>
                </div>
                <p className="mt-4 truncate text-sm font-semibold">
                  /{catalog.slug}
                </p>
              </Card>
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <Link
                to="/productos/nuevo"
                className="group rounded-2xl bg-brand p-6 text-paper shadow-lg shadow-brand/10 transition hover:-translate-y-1"
              >
                <PackagePlus size={22} />
                <h2 className="mt-8 font-display text-xl font-bold">
                  Agregar producto
                </h2>
                <p className="mt-2 text-sm text-paper/70">
                  Publica una nueva pieza en tu catálogo.
                </p>
                <span className="mt-6 inline-block text-xs font-bold">
                  Empezar →
                </span>
              </Link>
              <Link
                to="/productos"
                className="rounded-2xl border border-ink/10 bg-paper-soft p-6 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <ShoppingBag size={22} className="text-brand" />
                <h2 className="mt-8 font-display text-xl font-bold">
                  Mis productos
                </h2>
                <p className="mt-2 text-sm text-ink-soft">
                  Edita fotos, precios y disponibilidad.
                </p>
                <span className="mt-6 inline-block text-xs font-bold text-brand">
                  Administrar →
                </span>
              </Link>
              <Link
                to={`/catalogo/${catalog.slug}`}
                className="rounded-2xl border border-ink/10 bg-brand-soft/45 p-6 transition hover:-translate-y-1"
              >
                <Store size={22} className="text-brand" />
                <h2 className="mt-8 font-display text-xl font-bold">
                  Ver catálogo
                </h2>
                <p className="mt-2 text-sm text-ink-soft">
                  Mira exactamente lo que verán tus clientes.
                </p>
                <span className="mt-6 inline-block text-xs font-bold text-brand">
                  Abrir →
                </span>
              </Link>
            </div>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
function LinkButton({ to, children, ...props }) {
  return (
    <Link
      to={to}
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${props.className || ""}`}
    >
      {children}
    </Link>
  );
}
export default Panel;
