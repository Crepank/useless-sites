(() => {
  const form = document.getElementById("scream-form");
  const input = document.getElementById("scream-input");
  const errorEl = document.getElementById("scream-error");
  const lettersEl = document.getElementById("letters");
  const jarScene = document.getElementById("jar-scene");
  const screamCountEl = document.getElementById("scream-count");
  const letterCountEl = document.getElementById("letter-count");
  const tipBtn = document.getElementById("tip-btn");
  const liveEl = document.getElementById("live");

  const MAX_CHARS = 40;
  const MAX_PIECES = 220;
  const COLORS = ["#141414", "#e63e5c", "#2546f0", "#f15a24", "#141414"];
  const FONTS = [
    { family: '"Instrument Serif", Georgia, serif', weight: "400", sizes: [24, 28, 32, 38, 44] },
    { family: '"DM Mono", "Courier New", monospace', weight: "500", sizes: [15, 18, 21, 25] },
    { family: '"Instrument Sans", Arial, sans-serif', weight: "700", sizes: [16, 19, 23, 27] }
  ];

  let screamsAdded = 0;
  /** @type {HTMLSpanElement[]} */
  let pieces = [];
  let shakeTimer = 0;

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function updateStats() {
    screamCountEl.textContent = screamsAdded.toLocaleString("en-US");
    letterCountEl.textContent = pieces.length.toLocaleString("en-US");
    tipBtn.disabled = pieces.length === 0;
  }

  function showError(message) {
    errorEl.textContent = message;
    input.setAttribute("aria-invalid", "true");
  }

  function clearError() {
    errorEl.textContent = "";
    input.removeAttribute("aria-invalid");
  }

  function shakeJar() {
    jarScene.classList.remove("is-shaking");
    // Force the animation to restart when several screams arrive quickly.
    void jarScene.offsetWidth;
    jarScene.classList.add("is-shaking");
    window.clearTimeout(shakeTimer);
    shakeTimer = window.setTimeout(() => jarScene.classList.remove("is-shaking"), 380);
  }

  function addScrap(character) {
    const font = pick(FONTS);
    const el = document.createElement("span");
    el.className = "scrap";
    el.textContent = character;
    el.style.left = `${randomBetween(16, 84).toFixed(2)}%`;
    el.style.bottom = `${randomBetween(5, 76).toFixed(2)}%`;
    el.style.fontFamily = font.family;
    el.style.fontWeight = font.weight;
    el.style.fontSize = `${pick(font.sizes)}px`;
    el.style.color = pick(COLORS);
    el.style.setProperty("--rot", `${randomBetween(-26, 26).toFixed(1)}deg`);

    lettersEl.appendChild(el);
    pieces.push(el);

    if (pieces.length > MAX_PIECES) {
      const oldest = pieces.shift();
      if (oldest) oldest.remove();
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const raw = input.value;
    const characters = Array.from(raw.replace(/\s+/g, ""));

    if (characters.length === 0) {
      showError("The jar needs a noise first.");
      input.focus();
      return;
    }

    if (characters.length > MAX_CHARS) {
      showError(`Too long. The jar holds ${MAX_CHARS} characters per scream.`);
      input.focus();
      return;
    }

    clearError();
    characters.forEach(addScrap);

    screamsAdded += 1;
    updateStats();
    shakeJar();

    liveEl.textContent = `Added one scream. ${screamsAdded} ${screamsAdded === 1 ? "scream" : "screams"} added. ${pieces.length} letters in the jar.`;

    input.value = "";
    input.focus();
  });

  input.addEventListener("input", () => {
    if (errorEl.textContent) clearError();
  });

  tipBtn.addEventListener("click", () => {
    pieces.forEach((piece) => piece.remove());
    pieces = [];
    screamsAdded = 0;
    updateStats();
    clearError();

    jarScene.classList.remove("is-shaking");
    void jarScene.offsetWidth;
    jarScene.classList.add("is-shaking");
    window.clearTimeout(shakeTimer);
    shakeTimer = window.setTimeout(() => jarScene.classList.remove("is-shaking"), 380);

    liveEl.textContent = "The jar is empty.";
    input.focus();
  });

  updateStats();
})();
