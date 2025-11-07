import { cardKey } from "./state.js";

const KEY = "playtester_v1";

export async function hydrateFromStorage(state) {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    state.pool = new Map(data.pool.map(([k, v]) => [k, v]));
    state.deck = data.deck ?? [];
    state.setAside = data.setAside ?? [];
    state.discard = data.discard ?? [];
    state.seq = data.seq ?? 1;

    if (data.settings?.api) {
      state.settings.api = { ...state.settings.api, ...data.settings.api };
    }
  } catch (e) {
    console.warn("hydrate error", e);
  }
}

export function saveAll(state) {
  const data = {
    pool: Array.from(state.pool.entries()),
    deck: state.deck,
    setAside: state.setAside,
    discard: state.discard,
    seq: state.seq,
    settings: { api: state.settings.api },
  };
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function cacheMeta(state, meta) {
  state.cache.set(cardKey(meta), meta);
}
