const API_URL = "http://127.0.0.1:8000/api/analyze";

const abstractInput = document.getElementById("abstractInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const btnText = document.getElementById("btnText");
const btnSpinner = document.getElementById("btnSpinner");
const wordCountText = document.getElementById("wordCountText");
const clearBtn = document.getElementById("clearBtn");
const sampleGoodBtn = document.getElementById("sampleGoodBtn");
const sampleWeakBtn = document.getElementById("sampleWeakBtn");

const scoreRing = document.getElementById("scoreRing");
const scoreValue = document.getElementById("scoreValue");
const gradeBadge = document.getElementById("gradeBadge");
const sectionsList = document.getElementById("sectionsList");
const missingList = document.getElementById("missingList");
const feedbackList = document.getElementById("feedbackList");
const sentencesContainer = document.getElementById("sentencesContainer");

const STRONG_SAMPLE =
  "Automated grading of academic abstracts helps researchers quickly identify structural gaps before submission. This study aims to classify abstract sentences by rhetorical role and score overall clarity. We fine-tuned SciBERT on 4,000 labeled sentences from PubMed RCT and combined section coverage with sentence-length checks. The model achieved 84.8% test accuracy and produced actionable feedback in under a second. Integrating SciBERT with a lightweight evaluation layer offers a practical pre-submission assistant for students and authors.";

const WEAK_SAMPLE =
  "Scientific writing is important in modern research. We tested some text models on data. It worked nicely.";

function updateCounts() {
  const text = abstractInput.value.trim();
  const words = text ? text.split(/\s+/).length : 0;
  const sentences = text
    ? text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
    : 0;
  wordCountText.textContent = `${words} words • ${sentences} sentences`;
}

function setLoading(isLoading) {
  analyzeBtn.disabled = isLoading;
  btnText.textContent = isLoading ? "Analyzing..." : "Analyze Abstract";
  btnSpinner.classList.toggle("hidden", !isLoading);
}

function renderResults(data) {
  const score = Number(data.score || 0);
  const deg = Math.min(360, Math.max(0, (score / 10) * 360));
  const ringColor = score >= 8 ? "#22c55e" : score >= 5.5 ? "#6366f1" : "#f59e0b";

  scoreValue.textContent = score.toFixed(1);
  scoreRing.style.background = `conic-gradient(${ringColor} ${deg}deg, #1e293b ${deg}deg)`;
  gradeBadge.textContent = data.grade || "Evaluated";

  // Present sections
  sectionsList.innerHTML = "";
  if (data.present_sections && data.present_sections.length > 0) {
    data.present_sections.forEach((sec) => {
      const span = document.createElement("span");
      span.className = `text-xs px-2.5 py-1 rounded-md font-medium badge-${sec}`;
      span.textContent = sec;
      sectionsList.appendChild(span);
    });
  } else {
    sectionsList.innerHTML = `<span class="text-xs text-slate-500">None detected</span>`;
  }

  // Missing sections
  missingList.innerHTML = "";
  if (data.missing_sections && data.missing_sections.length > 0) {
    data.missing_sections.forEach((sec) => {
      const span = document.createElement("span");
      span.className =
        "text-xs px-2.5 py-1 rounded-md bg-rose-500/10 text-rose-400 border border-rose-500/20";
      span.textContent = sec;
      missingList.appendChild(span);
    });
  } else {
    missingList.innerHTML = `<span class="text-xs text-emerald-400">All core sections present</span>`;
  }

  // Feedback
  feedbackList.innerHTML = "";
  (data.feedback || []).forEach((tip) => {
    const li = document.createElement("li");
    li.className = "p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs leading-relaxed";
    li.textContent = tip;
    feedbackList.appendChild(li);
  });

  // Sentences
  sentencesContainer.innerHTML = "";
  (data.sentences || []).forEach((item, idx) => {
    const card = document.createElement("div");
    card.className = "p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2";
    card.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-semibold px-2.5 py-0.5 rounded-md badge-${item.label}">
          ${idx + 1}. ${item.label}
        </span>
        <span class="text-[11px] text-slate-400">
          Confidence: ${item.confidence}% • ${item.words} words
        </span>
      </div>
      <p class="text-sm text-slate-200 leading-relaxed">${item.text}</p>
    `;
    sentencesContainer.appendChild(card);
  });
}

analyzeBtn.addEventListener("click", async () => {
  const abstractText = abstractInput.value.trim();
  if (!abstractText) {
    alert("Please paste an abstract first.");
    return;
  }

  setLoading(true);
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ abstract: abstractText }),
    });
    if (!response.ok) {
      throw new Error("Server error");
    }
    const data = await response.json();
    renderResults(data);
  } catch (err) {
    alert("Backend se connect nahi ho saka. Check karein ke FastAPI server chal raha hai.");
  } finally {
    setLoading(false);
  }
});

sampleGoodBtn.addEventListener("click", () => {
  abstractInput.value = STRONG_SAMPLE;
  updateCounts();
});

sampleWeakBtn.addEventListener("click", () => {
  abstractInput.value = WEAK_SAMPLE;
  updateCounts();
});

clearBtn.addEventListener("click", () => {
  abstractInput.value = "";
  updateCounts();
});

abstractInput.addEventListener("input", updateCounts);
updateCounts();