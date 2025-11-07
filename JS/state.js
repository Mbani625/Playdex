import { Emitter } from "./utils.js";

export function initState() {
  const emitter = new Emitter();

  return {
    emitter,
    pool: new Map(),
    deck: [],
    setAside: [],
    discard: [],
    board: new Map(),
    seq: 1,
    search: {
      term: "",
      page: 1,
      pageSize: 30,
      total: 0,
      hits: [],
      loading: false,
    },
    cache: new Map(),
    settings: {
      maxConcurrentFetches: 6,
      searchCap: 250,
      api: {
        source: "poketcg", // 'poketcg' | 'scrydex'
        key: "", // optional API key
      },
    },
    drag: {
      activeId: null,
      dx: 0,
      dy: 0,
      sx: 0,
      sy: 0,
    },
  };
}

export function nextId(state) {
  return `c_${state.seq++}`;
}

export function cardKey(meta) {
  const name = meta.name?.trim() || "Unknown";
  const set = meta.set?.trim() || meta.setId?.trim() || "";
  const num = meta.number?.toString()?.trim() || "";
  return `${name}||${set}||${num}`.toLowerCase();
}
