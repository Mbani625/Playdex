import { cardKey } from "./state.js";
import { cacheMeta } from "./storage.js";
import {
  shuffleIntoDeck as boardShuffleIntoDeck,
  setAsideSix as boardSetAsideSix,
} from "./board.js";

const poolEl = () => document.getElementById("deck-pool");
const fromListEl = () => document.getElementById("from-list");

export async function parseDeckListText(state, text) {
  const lines = text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  for (const line of lines) {
    const m = line.match(
      /^(\d+)\s+(.+?)\s+([A-Za-z0-9\-]+)?\s*([A-Za-z0-9\-]+)?$/
    );
    if (!m) {
      const n = line.match(/^(\d+)\s+(.+)$/);
      if (n) {
        const count = parseInt(n[1], 10);
        const name = n[2];
        const meta = { name, set: "", number: "", image: "" };
        pushToPool(state, meta, count);
        continue;
      }
      continue;
    }
    const count = parseInt(m[1], 10);
    const name = m[2];
    const setId = m[3] || "";
    const number = m[4] || "";
    const meta = { name, set: setId, setId, number, image: "" };
    pushToPool(state, meta, count);
  }
}

export function pushToPool(state, meta, count = 1) {
  const k = cardKey(meta);
  const prev = state.pool.get(k);
  if (prev) {
    prev.count += count;
  } else {
    state.pool.set(k, { meta, count });
    cacheMeta(state, meta);
  }
}

export function refreshDeckPanels(state) {
  poolEl().innerHTML = "";
  for (const [, entry] of state.pool) {
    poolEl().appendChild(poolItem(state, entry));
  }
}

export function renderFromList(state) {
  fromListEl().innerHTML = "";
  for (const [, entry] of state.pool) {
    const row = document.createElement("div");
    row.className = "from-entry";
    const left = document.createElement("div");
    left.innerHTML = `<div class="name">${
      entry.meta.name
    }</div><div class="tag">${entry.meta.set || ""} ${
      entry.meta.number ?? ""
    }</div>`;
    const right = document.createElement("div");
    const add = document.createElement("button");
    add.className = "btn small";
    add.textContent = "➕ to Board";
    add.addEventListener("click", () => {
      if (entry.count <= 0) return;
      entry.count -= 1;
      const ev = new CustomEvent("spawn-card", {
        detail: { meta: entry.meta },
      });
      document.dispatchEvent(ev);
      refreshDeckPanels(state);
    });
    right.appendChild(add);
    row.append(left, right);
    fromListEl().appendChild(row);
  }
}

export function shuffleIntoDeck(state) {
  return boardShuffleIntoDeck(state);
}
export function setAsideSix(state) {
  return boardSetAsideSix(state);
}

function poolItem(state, entry) {
  const row = document.createElement("div");
  row.className = "pool-item";
  const left = document.createElement("div");
  left.innerHTML = `<div class="name">${
    entry.meta.name
  }</div><div class="tag">${entry.meta.set || ""} ${
    entry.meta.number ?? ""
  }</div>`;

  const ctr = document.createElement("div");
  ctr.className = "counter";
  const minus = document.createElement("button");
  minus.className = "btn small";
  minus.textContent = "−";
  const qty = document.createElement("span");
  qty.textContent = entry.count.toString();
  const plus = document.createElement("button");
  plus.className = "btn small";
  plus.textContent = "+";

  minus.addEventListener("click", () => {
    entry.count = Math.max(0, entry.count - 1);
    qty.textContent = entry.count.toString();
  });
  plus.addEventListener("click", () => {
    entry.count += 1;
    qty.textContent = entry.count.toString();
  });

  ctr.append(minus, qty, plus);

  const addToBoard = document.createElement("button");
  addToBoard.className = "btn small";
  addToBoard.textContent = "➕ Board";
  addToBoard.addEventListener("click", () => {
    if (entry.count <= 0) return;
    entry.count -= 1;
    qty.textContent = entry.count.toString();
    const ev = new CustomEvent("spawn-card", { detail: { meta: entry.meta } });
    document.dispatchEvent(ev);
  });

  const right = document.createElement("div");
  right.style.display = "flex";
  right.style.gap = "6px";
  right.append(ctr, addToBoard);

  row.append(left, right);
  return row;
}
