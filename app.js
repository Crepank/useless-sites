(() => {
  const cards = Array.from(document.querySelectorAll("[data-site]"));
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  let lastPick = -1;

  function openRandomSite() {
    if (!cards.length) return;
    let pick = Math.floor(Math.random() * cards.length);
    if (cards.length > 1 && pick === lastPick) {
      pick = (pick + 1 + Math.floor(Math.random() * (cards.length - 1))) % cards.length;
    }
    lastPick = pick;
    window.location.assign(cards[pick].getAttribute("href"));
  }

  document.querySelectorAll("[data-random]").forEach((button) => {
    button.addEventListener("click", openRandomSite);
  });
})();
