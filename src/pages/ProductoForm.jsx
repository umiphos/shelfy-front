import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ImagePlus, X, Upload } from "lucide-react";
import Nameplate from "../components/Nameplate";
import SiteFooter from "../components/SiteFooter";
import { API_BASE, getStoredUser, imageUrl, sessionFetch } from "../lib/api";
import { Button, Card, Field, Input, Select, Textarea } from "../components/UI";

const initial = {
  name: "",
  price: "",
  category_id: "",
  quantity: "",
  status: "available",
  description: "",
  characteristics: "",
  color: "",
  size: "",
  shipping: false,
  whatsapp: "",
};
function ProductoForm() {
  const navigate = useNavigate();
  const { productId } = useParams();
  const editing = Boolean(productId);
  const [catalog, setCatalog] = useState(null);
  const [form, setForm] = useState(initial);
  const [categories, setCategories] = useState([]);
  const [existing, setExisting] = useState([]);
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState("");
  const [imageMessage, setImageMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    const u = getStoredUser();
    if (!u) {
      navigate("/login");
      return;
    }
    Promise.all([
      fetch(`${API_BASE}/api/categories`).then((r) => r.json()),
      sessionFetch(`${API_BASE}/api/catalogs/${u.id}`).then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      }),
    ])
      .then(async ([cats, cat]) => {
        setCategories(cats || []);
        if (!cat) {
          navigate("/panel");
          return;
        }
        if (editing) {
          const response = await sessionFetch(
            `${API_BASE}/api/products/item/${productId}`,
          );
          if (!response.ok) throw new Error();
          const p = await response.json();
          setForm({
            name: p.name || "",
            price: p.price ?? "",
            category_id: p.category_id ?? "",
            quantity: p.quantity ?? "",
            status: p.status || "available",
            description: p.description || "",
            characteristics: p.characteristics || "",
            color: p.color || "",
            size: p.size || "",
            shipping: Boolean(p.shipping),
            whatsapp: p.whatsapp || "",
          });
          const imgs = await sessionFetch(
            `${API_BASE}/api/products/${productId}/images`,
          ).then((r) => r.json());
          setExisting(imgs || []);
        }
        setCatalog(cat);
      })
      .catch(() => setMessage("No se pudo cargar la información."))
      .finally(() => setLoading(false));
  }, [navigate, editing, productId]);
  function change(e) {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  }
  function selectFiles(e) {
    const selected = Array.from(e.target.files || []);
    e.target.value = "";
    if (existing.length + files.length + selected.length > 5) {
      setImageMessage("El producto puede tener máximo 5 imágenes.");
      return;
    }
    const tooBig = selected.find((f) => f.size > 2 * 1024 * 1024);
    if (tooBig) {
      setImageMessage(`La imagen "${tooBig.name}" supera 2 MB.`);
      return;
    }
    setImageMessage("");
    setFiles((f) => [...f, ...selected]);
  }
  function removeSelected(index) {
    setFiles((current) => current.filter((_, i) => i !== index));
    setImageMessage("");
  }
  async function removeExisting(id) {
    const r = await sessionFetch(`${API_BASE}/api/products/images/${id}`, {
      method: "DELETE",
    });
    if (r.ok) setExisting((x) => x.filter((i) => i.id !== id));
    else setImageMessage("No se pudo eliminar la imagen.");
  }
  async function submit(e) {
    e.preventDefault();
    setMessage("");
    if (!catalog) return;
    if (!editing && existing.length + files.length === 0) {
      setImageMessage("Agrega al menos una imagen antes de publicar.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        catalog_id: catalog.id,
        name: form.name,
        price: Number(form.price),
        category_id: Number(form.category_id),
        quantity: Number(form.quantity),
        status: form.status,
        description: form.description || null,
        characteristics: form.characteristics || null,
        color: form.color || null,
        size: form.size || null,
        shipping: form.shipping,
        whatsapp: form.whatsapp || null,
      };
      const r = await sessionFetch(
        editing
          ? `${API_BASE}/api/products/${productId}`
          : `${API_BASE}/api/products`,
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const d = await r.json();
      if (!r.ok) {
        setMessage(d.detail || "No se pudo guardar el producto.");
        return;
      }
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const ir = await sessionFetch(
          `${API_BASE}/api/products/${d.id}/images`,
          {
            method: "POST",
            body: fd,
          },
        );
        if (!ir.ok) {
          const idata = await ir.json();
          setMessage(idata.detail || "No se pudo subir una de las imágenes.");
          return;
        }
      }
      navigate("/productos");
    } catch {
      setMessage("No se pudo conectar con el servidor.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="min-h-screen bg-paper text-ink">
      <Nameplate>
        <Link
          to="/productos"
          className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-ink/60 hover:bg-ink/5"
        >
          <ArrowLeft size={15} /> Mis productos
        </Link>
      </Nameplate>
      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.16em] text-brand">
            {editing ? "Editar producto" : "Nuevo producto"}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold">
            {editing ? "Edita tu producto" : "Agrega un producto"}
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            La foto y el nombre son lo primero que verá tu cliente.
          </p>
        </div>
        {loading ? (
          <p className="py-16 text-center text-sm text-ink/50">Cargando…</p>
        ) : !catalog ? (
          <p role="alert" className="py-16 text-center text-sm text-red-700">
            {message}
          </p>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-5">
            <Card className="p-6 sm:p-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field label="Nombre">
                    <Input
                      name="name"
                      value={form.name}
                      onChange={change}
                      required
                      placeholder="Ej. Caja de galletas artesanales"
                    />
                  </Field>
                </div>
                <Field label="Precio">
                  <Input
                    name="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={change}
                    required
                  />
                </Field>
                <Field label="Cantidad">
                  <Input
                    name="quantity"
                    type="number"
                    min="1"
                    step="1"
                    value={form.quantity}
                    onChange={change}
                    required
                  />
                </Field>
                <Field label="Categoría">
                  <Select
                    name="category_id"
                    value={form.category_id}
                    onChange={change}
                    required
                  >
                    <option value="">Selecciona una categoría</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Estado">
                  <Select name="status" value={form.status} onChange={change}>
                    <option value="available">Disponible</option>
                    <option value="sold_out">Agotado</option>
                    <option value="hidden">Oculto</option>
                  </Select>
                </Field>
              </div>
            </Card>
            <Card className="p-6 sm:p-8">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold">
                    Información adicional
                  </h2>
                  <p className="mt-1 text-xs text-ink/50">
                    Todo excepto el nombre es opcional.
                  </p>
                </div>
              </div>
              <div className="mt-6 space-y-5">
                <Field label="Descripción">
                  <Textarea
                    name="description"
                    value={form.description}
                    onChange={change}
                    placeholder="Cuéntale a tu cliente qué hace especial este producto."
                  />
                </Field>
                <Field label="Características">
                  <Textarea
                    name="characteristics"
                    value={form.characteristics}
                    onChange={change}
                  />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Color">
                    <Input name="color" value={form.color} onChange={change} />
                  </Field>
                  <Field label="Talla">
                    <Input name="size" value={form.size} onChange={change} />
                  </Field>
                </div>
                <Field label="WhatsApp de contacto" hint="Ej. 3121234567">
                  <Input
                    name="whatsapp"
                    type="tel"
                    value={form.whatsapp}
                    onChange={change}
                    placeholder="3121234567"
                  />
                </Field>
                <label className="flex items-center gap-3 rounded-xl border border-ink/10 bg-paper p-4 text-sm font-semibold">
                  <input
                    name="shipping"
                    type="checkbox"
                    checked={form.shipping}
                    onChange={change}
                    className="size-4 accent-[#F15A24]"
                  />{" "}
                  Permite entrega a domicilio
                </label>
              </div>
            </Card>
            <Card className="p-6 sm:p-8">
              <div>
                <h2 className="font-display text-xl font-bold">Fotos</h2>
                <p className="mt-1 text-xs text-ink/50">
                  Hasta 5 imágenes, máximo 2 MB cada una. La primera es la
                  principal.
                </p>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
                {existing.map((img, i) => (
                  <div
                    key={img.id}
                    className="group relative aspect-square overflow-hidden rounded-2xl border border-ink/10 bg-ink/5"
                  >
                    <img
                      src={imageUrl(img.url)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeExisting(img.id)}
                      className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 text-red-600 shadow"
                    >
                      <X size={15} />
                    </button>
                    {i === 0 && (
                      <span className="absolute bottom-2 left-2 rounded-full bg-ink px-2 py-1 text-[9px] font-bold text-paper">
                        PRINCIPAL
                      </span>
                    )}
                  </div>
                ))}
                {files.map((file, i) => (
                  <div
                    key={`${file.name}-${i}`}
                    className="relative aspect-square overflow-hidden rounded-2xl border border-brand/30 bg-brand-soft"
                  >
                    <div className="grid h-full place-items-center px-2 pb-2 pt-10 text-center text-xs font-semibold text-brand">
                      <span
                        className="line-clamp-2 break-all"
                        title={file.name}
                      >
                        {file.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSelected(i)}
                      disabled={saving}
                      aria-label={`Quitar ${file.name}`}
                      className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 text-red-600 shadow disabled:opacity-50"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>
              <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-ink/15 bg-paper p-8 text-center transition hover:border-brand/40 hover:bg-brand-soft/30">
                <ImagePlus className="text-brand" />
                <span className="mt-2 text-sm font-semibold">
                  Agregar imágenes
                </span>
                <span className="mt-1 text-xs text-ink/45">
                  JPG, PNG o WebP · hasta 2 MB
                </span>
                <input
                  type="file"
                  className="hidden"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={selectFiles}
                />
              </label>
              {imageMessage && (
                <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {imageMessage}
                </p>
              )}
            </Card>
            {message && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {message}
              </div>
            )}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Link
                to="/productos"
                className="inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold text-ink/55 hover:bg-ink/5"
              >
                Cancelar
              </Link>
              <Button type="submit" disabled={saving}>
                <Upload size={16} />
                {saving
                  ? "Guardando..."
                  : editing
                    ? "Guardar cambios"
                    : "Publicar producto"}
              </Button>
            </div>
          </form>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
export default ProductoForm;
