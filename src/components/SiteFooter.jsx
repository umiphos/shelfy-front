import { Link } from "react-router-dom";

function SiteFooter({ note }) {
  return (
    <footer className="mt-16 border-t border-border-subtle bg-surface">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 text-sm leading-6 text-text-muted sm:px-6 md:grid-cols-[1fr_auto] md:items-center">
        <div className="min-w-0">
          <Link to="/" className="font-display text-lg font-bold text-text hover:underline">
            PrecioInbox
          </Link>
          <p className="mt-2 max-w-lg">
            Desde Colima, conectamos a quienes hacen y venden con quienes
            disfrutan descubrir y recomendar sus productos.
          </p>
          {note && <p className="mt-2 break-words">{note}</p>}
        </div>
        <div className="border-t border-border-subtle pt-4 md:border-l md:border-t-0 md:pl-8 md:pt-0">
          <p className="font-semibold text-text">Hecho en Colima</p>
          <p>Creado por UMIPHOS</p>
        </div>
      </div>
    </footer>
  );
}
export default SiteFooter;
