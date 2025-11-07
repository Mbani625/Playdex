import { nextId } from "./state.js";
import { clamp } from "./utils.js";

export function createBoardCard(state, meta, opts = {}) {
  const id = nextId(state);
  const el = document.createElement("div");
  el.className = "card";
  el.dataset.id = id;

  const img = document.createElement("img");
  img.className = "img";
  img.src =
    meta.image ||
    meta.imageUrl ||
    meta.images?.large ||
    meta.images?.small ||
    meta.img ||
    "";
  img.alt = meta.name || "Card";
  img.loading = "lazy";

  const controls = document.createElement("div");
  controls.className = "controls";

  const btnFlip = document.createElement("button");
  btnFlip.className = "icon-btn";
  btnFlip.title = "Flip";
  btnFlip.textContent = "⤾";

  const btnRotate = document.createElement("button");
  btnRotate.className = "icon-btn";
  btnRotate.title = "Rotate";
  btnRotate.textContent = "⟳";

  controls.append(btnFlip, btnRotate);
  el.append(controls, img);

  const inst = {
    id,
    meta,
    x: opts.x ?? 80,
    y: opts.y ?? 80,
    r: 0,
    faceDown: !!opts.faceDown,
    scale: 1,
  };

  if (inst.faceDown) el.classList.add("face-down");
  position(el, inst);

  btnFlip.addEventListener("click", (e) => {
    e.stopPropagation();
    inst.faceDown = !inst.faceDown;
    el.classList.toggle("face-down", inst.faceDown);
  });

  btnRotate.addEventListener("click", (e) => {
    e.stopPropagation();
    inst.r = (inst.r + 90) % 360;
    position(el, inst);
  });

  el.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      inst.scale = clamp(inst.scale + (e.deltaY < 0 ? 0.05 : -0.05), 0.5, 1.6);
      position(el, inst);
    },
    { passive: false }
  );

  let dragging = false,
    ox = 0,
    oy = 0;
  el.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".icon-btn")) return;
    dragging = true;
    el.setPointerCapture(e.pointerId);
    el.classList.add("dragging", "active");
    ox = e.clientX - inst.x;
    oy = e.clientY - inst.y;
  });
  el.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    inst.x = e.clientX - ox;
    inst.y = e.clientY - oy;
    position(el, inst);
  });
  el.addEventListener("pointerup", (e) => {
    dragging = false;
    el.releasePointerCapture?.(e.pointerId);
    el.classList.remove("dragging");
  });
  el.addEventListener("pointercancel", () => {
    dragging = false;
    el.classList.remove("dragging");
  });

  el.__inst = inst;
  return el;
}

function position(el, inst) {
  el.style.transform = `translate(${inst.x}px, ${inst.y}px) rotate(${inst.r}deg) scale(${inst.scale})`;
}
