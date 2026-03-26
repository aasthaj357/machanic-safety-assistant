/* ═══════════════════════════════════════════════════
   MECHSAFE — Frontend Logic
   STRICT RULES:
   - Video keys: brake_beginner, brake_pro, oil_change, workshop_safety
   - API: GET /api/steps/:videoKey
   - Frame paths: used EXACTLY as stored in JSON — never modified
   - No filename guessing or transformation
═══════════════════════════════════════════════════ */

// ─── VIDEO KEY → DISPLAY LABEL ─────────────────
// Must exactly match server VIDEO_FILES keys
const VIDEO_LABELS = {
  brake_beginner:  "Brake Beginner",
  brake_pro:       "Brake Pro",
  oil_change:      "Oil Change",
  workshop_safety: "Workshop Safety"
};

// ─── DOM REFS — MODULE 01 ───────────────────────
const videoSelect   = document.getElementById("videoSelect");
const stepViewer    = document.getElementById("stepViewer");
const emptyState    = document.getElementById("emptyState");
const loadingState  = document.getElementById("loadingState");
const errorState    = document.getElementById("errorState");
const errorMsg      = document.getElementById("errorMsg");
const navBar        = document.getElementById("navBar");

const stepImage     = document.getElementById("stepImage");
const frameMissing  = document.getElementById("frameMissing");
const stepTimestamp = document.getElementById("stepTimestamp");
const stepAction    = document.getElementById("stepAction");

const riskBadge     = document.getElementById("riskBadge");
const safetyReason  = document.getElementById("safetyReason");
const safetyPpe     = document.getElementById("safetyPpe");
const safetyWarning = document.getElementById("safetyWarning");
const safetyTip     = document.getElementById("safetyTip");

const btnPrev       = document.getElementById("btnPrev");
const btnNext       = document.getElementById("btnNext");
const progressLabel = document.getElementById("progressLabel");
const progressFill  = document.getElementById("progressFill");

// ─── DOM REFS — MODULE 02 ───────────────────────
const imageUpload     = document.getElementById("imageUpload");
const dropZone        = document.getElementById("dropZone");
const uploadPreview   = document.getElementById("uploadPreview");
const previewImg      = document.getElementById("previewImg");
const clearImageBtn   = document.getElementById("clearImage");
const taskSelect      = document.getElementById("taskSelect");
const analyzeBtn      = document.getElementById("analyzeBtn");
const analyzeResult   = document.getElementById("analyzeResult");
const analyzeEmpty    = document.getElementById("analyzeEmpty");
const analyzeLoading  = document.getElementById("analyzeLoading");

const resultImage         = document.getElementById("resultImage");
const resultFrameMissing  = document.getElementById("resultFrameMissing");
const resultTimestamp     = document.getElementById("resultTimestamp");
const resultAction        = document.getElementById("resultAction");
const resultRiskBadge     = document.getElementById("resultRiskBadge");
const resultReason        = document.getElementById("resultReason");
const resultPpe           = document.getElementById("resultPpe");
const resultWarning       = document.getElementById("resultWarning");
const resultTip           = document.getElementById("resultTip");

// ─── STATE ──────────────────────────────────────
let steps        = [];
let currentIndex = 0;
let uploadedFile = null;

// ═══════════════════════════════════════════════
//   MODULE 01 — STEP BROWSER
// ═══════════════════════════════════════════════

videoSelect.addEventListener("change", async () => {
  const videoKey = videoSelect.value;
  if (!videoKey) { showEmpty(); return; }
  await loadSteps(videoKey);
});

async function loadSteps(videoKey) {
  showLoading();
  try {
    // Uses exact videoKey — server maps it to the correct JSON file
    const res = await fetch(`/api/steps/${videoKey}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    steps = await res.json();
    if (!Array.isArray(steps) || steps.length === 0) {
      throw new Error("No steps found in this procedure");
    }
    currentIndex = 0;
    renderStep(currentIndex);
    showViewer();
  } catch (e) {
    showError(e.message);
  }
}

// ─── RENDER STEP ────────────────────────────────
function renderStep(idx) {
  const step = steps[idx];
  const ai   = step.ai_analysis || {};

  // ── Frame image ──
  // Trust the frame path EXACTLY as it comes from JSON — no transformation
  stepImage.style.opacity = "0";
  frameMissing.style.display = "none";

  if (step.frame) {
    const img = new Image();
    img.onload = () => {
      stepImage.src = img.src;
      stepImage.style.opacity = "1";
      frameMissing.style.display = "none";
    };
    img.onerror = () => {
      stepImage.style.opacity = "0";
      frameMissing.style.display = "flex";
    };
    // Use frame path from JSON verbatim — server serves /frames/* as static
    img.src = step.frame;
  } else {
    frameMissing.style.display = "flex";
  }

  // ── Text fields ──
  stepTimestamp.textContent = step.timestamp || "—";
  stepAction.textContent    = step.action    || "—";

  // ── Risk badge ──
  const risk = (ai.risk_level || "").trim().toUpperCase();
  riskBadge.textContent = risk || "—";
  riskBadge.className   = "risk-badge" + (risk ? " " + risk : "");

  // ── Safety fields ──
  safetyReason.textContent  = ai.reason         || "—";
  safetyWarning.textContent = ai.warning         || "—";
  safetyTip.textContent     = ai.efficiency_tip  || "—";

  // ── PPE tags ──
  renderPpeTags(safetyPpe, ai.ppe);

  // ── Progress ──
  const total = steps.length;
  const human = idx + 1;
  progressLabel.textContent = `Step ${human} / ${total}`;
  progressFill.style.width  = `${(human / total) * 100}%`;

  // ── Nav buttons ──
  btnPrev.disabled = (idx === 0);
  btnNext.disabled = (idx === total - 1);

  // ── Animate ──
  stepViewer.classList.remove("fade-in");
  void stepViewer.offsetWidth;
  stepViewer.classList.add("fade-in");
}

// ─── NAVIGATION ─────────────────────────────────
btnPrev.addEventListener("click", () => {
  if (currentIndex > 0) { currentIndex--; renderStep(currentIndex); }
});
btnNext.addEventListener("click", () => {
  if (currentIndex < steps.length - 1) { currentIndex++; renderStep(currentIndex); }
});

document.addEventListener("keydown", (e) => {
  if (!steps.length) return;
  if (e.key === "ArrowRight" || e.key === "ArrowDown") {
    if (currentIndex < steps.length - 1) { currentIndex++; renderStep(currentIndex); }
  }
  if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
    if (currentIndex > 0) { currentIndex--; renderStep(currentIndex); }
  }
});

// ─── STATE HELPERS ───────────────────────────────
function showViewer() {
  emptyState.style.display   = "none";
  loadingState.style.display = "none";
  errorState.style.display   = "none";
  stepViewer.style.display   = "grid";
  navBar.style.display       = "flex";
}
function showEmpty() {
  stepViewer.style.display   = "none";
  navBar.style.display       = "none";
  loadingState.style.display = "none";
  errorState.style.display   = "none";
  emptyState.style.display   = "flex";
  steps = [];
}
function showLoading() {
  stepViewer.style.display   = "none";
  navBar.style.display       = "none";
  emptyState.style.display   = "none";
  errorState.style.display   = "none";
  loadingState.style.display = "flex";
}
function showError(msg) {
  stepViewer.style.display   = "none";
  navBar.style.display       = "none";
  emptyState.style.display   = "none";
  loadingState.style.display = "none";
  errorMsg.textContent       = msg;
  errorState.style.display   = "flex";
}

// ═══════════════════════════════════════════════
//   MODULE 02 — IMAGE ANALYZER
// ═══════════════════════════════════════════════

// ─── DRAG & DROP ────────────────────────────────
dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("drag-over");
});
dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("drag-over");
});
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("drag-over");
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith("image/")) setFile(file);
});

imageUpload.addEventListener("change", (e) => {
  if (e.target.files[0]) setFile(e.target.files[0]);
});

function setFile(file) {
  uploadedFile = file;
  previewImg.src = URL.createObjectURL(file);
  uploadPreview.style.display = "block";
  dropZone.style.display = "none";
}

clearImageBtn.addEventListener("click", () => {
  uploadedFile = null;
  previewImg.src = "";
  imageUpload.value = "";
  uploadPreview.style.display = "none";
  dropZone.style.display = "block";
});

// ─── ANALYZE ────────────────────────────────────
analyzeBtn.addEventListener("click", async () => {
  if (!uploadedFile) { flash(dropZone); return; }
  const taskKey = taskSelect.value;
  if (!taskKey)     { flash(taskSelect.closest(".select-wrapper")); return; }

  analyzeResult.style.display  = "none";
  analyzeEmpty.style.display   = "none";
  analyzeLoading.style.display = "flex";

  try {
    // taskKey is one of: brake_beginner, brake_pro, oil_change, workshop_safety
    // Server maps it to the correct JSON file via VIDEO_FILES
    const res = await fetch(`/api/steps/${taskKey}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    const taskSteps = await res.json();
    if (!Array.isArray(taskSteps) || taskSteps.length === 0) {
      throw new Error("No steps found for this task");
    }

    // Simulate analysis delay for UX
    await sleep(850);

    const matched = findBestStep(taskSteps, uploadedFile.name);
    renderAnalyzerResult(matched);

  } catch (e) {
    analyzeLoading.style.display = "none";
    analyzeEmpty.style.display   = "flex";
    analyzeEmpty.querySelector("p").textContent = "Error: " + e.message;
  }
});

// ─── MATCHING LOGIC ─────────────────────────────
// Scores each step using keyword matching on the uploaded filename.
// Falls back to a random HIGH-risk step if no keyword match found.
// Never modifies the frame path — trusts JSON data.

const KEYWORD_MAP = [
  { words: ["wheel","tire","tyre","lug","rim"],       tags: ["wheel","remove","tyre","lug"]      },
  { words: ["brake","caliper","pad","rotor","disc"],  tags: ["brake","caliper","pad","rotor"]    },
  { words: ["jack","lift","hoist","stand","raise"],   tags: ["jack","lift","raise","hoist"]      },
  { words: ["oil","drain","filter","plug","sump"],    tags: ["oil","drain","filter","plug"]      },
  { words: ["tool","wrench","socket","torque"],       tags: ["tool","torque","tighten","wrench"] },
  { words: ["glove","ppe","safety","goggle","vest"],  tags: ["ppe","safety","glove","protective"]},
  { words: ["engine","hood","bonnet","bay"],          tags: ["engine","hood"]                    },
  { words: ["workshop","floor","bench","garage"],     tags: ["workshop","floor","bench"]         },
  { words: ["fire","extinguish","hazard","chemical"], tags: ["fire","hazard","chemical"]         },
  { words: ["bleed","fluid","reservoir","hose"],      tags: ["bleed","fluid","hose"]             },
];

function findBestStep(stepList, filename) {
  const fname = (filename || "").toLowerCase().replace(/[^a-z0-9]/g, " ");
  const words  = fname.split(/\s+/).filter(w => w.length > 2);

  let bestScore = -1;
  let bestStep  = null;

  stepList.forEach(step => {
    const haystack = [
      step.action || "",
      (step.ai_analysis && step.ai_analysis.reason)         || "",
      (step.ai_analysis && step.ai_analysis.warning)        || "",
      (step.ai_analysis && step.ai_analysis.efficiency_tip) || "",
    ].join(" ").toLowerCase();

    let score = 0;

    // Direct word match in step text
    words.forEach(w => {
      if (haystack.includes(w)) score += 3;
    });

    // Semantic keyword group match
    KEYWORD_MAP.forEach(group => {
      const inFilename = group.words.some(kw => words.includes(kw));
      const inStep     = group.tags.some(tag => haystack.includes(tag));
      if (inFilename && inStep) score += 5;
    });

    // Slight weight toward HIGH risk — more safety-critical
    if (step.ai_analysis && step.ai_analysis.risk_level === "HIGH") score += 1;

    if (score > bestScore) {
      bestScore = score;
      bestStep  = step;
    }
  });

  // No keyword match — pick random step
  if (bestScore <= 0) {
    bestStep = stepList[Math.floor(Math.random() * stepList.length)];
  }

  return bestStep;
}

// ─── RENDER ANALYZER RESULT ─────────────────────
function renderAnalyzerResult(step) {
  const ai = step.ai_analysis || {};

  // Frame — path used EXACTLY from JSON
  resultImage.src = "";
  resultFrameMissing.style.display = "none";

  if (step.frame) {
    const img = new Image();
    img.onload = () => {
      resultImage.src = img.src;
      resultFrameMissing.style.display = "none";
    };
    img.onerror = () => {
      resultImage.src = "";
      resultFrameMissing.style.display = "flex";
    };
    img.src = step.frame;
  } else {
    resultFrameMissing.style.display = "flex";
  }

  resultTimestamp.textContent = step.timestamp || "—";
  resultAction.textContent    = step.action    || "—";

  const risk = (ai.risk_level || "").trim().toUpperCase();
  resultRiskBadge.textContent = risk || "—";
  resultRiskBadge.className   = "risk-badge" + (risk ? " " + risk : "");

  resultReason.textContent  = ai.reason         || "—";
  resultWarning.textContent = ai.warning         || "—";
  resultTip.textContent     = ai.efficiency_tip  || "—";

  renderPpeTags(resultPpe, ai.ppe);

  analyzeLoading.style.display = "none";
  analyzeEmpty.style.display   = "none";
  analyzeResult.style.display  = "block";
  analyzeResult.classList.remove("fade-in");
  void analyzeResult.offsetWidth;
  analyzeResult.classList.add("fade-in");
}

// ─── SHARED HELPERS ─────────────────────────────
function renderPpeTags(container, ppeArray) {
  container.innerHTML = "";
  const list = Array.isArray(ppeArray) ? ppeArray : [];
  if (list.length > 0) {
    list.forEach(item => {
      const tag = document.createElement("span");
      tag.className   = "ppe-tag";
      tag.textContent = item;
      container.appendChild(tag);
    });
  } else {
    container.innerHTML = `<span style="font-family:var(--mono);font-size:0.72rem;color:var(--text-muted)">None specified</span>`;
  }
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function flash(el) {
  el.style.transition = "box-shadow 0.15s ease";
  el.style.boxShadow  = "0 0 0 2px #ef4444";
  setTimeout(() => { el.style.boxShadow = ""; }, 700);
}
