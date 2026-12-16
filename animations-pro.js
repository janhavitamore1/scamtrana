/* ============================================================
   SCAMTRANA — animations-pro.js
   Powers the curated effects in animations-pro.css:
   cursor spotlight, magnetic buttons, page loader.
   (Ticker and glass/aurora are pure CSS — no JS needed for those.)
   ------------------------------------------------------------
   HOW TO USE — add these classes in your HTML:

   Spotlight + aurora glow on your hero (use on ONE section):
     <section class="scamtrana-hero scamtrana-aurora scamtrana-spotlight">

   Glass card (fine on several):
     <div class="alert-card scamtrana-glass">

   Magnetic button — use on 1-2 primary CTAs only:
     <button class="btn btn--primary scamtrana-magnetic">Report a Scam</button>

   Scrolling alert ticker:
     <div class="scamtrana-ticker">
       <div class="scamtrana-ticker__track">
         <span>⚠ New UPI refund scam reported in Pune</span>
         <span>⚠ Fake bank KYC call alert — do not share OTP</span>
       </div>
     </div>

   Full-page loader (optional, place right after <body>):
     <div class="scamtrana-loader" id="scamtranaLoader">
       <div class="scamtrana-loader__ring"></div>
     </div>

   Include AFTER animations.js:
     <script src="js/animations-pro.js" defer></script>
   ============================================================ */

const scamtranaReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 1. Cursor spotlight ---------- */
function scamtranaInitSpotlight() {
  const targets = document.querySelectorAll(".scamtrana-spotlight");
  if (!targets.length || scamtranaReducedMotion) return;

  targets.forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      el.style.setProperty("--mx", `${x}%`);
      el.style.setProperty("--my", `${y}%`);
    });
  });
}

/* ---------- 2. Magnetic buttons ---------- */
function scamtranaInitMagnetic() {
  const buttons = document.querySelectorAll(".scamtrana-magnetic");
  if (!buttons.length || scamtranaReducedMotion) return;

  const STRENGTH = 0.35;

  buttons.forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const relX = e.clientX - rect.left - rect.width / 2;
      const relY = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${relX * STRENGTH}px, ${relY * STRENGTH}px)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "translate(0, 0)";
    });
  });
}

/* ---------- 3. Page loader (hides once everything's ready) ---------- */
function scamtranaInitLoader() {
  const loader = document.getElementById("scamtranaLoader");
  if (!loader) return;

  window.addEventListener("load", () => {
    setTimeout(() => loader.classList.add("scamtrana-loader-hidden"), 300);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  scamtranaInitSpotlight();
  scamtranaInitMagnetic();
  scamtranaInitLoader();
});
