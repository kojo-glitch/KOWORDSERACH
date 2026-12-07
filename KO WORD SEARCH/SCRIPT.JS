/* =========================================================
   LEXICON QUEST 2026 — COMPLETE WORD SEARCH GAME ENGINE
   ========================================================= */

const CATEGORIES = {
  Animals: {
    icon: "🦁",
    words: [
      "CHEETAH", "ELEPHANT", "DOLPHIN", "PENGUIN", "GIRAFFE", "KANGAROO",
      "PANTHER", "FLAMINGO", "OCTOPUS", "GORILLA", "LEOPARD", "FALCON",
      "CHAMELEON", "CROCODILE", "ALBATROSS", "HEDGEHOG", "WOLVERINE", "JAGUAR"
    ]
  },
  Countries: {
    icon: "🌍",
    words: [
      "GHANA", "CANADA", "BRAZIL", "JAPAN", "GERMANY", "NIGERIA",
      "MOROCCO", "NORWAY", "AUSTRALIA", "PORTUGAL", "KENYA", "ICELAND",
      "ARGENTINA", "THAILAND", "SWEDEN", "EGYPT", "COLOMBIA", "SINGAPORE"
    ]
  },
  Food: {
    icon: "🍕",
    words: [
      "AVOCADO", "PINEAPPLE", "ESPRESSO", "CROISSANT", "CINNAMON", "BLUEBERRY",
      "MANGO", "SPAGHETTI", "HAZELNUT", "BROCCOLI", "PANCAKE", "LASAGNA",
      "WATERMELON", "PISTACHIO", "TURMERIC", "DUMPLING", "PLANTAIN", "ARTICHOKE"
    ]
  },
  Technology: {
    icon: "💻",
    words: [
      "ALGORITHM", "DATABASE", "QUANTUM", "FIREWALL", "COMPILER", "ROBOTICS",
      "BLOCKCHAIN", "ETHERNET", "PROCESSOR", "SOFTWARE", "SATELLITE", "ENCRYPTION",
      "BANDWIDTH", "INTERFACE", "SILICON", "FRAMEWORK", "TERMINAL", "PROTOCOL"
    ]
  },
  Sports: {
    icon: "⚽",
    words: [
      "FOOTBALL", "MARATHON", "BADMINTON", "ARCHERY", "GYMNASTICS", "SWIMMING",
      "BASKETBALL", "ATHLETICS", "VOLLEYBALL", "CYCLING", "WRESTLING", "CRICKET",
      "TRIATHLON", "FENCING", "BASEBALL", "SPRINTER", "CHAMPION", "STADIUM"
    ]
  },
  Education: {
    icon: "🎓",
    words: [
      "SYLLABUS", "LECTURE", "UNIVERSITY", "RESEARCH", "SCHOLARSHIP", "TEXTBOOK",
      "GRADUATE", "SEMINAR", "DIPLOMA", "CURRICULUM", "PROFESSOR", "ACADEMIC",
      "TUTORIAL", "LIBRARY", "THESIS", "CAMPUS", "LITERACY", "MENTORSHIP"
    ]
  },
  Science: {
    icon: "🔬",
    words: [
      "MOLECULE", "GRAVITY", "ELECTRON", "CATALYST", "SPECTRUM", "ORGANISM",
      "ISOTOPE", "VELOCITY", "MAGNETISM", "ASTEROID", "GENETICS", "OSMOSIS",
      "NEBULA", "ELEMENT", "RADIATION", "PHOTON", "ENTROPY", "ECOSYSTEM"
    ]
  },
  Business: {
    icon: "📈",
    words: [
      "STRATEGY", "REVENUE", "EQUITY", "PORTFOLIO", "DIVIDEND", "LOGISTICS",
      "MARKETING", "VENTURE", "CAPITAL", "INNOVATION", "COMMERCE", "AUDIT",
      "ENTERPRISE", "BUDGET", "VALUATION", "SYNERGY", "PROFIT", "CONTRACT"
    ]
  },
  Nature: {
    icon: "🌿",
    words: [
      "WATERFALL", "GLACIER", "VOLCANO", "RAINFOREST", "CANYON", "HORIZON",
      "SAVANNAH", "MONSOON", "ESTUARY", "PENINSULA", "SEQUOIA", "AURORA",
      "ARCHIPELAGO", "MEADOW", "TUNDRA", "LAGOON", "SUMMIT", "CORAL"
    ]
  },
  "General Knowledge": {
    icon: "🧠",
    words: [
      "ODYSSEY", "SYMPHONY", "LABYRINTH", "CHRONICLE", "MONUMENT", "COMPASS",
      "HERITAGE", "SOLSTICE", "MERIDIAN", "TAPESTRY", "RENAISSANCE", "PARADOX",
      "EXPEDITION", "PHILOSOPHY", "SCULPTURE", "ARCHITECT", "HARMONY", "LEGACY"
    ]
  }
};

const DIFFICULTIES = {
  easy: {
    label: "Easy",
    size: 8,
    wordCount: 6,
    time: 180,
    multiplier: 1.0,
    // Horizontal & Vertical forwards only
    directions: [
      [0, 1], [1, 0]
    ]
  },
  medium: {
    label: "Medium",
    size: 10,
    wordCount: 8,
    time: 240,
    multiplier: 1.5,
    // Horizontal, Vertical & Diagonal forwards
    directions: [
      [0, 1], [1, 0], [1, 1], [-1, 1]
    ]
  },
  hard: {
    label: "Hard",
    size: 12,
    wordCount: 10,
    time: 300,
    multiplier: 2.0,
    // Forwards & Backwards + Diagonals
    directions: [
      [0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1]
    ]
  },
  expert: {
    label: "Expert",
    size: 15,
    wordCount: 14,
    time: 390,
    multiplier: 3.0,
    // All 8 compass directions
    directions: [
      [0, 1], [0, -1], [1, 0], [-1, 0],
      [1, 1], [-1, -1], [1, -1], [-1, 1]
    ]
  }
};

const WORD_COLORS = [
  "#6366f1", "#10b981", "#f59e0b", "#ec4899", "#06b6d4",
  "#8b5cf6", "#ef4444", "#14b8a6", "#f97316", "#3b82f6",
  "#84cc16", "#d946ef", "#0ea5e9", "#eab308"
];

/* =========================================================
   WEB AUDIO SYNTHESIZER (NO EXTERNAL MP3 FILES NEEDED)
   ========================================================= */
class SoundFX {
  constructor() {
    this.ctx = null;
  }
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }
  playTone(freq, type = "sine", duration = 0.12, gainVal = 0.12) {
    if (!state.settings.sound) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }
  selectTick(step = 0) {
    this.playTone(340 + step * 35, "triangle", 0.06, 0.07);
  }
  wordFound() {
    this.playTone(523.25, "sine", 0.12, 0.14);
    setTimeout(() => this.playTone(659.25, "sine", 0.14, 0.14), 80);
    setTimeout(() => this.playTone(783.99, "triangle", 0.22, 0.16), 160);
  }
  wrongWord() {
    this.playTone(210, "sawtooth", 0.14, 0.08);
  }
  hint() {
    this.playTone(880, "sine", 0.18, 0.12);
  }
  victory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      setTimeout(() => this.playTone(n, "triangle", 0.26, 0.15), idx * 110);
    });
  }
}

const sfx = new SoundFX();

/* =========================================================
   PERSISTENT APPLICATION STATE (LOCALSTORAGE)
   ========================================================= */
const STORAGE_KEY = "lexicon_quest_2026_save";

const defaultSave = {
  settings: {
    mode: "dark",
    theme: "nebula",
    sound: true
  },
  stats: {
    totalScore: 0,
    gamesWon: 0,
    wordsFound: 0,
    bestScore: 0,
    dailyWins: 0,
    streak: 0,
    lastDailyDate: null
  },
  highScores: []
};

let state = loadSave();

function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultSave);
    const parsed = JSON.parse(raw);
    return {
      settings: { ...defaultSave.settings, ...parsed.settings },
      stats: { ...defaultSave.stats, ...parsed.stats },
      highScores: Array.isArray(parsed.highScores) ? parsed.highScores : []
    };
  } catch {
    return structuredClone(defaultSave);
  }
}

function persistSave() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderStatsUI();
}

/* =========================================================
   ACTIVE MATCH STATE
   ========================================================= */
let game = {
  category: "Animals",
  difficulty: "easy",
  isDaily: false,
  size: 8,
  grid: [],
  placedWords: [], // { word, cells: [{r,c}], found: boolean, color }
  score: 0,
  hintsLeft: 3,
  timeLeft: 180,
  timerId: null,
  paused: false,
  isDragging: false,
  startCell: null,
  selectedCells: []
};

/* =========================================================
   INITIALIZATION & UI WIRING
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  applyVisualSettings();
  renderCategories();
  renderStatsUI();
  bindEvents();
});

function bindEvents() {
  // Navigation
  document.getElementById("btnHomeLogo").addEventListener("click", () => {
    stopTimer();
    closeAllModals();
    showScreen("screen-home");
  });

  document.getElementById("btnStartPlay").addEventListener("click", () => {
    game.isDaily = false;
    showScreen("screen-category");
  });

  document.getElementById("btnDailyChallenge").addEventListener("click", startDailyChallenge);

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => showScreen(btn.dataset.nav));
  });

  // Difficulty Selection
  document.querySelectorAll(".diff-card").forEach((card) => {
    card.addEventListener("click", () => {
      game.difficulty = card.dataset.diff;
      game.isDaily = false;
      startNewGame();
    });
  });

  // Topbar Controls
  document.getElementById("btnSoundToggle").addEventListener("click", toggleSound);
  document.getElementById("btnModeToggle").addEventListener("click", toggleMode);
  document.getElementById("btnOpenSettings").addEventListener("click", () => {
    document.getElementById("modal-settings").classList.remove("hidden");
  });
  document.getElementById("btnCloseSettings").addEventListener("click", () => {
    document.getElementById("modal-settings").classList.add("hidden");
  });

  // Settings Modal Controls
  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.settings.theme = btn.dataset.themeChoice;
      applyVisualSettings();
      persistSave();
    });
  });
  document.getElementById("btnSettingsMode").addEventListener("click", toggleMode);
  document.getElementById("btnSettingsSound").addEventListener("click", toggleSound);
  document.getElementById("btnResetProgress").addEventListener("click", () => {
    if (confirm("Reset all high scores, streaks, and game statistics?")) {
      state.stats = structuredClone(defaultSave.stats);
      state.highScores = [];
      persistSave();
      showToast("Progress reset cleanly.");
    }
  });

  // Game HUD Controls
  document.getElementById("btnHint").addEventListener("click", useHint);
  document.getElementById("btnRestart").addEventListener("click", () => startNewGame());
  document.getElementById("btnPause").addEventListener("click", pauseGame);

  // Pause Modal Controls
  document.getElementById("btnResume").addEventListener("click", resumeGame);
  document.getElementById("btnPauseRestart").addEventListener("click", () => {
    closeAllModals();
    startNewGame();
  });
  document.getElementById("btnQuitToHome").addEventListener("click", () => {
    stopTimer();
    closeAllModals();
    showScreen("screen-home");
  });

  // Victory Modal Controls
  document.getElementById("btnPlayNext").addEventListener("click", () => {
    closeAllModals();
    startNewGame();
  });
  document.getElementById("btnChangeCategory").addEventListener("click", () => {
    closeAllModals();
    showScreen("screen-category");
  });
  document.getElementById("btnVictoryHome").addEventListener("click", () => {
    closeAllModals();
    showScreen("screen-home");
  });

  // Global Pointer Release for Drag Selection
  window.addEventListener("pointerup", handlePointerUp);
  window.addEventListener("pointercancel", handlePointerUp);
}

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById(screenId).classList.add("active");
}

function closeAllModals() {
  document.querySelectorAll(".modal-overlay").forEach((m) => m.classList.add("hidden"));
}

function toggleMode() {
  state.settings.mode = state.settings.mode === "dark" ? "light" : "dark";
  applyVisualSettings();
  persistSave();
}

function toggleSound() {
  state.settings.sound = !state.settings.sound;
  applyVisualSettings();
  persistSave();
  if (state.settings.sound) sfx.selectTick(2);
}

function applyVisualSettings() {
  document.documentElement.setAttribute("data-mode", state.settings.mode);
  document.documentElement.setAttribute("data-theme", state.settings.theme);

  document.getElementById("btnModeToggle").textContent = state.settings.mode === "dark" ? "☀️" : "🌙";
  document.getElementById("btnSoundToggle").textContent = state.settings.sound ? "🔊" : "🔇";
  document.getElementById("btnSettingsSound").textContent = `Sound: ${state.settings.sound ? "ON" : "OFF"}`;

  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.themeChoice === state.settings.theme);
  });
}

function renderCategories() {
  const container = document.getElementById("categoryGrid");
  container.innerHTML = "";

  Object.entries(CATEGORIES).forEach(([name, data]) => {
    const btn = document.createElement("button");
    btn.className = "cat-card glass";
    btn.innerHTML = `
      <span class="cat-icon">${data.icon}</span>
      <div class="cat-name">${name}</div>
      <div class="cat-count">${data.words.length} curated words</div>
    `;
    btn.addEventListener("click", () => {
      game.category = name;
      document.getElementById("selectedCategoryLabel").textContent = `${data.icon} ${name}`;
      showScreen("screen-difficulty");
    });
    container.appendChild(btn);
  });
}

function renderStatsUI() {
  const { stats, highScores } = state;
  document.getElementById("headerTotalScore").textContent = stats.totalScore.toLocaleString();
  document.getElementById("headerStreak").textContent = `${stats.streak}d`;
  document.getElementById("statGamesWon").textContent = stats.gamesWon;
  document.getElementById("statWordsFound").textContent = stats.wordsFound;
  document.getElementById("statBestScore").textContent = stats.bestScore.toLocaleString();
  document.getElementById("statDailyCompleted").textContent = stats.dailyWins;

  const todayKey = new Date().toISOString().slice(0, 10);
  const badge = document.getElementById("dailyStatusBadge");
  if (stats.lastDailyDate === todayKey) {
    badge.textContent = "DONE ✓";
  } else {
    badge.textContent = "NEW";
  }

  const list = document.getElementById("highScoresList");
  if (!highScores.length) {
    list.innerHTML = `<p class="empty-msg">No matches completed yet. Start your first grid!</p>`;
    return;
  }

  list.innerHTML = highScores
    .slice(0, 5)
    .map(
      (entry, idx) => `
      <div class="score-row">
        <span><strong>#${idx + 1}</strong> ${entry.category} <span class="muted-text">(${entry.difficulty})</span></span>
        <strong>${entry.score.toLocaleString()} pts</strong>
      </div>
    `
    )
    .join("");
}

/* =========================================================
   DAILY CHALLENGE SEEDED GENERATOR
   ========================================================= */
function startDailyChallenge() {
  const todayStr = new Date().toISOString().slice(0, 10);
  let hash = 0;
  for (let i = 0; i < todayStr.length; i++) {
    hash = (hash * 31 + todayStr.charCodeAt(i)) >>> 0;
  }
  const catNames = Object.keys(CATEGORIES);
  game.category = catNames[hash % catNames.length];
  game.difficulty = "hard";
  game.isDaily = true;
  startNewGame();
}

/* =========================================================
   PUZZLE GENERATION ENGINE
   ========================================================= */
function startNewGame() {
  stopTimer();
  const diffCfg = DIFFICULTIES[game.difficulty];
  game.size = diffCfg.size;
  game.score = 0;
  game.hintsLeft = 3;
  game.timeLeft = diffCfg.time;
  game.paused = false;
  game.isDragging = false;
  game.selectedCells = [];

  // Pick random words that fit within grid dimensions
  const pool = [...CATEGORIES[game.category].words]
    .filter((w) => w.length <= game.size)
    .sort(() => Math.random() - 0.5);

  const chosenWords = pool.slice(0, diffCfg.wordCount);
  const { grid, placed } = buildWordGrid(game.size, chosenWords, diffCfg.directions);

  game.grid = grid;
  game.placedWords = placed;

  // Update HUD
  document.getElementById("hudCategory").textContent = game.isDaily
    ? `📅 Daily: ${game.category}`
    : `${CATEGORIES[game.category].icon} ${game.category}`;
  document.getElementById("hudDifficulty").textContent = `${diffCfg.label} • ${game.size}×${game.size}`;
  document.getElementById("hintCount").textContent = game.hintsLeft;
  document.getElementById("liveWordPreview").textContent = "Drag across letters to select a word";

  renderBoard();
  renderWordBank();
  updateGameHUD();
  showScreen("screen-game");
  startTimer();
}

function buildWordGrid(size, words, directions) {
  const grid = Array.from({ length: size }, () => Array(size).fill(""));
  const placed = [];

  // Place longest words first for highest placement success
  const sortedWords = [...words].sort((a, b) => b.length - a.length);

  sortedWords.forEach((word, index) => {
    let success = false;
    for (let attempt = 0; attempt < 250 && !success; attempt++) {
      const [dr, dc] = directions[Math.floor(Math.random() * directions.length)];
      const startR = Math.floor(Math.random() * size);
      const startC = Math.floor(Math.random() * size);

      const endR = startR + dr * (word.length - 1);
      const endC = startC + dc * (word.length - 1);

      if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;

      let fits = true;
      const candidateCells = [];
      for (let i = 0; i < word.length; i++) {
        const r = startR + dr * i;
        const c = startC + dc * i;
        const existing = grid[r][c];
        if (existing !== "" && existing !== word[i]) {
          fits = false;
          break;
        }
        candidateCells.push({ r, c });
      }

      if (fits) {
        candidateCells.forEach(({ r, c }, i) => {
          grid[r][c] = word[i];
        });
        placed.push({
          word,
          cells: candidateCells,
          found: false,
          color: WORD_COLORS[index % WORD_COLORS.length]
        });
        success = true;
      }
    }
  });

  // Fill remaining empty spaces with random uppercase letters
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === "") {
        grid[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
      }
    }
  }

  return { grid, placed };
}

function renderBoard() {
  const gridEl = document.getElementById("wordGrid");
  gridEl.innerHTML = "";
  gridEl.style.gridTemplateColumns = `repeat(${game.size}, 1fr)`;

  for (let r = 0; r < game.size; r++) {
    for (let c = 0; c < game.size; c++) {
      const cell = document.createElement("div");
      cell.className = "grid-cell";
      cell.textContent = game.grid[r][c];
      cell.dataset.r = r;
      cell.dataset.c = c;

      cell.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (game.paused) return;
        game.isDragging = true;
        game.startCell = { r, c };
        updateSelectionPath({ r, c });
      });

      gridEl.appendChild(cell);
    }
  }

  // Smooth touch & mouse drag tracking across entire grid
  gridEl.onpointermove = (e) => {
    if (!game.isDragging || game.paused) return;
    const target = document.elementFromPoint(e.clientX, e.clientY);
    if (target && target.classList.contains("grid-cell")) {
      const r = Number(target.dataset.r);
      const c = Number(target.dataset.c);
      updateSelectionPath({ r, c });
    }
  };
}

function updateSelectionPath(endCell) {
  if (!game.startCell) return;
  const { r: r1, c: c1 } = game.startCell;
  const { r: r2, c: c2 } = endCell;

  const dr = r2 - r1;
  const dc = c2 - c1;

  // Snap strictly to valid straight lines (horizontal, vertical, or 45-degree diagonal)
  const absR = Math.abs(dr);
  const absC = Math.abs(dc);
  if (dr !== 0 && dc !== 0 && absR !== absC) return;

  const steps = Math.max(absR, absC);
  const stepR = dr === 0 ? 0 : dr / absR;
  const stepC = dc === 0 ? 0 : dc / absC;

  const path = [];
  for (let i = 0; i <= steps; i++) {
    path.push({ r: r1 + stepR * i, c: c1 + stepC * i });
  }

  if (path.length !== game.selectedCells.length) {
    sfx.selectTick(path.length);
  }

  game.selectedCells = path;

  // Highlight active cells
  document.querySelectorAll(".grid-cell.selecting").forEach((el) => el.classList.remove("selecting"));
  path.forEach(({ r, c }) => {
    const el = getCellEl(r, c);
    if (el) el.classList.add("selecting");
  });

  const formedWord = path.map(({ r, c }) => game.grid[r][c]).join("");
  document.getElementById("liveWordPreview").textContent = formedWord || "Drag across letters";
}

function handlePointerUp() {
  if (!game.isDragging) return;
  game.isDragging = false;

  const selectedStr = game.selectedCells.map(({ r, c }) => game.grid[r][c]).join("");
  const reversedStr = selectedStr.split("").reverse().join("");

  const match = game.placedWords.find(
    (item) => !item.found && (item.word === selectedStr || item.word === reversedStr)
  );

  document.querySelectorAll(".grid-cell.selecting").forEach((el) => el.classList.remove("selecting"));

  if (match) {
    markWordDiscovered(match);
  } else if (selectedStr.length > 1) {
    sfx.wrongWord();
  }

  game.selectedCells = [];
  document.getElementById("liveWordPreview").textContent = "Drag across letters to select a word";
}

function markWordDiscovered(match) {
  match.found = true;
  sfx.wordFound();

  const diffCfg = DIFFICULTIES[game.difficulty];
  const pointsEarned = Math.round(match.word.length * 25 * diffCfg.multiplier);
  game.score += pointsEarned;

  match.cells.forEach(({ r, c }) => {
    const el = getCellEl(r, c);
    if (el) {
      el.classList.add("found", "celebrate");
      el.style.background = match.color;
    }
  });

  renderWordBank();
  updateGameHUD();
  showToast(`✨ Found ${match.word}! +${pointsEarned} pts`);

  // Check Victory Condition
  if (game.placedWords.every((w) => w.found)) {
    handlePuzzleCompleted(true);
  }
}

function renderWordBank() {
  const listEl = document.getElementById("wordList");
  listEl.innerHTML = game.placedWords
    .map(
      (item) => `
      <li class="word-pill ${item.found ? "discovered" : ""}"
          style="${item.found ? `background:${item.color};border-color:${item.color}` : ""}">
        ${item.word}
      </li>
    `
    )
    .join("");

  const remaining = game.placedWords.filter((w) => !w.found).length;
  document.getElementById("bankRemainingLabel").textContent = `${remaining} left`;
}

function updateGameHUD() {
  const foundCount = game.placedWords.filter((w) => w.found).length;
  const totalCount = game.placedWords.length;
  const pct = totalCount ? Math.round((foundCount / totalCount) * 100) : 0;

  document.getElementById("hudScore").textContent = game.score.toLocaleString();
  document.getElementById("hudProgress").textContent = `${foundCount}/${totalCount}`;
  document.getElementById("gameProgressBar").style.width = `${pct}%`;
  renderTimerDisplay();
}

function getCellEl(r, c) {
  return document.querySelector(`.grid-cell[data-r="${r}"][data-c="${c}"]`);
}

/* =========================================================
   HINTS, TIMER, PAUSE & VICTORY FLOW
   ========================================================= */
function useHint() {
  if (game.paused) return;
  if (game.hintsLeft <= 0) {
    showToast("No hints left for this grid!");
    return;
  }

  const unfound = game.placedWords.find((w) => !w.found);
  if (!unfound) return;

  game.hintsLeft--;
  game.score = Math.max(0, game.score - 20);
  document.getElementById("hintCount").textContent = game.hintsLeft;
  updateGameHUD();
  sfx.hint();

  const firstCell = unfound.cells[0];
  const el = getCellEl(firstCell.r, firstCell.c);
  if (el) {
    el.classList.remove("hint-pulse");
    void el.offsetWidth; // trigger reflow
    el.classList.add("hint-pulse");
  }
  showToast(`💡 Hint: "${unfound.word}" starts at Row ${firstCell.r + 1}, Col ${firstCell.c + 1}`);
}

function startTimer() {
  stopTimer();
  game.timerId = setInterval(() => {
    if (game.paused) return;
    game.timeLeft--;
    renderTimerDisplay();

    if (game.timeLeft <= 0) {
      stopTimer();
      handlePuzzleCompleted(false);
    }
  }, 1000);
}

function stopTimer() {
  if (game.timerId) {
    clearInterval(game.timerId);
    game.timerId = null;
  }
}

function renderTimerDisplay() {
  const mins = Math.floor(Math.max(0, game.timeLeft) / 60);
  const secs = Math.max(0, game.timeLeft) % 60;
  const el = document.getElementById("hudTimer");
  el.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  el.classList.toggle("low-time", game.timeLeft <= 20);
}

function pauseGame() {
  game.paused = true;
  document.getElementById("modal-pause").classList.remove("hidden");
}

function resumeGame() {
  game.paused = false;
  document.getElementById("modal-pause").classList.add("hidden");
}

function handlePuzzleCompleted(won) {
  stopTimer();
  const foundCount = game.placedWords.filter((w) => w.found).length;
  const totalCount = game.placedWords.length;
  const timeBonus = won ? game.timeLeft * 5 : 0;
  const finalScore = game.score + timeBonus;

  // Update Persistent Career Stats
  state.stats.totalScore += finalScore;
  state.stats.wordsFound += foundCount;
  if (finalScore > state.stats.bestScore) state.stats.bestScore = finalScore;

  if (won) {
    sfx.victory();
    state.stats.gamesWon += 1;

    if (game.isDaily) {
      const todayKey = new Date().toISOString().slice(0, 10);
      if (state.stats.lastDailyDate !== todayKey) {
        state.stats.dailyWins += 1;
        state.stats.streak += 1;
        state.stats.lastDailyDate = todayKey;
      }
    }

    state.highScores.push({
      category: game.category,
      difficulty: DIFFICULTIES[game.difficulty].label,
      score: finalScore,
      date: new Date().toLocaleDateString()
    });
    state.highScores.sort((a, b) => b.score - a.score);
    state.highScores = state.highScores.slice(0, 10);
  }

  persistSave();

  // Populate Victory/End Modal
  document.getElementById("endModalIcon").textContent = won ? "🏆" : "⏰";
  document.getElementById("endModalTitle").textContent = won ? "Grid Conquered!" : "Time's Up!";
  document.getElementById("endModalSubtitle").textContent = won
    ? `Amazing focus! You mastered ${game.category}.`
    : "Good effort! Try again to beat the clock.";
  document.getElementById("finalScore").textContent = finalScore.toLocaleString();
  document.getElementById("finalTimeBonus").textContent = `+${timeBonus}`;
  document.getElementById("finalWordsRatio").textContent = `${foundCount}/${totalCount}`;

  document.getElementById("modal-victory").classList.remove("hidden");
  if (won) launchConfetti();
}

/* =========================================================
   CONFETTI CELEBRATION & TOAST HELPERS
   ========================================================= */
function launchConfetti() {
  const canvas = document.getElementById("confettiCanvas");
  const ctx = canvas.getContext("2d");
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;

  const pieces = Array.from({ length: 75 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height - canvas.height,
    size: Math.random() * 7 + 4,
    speedY: Math.random() * 3 + 2,
    speedX: (Math.random() - 0.5) * 2,
    color: WORD_COLORS[Math.floor(Math.random() * WORD_COLORS.length)]
  }));

  let frames = 0;
  function animate() {
    if (frames > 140) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.y += p.speedY;
      p.x += p.speedX;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    });
    frames++;
    requestAnimationFrame(animate);
  }
  animate();
}

let toastTimeout;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => el.classList.add("hidden"), 2400);
}