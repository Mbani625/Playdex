import { createBoardCard } from "./card.js";

export function initDragSpawn(state) {
  document.addEventListener("spawn-card", (e) => {
    const meta = e.detail.meta;
    const el = createBoardCard(state, meta, {
      x: 360 + Math.random() * 160,
      y: 160 + Math.random() * 120,
    });
    document.getElementById("board").appendChild(el);
  });
}
