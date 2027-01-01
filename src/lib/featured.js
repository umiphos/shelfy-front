export function featuredProducts(products) {
  const published = products.filter((p) => p.status !== "hidden");
  return {
    limit: Math.min(5, Math.ceil(published.length / 10)),
    selected: published
      .filter((p) => p.featured_position != null)
      .sort((a, b) => a.featured_position - b.featured_position),
  };
}
