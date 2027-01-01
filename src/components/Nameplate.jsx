import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { getStoredUser } from "../lib/api";
import { useState } from "react";

function Nameplate({ children, catalog }) {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const user = getStoredUser();
  const path = location.pathname;
  const links = [["/", "Inicio"]];
  if (user) {
    links.push(["/panel", "Mi panel"]);
    if (catalog || path.startsWith("/productos")) {
      links.push(["/productos", "Mis productos"]);
    }
    if (catalog?.slug) {
      links.push([`/catalogo/${encodeURIComponent(catalog.slug)}`, "Ver catálogo público"]);
    }
  } else {
    links.push(["/login", "Iniciar sesión"], ["/registro", "Crear mi catálogo"]);
  }
  const menu = (
    <>
      {links.map(([to, label]) => to !== path && (
        <Link
          key={to}
          to={to}
          onClick={() => setOpen(false)}
          className="rounded-xl px-3 py-3 text-sm font-semibold hover:bg-text/5"
        >
          {label}
        </Link>
      ))}
      {children}
    </>
  );
  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5"
          onClick={() => setOpen(false)}
        >
          <span className="grid size-8 place-items-center rounded-lg bg-primary font-display text-sm font-bold text-on-primary shadow-sm">
            P
          </span>
          <span className="font-display text-[15px] font-bold tracking-tight">
            PrecioInbox
          </span>
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {menu}
        </nav>
        <button
          type="button"
          className="grid size-10 place-items-center rounded-full border border-border-subtle lg:hidden"
          onClick={() => setOpen(!open)}
          aria-controls="mobile-menu"
          aria-expanded={open}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
        >
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>
      <nav
        id="mobile-menu"
        aria-label="Principal"
        hidden={!open}
        className="max-h-[75dvh] overflow-auto border-t border-border-subtle bg-background px-5 py-3 lg:hidden"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-1">
          {menu}
        </div>
      </nav>
    </header>
  );
}
export default Nameplate;
