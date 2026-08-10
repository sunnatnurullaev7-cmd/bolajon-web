/**
 * Asosiy ilova logikasi: ekranlarni boshqarish, savollarni ko'rsatish,
 * ballarni hisoblash va yakunda Telegram.WebApp.sendData() orqali botga yuborish.
 */

const tg = window.Telegram ? window.Telegram.WebApp : null;
if (tg) {
  tg.ready();
  tg.expand();
  // Bot ekrani bilan mos ranglar (ixtiyoriy)
  try {
    tg.setHeaderColor("#ff8a3d");
    tg.setBackgroundColor("#fff7e6");
  } catch (e) {
    /* ba'zi eski klientlarda yo'q bo'lishi mumkin */
  }
}

const screens = {
  home: document.getElementById("screen-home"),
  game: document.getElementById("screen-game"),
  result: document.getElementById("screen-result"),
};

function showScreen(name) {
  Object.values(screens).forEach((el) => el.classList.add("hidden"));
  screens[name].classList.remove("hidden");
}

let state = {
  gameType: null,
  questions: [],
  index: 0,
  score: 0,
};

// ---------- Bosh ekran: o'yin tanlash ----------
document.querySelectorAll(".game-card").forEach((card) => {
  card.addEventListener("click", () => {
    const gameType = card.dataset.game;
    startGame(gameType);
  });
});

function startGame(gameType) {
  state.gameType = gameType;
  state.questions = GAME_GENERATORS[gameType](6);
  state.index = 0;
  state.score = 0;
  showScreen("game");
  renderQuestion();
}

document.getElementById("btn-back").addEventListener("click", () => {
  showScreen("home");
});

// ---------- Savolni chizish ----------
function renderQuestion() {
  const q = state.questions[state.index];
  const box = document.getElementById("question-box");
  const progressPct = Math.round((state.index / state.questions.length) * 100);
  document.getElementById("progress-bar").style.width = progressPct + "%";
  document.getElementById("score-live").textContent = "⭐ " + state.score;

  if (q.type === "letters") {
    box.innerHTML = `
      <div class="big-emoji">${q.emoji}</div>
      <p class="question-text">${q.question}</p>
      <div class="options-grid" id="options"></div>
    `;
    renderOptions(q.options, q.answer, (val) => val);
  }

  if (q.type === "words") {
    box.innerHTML = `
      <div class="big-emoji">${q.emoji}</div>
      <p class="question-text">${q.question}</p>
      <div class="options-grid" id="options"></div>
    `;
    renderOptions(q.options, q.answer, (val) => val);
  }

  if (q.type === "sounds") {
    box.innerHTML = `
      <p class="question-text">${q.question}</p>
      <button class="sound-btn" id="btn-speak">🔊</button>
      <div class="options-grid" id="options" style="margin-top:16px;"></div>
    `;
    document.getElementById("btn-speak").addEventListener("click", () => speak(q.speakWord));
    // Savol ochilganda avtomatik bir marta o'qib beramiz
    setTimeout(() => speak(q.speakWord), 300);
    renderOptionsObjects(q.options, q.answer);
  }
}

function renderOptions(options, correctAnswer, mapper) {
  const wrap = document.getElementById("options");
  wrap.innerHTML = "";
  options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = mapper(opt);
    btn.addEventListener("click", () => onAnswer(btn, opt === correctAnswer));
    wrap.appendChild(btn);
  });
}

function renderOptionsObjects(options, correctValue) {
  const wrap = document.getElementById("options");
  wrap.innerHTML = "";
  options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = opt.label;
    btn.addEventListener("click", () => onAnswer(btn, opt.value === correctValue));
    wrap.appendChild(btn);
  });
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "uz-UZ"; // ba'zi qurilmalarda mavjud bo'lmasligi mumkin, brauzer default'ga o'tadi
  utter.rate = 0.85;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}

function onAnswer(button, isCorrect) {
  // Barcha tugmalarni bloklaymiz (bitta javobdan keyin)
  const buttons = document.querySelectorAll(".option-btn");
  buttons.forEach((b) => (b.disabled = true));

  if (isCorrect) {
    button.classList.add("correct");
    state.score += 1;
    if (tg && tg.HapticFeedback) tg.HapticFeedback.notificationOccurred("success");
  } else {
    button.classList.add("wrong");
    if (tg && tg.HapticFeedback) tg.HapticFeedback.notificationOccurred("error");
  }

  setTimeout(() => {
    state.index += 1;
    if (state.index >= state.questions.length) {
      finishGame();
    } else {
      renderQuestion();
    }
  }, 800);
}

// ---------- Natija ekrani ----------
function finishGame() {
  const total = state.questions.length;
  const score = state.score;
  const percent = Math.round((score / total) * 100);

  showScreen("result");
  document.getElementById("progress-bar").style.width = "100%";

  let emoji, title, stars;
  if (percent >= 80) {
    emoji = "🏆";
    title = "Ajoyib natija!";
    stars = "⭐⭐⭐";
    launchConfetti();
  } else if (percent >= 50) {
    emoji = "🎉";
    title = "Yaxshi ish!";
    stars = "⭐⭐";
  } else {
    emoji = "💪";
    title = "Davom eting!";
    stars = "⭐";
  }

  document.getElementById("result-emoji").textContent = emoji;
  document.getElementById("result-title").textContent = title;
  document.getElementById("result-stars").textContent = stars;
  document.getElementById("result-score").textContent = `${score}/${total} ball`;

  // Botga natijani yuboramiz (aiogram tomonida F.web_app_data handler qabul qiladi)
  if (tg) {
    const payload = {
      exercise: GAME_TITLES[state.gameType] || state.gameType,
      score,
      total,
    };
    try {
      tg.sendData(JSON.stringify(payload));
    } catch (e) {
      console.warn("sendData ishlamadi (ehtimol brauzerda ochilgan):", e);
    }
  }
}

document.getElementById("btn-restart").addEventListener("click", () => {
  startGame(state.gameType);
});

document.getElementById("btn-home").addEventListener("click", () => {
  if (tg) {
    tg.close(); // natija yuborilgandan so'ng odatda Web App yopiladi
  } else {
    showScreen("home");
  }
});

// ---------- Kichik animatsiya: konfetti ----------
function launchConfetti() {
  const emojis = ["🎉", "✨", "⭐", "🎊", "🌟"];
  for (let i = 0; i < 20; i++) {
    const span = document.createElement("span");
    span.className = "confetti";
    span.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    span.style.left = Math.random() * 100 + "vw";
    span.style.animationDuration = 2 + Math.random() * 1.5 + "s";
    document.body.appendChild(span);
    setTimeout(() => span.remove(), 4000);
  }
}
