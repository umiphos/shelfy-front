export const API_BASE = import.meta.env.VITE_API_BASE_URL;
export const DEMO_CATALOG_SLUG = "demo-precioinbox";

export function productPath(slug, productId) {
  return `/catalogo/${encodeURIComponent(slug)}/${encodeURIComponent(productId)}`;
}

export function imageUrl(path) {
  if (!path) return "";
  return `${API_BASE}${path}`;
}

export function getStoredUser() {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
}

export async function sessionFetch(url, options) {
  const response = await fetch(url, { ...options, credentials: "include" });
  if (response.status === 401) {
    localStorage.removeItem("user");
    window.location.replace("/login");
  }
  return response;
}
