import { cacheMeta } from "./storage.js";
import { searchCards as pokeSearch } from "./adapters/poketcg.js";
import { searchCards as scrydexSearch } from "./adapters/scrydex.js";

const resultsEl = () => document.getElementById("search-results");
const statusEl = () => document.getElementById("search-status");
const loadMoreBtn = () => document.getElementById("load-more");

export async function performSearch(state, { reset = false } = {}) {
  const term = state.search.term || "";
  if (reset) {
    state.search.page = 1;
    state.search.hits = [];
    resultsEl().innerHTML = "";
  }
  if (!term) {
    statusEl().textContent = "Enter a search term.";
    loadMoreBtn().disabled = true;
    return;
  }

  state.search.loading = true;
  statusEl().textContent = "Searching…";
  loadMoreBtn().disabled = true;

  try {
    const page = state.search.page;
    const pageSize = state.search.pageSize;

    const adapter =
      state.settings.api.source === "scrydex" ? scrydexSearch : pokeSearch;
    const hits = await adapter({
      term,
      page,
      pageSize,
      apiKey: state.settings.api.key,
    });

    state.search.hits.push(...hits);
    renderHits(state, hits);

    statusEl().textContent = `Loaded ${state.search.hits.length} (page ${page})`;
    state.search.page += 1;
    loadMoreBtn().disabled =
      hits.length < pageSize ||
      state.search.hits.length >= state.settings.searchCap;
  } catch (err) {
    console.error(err);
    statusEl().textContent =
      String(err.message || err) + " — try refining your search.";
    loadMoreBtn().disabled = true;
  } finally {
    state.search.loading = false;
  }
}

export async function loadMore(state) {
  if (state.search.loading) return;
  await performSearch(state);
}

function renderHits(state, chunk) {
  const frag = document.createDocumentFragment();
  for (const meta of chunk) {
    cacheMeta(state, meta);
    frag.appendChild(hitCard(state, meta));
  }
  resultsEl().appendChild(frag);
}

function hitCard(state, meta) {
  const d = document.createElement("div");
  d.className = "card-hit";

  const img = document.createElement("img");
  img.src = meta.image || meta.images?.small || meta.images?.large || "";
  img.loading = "lazy";

  const title = document.createElement("div");
  title.textContent = meta.name || "Unknown";

  const sub = document.createElement("div");
  sub.className = "card-meta";
  sub.textContent = [meta.set || meta.setId || "", meta.number ?? ""]
    .filter(Boolean)
    .join(" • ");

  const actions = document.createElement("div");
  actions.className = "card-actions";
  const add1 = document.createElement("button");
  add1.className = "btn small";
  add1.textContent = "Add 1";
  const add4 = document.createElement("button");
  add4.className = "btn small";
  add4.textContent = "Add 4";
  const toBoard = document.createElement("button");
  toBoard.className = "btn small";
  toBoard.textContent = "➕ Board";

  add1.addEventListener("click", () =>
    state.emitter.emit("add-to-pool", { meta, n: 1 })
  );
  add4.addEventListener("click", () =>
    state.emitter.emit("add-to-pool", { meta, n: 4 })
  );
  toBoard.addEventListener("click", () => {
    const ev = new CustomEvent("spawn-card", { detail: { meta } });
    document.dispatchEvent(ev);
  });

  actions.append(add1, add4, toBoard);
  d.append(img, title, sub, actions);
  return d;
}

export function pushResultToPool(state, meta, n = 1) {
  const k =
    (meta.name || "") +
    "|" +
    (meta.set || meta.setId || "") +
    "|" +
    (meta.number ?? "");
  const existing = state.pool.get(k.toLowerCase());
  if (existing) {
    existing.count += n;
  } else {
    state.pool.set(k.toLowerCase(), { meta, count: n });
  }
}
