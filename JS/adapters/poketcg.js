// js/adapters/poketcg.js
// Pokémon TCG API v2: https://api.pokemontcg.io/v2/cards
// Works without a key, but you can pass one for higher limits.

function mapCard(c) {
  // Normalize to our meta shape
  return {
    name: c.name,
    set: c.set?.name || c.set?.id || "",
    setId: c.set?.id || "",
    number: c.number,
    // Prefer high-res for board; keep small as fallback
    image: c.images?.large || c.images?.small || "",
    images: c.images,
    // Keep original raw in case you need it later
    _raw: c,
  };
}

export async function searchCards({
  term,
  page = 1,
  pageSize = 30,
  apiKey = "",
}) {
  const params = new URLSearchParams();
  // Simple name search; you can extend to set:number, etc.
  // q syntax: https://docs.pokemontcg.io/
  params.set("q", `name:${JSON.stringify(term)}*`);
  params.set("page", String(page));
  params.set("pageSize", String(pageSize));

  const res = await fetch(
    `https://api.pokemontcg.io/v2/cards?${params.toString()}`,
    {
      headers: apiKey ? { "X-Api-Key": apiKey } : undefined,
    }
  );
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`PokeTCG ${res.status}: ${t || res.statusText}`);
  }
  const data = await res.json();
  const cards = Array.isArray(data?.data) ? data.data : [];
  return cards.map(mapCard);
}
