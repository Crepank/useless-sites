(() => {
  const room = document.getElementById("room");
  const chair = document.getElementById("chair");
  const countEl = document.getElementById("flick-count");
  const wordEl = document.getElementById("flick-word");
  const flickBtn = document.getElementById("flick-btn");

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  // x and y are offsets from the middle of the room.
  let x = 0;
  let y = 0;
  let angle = 0;
  let vx = 0;
  let vy = 0;
  let omega = 0;

  let flicks = 0;
  let rafId = 0;
  let lastStep = 0;

  let dragging = false;
  let pointerId = null;
  let lastX = 0;
  let lastY = 0;
  let lastT = 0;
  let dragMoved = 0;
  /** @type {{t: number, delta: number}[]} */
  let samples = [];

  function chairWidth() {
    // SVG elements do not have offsetWidth, so read the rendered CSS width.
    return parseFloat(window.getComputedStyle(chair).width) || 200;
  }

  function limits() {
    const reach = chairWidth() * 0.44 + 6;
    return {
      x: Math.max(0, room.clientWidth / 2 - reach),
      y: Math.max(0, room.clientHeight / 2 - reach)
    };
  }

  function render() {
    const roomLimit = limits();
    x = clamp(x, -roomLimit.x, roomLimit.x);
    y = clamp(y, -roomLimit.y, roomLimit.y);
    chair.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${angle.toFixed(4)}rad)`;
  }

  function updateFlicks() {
    countEl.textContent = flicks.toLocaleString("en-US");
    wordEl.textContent = flicks === 1 ? "flick" : "flicks";
  }

  function step(now) {
    rafId = 0;

    const dt = clamp((now - lastStep) / 1000, 0.001, 0.034);
    lastStep = now;

    if (dragging) {
      render();
      rafId = window.requestAnimationFrame(step);
      return;
    }

    const angularDamping = Math.exp(-0.5 * dt);
    const linearDamping = Math.exp(-1.55 * dt);

    omega *= angularDamping;
    vx *= linearDamping;
    vy *= linearDamping;

    angle += omega * dt;
    x += vx * dt;
    y += vy * dt;

    const roomLimit = limits();

    if (x > roomLimit.x) {
      x = roomLimit.x;
      vx = -vx * 0.58;
    } else if (x < -roomLimit.x) {
      x = -roomLimit.x;
      vx = -vx * 0.58;
    }

    if (y > roomLimit.y) {
      y = roomLimit.y;
      vy = -vy * 0.58;
    } else if (y < -roomLimit.y) {
      y = -roomLimit.y;
      vy = -vy * 0.58;
    }

    if (Math.abs(omega) < 0.03) omega = 0;
    if (Math.hypot(vx, vy) < 3) {
      vx = 0;
      vy = 0;
    }

    render();

    if (omega !== 0 || vx !== 0 || vy !== 0) {
      rafId = window.requestAnimationFrame(step);
    }
  }

  function startLoop() {
    if (!rafId) {
      lastStep = performance.now();
      rafId = window.requestAnimationFrame(step);
    }
  }

  function flick(strength) {
    const direction = Math.random() < 0.5 ? -1 : 1;
    const spin = strength >= 1 ? 9 + Math.random() * 7 : 5 + Math.random() * 4;
    const push = strength >= 1 ? 170 + Math.random() * 130 : 80;
    const heading = Math.random() * Math.PI * 2;

    omega = clamp(omega + direction * spin, -38, 38);
    vx = clamp(vx + Math.cos(heading) * push, -560, 560);
    vy = clamp(vy + Math.sin(heading) * push, -560, 560);

    flicks += 1;
    updateFlicks();
    startLoop();
  }

  function onPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    event.preventDefault();
    dragging = true;
    pointerId = event.pointerId;
    lastX = event.clientX;
    lastY = event.clientY;
    lastT = performance.now();
    dragMoved = 0;
    samples = [];
    omega = 0;
    vx = 0;
    vy = 0;

    try {
      chair.setPointerCapture(pointerId);
    } catch (error) {
      // Pointer capture is a nice-to-have. Dragging still works without it.
    }

    chair.classList.add("is-grabbed");
    startLoop();
  }

  function onPointerMove(event) {
    if (!dragging || event.pointerId !== pointerId) return;

    const now = performance.now();
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    const dt = Math.max(0.004, (now - lastT) / 1000);

    lastX = event.clientX;
    lastY = event.clientY;
    lastT = now;

    const delta = dx * 0.013;

    angle += delta;
    x += dx * 0.5;
    y += dy * 0.5;
    dragMoved += Math.abs(dx) + Math.abs(dy);

    samples.push({ t: now, delta });
    while (samples.length && now - samples[0].t > 130) samples.shift();

    render();
  }

  function endDrag(event, cancelled) {
    if (!dragging || (event && event.pointerId !== pointerId)) return;

    const now = performance.now();
    const wasClick = dragMoved < 5;

    dragging = false;

    if (pointerId !== null) {
      try {
        chair.releasePointerCapture(pointerId);
      } catch (error) {
        // The pointer may already be released.
      }
      pointerId = null;
    }

    chair.classList.remove("is-grabbed");

    if (wasClick && !cancelled) {
      flick(1);
      return;
    }

    if (!cancelled) {
      while (samples.length && now - samples[0].t > 140) samples.shift();

      let total = 0;
      let firstT = now;
      let finalT = now;

      if (samples.length) {
        firstT = samples[0].t;
        finalT = samples[samples.length - 1].t;
        for (const sample of samples) total += sample.delta;
      }

      const span = Math.max(0.016, (finalT - firstT) / 1000 + 0.016);
      omega = clamp(total / span, -32, 32);

      if (Math.abs(omega) > 0.4) {
        flicks += 1;
        updateFlicks();
      }
    }

    startLoop();
  }

  chair.addEventListener("pointerdown", onPointerDown);
  chair.addEventListener("pointermove", onPointerMove);
  chair.addEventListener("pointerup", (event) => endDrag(event, false));
  chair.addEventListener("pointercancel", (event) => endDrag(event, true));

  flickBtn.addEventListener("click", () => flick(1));

  window.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    if (event.code !== "Space" && event.key !== "Enter") return;

    const tag = event.target && event.target.tagName;
    if (tag === "BUTTON" || tag === "A" || tag === "INPUT" || tag === "TEXTAREA") return;

    event.preventDefault();
    flick(1);
  });

  window.addEventListener("resize", render);

  render();
})();
