(() => {
  const rockBtn = document.getElementById("rock-btn");
  const patBtn = document.getElementById("pat-btn");
  const countEl = document.getElementById("count");
  const saysEl = document.getElementById("rock-says");
  const liveEl = document.getElementById("live");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let pats = 0;
  let clearTimer = 0;

  function messageFor(n) {
    if (n <= 0) return "The rock is fine.";
    if (n === 1) return "The rock says nothing.";
    if (n <= 5) return "The rock is listening.";
    if (n <= 14) return "The rock is still a rock.";
    if (n <= 29) return "The rock is having a good day.";
    return "The rock appreciates this.";
  }

  function pat() {
    pats += 1;
    const message = messageFor(pats);

    countEl.textContent = pats.toLocaleString("en-US");

    countEl.classList.remove("is-bumped");
    saysEl.classList.remove("is-new");
    // Reading the width restarts the small animations on every pat.
    void countEl.offsetWidth;

    countEl.classList.add("is-bumped");
    saysEl.textContent = message;
    saysEl.classList.add("is-new");

    if (!reduceMotion) {
      rockBtn.classList.remove("is-patted");
      void rockBtn.offsetWidth;
      rockBtn.classList.add("is-patted");
    }

    liveEl.textContent = `${pats} ${pats === 1 ? "pat" : "pats"} given. ${message}`;

    window.clearTimeout(clearTimer);
    clearTimer = window.setTimeout(() => {
      countEl.classList.remove("is-bumped");
      saysEl.classList.remove("is-new");
      rockBtn.classList.remove("is-patted");
    }, 480);
  }

  rockBtn.addEventListener("click", pat);
  patBtn.addEventListener("click", pat);
})();
