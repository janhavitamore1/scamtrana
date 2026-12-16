/* ============================================================
   SCAMTRANA — js/news.js
   Fetches live scam/fraud news from your own backend
   (GET /api/news, powered by backend/news-fetcher.js) and
   renders it into news.html. Auto-refreshes every 10 minutes
   so it stays current while the page is open.
   ------------------------------------------------------------
   HOW TO USE — in news.html, replace your static news markup
   with two empty containers:

     <div id="newsLead"></div>
     <ul class="news-list" id="newsList"></ul>

   Then include this script near the bottom, after your other
   scripts:
     <script src="js/news.js" defer></script>
   ============================================================ */
console.log("🔥 NEWS.JS IS RUNNING");
function scamtranaFormatDate(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d)) return "";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function scamtranaRenderNews(articles) {
  const leadEl = document.getElementById("newsLead");
  const listEl = document.getElementById("newsList");
  if (!leadEl && !listEl) return; // page doesn't have these containers — nothing to do

  if (!articles || !articles.length) {
    if (leadEl) {
      leadEl.innerHTML = `<div class="lead-story"><p>No news available right now — check back soon.</p></div>`;
    }
    return;
  }

  const [lead, ...rest] = articles;

  if (leadEl && lead) {
    leadEl.innerHTML = `
      <article class="lead-story">
        <p class="eyebrow">${lead.source || "Scam & Fraud News"}</p>
        <h2><a href="${lead.link}" target="_blank" rel="noopener noreferrer">${lead.title}</a></h2>
        <p>${lead.summary || ""}</p>
        <time>${scamtranaFormatDate(lead.published_at)}</time>
      </article>
    `;
  }

  if (listEl) {
    listEl.innerHTML = rest
      .map(
        (item, i) => `
        <li>
          <h3><a href="${item.link}" target="_blank" rel="noopener noreferrer">${item.title}</a></h3>
          <time>${scamtranaFormatDate(item.published_at)} · ${item.source || ""}</time>
          <p>${item.summary || ""}</p>
        </li>
      `
      )
      .join("");
  }

  // Re-trigger the scroll-reveal observer from animations.js on the new elements
  if (typeof scamtranaInitScrollReveal === "function") {
    scamtranaInitScrollReveal();
  }
}

async function scamtranaLoadNews() {
  try {
    const res = await fetch("http://localhost:5000/api/news?limit=15");
    if (!res.ok) throw new Error(`Server returned ${res.status}`);
    const articles = await res.json();
    scamtranaRenderNews(articles);
  } catch (err) {
    console.error("[news.js] Failed to load news:", err);
    const leadEl = document.getElementById("newsLead");
    if (leadEl) {
      leadEl.innerHTML = `<div class="lead-story"><p>Couldn't load news right now. Please refresh the page.</p></div>`;
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  scamtranaLoadNews();
  setInterval(scamtranaLoadNews, 10 * 60 * 1000); // refresh every 10 minutes while page is open
});
