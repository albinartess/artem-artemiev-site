// Select the current project by changing data-featured on <html>.
// Its link remains stable; only presentation order changes.
(() => {
  const grid = document.querySelector(".projects");
  const cards = grid ? [...grid.querySelectorAll(".project")] : [];
  const selected = cards.find(card => card.dataset.project === document.documentElement.dataset.featured);
  if (!selected) return;
  cards.forEach(card => card.classList.toggle("featured", card === selected));
  if (grid.firstElementChild !== selected) grid.prepend(selected);
  cards.forEach(card => {
    const link = card.querySelector(".open");
    if (card === selected && link) link.firstChild.textContent = "Попробовать приложение ";
  });
})();
