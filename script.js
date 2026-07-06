const TRANSLATIONS = {
  pt: {
    eyebrow: "JOGO DE MEMÓRIA",
    title1: "Testa a tua",
    title2: "Memória",
    tagline: "Vira duas cartas de cada vez e encontra todos os pares. Memoriza a posição, evita erros e bate o teu recorde.",
    diffEasy: "Fácil",
    diffEasyMeta: "6 pares",
    diffNormal: "Normal",
    diffNormalMeta: "8 pares",
    diffHard: "Difícil",
    diffHardMeta: "12 pares",
    movesLabel: "Jogadas",
    timeLabel: "Tempo",
    pairsLabel: "Pares",
    bestLabel: "Melhor",
    newGameBtn: "Novo Jogo",
    peekMsg: "Memoriza as cartas...",
    consoleHint: "💡 Dica: abre a consola do navegador para veres informação de desenvolvimento.",
    splashTagline: "A baralhar as cartas",
    splashSkip: "toca para continuar",
    footerBy: "Desenvolvido por",
    playAgainBtn: "Jogar Novamente",
    closeBtn: "Fechar",
    feedbackMatch: "✨ Par encontrado!",
    feedbackMismatch: "❌ Tenta outra vez",
    feedbackCheat: "🚫 Já escolhida, tenta outra",
    winTitle: "Parabéns!",
    winText: (moves, secs) => `Encontraste todos os pares em ${moves} jogadas, em ${secs}s.`,
    statMoves: "Jogadas",
    statTime: "Tempo",
    statBest: "Recorde",
    newBest: "🏆 Novo recorde!",
    bestFormat: (moves, secs) => `${moves} jog. · ${secs}s`,
    cardAria: (n) => `Carta ${n}`,
  },
  en: {
    eyebrow: "MEMORY GAME",
    title1: "Test your",
    title2: "Memory",
    tagline: "Flip two cards at a time and find every pair. Memorize the positions, avoid mistakes and beat your best score.",
    diffEasy: "Easy",
    diffEasyMeta: "6 pairs",
    diffNormal: "Normal",
    diffNormalMeta: "8 pairs",
    diffHard: "Hard",
    diffHardMeta: "12 pairs",
    movesLabel: "Moves",
    timeLabel: "Time",
    pairsLabel: "Pairs",
    bestLabel: "Best",
    newGameBtn: "New Game",
    peekMsg: "Memorize the cards...",
    consoleHint: "💡 Tip: open the browser console for developer info.",
    splashTagline: "Shuffling the cards",
    splashSkip: "tap to continue",
    footerBy: "Developed by",
    playAgainBtn: "Play Again",
    closeBtn: "Close",
    feedbackMatch: "✨ Match found!",
    feedbackMismatch: "❌ Try again",
    feedbackCheat: "🚫 Already picked, choose another",
    winTitle: "Well done!",
    winText: (moves, secs) => `You found every pair in ${moves} moves, in ${secs}s.`,
    statMoves: "Moves",
    statTime: "Time",
    statBest: "Best",
    newBest: "🏆 New record!",
    bestFormat: (moves, secs) => `${moves} mv · ${secs}s`,
    cardAria: (n) => `Card ${n}`,
  },
};

const MASTER_SYMBOLS = ["🍔", "🍟", "🌭", "🍕", "🍦", "🥤", "🍩", "🧁", "🍪", "🍰", "🍫", "🍿"];

const DIFFICULTIES = {
  easy: { pairs: 6, cols: 4, peek: 1400 },
  normal: { pairs: 8, cols: 4, peek: 1600 },
  hard: { pairs: 12, cols: 6, peek: 2000 },
};

const STORAGE_LANG = "memoryHD:lang";
const STORAGE_SOUND = "memoryHD:sound";
const bestKey = (diff) => `memoryHD:best:${diff}`;

const state = {
  lang: localStorage.getItem(STORAGE_LANG) || (navigator.language?.startsWith("pt") ? "pt" : "en"),
  soundOn: localStorage.getItem(STORAGE_SOUND) !== "off",
  difficulty: "normal",
  deck: [],
  flippedIds: [],
  matchesFound: 0,
  totalPairs: 8,
  moves: 0,
  locked: true,
  over: false,
  startTime: 0,
  timerInterval: null,
  elapsedSeconds: 0,
};

const el = (id) => document.getElementById(id);
const board = el("board");
const peekMsg = el("peek-msg");
const feedbackEl = el("feedback");
const movesValueEl = el("moves-value");
const timeValueEl = el("time-value");
const pairsValueEl = el("pairs-value");
const bestValueEl = el("best-value");
const gameCard = el("game-card");
const modalOverlay = el("modal-overlay");
const modalIcon = el("modal-icon");
const modalTitle = el("modal-title");
const modalText = el("modal-text");
const modalStats = el("modal-stats");

function t(key, ...args) {
  const value = TRANSLATIONS[state.lang][key];
  return typeof value === "function" ? value(...args) : value;
}

function applyTranslations() {
  document.documentElement.lang = state.lang === "pt" ? "pt-PT" : "en";
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.getAttribute("data-i18n");
    const value = TRANSLATIONS[state.lang][key];
    if (typeof value === "string") node.textContent = value;
  });
  el("lang-label").textContent = state.lang.toUpperCase();
  el("lang-flag").textContent = state.lang === "pt" ? "🇵🇹" : "🇬🇧";
  updateBestDisplay();
  updatePairsDisplay();
}

function setLang(lang) {
  state.lang = lang;
  localStorage.setItem(STORAGE_LANG, lang);
  applyTranslations();
}

el("lang-toggle").addEventListener("click", () => {
  setLang(state.lang === "pt" ? "en" : "pt");
  playTone(520, 0.05);
});

/* ---------------- Sound ---------------- */
let audioCtx = null;
function playTone(freq, duration, type = "sine", gainValue = 0.05) {
  if (!state.soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = gainValue;
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    /* audio unsupported */
  }
}

function playSequence(notes) {
  if (!state.soundOn) return;
  notes.forEach(([freq, delay, duration]) => {
    setTimeout(() => playTone(freq, duration || 0.15), delay);
  });
}

el("sound-toggle").addEventListener("click", () => {
  state.soundOn = !state.soundOn;
  localStorage.setItem(STORAGE_SOUND, state.soundOn ? "on" : "off");
  el("sound-icon").textContent = state.soundOn ? "🔊" : "🔇";
  if (state.soundOn) playTone(440, 0.08);
});

/* ---------------- Difficulty ---------------- */
document.querySelectorAll(".diff-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".diff-btn").forEach((b) => {
      b.classList.remove("is-active");
      b.setAttribute("aria-checked", "false");
    });
    btn.classList.add("is-active");
    btn.setAttribute("aria-checked", "true");
    startGame(btn.dataset.diff);
    playTone(360, 0.08);
  });
});

/* ---------------- Helpers ---------------- */
function shuffle(array) {
  const arr = array.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const s = Math.floor(totalSeconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function updateBestDisplay() {
  const raw = localStorage.getItem(bestKey(state.difficulty));
  if (!raw) {
    bestValueEl.textContent = "—";
    return;
  }
  const best = JSON.parse(raw);
  bestValueEl.textContent = t("bestFormat", best.moves, best.time);
}

function updatePairsDisplay() {
  pairsValueEl.textContent = `${state.matchesFound}/${state.totalPairs}`;
}

/* ---------------- Timer ---------------- */
function startTimer() {
  stopTimer();
  state.startTime = Date.now();
  state.timerInterval = setInterval(() => {
    state.elapsedSeconds = Math.floor((Date.now() - state.startTime) / 1000);
    timeValueEl.textContent = formatTime(state.elapsedSeconds);
  }, 250);
}

function stopTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
}

/* ---------------- Board ---------------- */
function buildDeck(pairs) {
  const symbols = MASTER_SYMBOLS.slice(0, pairs);
  const doubled = symbols.concat(symbols);
  return shuffle(doubled).map((symbol, index) => ({
    id: index,
    symbol,
    matched: false,
  }));
}

function renderBoard() {
  board.innerHTML = "";
  board.style.setProperty("--cols", DIFFICULTIES[state.difficulty].cols);

  state.deck.forEach((card) => {
    const cardEl = document.createElement("div");
    cardEl.className = "card";
    cardEl.dataset.id = String(card.id);
    cardEl.setAttribute("role", "button");
    cardEl.setAttribute("tabindex", "0");
    cardEl.setAttribute("aria-label", t("cardAria", card.id + 1));

    cardEl.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-face--back"></div>
        <div class="card-face card-face--front">${card.symbol}</div>
      </div>
    `;

    cardEl.addEventListener("click", () => onCardClick(card.id));
    cardEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onCardClick(card.id);
      }
    });

    board.appendChild(cardEl);
  });
}

function cardElement(id) {
  return board.querySelector(`.card[data-id="${id}"]`);
}

function peekAllCards(duration, callback) {
  state.locked = true;
  peekMsg.classList.add("is-visible");
  document.querySelectorAll(".card").forEach((c) => c.classList.add("flipped"));

  setTimeout(() => {
    document.querySelectorAll(".card").forEach((c) => {
      if (!c.classList.contains("matched")) c.classList.remove("flipped");
    });
    peekMsg.classList.remove("is-visible");
    state.locked = false;
    if (callback) callback();
  }, duration);
}

/* ---------------- Game flow ---------------- */
function startGame(difficulty = state.difficulty) {
  const cfg = DIFFICULTIES[difficulty];
  state.difficulty = difficulty;
  state.totalPairs = cfg.pairs;
  state.deck = buildDeck(cfg.pairs);
  state.flippedIds = [];
  state.matchesFound = 0;
  state.moves = 0;
  state.over = false;
  state.elapsedSeconds = 0;
  stopTimer();

  console.log(`%c🧠 [dev] symbols: ${MASTER_SYMBOLS.slice(0, cfg.pairs).join(" ")}`, "color:#a855f7;font-weight:bold");

  movesValueEl.textContent = "0";
  timeValueEl.textContent = "00:00";
  updatePairsDisplay();
  updateBestDisplay();
  feedbackEl.textContent = " ";
  feedbackEl.className = "feedback";
  closeModal();

  renderBoard();
  peekAllCards(cfg.peek);
}

function onCardClick(id) {
  if (state.locked || state.over) return;

  const cardData = state.deck.find((c) => c.id === id);
  const cardEl = cardElement(id);
  if (!cardData || cardData.matched || cardEl.classList.contains("flipped")) return;
  if (state.flippedIds.includes(id)) return;

  if (!state.startTime || state.moves === 0) {
    if (!state.timerInterval) startTimer();
  }

  cardEl.classList.add("flipped");
  state.flippedIds.push(id);
  playTone(600, 0.06);

  if (state.flippedIds.length === 2) {
    state.locked = true;
    state.moves++;
    movesValueEl.textContent = String(state.moves);

    const [firstId, secondId] = state.flippedIds;
    const first = state.deck.find((c) => c.id === firstId);
    const second = state.deck.find((c) => c.id === secondId);

    if (first.symbol === second.symbol) {
      setTimeout(() => resolveMatch(firstId, secondId), 420);
    } else {
      setTimeout(() => resolveMismatch(firstId, secondId), 800);
    }
  }
}

function resolveMatch(firstId, secondId) {
  const firstEl = cardElement(firstId);
  const secondEl = cardElement(secondId);
  firstEl.classList.add("matched");
  secondEl.classList.add("matched");

  state.deck.find((c) => c.id === firstId).matched = true;
  state.deck.find((c) => c.id === secondId).matched = true;
  state.matchesFound++;
  updatePairsDisplay();

  feedbackEl.textContent = t("feedbackMatch");
  feedbackEl.className = "feedback match";
  playSequence([[720, 0, 0.1], [900, 90, 0.15]]);

  state.flippedIds = [];
  state.locked = false;

  if (state.matchesFound === state.totalPairs) {
    endGame();
  }
}

function resolveMismatch(firstId, secondId) {
  const firstEl = cardElement(firstId);
  const secondEl = cardElement(secondId);
  firstEl.classList.add("mismatch");
  secondEl.classList.add("mismatch");

  feedbackEl.textContent = t("feedbackMismatch");
  feedbackEl.className = "feedback mismatch";
  playTone(180, 0.18, "square", 0.05);

  setTimeout(() => {
    firstEl.classList.remove("flipped", "mismatch");
    secondEl.classList.remove("flipped", "mismatch");
    feedbackEl.textContent = " ";
    feedbackEl.className = "feedback";
    state.flippedIds = [];
    state.locked = false;
  }, 420);
}

function endGame() {
  state.over = true;
  stopTimer();

  const elapsed = state.elapsedSeconds || Math.max(1, Math.round((Date.now() - state.startTime) / 1000));
  const bestRaw = localStorage.getItem(bestKey(state.difficulty));
  const best = bestRaw ? JSON.parse(bestRaw) : null;
  let isNewBest = false;

  if (!best || state.moves < best.moves || (state.moves === best.moves && elapsed < best.time)) {
    localStorage.setItem(bestKey(state.difficulty), JSON.stringify({ moves: state.moves, time: elapsed }));
    isNewBest = true;
  }

  modalIcon.textContent = "🎉";
  modalTitle.textContent = t("winTitle");
  modalText.textContent = t("winText", state.moves, elapsed);
  playSequence([[523, 0], [659, 90], [784, 180], [1047, 280, 0.3]]);
  spawnConfetti();

  modalStats.innerHTML = `
    <div class="m-stat">
      <span class="m-stat-value">${state.moves}</span>
      <span class="m-stat-label">${t("statMoves")}</span>
    </div>
    <div class="m-stat">
      <span class="m-stat-value">${elapsed}s</span>
      <span class="m-stat-label">${t("statTime")}</span>
    </div>
    <div class="m-stat">
      <span class="m-stat-value">${isNewBest ? t("newBest") : t("bestFormat", best?.moves ?? state.moves, best?.time ?? elapsed)}</span>
      <span class="m-stat-label">${t("statBest")}</span>
    </div>
  `;
  updateBestDisplay();
  openModal();
}

el("reset-btn").addEventListener("click", () => startGame());
el("modal-replay").addEventListener("click", () => startGame());
el("modal-close").addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

function openModal() {
  modalOverlay.classList.add("is-open");
}
function closeModal() {
  modalOverlay.classList.remove("is-open");
}

/* Glow following pointer on the card */
gameCard.addEventListener("pointermove", (e) => {
  const rect = gameCard.getBoundingClientRect();
  gameCard.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
  gameCard.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
});

/* ---------------- Confetti ---------------- */
const confettiCanvas = el("confetti-canvas");
const confettiCtx = confettiCanvas.getContext("2d");
let confettiParticles = [];
let confettiRAF = null;

function resizeConfettiCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeConfettiCanvas);
resizeConfettiCanvas();

function spawnConfetti() {
  const colors = ["#8b5cf6", "#c084fc", "#ec4899", "#f472b6", "#10b981", "#3b82f6"];
  confettiParticles = Array.from({ length: 120 }, () => ({
    x: Math.random() * confettiCanvas.width,
    y: -20 - Math.random() * confettiCanvas.height * 0.5,
    size: 5 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    speedY: 2 + Math.random() * 3,
    speedX: (Math.random() - 0.5) * 2,
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 10,
    life: 0,
  }));
  if (!confettiRAF) confettiTick();
}

function confettiTick() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  let alive = false;
  confettiParticles.forEach((p) => {
    p.y += p.speedY;
    p.x += p.speedX;
    p.rotation += p.rotationSpeed;
    p.life++;
    if (p.y < confettiCanvas.height + 20 && p.life < 420) alive = true;
    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate((p.rotation * Math.PI) / 180);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    confettiCtx.restore();
  });
  if (alive) {
    confettiRAF = requestAnimationFrame(confettiTick);
  } else {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiRAF = null;
  }
}

/* ---------------- Ambient background ---------------- */
const bgCanvas = el("bg-canvas");
const bgCtx = bgCanvas.getContext("2d");
let particles = [];

function resizeBgCanvas() {
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeBgCanvas);
resizeBgCanvas();

function initParticles() {
  const count = Math.min(70, Math.floor((window.innerWidth * window.innerHeight) / 18000));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * bgCanvas.width,
    y: Math.random() * bgCanvas.height,
    r: 0.6 + Math.random() * 1.8,
    speed: 0.08 + Math.random() * 0.22,
    drift: (Math.random() - 0.5) * 0.15,
    alpha: 0.15 + Math.random() * 0.35,
  }));
}
initParticles();
window.addEventListener("resize", initParticles);

function bgTick() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

  const g1 = bgCtx.createRadialGradient(
    bgCanvas.width * 0.2, bgCanvas.height * 0.15, 0,
    bgCanvas.width * 0.2, bgCanvas.height * 0.15, bgCanvas.width * 0.5
  );
  g1.addColorStop(0, "rgba(139,92,246,0.10)");
  g1.addColorStop(1, "rgba(139,92,246,0)");
  bgCtx.fillStyle = g1;
  bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);

  const g2 = bgCtx.createRadialGradient(
    bgCanvas.width * 0.85, bgCanvas.height * 0.75, 0,
    bgCanvas.width * 0.85, bgCanvas.height * 0.75, bgCanvas.width * 0.5
  );
  g2.addColorStop(0, "rgba(236,72,153,0.08)");
  g2.addColorStop(1, "rgba(236,72,153,0)");
  bgCtx.fillStyle = g2;
  bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);

  particles.forEach((p) => {
    p.y -= p.speed;
    p.x += p.drift;
    if (p.y < -5) { p.y = bgCanvas.height + 5; p.x = Math.random() * bgCanvas.width; }
    if (p.x < -5) p.x = bgCanvas.width + 5;
    if (p.x > bgCanvas.width + 5) p.x = -5;
    bgCtx.beginPath();
    bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    bgCtx.fillStyle = `rgba(226,232,240,${p.alpha})`;
    bgCtx.fill();
  });

  requestAnimationFrame(bgTick);
}
bgTick();

/* ---------------- Splash screen ---------------- */
const splash = el("splash");

function dismissSplash() {
  if (splash.classList.contains("is-hidden")) return;
  splash.classList.add("is-hidden");
  document.body.classList.remove("no-scroll");
  window.removeEventListener("keydown", onSplashKey);
  setTimeout(() => splash.remove(), 650);
}

function onSplashKey(e) {
  if (e.key === "Enter" || e.key === " " || e.key === "Escape") dismissSplash();
}

document.body.classList.add("no-scroll");
splash.addEventListener("click", dismissSplash);
window.addEventListener("keydown", onSplashKey);
setTimeout(dismissSplash, 2800);

/* ---------------- Init ---------------- */
el("sound-icon").textContent = state.soundOn ? "🔊" : "🔇";
applyTranslations();
startGame(state.difficulty);
