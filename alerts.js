// alerts.js - loads live scam alerts and builds the page
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

const CATS = ["Bank & UPI", "OTP & KYC", "Investment", "Job", "Delivery", "Romance", "Prize", "Impersonation", "Other"];
const QUOTES = [
  "If it sounds too good to be true, it is.",
  "No real bank will ever ask for your OTP. Not once. Not ever.",
  "Urgency is the scammer's favourite tool. Slow down.",
  "Hang up. Look up the number yourself. Call back.",
  "Pause before you click. One minute of doubt can save your savings.",
  "You cannot win a lottery you never entered.",
  "Warn one person today. Scams spread when nobody talks about them.",
];

let all = [];
let filter = "All";

function ago(ts) {
  const s = Math.max(60, Math.floor(Date.now() / 1000 - ts));
  if (s < 3600) return Math.floor(s / 60) + " min ago";
  if (s < 86400) return Math.floor(s / 3600) + " hr ago";
  return Math.floor(s / 86400) + " days ago";
}

function makeCard(a, isHero) {
  // Uses your site's own alert-card and badge classes
  const card = el("article", "alert-card" + (isHero ? " alert-card--hero" : ""));
  if (isHero) card.appendChild(el("p", "al-label", "Scam of the moment"));
  const meta = el("div", "alert-card__meta");
  const high = a.severity === "HIGH";
  meta.appendChild(el("span", "badge " + (high ? "badge--high" : "badge--caution"), high ? "High risk" : "Caution"));
  meta.appendChild(el("span", "alert-card__date", a.category + " · " + a.source + " · " + ago(a.time)));
  card.appendChild(meta);
  card.appendChild(el("h3", "", a.title));
  if (a.summary) card.appendChild(el("p", "", a.summary));

  const acts = el("div", "al-acts");
  const check = el("a", "", "Check in Scam Detector");
  check.href = "detector.html?text=" + encodeURIComponent(a.title + ". " + a.summary);
  const share = el("a", "", "Warn family on WhatsApp");
  share.href = "https://wa.me/?text=" + encodeURIComponent("⚠️ Scam alert: " + a.title + "\nStay safe. Check suspicious messages on ScamTrana.");
  share.target = "_blank"; share.rel = "noopener";
  acts.append(check, share);
  if (a.url.startsWith("https://")) {
    const src = el("a", "", "View source");
    src.href = a.url; src.target = "_blank"; src.rel = "noopener";
    acts.appendChild(src);
  }
  card.appendChild(acts);
  return card;
}

function render() {
  const list = filter === "All" ? all : all.filter((a) => a.category === filter);
  const hero = all.find((a) => a.severity === "HIGH") || all[0];

  $("hero").replaceChildren(hero ? makeCard(hero, true) : "");
  const rest = list.filter((a) => a !== hero);
  $("feed").replaceChildren(...(rest.length ? rest.map((a) => makeCard(a, false)) : [el("p", "", "No alerts in this category right now.")]));

  $("chips").replaceChildren(...["All", ...CATS].map((c) => {
    const b = el("button", "chip", c);
    b.type = "button";
    b.setAttribute("aria-pressed", String(c === filter));
    b.onclick = () => { filter = c; render(); };
    return b;
  }));
}

async function load() {
  try {
    const res = await fetch("/api/alerts");
    const data = await res.json();
    all = data.alerts;
    const highs = all.filter((a) => a.severity === "HIGH").length;
    $("level").textContent = highs >= 12 ? "SEVERE" : highs >= 5 ? "HIGH" : "ELEVATED";
    $("updated").textContent = "Updated " + new Date(data.updated).toLocaleTimeString();
    $("tickerText").textContent = all.slice(0, 8).map((a) => "⚠ " + a.title).join("     ");
    render();
  } catch (e) {
    $("level").textContent = "UNKNOWN";
    $("feed").replaceChildren(el("p", "", "Could not load alerts. Is the server running?"));
  }
}

// Report form
$("rCat").replaceChildren(...CATS.map((c) => { const o = el("option", "", c); o.value = c; return o; }));
$("rSend").onclick = async () => {
  const res = await fetch("/api/alerts/report", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: $("rTitle").value, body: $("rBody").value, category: $("rCat").value }),
  });
  const data = await res.json();
  $("rMsg").textContent = data.message || data.error;
  if (res.ok) { $("rTitle").value = ""; $("rBody").value = ""; load(); }
};

// Rotating caution quote
let q = 0;
const showQuote = () => { $("quote").textContent = "“" + QUOTES[q++ % QUOTES.length] + "”"; };
showQuote();
setInterval(showQuote, 6000);

load();
setInterval(load, 5 * 60 * 1000);
