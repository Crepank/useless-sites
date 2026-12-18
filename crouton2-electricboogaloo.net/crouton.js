(() => {
  const layer = document.getElementById("page");
  const countEl = document.getElementById("count");
  const wordEl = document.getElementById("word");
  const resetBtn = document.getElementById("reset");
  const IMG_SRC = "../assets/img/crouton.png";
  const W = 45;
  const H = 43;
  const START_X = 12;
  const START_Y = 64;
  const TOP_SAFE = 64;
  const BOTTOM_SAFE = 112;

  /** @type {HTMLButtonElement[]} */
  let croutons = [];

  function limitX(x) {
    const max = Math.max(8, window.innerWidth - W - 8);
    return Math.round(Math.max(8, Math.min(max, x)));
  }

  function limitY(y) {
    const max = Math.max(TOP_SAFE, window.innerHeight - H - BOTTOM_SAFE);
    return Math.round(Math.max(TOP_SAFE, Math.min(max, y)));
  }

  function updateHud() {
    const total = croutons.length;
    countEl.textContent = total.toLocaleString("en-US");
    wordEl.textContent = total === 1 ? "crouton" : "croutons";
    resetBtn.hidden = total < 2;
  }

  function makeCrouton(x, y, animate) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = animate ? "crouton is-new" : "crouton";
    button.setAttribute("aria-label", "Crouton. Click to add another one.");
    button.style.left = `${limitX(x)}px`;
    button.style.top = `${limitY(y)}px`;

    const image = document.createElement("img");
    image.src = IMG_SRC;
    image.alt = "";
    image.width = 33;
    image.height = 31;
    image.draggable = false;
    button.appendChild(image);

    button.addEventListener("click", (event) => {
      event.stopPropagation();
      const box = button.getBoundingClientRect();
      spawnNear(box.left + box.width / 2, box.top + box.height / 2);
    });

    layer.appendChild(button);
    croutons.push(button);
    updateHud();
    return button;
  }

  function spawnNear(centerX, centerY) {
    const small = window.innerWidth < 600;
    const min = small ? 34 : 44;
    const max = small ? 78 : 108;
    const angle = Math.random() * Math.PI * 2;
    const distance = min + Math.random() * (max - min);
    const x = centerX + Math.cos(angle) * distance - W / 2;
    const y = centerY + Math.sin(angle) * distance - H / 2;
    makeCrouton(x, y, true);
  }

  function reset() {
    croutons.forEach((button) => button.remove());
    croutons = [];
    makeCrouton(START_X, START_Y, false);
  }

  resetBtn.addEventListener("click", reset);

  window.addEventListener("resize", () => {
    croutons.forEach((button) => {
      button.style.left = `${limitX(parseFloat(button.style.left) || 0)}px`;
      button.style.top = `${limitY(parseFloat(button.style.top) || TOP_SAFE)}px`;
    });
  });

  // First crouton. The remaining ones only appear when one is clicked.
  reset();
})();
