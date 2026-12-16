/* ============================================================
   SCAMTRANA — accessibility.js
   Senior-citizen-friendly controls: bigger text, high contrast,
   and "read this page aloud" (works in Hindi/Marathi/English).
   ------------------------------------------------------------
   HOW TO USE:
   Drop this container anywhere in your header/nav (or let the
   script auto-inject it — see bottom of file):

     <div id="accessibilityBar"></div>

   Include after i18n.js:
     <script src="js/accessibility.js" defer></script>
   ============================================================ */

const SCAMTRANA_FONT_STEPS = ["16px", "19px", "22px", "26px"];
let scamtranaFontIndex = parseInt(localStorage.getItem("scamtrana_font_index") || "0", 10);
let scamtranaSpeaking = false;

function scamtranaApplyFontSize() {
  document.documentElement.style.setProperty("--scamtrana-base-font", SCAMTRANA_FONT_STEPS[scamtranaFontIndex]);
  localStorage.setItem("scamtrana_font_index", scamtranaFontIndex);
}

function scamtranaIncreaseFont() {
  if (scamtranaFontIndex < SCAMTRANA_FONT_STEPS.length - 1) scamtranaFontIndex++;
  scamtranaApplyFontSize();
}

function scamtranaDecreaseFont() {
  if (scamtranaFontIndex > 0) scamtranaFontIndex--;
  scamtranaApplyFontSize();
}

function scamtranaToggleContrast() {
  document.body.classList.toggle("scamtrana-high-contrast");
  localStorage.setItem(
    "scamtrana_high_contrast",
    document.body.classList.contains("scamtrana-high-contrast") ? "1" : "0"
  );
}

function scamtranaReadPageAloud() {
  if (!("speechSynthesis" in window)) {
    alert("Sorry, your browser does not support read-aloud.");
    return;
  }
  const readBtn = document.getElementById("scamtranaReadBtn");

  if (scamtranaSpeaking) {
    window.speechSynthesis.cancel();
    scamtranaSpeaking = false;
    if (readBtn) readBtn.textContent = "🔊";
    return;
  }

  const lang = localStorage.getItem("scamtrana_lang") || "en";
  const locale = SCAMTRANA_LANG_LOCALE[lang] || "en-US";

  // Reads the main content area; falls back to <body> if not found.
  const contentEl = document.querySelector("main") || document.body;
  const text = contentEl.innerText.replace(/\s+/g, " ").trim().slice(0, 4000);

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = locale;
  utterance.rate = 0.9; // slightly slower — easier to follow for seniors

  utterance.onend = () => {
    scamtranaSpeaking = false;
    if (readBtn) readBtn.textContent = "🔊";
  };

  window.speechSynthesis.cancel(); // stop any previous speech
  window.speechSynthesis.speak(utterance);
  scamtranaSpeaking = true;
  if (readBtn) readBtn.textContent = "⏹";
}

function scamtranaInitAccessibility() {
  // Restore saved preferences
  scamtranaApplyFontSize();
  if (localStorage.getItem("scamtrana_high_contrast") === "1") {
    document.body.classList.add("scamtrana-high-contrast");
  }

  const mount = document.getElementById("accessibilityBar");
  if (!mount) return; // if you build your own buttons, just call the functions above directly

  const dict = SCAMTRANA_TRANSLATIONS[localStorage.getItem("scamtrana_lang") || "en"];

  mount.innerHTML = `
    <div class="scamtrana-a11y-bar" role="toolbar" aria-label="${dict.accessibility_label}">
      <button type="button" id="scamtranaFontMinus" title="${dict.font_decrease}" aria-label="${dict.font_decrease}">A−</button>
      <button type="button" id="scamtranaFontPlus" title="${dict.font_increase}" aria-label="${dict.font_increase}">A+</button>
      <button type="button" id="scamtranaContrastBtn" title="${dict.contrast_toggle}" aria-label="${dict.contrast_toggle}">◐</button>
      <button type="button" id="scamtranaReadBtn" title="${dict.read_aloud}" aria-label="${dict.read_aloud}">🔊</button>
    </div>
  `;

  document.getElementById("scamtranaFontMinus").addEventListener("click", scamtranaDecreaseFont);
  document.getElementById("scamtranaFontPlus").addEventListener("click", scamtranaIncreaseFont);
  document.getElementById("scamtranaContrastBtn").addEventListener("click", scamtranaToggleContrast);
  document.getElementById("scamtranaReadBtn").addEventListener("click", scamtranaReadPageAloud);
}

document.addEventListener("DOMContentLoaded", scamtranaInitAccessibility);
// Re-render the toolbar's own labels when language changes
document.addEventListener("scamtrana:languagechange", scamtranaInitAccessibility);
