export function whatsappOrderLink(phone, productName) {
  const message = `¡Hola! Vi «${productName}» en tu catálogo. ¿Está disponible?`;
  const digits = (phone || "").replace(/\D/g, "");
  const base = digits ? `https://wa.me/${digits}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}
