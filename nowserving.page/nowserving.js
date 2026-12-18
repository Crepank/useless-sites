(() => {
  const board = document.getElementById("board");
  const digitsEl = document.getElementById("digits");
  const checksEl = document.getElementById("checks");
  const messageEl = document.getElementById("message");
  const checkBtn = document.getElementById("check-btn");

  const START = 397;
  const YOURS = 404;

  const beforeSkip = [
    "Not yet.",
    "Still not your turn.",
    "The clerk is on a break.",
    "No. Try again.",
    "Your patience has been noted and filed.",
    "Somebody lost the stamp.",
    "The queue is moving. Just not to you."
  ];

  const afterSkip = [
    "404 was skipped. Suspicious.",
    "404 remains uncalled. Rude.",
    "It went past your number. Maybe it is personal.",
    "The board says “almost”. It is lying.",
    "Still not 404. The board is very confident about that.",
    "Your ticket is getting nervous.",
    "The number 404 has filed a complaint."
  ];

  let serving = START;
  let checks = 0;
  let skipped = false;
  let lastMessage = -1;

  function renderBoard(value, animate) {
    const text = String(value);
    digitsEl.replaceChildren();

    for (const character of text) {
      const digit = document.createElement("span");
      digit.className = animate ? "digit is-new" : "digit";
      digit.textContent = character;
      digitsEl.appendChild(digit);
    }

    board.setAttribute("aria-label", `Now serving ${value}`);
  }

  function renderChecks() {
    checksEl.textContent = checks === 1 ? "1 check" : `${checks} checks`;
  }

  function nextMessage() {
    const pool = skipped ? afterSkip : beforeSkip;
    let index = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && index === lastMessage) {
      index = (index + 1) % pool.length;
    }
    lastMessage = index;
    return pool[index];
  }

  function checkBoard() {
    const step = 1 + Math.floor(Math.random() * 3);
    let next = serving + step;
    let skippedNow = false;

    // The board can pass 404, but it can never land on it.
    if (serving < YOURS && next >= YOURS) {
      next = YOURS + 1;
      skippedNow = true;
      skipped = true;
    }

    serving = next;
    checks += 1;

    renderBoard(serving, true);
    renderChecks();

    let message;
    if (skippedNow) {
      message = "It skipped 404. Strange.";
    } else if (serving === 403 && checks <= 4) {
      message = "403. One away. Probably.";
    } else if (serving === 400 && checks <= 3) {
      message = "400. The board is warming up.";
    } else if (checks === 1) {
      message = `${serving}. Not you.`;
    } else {
      message = nextMessage();
    }

    messageEl.textContent = message;
  }

  checkBtn.addEventListener("click", checkBoard);

  renderBoard(serving, false);
  renderChecks();
})();
