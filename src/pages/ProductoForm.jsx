import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ImagePlus, Upload } from "lucide-react";
import ProductPhotos from "../components/ProductPhotos";
import Nameplate from "../components/Nameplate";
import SiteFooter from "../components/SiteFooter";
import { API_BASE, getStoredUser, sessionFetch } from "../lib/api";
import {
  Button,
  Card,
  ErrorMessage,
  Field,
  Input,
  LinkButton,
  Select,
  Textarea,
} from "../components/UI";

const initial = {
  name: "",
  price: "",
  category_id: "",
  subcategory_id: "",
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
  const { productId } = useParams();
  return <ProductEditor key={productId ?? "new"} productId={productId} />;
}

function ProductEditor({ productId }) {
  const navigate = useNavigate();
  const editing = Boolean(productId);
  const [catalog, setCatalog] = useState(null);
  const [form, setForm] = useState(initial);
  const [categoryError, setCategoryError] = useState(false);
  const [categories, setCategories] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [previous, setPrevious] = useState([]);
  const [savedId, setSavedId] = useState(productId);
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
    let cancelled = false;
    Promise.all([
      fetch(`${API_BASE}/api/categories`).then(async (r) => {
        if (!r.ok) throw new Error();
        const list = await r.json();
        if (
          !Array.isArray(list) ||
          list.some(
            (c) =>
              !Number.isInteger(c?.id) ||
              c.active !== true ||
              typeof c.name !== "string" ||
              !Array.isArray(c.subcategories ?? []) ||
              c.subcategories?.some(
                (sub) => !Number.isInteger(sub?.id) || typeof sub.name !== "string",
              ),
          )
        ) {
          throw new Error();
        }
        return list;
      }),
      sessionFetch(`${API_BASE}/api/catalogs/${u.id}`).then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      }),
    ])
      .then(async ([cats, cat]) => {
        if (cancelled) return;
        setCategories(cats);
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
          if (cancelled) return;
          setForm({
            name: p.name || "",
            price: p.price ?? "",
            category_id: p.category_id ?? "",
            subcategory_id: p.subcategory_id ?? "",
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
          );
          if (!imgs.ok) throw new Error();
          const gallery = await imgs.json();
          if (cancelled) return;
          setPrevious(gallery.map((photo) => photo.id));
          setPhotos(gallery);
        }
        setCatalog(cat);
      })
      .catch(() => {
        if (!cancelled) setMessage("No se pudo cargar la información.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [navigate, editing, productId]);
  function change(e) {
    const { name, value, type, checked } = e.target;
    if (name === "category_id") {
      setCategoryError(false);
      setForm((f) => ({ ...f, category_id: value, subcategory_id: "" }));
      return;
    }
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  }
  function selectFiles(e) {
    const selected = Array.from(e.target.files || []);
    e.target.value = "";
    if (photos.length + selected.length > 5) {
      setImageMessage("Puedes agregar hasta 5 imágenes por producto.");
      return;
    }
    if (selected.some((f) => !["image/jpeg", "image/png", "image/webp"].includes(f.type) || !f.size)) {
      setImageMessage("Elige fotos JPG, PNG o WebP que no estén vacías.");
      return;
    }
    const tooBig = selected.find((f) => f.size > 2 * 1024 * 1024);
    if (tooBig) {
      setImageMessage(`La imagen "${tooBig.name}" supera 2 MB.`);
      return;
    }
    setImageMessage("");
    const additions = selected.map((file) => ({ file, key: crypto.randomUUID() }));
    setPhotos((current) => [...current, ...additions]);
  }
  const categoryId = form.category_id === "" ? null : Number(form.category_id);
  const category = categories.find((c) => c.id === categoryId);
  const children = category?.subcategories ?? [];
  const subcategoryId =
    form.subcategory_id === "" ? null : Number(form.subcategory_id);
  const unavailable =
    subcategoryId !== null && !children.some((c) => c.id === subcategoryId);

  async function submit(e) {
    e.preventDefault();
    setMessage("");
    if (saving || !catalog || !category) return;
    if (unavailable) {
      setMessage("Elige otra subcategoría o selecciona «Sin subcategoría».");
      return;
    }
    if (!editing && photos.length === 0) {
      setImageMessage("Agrega al menos una imagen antes de publicar.");
      return;
    }
    setSaving(true);
    let productSaved = false;
    try {
      const payload = {
        catalog_id: catalog.id,
        name: form.name,
        price: Number(form.price),
        category_id: categoryId,
        subcategory_id: subcategoryId,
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
        savedId
          ? `${API_BASE}/api/products/${savedId}`
          : `${API_BASE}/api/products`,
        {
          method: savedId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const d = await r.json();
      if (!r.ok) {
        setMessage(d.detail || "No se pudo guardar el producto.");
        return;
      }
      productSaved = true;
      setSavedId(d.id);
      const order = photos.map((photo) => photo.id ?? null);
      if (order.length !== previous.length || order.some((id, i) => id !== previous[i])) {
        const fd = new FormData();
        fd.append("gallery", JSON.stringify({ previous, order }));
        for (const photo of photos) {
          if (photo.file) fd.append("files", photo.file);
        }
        const ir = await sessionFetch(`${API_BASE}/api/products/${d.id}/images`, {
          method: "PUT",
          body: fd,
        });
        if (!ir.ok) {
          const data = await ir.json();
          const reason = typeof data.detail === "string" ? data.detail : "Inténtalo de nuevo.";
          setMessage(`Producto guardado. No se guardaron las fotos. ${reason}`);
          return;
        }
      }
      navigate("/productos");
    } catch {
      setMessage(productSaved
        ? "Producto guardado. No pudimos confirmar las fotos. Revisa tu conexión y vuelve a guardar."
        : "No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="min-h-screen bg-background text-text">
      <Nameplate catalog={catalog} />
      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.16em] text-primary">
            {editing ? "Editar producto" : "Nuevo producto"}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold">
            {editing ? "Edita tu producto" : "Agrega un producto"}
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            {editing
              ? "Revisa el precio y las existencias antes de guardar."
              : "Agrega el nombre, precio, cantidad, categoría y al menos una foto."}
          </p>
        </div>
        {loading ? (
          <p className="py-16 text-center text-sm text-text-muted">Cargando…</p>
        ) : !catalog ? (
          <p role="alert" className="py-16 text-center text-sm text-error">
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
                <Field label="Cantidad disponible">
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
                    value={category ? categoryId : ""}
                    aria-invalid={categoryError}
                    aria-describedby={categoryError ? "category-error" : undefined}
                    onInvalid={() => setCategoryError(true)}
                    disabled={!categories.length}
                    onChange={change}
                    required
                  >
                    <option value="">
                      {!categories.length
                        ? "No hay categorías disponibles"
                        : form.category_id && !category
                          ? "Esta categoría ya no está disponible. Elige otra"
                          : "Selecciona una categoría"}
                    </option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                  {categoryError && (
                    <span id="category-error" role="alert" className="text-sm text-error">
                      Selecciona una categoría para continuar.
                    </span>
                  )}
                </Field>
                {category && (children.length > 0 || unavailable) && (
                  <Field label="Subcategoría (opcional)">
                    <Select
                      name="subcategory_id"
                      value={form.subcategory_id}
                      onChange={change}
                    >
                      <option value="">Sin subcategoría</option>
                      {unavailable && (
                        <option value={subcategoryId} disabled>
                          Esta subcategoría ya no está disponible. Elige otra o quítala.
                        </option>
                      )}
                      {children.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                )}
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
                  <p className="mt-1 text-xs text-text-muted">
                    Los datos de esta sección son opcionales.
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
                <label className="flex items-center gap-3 rounded-xl border border-border-subtle bg-background p-4 text-sm font-semibold">
                  <input
                    name="shipping"
                    type="checkbox"
                    checked={form.shipping}
                    onChange={change}
                    className="size-4 accent-primary"
                  />{" "}
                  Ofrezco entrega a domicilio
                </label>
              </div>
            </Card>
            <Card className="p-6 sm:p-8">
              <div>
                <h2 className="font-display text-xl font-bold">Fotos</h2>
                <p className="mt-1 text-xs text-text-muted">
                  Hasta 5 imágenes, máximo 2 MB cada una. La primera es la
                  principal.
                </p>
              </div>
              <ProductPhotos
                photos={photos}
                saving={saving}
                onChange={(next) => {
                  setPhotos(next);
                  setImageMessage("");
                }}
              />
              <label className="mt-5 flex cursor-pointer focus-within:ring-2 focus-within:ring-primary flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-background p-8 text-center transition hover:border-primary/40 hover:bg-primary/5">
                <ImagePlus className="text-primary" />
                <span className="mt-2 text-sm font-semibold">
                  Agregar imágenes
                </span>
                <span className="mt-1 text-xs text-text-muted">
                  JPG, PNG o WebP · hasta 2 MB
                </span>
                <input
                  type="file"
                  disabled={saving}
                  className="sr-only"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={selectFiles}
                />
              </label>
              {imageMessage && (
                <ErrorMessage className="mt-3">{imageMessage}</ErrorMessage>
              )}
            </Card>
            {message && <ErrorMessage>{message}</ErrorMessage>}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <LinkButton
                to="/productos"
                variant="ghost"
                className="py-3 text-text-muted"
              >
                Cancelar
              </LinkButton>
              <Button type="submit" disabled={saving || !categories.length}>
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
