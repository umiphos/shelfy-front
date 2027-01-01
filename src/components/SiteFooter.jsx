import { Link } from "react-router-dom";
import umiphos from "../assets/umiphos.gif";
import hechoEnColima from "../assets/hecho-en-colima.png";

function SiteFooter({ note, showOrigin = false }) {
  return (
    <footer className="mt-16 border-t border-border-subtle bg-surface">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 text-sm leading-6 text-text-muted sm:px-6 md:grid-cols-[1fr_auto] md:items-center">
        <div className="min-w-0">
          <Link
            to="/"
            className="font-display text-lg font-bold text-text hover:underline"
          >
            PrecioInbox
          </Link>
          <p className="mt-2 max-w-lg">
            Desde Colima, conectamos a quienes hacen y venden con quienes
            disfrutan descubrir y recomendar sus productos.
          </p>
          <p className="mt-2 font-semibold text-text">
            PrecioInbox es un producto de UMIPHOS.
          </p>
          {note && <p className="mt-2 break-words">{note}</p>}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-5 border-t border-border-subtle pt-5 md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <div className="text-center">
            <p className="mb-2 font-semibold text-text">Hecho por UMIPHOS</p>
            <div className="grid h-24 w-36 place-content-center overflow-hidden rounded-xl">
              <img
                src={umiphos}
                alt=""
                width="827"
                height="827"
                className="w-64 max-w-none"
                loading="lazy"
              />
            </div>
          </div>
          {showOrigin && (
            <div className="rounded-xl bg-white p-4">
              <img
                src={hechoEnColima}
                alt="Hecho en Colima"
                width="945"
                height="591"
                className="h-auto w-40"
                loading="lazy"
              />
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
export default SiteFooter;
