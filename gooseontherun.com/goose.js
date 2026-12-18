(() => {
  const goose = document.getElementById("goose");
  const bubble = document.getElementById("honk-bubble");
  const countEl = document.getElementById("honk-count");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const HONKS = ["HONK!", "HONK.", "honk!", "HONK!!", "HONK?", "honk honk"];

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  let targetX = window.innerWidth * 0.52;
  let targetY = window.innerHeight * 0.66;
  let gooseX = targetX;
  let gooseY = targetY;
  let velocityX = 0;
  let velocityY = 0;
  let tilt = 0;
  let bobPhase = 0;
  let lastFrame = performance.now();

  let honks = 0;
  let lastHonkIndex = -1;
  let honkTimer = 0;

  function clampTarget() {
    const halfWidth = goose.offsetWidth * 0.4;
    const halfHeight = goose.offsetHeight * 0.42;

    targetX = clamp(targetX, halfWidth, window.innerWidth - halfWidth);
    targetY = clamp(targetY, halfHeight, window.innerHeight - halfHeight);
  }

  function drawGoose(bob) {
    const halfWidth = goose.offsetWidth / 2;
    const halfHeight = goose.offsetHeight / 2;

    goose.style.transform = `translate3d(${(gooseX - halfWidth).toFixed(2)}px, ${(gooseY - halfHeight).toFixed(2)}px, 0) rotate(${tilt.toFixed(2)}deg) translateY(${bob.toFixed(2)}px)`;
  }

  function frame(now) {
    const dt = Math.min(0.032, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;

    if (reduceMotion) {
      gooseX = targetX;
      gooseY = targetY;
      velocityX = 0;
      velocityY = 0;
    } else {
      const accelX = (targetX - gooseX) * 26 - velocityX * 7.5;
      const accelY = (targetY - gooseY) * 26 - velocityY * 7.5;

      velocityX += accelX * dt;
      velocityY += accelY * dt;
      gooseX += velocityX * dt;
      gooseY += velocityY * dt;
    }

    const speed = Math.hypot(velocityX, velocityY);
    const wantedTilt = reduceMotion ? 0 : clamp(velocityX * 0.018, -10, 10);
    tilt += (wantedTilt - tilt) * Math.min(1, dt * 10);

    bobPhase += dt * (4 + Math.min(14, speed * 0.045));
    const bob = Math.sin(bobPhase) * Math.min(4, speed * 0.012);

    drawGoose(bob);
    window.requestAnimationFrame(frame);
  }

  function aim(event) {
    targetX = event.clientX;
    targetY = event.clientY;
    clampTarget();
  }

  function honk() {
    let index = Math.floor(Math.random() * HONKS.length);
    if (HONKS.length > 1 && index === lastHonkIndex) {
      index = (index + 1) % HONKS.length;
    }
    lastHonkIndex = index;

    bubble.textContent = HONKS[index];
    goose.classList.remove("is-honking");
    // Reading the width restarts the little jump animation.
    void goose.offsetWidth;
    goose.classList.add("is-honking");

    window.clearTimeout(honkTimer);
    honkTimer = window.setTimeout(() => goose.classList.remove("is-honking"), 660);

    honks += 1;
    countEl.textContent = honks.toLocaleString("en-US");
  }

  window.addEventListener("pointermove", aim, { passive: true });

  window.addEventListener("pointerdown", (event) => {
    aim(event);
  }, { passive: true });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (target && target.closest && target.closest("a")) return;
    aim(event);
    honk();
  });

  window.addEventListener("resize", clampTarget);

  clampTarget();
  gooseX = targetX;
  gooseY = targetY;
  drawGoose(0);
  window.requestAnimationFrame(frame);
})();
