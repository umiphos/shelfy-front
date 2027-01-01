export function publicAvailability(product) {
  if (product.status === "sold_out" || product.quantity === 0) {
    return { label: "Agotado", variant: "soldout" };
  }
  if (product.quantity >= 5) return { label: "5+", variant: "available" };
  if (product.quantity === 1) return { label: "¡Última pieza!", variant: "low" };
  return { label: "Disponible", variant: "available" };
}

export function ownerAvailability(product) {
  if (product.status === "hidden")
    return { label: "Oculto", variant: "hidden" };
  if (product.status === "sold_out" || product.quantity === 0)
    return { label: "Agotado", variant: "soldout" };
  return {
    label: `${product.quantity} disponibles`,
    variant: product.quantity <= 4 ? "low" : "available",
  };
}

export function statusLabel(status) {
  if (status === "available") return "Disponible";
  if (status === "sold_out") return "Agotado";
  if (status === "hidden") return "Oculto";
  return status;
}
