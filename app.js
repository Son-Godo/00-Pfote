// --- Navigation & Fortschritt ---
const screens = [
  { id: "screen-0", label: "Einstieg", progress: 10 },
  { id: "screen-1", label: "1 / 4: Q", progress: 28 },
  { id: "screen-2", label: "2 / 4: Quiz", progress: 48 },
  { id: "screen-3", label: "3 / 4: Aramis", progress: 66 },
  { id: "screen-3b", label: "4 / 4: Henry", progress: 82 },
  { id: "screen-4", label: "Tresor", progress: 92 },
  { id: "screen-5", label: "Gutschein", progress: 100 },
];

function goToScreen(index) {
  document.querySelectorAll(".card").forEach((c) => c.classList.remove("active"));
  document.getElementById(screens[index].id).classList.add("active");
  document.getElementById("stepLabel").textContent = screens[index].label;
  document.getElementById("progressBar").style.width = screens[index].progress + "%";
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (index === 6) launchConfetti();
}

// --- 0. Rubbellos (Canvas) ---
(function initScratch() {
  const canvas = document.getElementById("scratchCanvas");
  const ctx = canvas.getContext("2d");
  let isDrawing = false;
  let unlocked = false;

  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, "#8c6e18");
  grad.addColorStop(0.5, "#d4af37");
  grad.addColorStop(1, "#9a781c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#3a2d08";
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);

  ctx.fillStyle = "#1b1608";
  ctx.font = "bold 20px 'Courier Prime', monospace";
  ctx.textAlign = "center";
  ctx.fillText("MI6 • STRENG GEHEIM", canvas.width / 2, 95);
  ctx.font = "14px 'Courier Prime', monospace";
  ctx.fillText("HIER FREIRUBBELN", canvas.width / 2, 128);

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function scratch(e) {
    if (!isDrawing || unlocked) return;
    e.preventDefault();
    const { x, y } = getPos(e);
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();
    checkPercent();
  }

  function checkPercent() {
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const step = 32;
    let total = 0;
    for (let i = 3; i < data.length; i += step) {
      total++;
      if (data[i] === 0) cleared++;
    }
    if (cleared / total > 0.5) {
      unlocked = true;
      canvas.style.transition = "opacity 0.5s ease";
      canvas.style.opacity = "0";
      setTimeout(() => (canvas.style.display = "none"), 500);
      document.getElementById("scratchHint").textContent = "Siegel gebrochen – willkommen im Einsatz, Agentin Jenny!";
      document.getElementById("btnStart").classList.remove("hidden");
    }
  }

  canvas.addEventListener("mousedown", () => (isDrawing = true));
  canvas.addEventListener("mouseup", () => (isDrawing = false));
  canvas.addEventListener("mouseleave", () => (isDrawing = false));
  canvas.addEventListener("mousemove", scratch);

  canvas.addEventListener("touchstart", () => (isDrawing = true), { passive: false });
  canvas.addEventListener("touchend", () => (isDrawing = false));
  canvas.addEventListener("touchmove", scratch, { passive: false });

  document.getElementById("btnStart").addEventListener("click", () => goToScreen(1));
})();

// --- 1. Station: Q-Ausrüstung ---
const qItems = [
  { label: "🥾 Wasserdichte Wanderschuhe", ok: true, msg: "Q: Exzellente Wahl. Modifizierte Sohlen für Rhöner Waldboden." },
  { label: "🥏 Oddjobs Stahl-Frisbee", ok: false, msg: "Q: Finger weg! Damit zerschneiden wir keinen Ultimate-Stack, und Aramis bricht sich die Zähne!" },
  { label: "🛏️ Ersatz-Decke für Aramis", ok: true, msg: "Q: Unverzichtbar – sonst klaut 00-Pfote wieder eure Bettdecke." },
  { label: "🐱 Kater Henrys Transportbox", ok: false, msg: "Q: Abgelehnt! Henry hat klar signalisiert, dass er keine Lust auf Aramis’ Spielanfragen hat." },
  { label: "📦 Auto-Hundebox", ok: true, msg: "Q: Sehr gut. Aramis liebt Autofahrten – und in der Box reist 00-Pfote sicher." },
  { label: "✨ Goldfingers Laser", ok: false, msg: "Q: Unhandlich und nicht hotelkonform. Bleibt im Labor!" },
  { label: "🦴 Leine, Napf & Leckerlis", ok: true, msg: "Q: Die Grundausstattung für jeden Einsatz im Hundehotel." },
  { label: "🤿 Taucheruhr & Schnorchel", ok: false, msg: "Q: In der Rhön eher überambitioniert. Außer es regnet quer." },
  { label: "🧥 Regenjacke", ok: true, msg: "Q: Ein echter Agent ist auf jedes Wetter vorbereitet." },
];

(function initQ() {
  const grid = document.getElementById("qItemsGrid");
  const feedback = document.getElementById("qFeedback");
  const countEl = document.getElementById("packedCount");
  let packed = 0;

  qItems.forEach((item) => {
    const btn = document.createElement("button");
    btn.className = "item-btn";
    btn.textContent = item.label;
    btn.addEventListener("click", () => {
      if (btn.classList.contains("packed")) return;
      feedback.textContent = item.msg;
      if (item.ok) {
        btn.classList.add("packed");
        packed++;
        countEl.textContent = packed;
        if (packed === 5) {
          feedback.textContent = "Q: Alle 5 Gegenstände sicher verstaut. Die Mission kann weitergehen!";
          document.getElementById("btnToQuiz").classList.remove("hidden");
        }
      } else {
        btn.classList.add("wrong");
        setTimeout(() => btn.classList.remove("wrong"), 350);
      }
    });
    grid.appendChild(btn);
  });

  document.getElementById("btnToQuiz").addEventListener("click", () => goToScreen(2));
})();

// --- 2. Station: MI6-Quiz ---
const quizData = [
  {
    q: "1. Welcher Bösewicht passt am besten zu Aramis, wenn er sich mal wieder heimlich deine Decke schnappt?",
    options: [
      "Goldfinger – der alles Hortenswerte an sich reißt",
      "Beißer – der nur leise danebensteht",
      "Oddjob – weil er dabei eine Frisbee wirft",
    ],
    correct: 0,
    note: "Richtig! Alles Gold – und jede Decke – gehört 00-Pfote.",
  },
  {
    q: "2. Wie verhält sich Kater Henry, wenn Aramis ihn zum Spielen auffordert?",
    options: [
      "Er schlägt sofort einen gemeinsamen Kurzurlaub vor",
      "Mit eisiger Agenten-Kälte: Null Lust, volle Ignoranz",
      "Er holt Moneypenny zur Hilfe",
    ],
    correct: 1,
    note: "Exakt. Henry bewahrt unter allen Umständen die Ruhe.",
  },
  {
    q: "3. Was lässt Aramis’ Herz sofort höherschlagen – fast so sehr wie James Bond im Aston Martin?",
    options: [
      "Eine Runde Autofahren!",
      "Die Steuererklärung sortieren",
      "Staubsaugen im Wohnzimmer",
    ],
    correct: 0,
    note: "Korrekt! Einsteigen, Fenster einen Spalt auf, Abfahrt.",
  },
];

(function initQuiz() {
  let current = 0;
  const container = document.getElementById("quizContainer");
  const feedback = document.getElementById("quizFeedback");

  function render() {
    const item = quizData[current];
    container.innerHTML = `<div class="quiz-question">${item.q}</div><div class="quiz-options"></div>`;
    const opts = container.querySelector(".quiz-options");

    item.options.forEach((text, idx) => {
      const btn = document.createElement("button");
      btn.className = "quiz-opt";
      btn.textContent = text;
      btn.addEventListener("click", () => {
        if (idx === item.correct) {
          btn.classList.add("correct");
          feedback.textContent = item.note;
          setTimeout(() => {
            current++;
            if (current < quizData.length) {
              render();
            } else {
              feedback.textContent = "MI6-Prüfung bestanden! Die Beweisfotos werden freigegeben.";
              document.getElementById("btnToPuzzle").classList.remove("hidden");
            }
          }, 900);
        } else {
          btn.classList.add("wrong");
          feedback.textContent = "M: Knapp daneben, Agentin. Versuchen Sie es noch einmal!";
        }
      });
      opts.appendChild(btn);
    });
  }

  render();
  document.getElementById("btnToPuzzle").addEventListener("click", () => goToScreen(3));
})();

// --- 3. Station: 3x3 Foto-Puzzles (Swap) ---
function createSwapPuzzle({ gridId, feedbackId, nextBtnId, initialOrder, tileClass, solvedMsg }) {
  const grid = document.getElementById(gridId);
  const feedback = document.getElementById(feedbackId);
  const nextBtn = document.getElementById(nextBtnId);
  let order = [...initialOrder];
  let selected = null;

  function render() {
    grid.innerHTML = "";
    order.forEach((pieceIdx, posIdx) => {
      const tile = document.createElement("div");
      tile.className = `tile ${tileClass}` + (selected === posIdx ? " selected" : "");
      const col = pieceIdx % 3;
      const row = Math.floor(pieceIdx / 3);
      tile.style.backgroundPosition = `${col * 50}% ${row * 50}%`;
      tile.addEventListener("click", () => {
        if (selected === null) {
          selected = posIdx;
          render();
          return;
        }
        if (selected === posIdx) {
          selected = null;
          render();
          return;
        }
        [order[selected], order[posIdx]] = [order[posIdx], order[selected]];
        selected = null;
        render();

        if (order.every((v, i) => v === i)) {
          feedback.textContent = solvedMsg;
          nextBtn.classList.remove("hidden");
        }
      });
      grid.appendChild(tile);
    });
  }

  render();
}

createSwapPuzzle({
  gridId: "puzzleGrid",
  feedbackId: "puzzleFeedback",
  nextBtnId: "btnToPuzzleHenry",
  initialOrder: [0, 3, 2, 1, 4, 8, 6, 7, 5],
  tileClass: "",
  solvedMsg: "Identität bestätigt: Spezialagent Aramis (00-Pfote). Jetzt zu Henry!",
});
document.getElementById("btnToPuzzleHenry").addEventListener("click", () => goToScreen(4));

createSwapPuzzle({
  gridId: "puzzleGridHenry",
  feedbackId: "puzzleHenryFeedback",
  nextBtnId: "btnToVault",
  initialOrder: [2, 1, 0, 3, 5, 4, 6, 8, 7],
  tileClass: "henry",
  solvedMsg: "Henry meldet: Alles ruhig an der Couch-Front. Tresor ist freigegeben!",
});
document.getElementById("btnToVault").addEventListener("click", () => goToScreen(5));

// --- 4. Finale: Tresor (2413) ---
(function initVault() {
  const TARGET = "2413";
  let input = "";
  const display = document.getElementById("vaultDisplay");
  const feedback = document.getElementById("vaultFeedback");

  function update() {
    display.textContent = input.padEnd(4, "_").split("").join(" ");
  }

  document.getElementById("keypad").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const val = btn.dataset.val;

    if (val === "clear") {
      input = "";
      feedback.textContent = "";
      update();
      return;
    }
    if (val === "ok") {
      if (input === TARGET) {
        feedback.textContent = "Tresor geöffnet! Reisebefehl wird entschlüsselt…";
        setTimeout(() => goToScreen(6), 500);
      } else {
        display.classList.add("shake");
        feedback.textContent = "Zugriff verweigert! Tipp: Jennys Trikotnummer (24) + Michas Nummer (13).";
        setTimeout(() => display.classList.remove("shake"), 350);
        input = "";
        update();
      }
      return;
    }
    if (input.length < 4) {
      input += val;
      update();
    }
  });

  document.getElementById("btnReplay").addEventListener("click", () => location.reload());
})();

// --- Konfetti im Finale ---
function launchConfetti() {
  const canvas = document.getElementById("confettiCanvas");
  const ctx = canvas.getContext("2d");
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;

  const colors = ["#d4af37", "#f0d77b", "#ffffff", "#8c6e18"];
  const pieces = Array.from({ length: 65 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -canvas.height,
    r: Math.random() * 5 + 3,
    c: colors[Math.floor(Math.random() * colors.length)],
    v: Math.random() * 2 + 1.5,
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, p.r, p.r * 1.4);
      p.y += p.v;
      if (p.y > canvas.height) p.y = -10;
    });
    requestAnimationFrame(draw);
  }
  draw();
}
