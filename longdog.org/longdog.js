(() => {
  const svg = document.getElementById("dog");
  const hall = document.getElementById("hall");
  const longerBtn = document.getElementById("longer");
  const lengthEl = document.getElementById("length");

  const START_WIDTH = 340; // pixels of body. 340 px = 1 metre.
  const STEP = 170; // each press adds half a metre.
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let bodyWidth = START_WIDTH;
  let targetWidth = START_WIDTH;
  let tweenId = 0;

  function metres(px) {
    return `${(px / 340).toFixed(1)} m`;
  }

  function fitDog() {
    const available = Math.max(170, Math.min(330, hall.clientHeight - 24));
    svg.style.height = `${available}px`;
  }

  function render(w) {
    const endX = 128 + w;
    const svgWidth = endX + 118;
    const tail = `M ${endX - 4} 138 C ${endX + 36} 134 ${endX + 48} 100 ${endX + 76} 76`;
    const leg = (x) =>
      `<rect x="${x}" y="178" width="26" height="72" rx="13" fill="#8c4a1f" stroke="#141414" stroke-width="5"/>`;
    const rearA = endX - 108;
    const rearB = endX - 54;

    svg.setAttribute("viewBox", `0 0 ${svgWidth} 300`);
    svg.style.aspectRatio = `${svgWidth} / 300`;

    svg.innerHTML = `
      <ellipse cx="${128 + w / 2}" cy="247" rx="${w / 2 + 105}" ry="9" fill="#141414" opacity=".1"/>
      <path d="M8 254H${svgWidth - 8}" fill="none" stroke="#141414" stroke-width="2" stroke-dasharray="2 10" stroke-linecap="round" opacity=".4"/>
      <g fill="none" stroke-linecap="round">
        <path d="${tail}" stroke="#141414" stroke-width="30"/>
        <path d="${tail}" stroke="#b5652a" stroke-width="18"/>
      </g>
      ${leg(158)}${leg(226)}${leg(rearA)}${leg(rearB)}
      <rect x="128" y="122" width="${w}" height="72" rx="36" fill="#b5652a" stroke="#141414" stroke-width="5"/>
      <rect x="148" y="116" width="24" height="78" rx="12" fill="#f15a24" stroke="#141414" stroke-width="5"/>
      <rect x="24" y="124" width="104" height="42" rx="21" fill="#b5652a" stroke="#141414" stroke-width="5"/>
      <ellipse cx="108" cy="128" rx="54" ry="48" fill="#b5652a" stroke="#141414" stroke-width="5"/>
      <path d="M112 82c30-2 53 22 46 60-3 16-24 14-25-2-1-26-17-42-27-52z" fill="#7e411b" stroke="#141414" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="104" cy="116" r="6" fill="#141414"/>
      <circle cx="106" cy="114" r="1.8" fill="#fffdf8"/>
      <circle cx="30" cy="136" r="10" fill="#141414"/>
      <path d="M36 151c14 9 32 9 50 2" fill="none" stroke="#141414" stroke-width="4.5" stroke-linecap="round"/>
    `;
  }

  function followTail() {
    hall.scrollLeft = hall.scrollWidth;
  }

  function grow() {
    targetWidth += STEP;

    if (tweenId) {
      window.cancelAnimationFrame(tweenId);
      tweenId = 0;
    }

    const from = bodyWidth;
    const to = targetWidth;
    const startedAt = performance.now();
    const duration = reduceMotion ? 0 : 420;

    function tick(now) {
      const progress = duration === 0 ? 1 : Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      bodyWidth = from + (to - from) * eased;

      render(bodyWidth);
      followTail();

      if (progress < 1) {
        tweenId = window.requestAnimationFrame(tick);
      } else {
        tweenId = 0;
        bodyWidth = to;
        render(bodyWidth);
        lengthEl.textContent = metres(to);
      }
    }

    tweenId = window.requestAnimationFrame(tick);
  }

  longerBtn.addEventListener("click", grow);

  window.addEventListener("resize", () => {
    fitDog();
    render(bodyWidth);
    followTail();
  });

  fitDog();
  render(bodyWidth);
  lengthEl.textContent = metres(bodyWidth);
})();
