import Nameplate from "../components/Nameplate";
import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import SiteFooter from "../components/SiteFooter";
import { API_BASE } from "../lib/api";
import {
  Button,
  Card,
  ErrorMessage,
  Field,
  Input,
  LinkButton,
} from "../components/UI";

const SHOW_ALPHA_NOTICE = import.meta.env.VITE_SHOW_ALPHA_NOTICE !== "false";

function Registro() {
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setMessage("");
    setSaving(true);
    const fd = new FormData(e.target);
    try {
      const r = await fetch(`${API_BASE}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: fd.get("email"),
          password: fd.get("password"),
        }),
      });
      const d = await r.json();
      if (!r.ok) {
        setMessage(d.detail || "No fue posible crear la cuenta.");
        return;
      }
      setSuccess(true);
      e.target.reset();
    } catch {
      setMessage("No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="min-h-screen bg-background text-text">
      <Nameplate />
      <main className="mx-auto grid max-w-5xl gap-10 px-5 pb-16 pt-6 sm:px-6 lg:grid-cols-5 lg:items-center">
        <section className="lg:col-span-2">
          <span className="grid size-12 place-items-center rounded-2xl bg-primary text-on-primary">
            <Mail />
          </span>
          <p className="mt-6 text-xs font-bold uppercase tracking-[.16em] text-primary">
            Comunidad PrecioInbox
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold leading-tight">
            Dale un espacio a lo que haces.
          </h1>
          <p className="mt-4 text-sm leading-6 text-text-muted">
            Crea tu cuenta y confirma tu correo. Después podrás armar tu
            catálogo y compartirlo con tus clientes.
          </p>
          <div className="mt-7 space-y-3 text-sm text-text-muted">
            <div className="flex gap-3">
              <CheckCircle2 className="mt-0.5 shrink-0 text-primary" size={17} />
              <span>Un enlace para compartir tu catálogo.</span>
            </div>
            <div className="flex gap-3">
              <CheckCircle2 className="mt-0.5 shrink-0 text-primary" size={17} />
              <span>Precios y disponibilidad visibles.</span>
            </div>
            <div className="flex gap-3">
              <CheckCircle2 className="mt-0.5 shrink-0 text-primary" size={17} />
              <span>Contacto directo por WhatsApp.</span>
            </div>
          </div>
        </section>
        <Card className="p-6 sm:p-8 lg:col-span-3">
          {success ? (
            <div className="py-8 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-success/25 text-text">
                <ShieldCheck />
              </span>
              <h2 className="mt-5 font-display text-2xl font-bold">
                Revisa tu correo
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-text-muted">
                Abre el enlace que te enviamos por correo para confirmar tu
                cuenta. Después inicia sesión para crear tu catálogo.
              </p>
              <LinkButton to="/login" variant="dark" className="mt-7 py-3">
                Iniciar sesión
              </LinkButton>
            </div>
          ) : (
            <>
              <h2 className="font-display text-2xl font-bold">Crear cuenta</h2>
              <p className="mt-2 text-sm text-text-muted">
                Solo necesitas un correo y una contraseña.
              </p>
              <form className="mt-7 space-y-5" onSubmit={submit}>
                <Field label="Correo electrónico">
                  <Input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                  />
                </Field>
                <Field label="Contraseña" hint="Mínimo 5 caracteres.">
                  <Input
                    name="password"
                    type="password"
                    minLength="5"
                    autoComplete="new-password"
                    required
                  />
                </Field>
                {SHOW_ALPHA_NOTICE && (
                  <section className="space-y-3 rounded-2xl border border-primary/25 bg-primary/5 p-4 text-sm leading-6">
                    <h3 className="font-display text-base font-bold">
                      ¡Estamos construyendo PrecioInbox! 🛠️
                    </h3>
                    <p>
                      Actualmente nos encontramos en una etapa Alpha de pruebas.
                      Puedes registrarte y explorar la plataforma, pero durante
                      este periodo podrían presentarse errores, interrupciones o
                      pérdida de información.
                    </p>
                    <p>
                      Por el momento, no podemos garantizar la conservación ni la
                      integridad de tus datos. Te recomendamos mantener un
                      respaldo de la información y fotografías de tus productos.
                    </p>
                    <p>Gracias por ser parte de nuestros primeros pasos. 💛</p>
                    <label className="flex cursor-pointer items-start gap-3 border-t border-primary/25 pt-3 font-semibold">
                      <input
                        type="checkbox"
                        autoComplete="off"
                        required
                        className="mt-1 size-4 shrink-0 accent-primary"
                      />
                      <span>
                        Entiendo que PrecioInbox está en etapa Alpha y que mi
                        información podría modificarse o perderse durante las
                        pruebas.
                      </span>
                    </label>
                  </section>
                )}
                {message && <ErrorMessage>{message}</ErrorMessage>}
                <Button type="submit" className="w-full" disabled={saving}>
                  {saving ? "Creando cuenta..." : "Crear cuenta"}
                </Button>
              </form>
              <p className="mt-6 text-center text-sm text-text-muted">
                ¿Ya tienes una cuenta?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-primary hover:underline"
                >
                  Inicia sesión
                </Link>
              </p>
            </>
          )}
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}
export default Registro;
