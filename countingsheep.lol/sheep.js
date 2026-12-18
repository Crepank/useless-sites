(() => {
  const field = document.getElementById("field");
  const lane = document.getElementById("lane");
  const fenceEl = document.getElementById("fence");
  const releaseBtn = document.getElementById("release");
  const countEl = document.getElementById("count");
  const liveEl = document.getElementById("live");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const GROUND_HEIGHT = 100;

  const SHEEP_SVG = `
    <svg viewBox="0 0 190 130" aria-hidden="true" focusable="false" stroke="#141414" stroke-width="4.5" stroke-linejoin="round">
      <g fill="#2b2724">
        <rect x="46" y="96" width="9" height="28" rx="4.5"/>
        <rect x="66" y="98" width="9" height="28" rx="4.5"/>
        <rect x="102" y="98" width="9" height="28" rx="4.5"/>
        <rect x="122" y="96" width="9" height="28" rx="4.5"/>
      </g>
      <circle cx="15" cy="76" r="12" fill="#fffdf8"/>
      <circle cx="48" cy="72" r="28" fill="#fffdf8"/>
      <circle cx="82" cy="52" r="33" fill="#fffdf8"/>
      <circle cx="120" cy="66" r="27" fill="#fffdf8"/>
      <circle cx="52" cy="92" r="21" fill="#fffdf8"/>
      <circle cx="92" cy="86" r="34" fill="#fffdf8"/>
      <ellipse cx="123" cy="43" rx="12" ry="8" transform="rotate(-24 123 43)" fill="#2b2724" stroke-width="3.5"/>
      <ellipse cx="144" cy="53" rx="22" ry="25" fill="#2b2724"/>
      <circle cx="150" cy="48" r="3.5" fill="#fffdf8" stroke="none"/>
    </svg>
  `;

  let count = 0;
  let bumpTimer = 0;

  function bumpCounter() {
    countEl.classList.remove("is-bumped");
    // Reading the width restarts the small animation for every landing.
    void countEl.offsetWidth;
    countEl.classList.add("is-bumped");
    window.clearTimeout(bumpTimer);
    bumpTimer = window.setTimeout(() => countEl.classList.remove("is-bumped"), 360);
  }

  function releaseSheep() {
    const laneWidth = field.clientWidth;
    const laneHeight = field.clientHeight;

    if (laneWidth < 10 || laneHeight < 10) return;

    const sheepWidth = Math.min(176, Math.max(128, laneWidth * 0.14));
    const sheepHeight = sheepWidth * (130 / 190);

    const sheep = document.createElement("div");
    sheep.className = "sheep";
    sheep.style.width = `${sheepWidth}px`;
    sheep.style.height = `${sheepHeight}px`;
    sheep.innerHTML = SHEEP_SVG;
    lane.appendChild(sheep);

    const startX = -sheepWidth - 28;
    const endX = laneWidth + 28;
    const fenceX = laneWidth / 2 - sheepWidth / 2;

    // The sheep's hooves rest a little below the top of the grass.
    const baselineTop = laneHeight - GROUND_HEIGHT + 12 - sheepHeight;
    const apexTop = fenceEl.offsetTop - 22 - sheepHeight;
    const lift = Math.max(60, baselineTop - apexTop);

    const tApex = 0.5;
    const halfJump = 0.19;
    const steps = 28;
    const frames = [];

    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = startX + (endX - startX) * t;
      const u = (t - (tApex - halfJump)) / (2 * halfJump);
      let py = baselineTop;

      if (u > 0 && u < 1) {
        py = baselineTop - lift * 4 * u * (1 - u);
      }

      frames.push({
        transform: `translate(${px.toFixed(2)}px, ${py.toFixed(2)}px)`,
        offset: t
      });
    }

    let finished = false;

    function land() {
      if (finished) return;
      finished = true;
      sheep.remove();
      count += 1;
      countEl.textContent = count.toLocaleString("en-US");
      bumpCounter();
      liveEl.textContent = `${count} ${count === 1 ? "sheep" : "sheep"} counted.`;
    }

    const animation = sheep.animate(frames, {
      duration: reduceMotion ? 500 : 3100,
      easing: "linear",
      fill: "both"
    });

    animation.onfinish = land;
    animation.oncancel = land;
  }

  releaseBtn.addEventListener("click", releaseSheep);
})();
