// detector.js (updated)
// New: red-flag highlighter, screenshot reader (OCR), 3-language text via tx().
// Load order in detector.html: tesseract -> i18n.js -> scam-i18n.js -> detector.js

const form = document.getElementById("detectorForm");
const messageBox = document.getElementById("message");
const checkBtn = document.getElementById("checkBtn");
const resultsBox = document.getElementById("results");
const API_URL = form.dataset.source; // "/api/check-url"
const MAX_LINKS = 5;

// Scam words grouped by WHY they are suspicious (English + Hindi + Marathi)
const PHRASE_GROUPS = [
  { key: "rfPressure", words: ["urgent", "immediately", "act now", "within 24 hours", "account will be blocked", "account suspended", "तुरंत", "खाता बंद", "खाते बंद", "त्वरित"] },
  { key: "rfSecret",   words: ["otp", "share your password", "verify your account", "click here", "ओटीपी"] },
  { key: "rfMoney",    words: ["lottery", "you have won", "claim your prize", "refund", "gift card", "लॉटरी", "इनाम", "बक्षीस"] },
  { key: "rfDocs",     words: ["kyc", "pan card", "aadhaar", "केवाईसी", "आधार"] },
];

// ---------- 1. Find links ----------
function findLinks(text) {
  const pattern = /(?<![@\w.-])((https?:\/\/[^\s<>"']+)|(www\.[^\s<>"']+)|([a-z0-9-]+(\.[a-z0-9-]+)*\.(com|in|net|org|co|info|xyz|top|online|site|club|link|live|shop|store)\b[^\s<>"']*))/gi;
  const found = [];
  for (const match of text.matchAll(pattern)) {
    const link = match[0].replace(/[.,;:!?)\]]+$/, "");
    if (!found.includes(link.toLowerCase())) found.push(link.toLowerCase());
  }
  return found;
}

// ---------- 2. Find red flags with their position in the text ----------
function findFlags(text, links) {
  const lower = text.toLowerCase();
  const flags = [];

  PHRASE_GROUPS.forEach((group) => {
    group.words.forEach((word) => {
      let from = 0, pos;
      while ((pos = lower.indexOf(word, from)) !== -1) {
        const end = pos + word.length;
        // English words must not sit inside another word ("otp" in "hotpot")
        const isLatin = /^[a-z]/.test(word);
        const before = lower[pos - 1] || " ", after = lower[end] || " ";
        if (!isLatin || (!/[a-z]/.test(before) && !/[a-z]/.test(after))) {
          flags.push({ start: pos, end, key: group.key });
        }
        from = end;
      }
    });
  });

  links.forEach((link) => {
    const pos = lower.indexOf(link);
    if (pos !== -1) flags.push({ start: pos, end: pos + link.length, key: "rfLink" });
  });

  // sort, then drop overlaps so each character is highlighted once
  flags.sort((a, b) => a.start - b.start || b.end - a.end);
  const clean = [];
  let lastEnd = 0;
  flags.forEach((f) => { if (f.start >= lastEnd) { clean.push(f); lastEnd = f.end; } });
  return clean;
}

// ---------- 3. Ask the backend about one link ----------
async function checkLink(link) {
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: link }),
    });
    const data = await res.json();
    if (!res.ok) return { link, error: data.error || tx("couldNotCheck") };
    return data;
  } catch (err) {
    return { link, error: tx("serverDown") };
  }
}

// ---------- 4. Cards (textContent only, so pasted text can't inject HTML) ----------
function makeCard(level, title, subtitle, lines) {
  const card = document.createElement("div");
  card.className = "result-card result-card--" + level;
  const h = document.createElement("h3");
  h.textContent = title;
  card.appendChild(h);
  if (subtitle) {
    const p = document.createElement("p");
    p.className = "result-card__domain";
    p.textContent = subtitle;
    card.appendChild(p);
  }
  if (lines && lines.length) {
    const ul = document.createElement("ul");
    lines.forEach((line) => {
      const li = document.createElement("li");
      li.textContent = line;
      ul.appendChild(li);
    });
    card.appendChild(ul);
  }
  return card;
}

function levelFromScore(score) {
  if (score >= 60) return "high";
  if (score >= 30) return "medium";
  return "low";
}

function showLinkResult(result) {
  if (result.error) return makeCard("medium", tx("couldNotCheck"), result.link, [result.error]);
  const card = makeCard(levelFromScore(result.score), result.verdict, result.domain, result.reasons);
  const badge = document.createElement("span");
  badge.className = "score-badge";
  badge.textContent = tx("riskScore") + ": " + result.score + "/100";
  card.querySelector("h3").appendChild(badge);
  return card;
}

// The highlighter card: the user's message with red-flag parts marked
function makeHighlightCard(text, flags) {
  const card = document.createElement("div");
  card.className = "result-card result-card--" + (flags.length ? "high" : "low") + " highlight-card";
  const h = document.createElement("h3");
  h.textContent = flags.length ? tx("hlTitle") : tx("hlNone");
  card.appendChild(h);
  if (!flags.length) return card;

  const p = document.createElement("p");
  p.className = "highlight-text notranslate";
  let cursor = 0;
  flags.forEach((f) => {
    if (f.start > cursor) p.appendChild(document.createTextNode(text.slice(cursor, f.start)));
    const mark = document.createElement("mark");
    mark.className = "rf rf--" + f.key;
    mark.title = tx(f.key);
    mark.textContent = text.slice(f.start, f.end);
    p.appendChild(mark);
    cursor = f.end;
  });
  p.appendChild(document.createTextNode(text.slice(cursor)));
  card.appendChild(p);

  // one line of explanation per type of red flag
  const ul = document.createElement("ul");
  [...new Set(flags.map((f) => f.key))].forEach((key) => {
    const li = document.createElement("li");
    li.textContent = tx(key);
    ul.appendChild(li);
  });
  card.appendChild(ul);
  return card;
}

// ---------- 5. Main ----------
async function runCheck() {
  const text = messageBox.value.trim();
  resultsBox.innerHTML = "";
  resultsBox.hidden = false;

  if (!text) {
    resultsBox.appendChild(makeCard("medium", tx("nothingTitle"), null, [tx("pasteFirst")]));
    return;
  }

  checkBtn.disabled = true;
  checkBtn.textContent = tx("checking");

  const links = findLinks(text).slice(0, MAX_LINKS);
  const flags = findFlags(text, links);

  resultsBox.appendChild(makeHighlightCard(text, flags));

  if (links.length > 0) {
    const results = await Promise.all(links.map(checkLink));
    results.forEach((r) => resultsBox.appendChild(showLinkResult(r)));
  } else {
    resultsBox.appendChild(makeCard("low", tx("noLinksTitle"), null, [tx("noLinksLine"), tx("neverShare")]));
  }

  checkBtn.disabled = false;
  checkBtn.textContent = tx("checkNow");
}

checkBtn.addEventListener("click", runCheck);

form.addEventListener("reset", () => {
  resultsBox.innerHTML = "";
  resultsBox.hidden = true;
});

// ---------- 6. Screenshot reader (Tesseract.js runs in the browser) ----------
const shotInput = document.getElementById("shotInput");
const shotStatus = document.getElementById("shotStatus");

// Runs OCR; shows live status; falls back to English-only if the 3-language download is too slow
async function readScreenshot(file) {
  const run = (langs) =>
    Tesseract.recognize(file, langs, {
      logger: (m) => {
        shotStatus.textContent = tx("shotReading") + " (" + m.status + " " + Math.round((m.progress || 0) * 100) + "%)";
      },
    });
  const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms));

  // English site -> English OCR (fast). Hindi/Marathi site -> English + that language.
  const siteLang = getLang();
  const langs = siteLang === "hi" ? "eng+hin" : siteLang === "mr" ? "eng+mar" : "eng";
  try {
    return await Promise.race([run(langs), timeout(90000)]);
  } catch (err) {
    if (langs === "eng") throw err;
    shotStatus.textContent = tx("shotReading") + " (English only)...";
    return await Promise.race([run("eng"), timeout(60000)]);
  }
}

if (shotInput) {
  shotInput.addEventListener("change", async () => {
    const file = shotInput.files[0];
    if (!file) return;
    if (typeof Tesseract === "undefined") { shotStatus.textContent = tx("shotFail"); return; }

    shotStatus.textContent = tx("shotReading") + "...";
    try {
      const { data } = await readScreenshot(file);
      messageBox.value = data.text.trim();
      shotStatus.textContent = tx("shotDone");
      runCheck();
    } catch (err) {
      console.error("OCR error:", err);
      shotStatus.textContent = tx("shotFail") + " (" + ((err && err.message) || err) + ")";
    }
    shotInput.value = "";
  });
}

// Button text follows the language switch
document.addEventListener("scamlangchange", () => { if (!checkBtn.disabled) checkBtn.textContent = tx("checkNow"); });

// Prefill from an alert card: detector.html?text=...
const prefill = new URLSearchParams(location.search).get("text");
if (prefill) messageBox.value = prefill;
