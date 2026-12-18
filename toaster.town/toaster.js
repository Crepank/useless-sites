(() => {
  const toaster = document.getElementById("toaster");
  const slot = document.getElementById("slot");
  const leverBtn = document.getElementById("lever");
  const clearBtn = document.getElementById("clear");
  const stack = document.getElementById("stack");
  const countEl = document.getElementById("count");
  const statusEl = document.getElementById("status");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TOAST_TIME = 1400;

  const TOAST_SVG = `
    <svg viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      <path d="M12 70V36c0-15 11-26 28-26s28 11 28 26v34z" fill="#d9964a" stroke="#141414" stroke-width="5" stroke-linejoin="round"/>
      <path d="M22 64V38c0-9 8-17 18-17s18 8 18 17v26z" fill="#f6e2b8"/>
    </svg>
  `;

  let toastCount = 0;
  let toasting = false;
  let popTimer = 0;

  function bumpCounter() {
    countEl.classList.remove("is-bumped");
    // Reading the width restarts the small animation for every toast.
    void countEl.offsetWidth;
    countEl.classList.add("is-bumped");
  }

  function addToast() {
    const slotBox = slot.getBoundingClientRect();

    const item = document.createElement("div");
    item.className = "toast";
    item.innerHTML = TOAST_SVG;
    stack.appendChild(item);

    const index = stack.children.length;
    const lift = Math.min(index - 1, 7) * 9;
    const rotate = (Math.random() * 12 - 6).toFixed(1);
    const shiftX = (Math.random() * 14 - 7).toFixed(1);
    const finalTransform = `translate(${shiftX}px, ${-lift}px) rotate(${rotate}deg)`;
    item.style.transform = finalTransform;

    const toastBox = item.getBoundingClientRect();
    const dx = slotBox.left + slotBox.width / 2 - (toastBox.left + toastBox.width / 2);
    const dy = slotBox.top + slotBox.height / 2 - (toastBox.top + toastBox.height / 2);

    if (!reduceMotion) {
      item.animate(
        [
          { transform: `translate(${dx.toFixed(1)}px, ${(dy - 12).toFixed(1)}px) rotate(-24deg) scale(0.72)` },
          { transform: `translate(${(dx * 0.35).toFixed(1)}px, ${(dy * 0.35).toFixed(1)}px) rotate(-8deg) scale(0.94)`, offset: 0.55 },
          { transform: finalTransform }
        ],
        { duration: 460, easing: "cubic-bezier(0.25, 0.8, 0.35, 1)" }
      );
    }

    // Keep the pile from growing too tall on the page.
    while (stack.children.length > 14) {
      stack.firstElementChild.remove();
    }
  }

  function updateClear() {
    clearBtn.hidden = stack.children.length === 0;
  }

  function pushLever() {
    if (toasting) return;

    toasting = true;
    toaster.disabled = true;
    leverBtn.disabled = true;
    toaster.classList.add("is-toasting");
    statusEl.textContent = "Toasting. Give it a second.";

    window.clearTimeout(popTimer);
    popTimer = window.setTimeout(() => {
      toasting = false;
      toaster.disabled = false;
      leverBtn.disabled = false;
      toaster.classList.remove("is-toasting");
      toaster.classList.add("is-popped");

      toastCount += 1;
      countEl.textContent = toastCount.toLocaleString("en-US");
      bumpCounter();
      addToast();
      updateClear();
      statusEl.textContent = `Toast is ready. ${toastCount === 1 ? "One slice" : toastCount + " slices"} on the plate.`;

      window.setTimeout(() => toaster.classList.remove("is-popped"), 340);
    }, TOAST_TIME);
  }

  function clearPlate() {
    if (toasting) return;
    stack.replaceChildren();
    updateClear();
    statusEl.textContent = "Plate cleared. Ready when you are.";
  }

  toaster.addEventListener("click", pushLever);
  leverBtn.addEventListener("click", pushLever);
  clearBtn.addEventListener("click", clearPlate);

  updateClear();
})();
