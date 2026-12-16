// sos-button.js - "Been scammed? Get help" button placed in the header, next to the nav bar.
// (If a page has no .header-actions, it falls back to the top-right corner.)
(function () {
  const css = `
  #sosBtn{background:#dc2626;color:#fff;border:0;border-radius:999px;padding:9px 16px;font:700 14px/1.2 sans-serif;
    cursor:pointer;white-space:nowrap;box-shadow:0 0 0 0 rgba(220,38,38,.6);animation:sosPulse 2s infinite}
  #sosBtn:hover{background:#b91c1c}
  #sosBtn.sos-floating{position:fixed;top:12px;right:12px;z-index:9998}
  @keyframes sosPulse{0%{box-shadow:0 0 0 0 rgba(220,38,38,.6)}70%{box-shadow:0 0 0 12px rgba(220,38,38,0)}100%{box-shadow:0 0 0 0 rgba(220,38,38,0)}}
  @media (prefers-reduced-motion:reduce){#sosBtn{animation:none}}
  #sosPanel{position:fixed;z-index:9999;width:min(340px,calc(100vw - 16px));background:#fff;color:#1c1917;
    border:2px solid #dc2626;border-radius:14px;padding:16px;box-shadow:0 12px 30px rgba(0,0,0,.25);font:400 14px/1.5 sans-serif}
  #sosPanel[hidden]{display:none}
  #sosPanel h3{margin:0 0 8px;font-size:16px;color:#b91c1c}
  #sosPanel ol{margin:8px 0 12px;padding-left:20px}
  #sosPanel a.sos-call{display:block;text-align:center;background:#dc2626;color:#fff;text-decoration:none;font-weight:700;padding:10px;border-radius:10px}
  #sosPanel a.sos-link{display:block;text-align:center;color:#b91c1c;font-weight:600;margin-top:6px}`;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const btn = document.createElement("button");
  btn.id = "sosBtn";
  btn.type = "button";
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "sosPanel");
  btn.textContent = "🚨 Been scammed? Get help";

  const host = document.querySelector(".header-actions");
  if (host) host.insertBefore(btn, host.firstChild);
  else { btn.classList.add("sos-floating"); document.body.appendChild(btn); }

  const panel = document.createElement("div");
  panel.id = "sosPanel";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Emergency help");
  panel.innerHTML = `
    <h3>Act fast: the first hour matters</h3>
    <a class="sos-call" href="tel:1930">📞 Call 1930 (National Cyber Crime Helpline)</a>
    <ol>
      <li>Call your bank and block the card, UPI or account.</li>
      <li>Do not delete messages, call logs or screenshots. They are evidence.</li>
      <li>Change your passwords and PINs from a safe device.</li>
      <li>File a complaint at cybercrime.gov.in.</li>
    </ol>
    <a class="sos-link" href="helpline.html">Open our Helpline page</a>
    <a class="sos-link" href="https://cybercrime.gov.in" target="_blank" rel="noopener">cybercrime.gov.in</a>`;
  document.body.appendChild(panel);

  function place() {
    const r = btn.getBoundingClientRect();
    const w = Math.min(340, window.innerWidth - 16);
    panel.style.top = Math.min(r.bottom + 8, window.innerHeight - 120) + "px";
    panel.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + "px";
  }
  function toggle(open) {
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    if (open) place();
  }
  btn.addEventListener("click", (e) => { e.stopPropagation(); toggle(panel.hidden); });
  document.addEventListener("click", (e) => { if (!panel.hidden && !panel.contains(e.target)) toggle(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") toggle(false); });
  window.addEventListener("resize", () => { if (!panel.hidden) place(); });
})();
