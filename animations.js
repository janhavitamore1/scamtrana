/* ============================================================
   SCAMTRANA — animations.js
   Powers: scroll-reveal, button ripple, animated stat counters.
   ------------------------------------------------------------
   HOW TO USE:
   1. Add class="scamtrana-reveal" to any section/card you want
      to fade+rise in as the user scrolls to it.
   2. Add class="scamtrana-ripple" to any <button> or <a class="btn">
      for the material-style click ripple.
   3. For animated numbers (e.g. "10,000+ Scams Reported"), write:
        <span class="scamtrana-counter" data-target="10000">0</span>
      This script animates 0 -> 10000 once it scrolls into view.
   Include after animations.css, near the end of <body>:
     <script src="js/animations.js" defer></script>
   ============================================================ */

function scamtranaInitScrollReveal() {
  const revealEls = document.querySelectorAll(".scamtrana-reveal");
  if (!revealEls.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealEls.forEach((el) => observer.observe(el));
}

function scamtranaInitRipple() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".scamtrana-ripple");
    if (!btn) return;

    const circle = document.createElement("span");
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);

    circle.className = "scamtrana-ripple-circle";
    circle.style.width = circle.style.height = `${size}px`;
    circle.style.left = `${e.clientX - rect.left - size / 2}px`;
    circle.style.top = `${e.clientY - rect.top - size / 2}px`;

    btn.appendChild(circle);
    setTimeout(() => circle.remove(), 600);
  });
}

function scamtranaAnimateCounter(el) {
  const target = parseInt(el.getAttribute("data-target"), 10) || 0;
  const duration = 1500; // ms
  const startTime = performance.now();

  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    // ease-out
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = target.toLocaleString();
  }
  requestAnimationFrame(tick);
}

function scamtranaInitCounters() {
  const counters = document.querySelectorAll(".scamtrana-counter");
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          scamtranaAnimateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((el) => observer.observe(el));
}

document.addEventListener("DOMContentLoaded", () => {
  scamtranaInitScrollReveal();
  scamtranaInitRipple();
  scamtranaInitCounters();
  document.body.classList.add("scamtrana-page-enter");
});
