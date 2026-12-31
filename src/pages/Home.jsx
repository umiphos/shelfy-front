import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  MessageCircle,
  Package,
  Smartphone,
  Zap,
} from "lucide-react";
import Nameplate from "../components/Nameplate";
import { LinkButton } from "../components/UI";
import SiteFooter from "../components/SiteFooter";
import OrderDemo from "../components/OrderDemo";
import { getStoredUser } from "../lib/api";

const benefits = [
  [
    "01",
    "Precios en vivo",
    "Cambia un precio y se actualiza al instante en todo tu catálogo. Sin capturas, sin PDFs viejos.",
  ],
  [
    "02",
    "Disponibilidad clara",
    "Tus clientes ven si hay piezas disponibles antes de escribirte.",
  ],
  [
    "03",
    "Pedido en un toque",
    "Cada producto puede abrir WhatsApp con el mensaje listo para confirmar.",
  ],
  [
    "04",
    "Sin apps para el cliente",
    "Un enlace que abre en el navegador. Nada que descargar.",
  ],
];
function Home() {
  const user = getStoredUser();
  return (
    <div className="min-h-screen bg-background text-text">
      <Nameplate>
        {user ? (
          <Link to="/panel">Mi catálogo</Link>
        ) : (
          <>
            <Link to="/login">Iniciar sesión</Link>
            <Link to="/registro">Crear mi catálogo</Link>
          </>
        )}
      </Nameplate>
      <main className="mx-auto max-w-6xl px-5 sm:px-6">
        <section className="grid items-center gap-12 py-14 md:grid-cols-12 md:py-20">
          <div className="rise md:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[.15em] text-primary">
              <span className="size-1.5 rounded-full bg-primary" /> Catálogo vivo
            </span>
            <h1 className="mt-5 max-w-[18ch] font-display text-[2.65rem] font-bold leading-[1.06] tracking-tight sm:text-5xl">
              Tu catálogo, siempre a la mano de tus clientes.
            </h1>
            <p className="mt-5 max-w-[43ch] text-[15px] leading-7 text-text-muted">
              Muestra cada producto con su precio, disponibilidad y un solo
              toque para pedir por WhatsApp. Sin apps que instalar ni fricción
              para tu cliente.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <LinkButton
                to="/registro"
                size="lg"
                className="font-bold shadow-lg shadow-primary/15"
              >
                Crear mi catálogo <ArrowRight size={16} />
              </LinkButton>
              <LinkButton
                href="/catalogo/dummy"
                size="lg"
                variant="outline"
              >
                Ver catálogo de ejemplo
              </LinkButton>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-4 gap-y-2 text-xs text-text-muted">
              <span>✓ Precios al día</span>
              <span>✓ WhatsApp</span>
              <span>✓ Listo en minutos</span>
            </div>
          </div>
          <div
            className="rise md:col-span-6"
            style={{ animationDelay: "140ms" }}
          >
            <OrderDemo />
          </div>
        </section>
        <section className="border-t border-border-subtle py-16">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-primary">
            Por qué Precio Inbox
          </p>
          <h2 className="mt-2 max-w-xl font-display text-2xl font-bold sm:text-3xl">
            Todo lo que tu mostrador necesita, en un solo lugar.
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map(([n, t, b]) => (
              <article
                key={n}
                className="rounded-2xl border border-border-subtle bg-surface p-6 transition hover:-translate-y-1 hover:border-border-hover hover:shadow-lg hover:shadow-text/5"
              >
                <span className="text-xs font-bold text-primary">{n}</span>
                <h3 className="mt-3 font-display text-lg font-bold">{t}</h3>
                <p className="mt-2 text-sm leading-6 text-text-muted">{b}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="pb-16">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl bg-secondary p-7 text-on-secondary md:col-span-2">
              <span className="grid size-10 place-items-center rounded-xl bg-primary text-on-primary">
                <Package size={20} />
              </span>
              <h2 className="mt-7 max-w-lg font-display text-2xl font-bold">
                Un enlace. Todos tus productos.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-on-secondary/65">
                Actualiza tu catálogo desde tu panel y comparte siempre el mismo
                enlace con tus clientes.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold text-on-secondary/75">
                <span className="flex items-center gap-1.5">
                  <Check size={14} className="text-primary" /> Fotos
                </span>
                <span className="flex items-center gap-1.5">
                  <Check size={14} className="text-primary" /> Precio
                </span>
                <span className="flex items-center gap-1.5">
                  <Check size={14} className="text-primary" /> Existencias
                </span>
              </div>
            </div>
            <div className="rounded-3xl border border-border-subtle bg-primary/10 p-7">
              <MessageCircle className="text-primary" />
              <h3 className="mt-6 font-display text-xl font-bold">
                Directo a WhatsApp
              </h3>
              <p className="mt-2 text-sm leading-6 text-text-muted">
                Tu cliente no necesita aprender nada nuevo. Toca, pregunta y
                listo.
              </p>
            </div>
          </div>
        </section>
        <section className="rounded-3xl bg-secondary px-6 py-12 text-center sm:px-8">
          <h2 className="mx-auto max-w-[23ch] font-display text-2xl font-bold text-on-secondary sm:text-3xl">
            Abre tu mostrador digital hoy mismo.
          </h2>
          <p className="mx-auto mt-3 max-w-[46ch] text-sm leading-6 text-on-secondary/65">
            Crea tu catálogo en minutos y empieza a recibir pedidos por
            WhatsApp.
          </p>
          <LinkButton
            to="/registro"
            size="lg"
            className="mt-7 font-bold"
          >
            <Zap size={16} /> Crear mi catálogo
          </LinkButton>
        </section>
      </main>
      <SiteFooter note="Catálogo digital por WhatsApp" />
    </div>
  );
}
export default Home;
