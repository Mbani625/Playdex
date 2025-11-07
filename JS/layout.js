export function buildLayout() {
  const tabs = document.querySelectorAll(".tab");
  const panels = {
    build: document.getElementById("tab-build"),
    board: document.getElementById("tab-board"),
  };
  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabs.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const name = btn.dataset.tab;
      Object.values(panels).forEach((p) => p.classList.remove("active"));
      panels[name].classList.add("active");
    });
  });
}
