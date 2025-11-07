import { createBoardCard } from "./card.js";

const deckFaceDown = () => document.getElementById("deck-facedown");
const boardEl = () => document.getElementById("board");
const discardEl = () => document.getElementById("discard-pile");
const deckCountEl = () => document.getElementById("deck-count");

export function shuffleIntoDeck(state) {
  state.deck = [];
  for (const [, entry] of state.pool) {
    for (let i = 0; i < entry.count; i++) state.deck.push(entry.meta);
  }

  if (state.setAside.length) {
    const keysToRemove = new Map();
    for (const m of state.setAside) {
      const k = keyFor(m);
      keysToRemove.set(k, (keysToRemove.get(k) || 0) + 1);
    }
    state.deck = state.deck.filter((m) => {
      const k = keyFor(m);
      const n = keysToRemove.get(k) || 0;
      if (n > 0) {
        keysToRemove.set(k, n - 1);
        return false;
      }
      return true;
    });
  }

  for (let i = state.deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [state.deck[i], state.deck[j]] = [state.deck[j], state.deck[i]];
  }
  updateDeckCounters(state);
}

export function setAsideSix(state) {
  if (state.deck.length === 0) shuffleIntoDeck(state);
  const take = Math.min(6, state.deck.length);
  state.setAside = state.deck.splice(-take, take);
  paintSetAside(state);
  updateDeckCounters(state);
}

export function paintSetAside(state) {
  const row = document.getElementById("set-aside");
  row.innerHTML = "";
  state.setAside.forEach(() => row.appendChild(token()));
}

export function drawFromDeck(state) {
  if (state.deck.length === 0) return;
  const meta = state.deck.pop();
  const el = createBoardCard(state, meta, { faceDown: false, x: 200, y: 120 });
  boardEl().appendChild(el);
  updateDeckCounters(state);
}

export function updateDeckCounters(state) {
  deckCountEl().textContent = state.deck.length.toString();
  const pile = deckFaceDown();
  pile.style.background = `repeating-linear-gradient(180deg, #1b2030, #1b2030 6px, #141826 6px, #141826 10px)`;
}

function keyFor(m) {
  return `${(m.name || "").toLowerCase()}|${(
    m.set ||
    m.setId ||
    ""
  ).toLowerCase()}|${m.number ?? ""}`;
}

function token() {
  const d = document.createElement("div");
  d.className = "token-facedown";
  return d;
}
