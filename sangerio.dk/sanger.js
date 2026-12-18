(() => {
  const video = document.getElementById("video");
  const startScreen = document.getElementById("start");
  const startBtn = document.getElementById("start-btn");
  const resetBtn = document.getElementById("reset");
  const hud = document.getElementById("hud");
  const timerEl = document.getElementById("timer");
  const speedEl = document.getElementById("speed");

  // Most browsers top out HTML video playbackRate at 16. Above that, a small
  // virtual timeline moves through the clip by seeking, so there is no limit.
  const NATIVE_CAP = 16;
  const FALLBACK_DURATION = 14.9;

  let started = false;
  let startAt = 0;
  let rafId = 0;
  let hideTimer = 0;
  let duration = FALLBACK_DURATION;
  let mode = "native";
  let virtualTime = 0;
  let lastFrame = 0;
  let lastSeek = 0;

  function readDuration() {
    if (Number.isFinite(video.duration) && video.duration > 0) {
      duration = video.duration;
    }
  }

  video.addEventListener("loadedmetadata", readDuration);
  video.addEventListener("durationchange", readDuration);
  if (video.readyState >= 1) readDuration();

  // The speed starts at 1x and grows with the square of the time on the clock.
  function speedAt(seconds) {
    return 1 + (seconds * seconds) / 20;
  }

  function formatTime(seconds) {
    const whole = Math.floor(seconds);
    const minutes = Math.floor(whole / 60);
    const secs = whole % 60;
    const tenths = Math.floor((seconds - whole) * 10);
    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
  }

  function formatSpeed(value) {
    if (value < 100) return value.toFixed(2);
    if (value < 1000) return value.toFixed(1);
    return Math.round(value).toLocaleString("en-US");
  }

  function setNativeRate(rate) {
    try {
      video.playbackRate = rate;
    } catch (error) {
      // Some browsers reject rates they do not support. The check below catches it.
    }
    return video.playbackRate;
  }

  function enterSeekMode(now) {
    mode = "seek";
    const current = Number.isFinite(video.currentTime) ? video.currentTime : 0;
    virtualTime = ((current % duration) + duration) % duration;
    lastFrame = now;
    lastSeek = 0;
    try {
      video.pause();
    } catch (error) {
      // Ignore a pause failure. The loop will keep trying.
    }
  }

  function frame(now) {
    if (!started) return;

    const elapsed = Math.max(0, (now - startAt) / 1000);
    const speed = speedAt(elapsed);

    timerEl.textContent = formatTime(elapsed);
    speedEl.textContent = `×${formatSpeed(speed)}`;

    if (mode === "native") {
      if (speed <= NATIVE_CAP) {
        const actual = setNativeRate(speed);
        // If this browser cannot reach the requested native rate, switch early.
        if (elapsed > 0.4 && speed > 1.25 && actual + 0.25 < speed) {
          enterSeekMode(now);
        }
      } else {
        enterSeekMode(now);
      }
    }

    if (mode === "seek") {
      const dt = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000));
      lastFrame = now;
      virtualTime = (virtualTime + speed * dt) % duration;

      if (video.readyState >= 2 && now - lastSeek >= 30) {
        try {
          video.currentTime = virtualTime;
        } catch (error) {
          // Ignore a seek failure. The next frame will try again.
        }
        lastSeek = now;
      }
    }

    rafId = window.requestAnimationFrame(frame);
  }

  function start() {
    if (started) return;
    started = true;

    window.clearTimeout(hideTimer);
    readDuration();

    startAt = performance.now();
    mode = "native";
    virtualTime = 0;
    lastFrame = startAt;
    lastSeek = 0;

    timerEl.textContent = "00:00.0";
    speedEl.textContent = "×1.00";
    hud.hidden = false;
    resetBtn.hidden = false;

    startScreen.classList.add("is-leaving");
    hideTimer = window.setTimeout(() => {
      if (started) startScreen.hidden = true;
    }, 250);

    video.muted = true;
    try {
      video.currentTime = 0;
    } catch (error) {
      // The clip may not be ready yet. Playing from the start is fine too.
    }
    setNativeRate(1);

    const playAttempt = video.play();
    if (playAttempt && typeof playAttempt.catch === "function") {
      playAttempt.catch(() => {
        // Muted playback is normally allowed. If it is blocked, the timer still runs.
      });
    }

    window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(frame);
  }

  function reset() {
    started = false;
    window.cancelAnimationFrame(rafId);
    rafId = 0;
    window.clearTimeout(hideTimer);

    mode = "native";
    virtualTime = 0;

    try {
      video.pause();
      video.currentTime = 0;
      video.playbackRate = 1;
    } catch (error) {
      // Ignore a reset failure on a browser that has not loaded the clip yet.
    }

    timerEl.textContent = "00:00.0";
    speedEl.textContent = "×1.00";
    hud.hidden = true;
    resetBtn.hidden = true;
    startScreen.hidden = false;
    startScreen.classList.remove("is-leaving");

    try {
      startBtn.focus({ preventScroll: true });
    } catch (error) {
      startBtn.focus();
    }
  }

  startBtn.addEventListener("click", start);
  resetBtn.addEventListener("click", reset);
})();
