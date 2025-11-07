import { initState } from "./state.js";
import { buildLayout } from "./layout.js";
import { wireUI } from "./ui.js";
import { hydrateFromStorage } from "./storage.js";
import { refreshDeckPanels, renderFromList } from "./deck.js";
import { updateDeckCounters } from "./board.js";
import { initDragSpawn } from "./dragdrop.js";

(async function main() {
  const state = initState();
  buildLayout(state);
  wireUI(state);
  initDragSpawn(state);

  await hydrateFromStorage(state);

  refreshDeckPanels(state);
  renderFromList(state);
  updateDeckCounters(state);
})();
