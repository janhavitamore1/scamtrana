// site-translate.js - ONE script that translates the WHOLE page (and anything added later:
// quiz questions, news, alerts...) into Hindi / Marathi, and back to English.
// Add to every page:  <script src="site-translate.js"></script>   (and remove the old i18n.js line)
// Needs the #langSwitcher dropdown and the /api/translate backend route.
(function () {
  const SKIP = "script,style,noscript,code,pre,textarea,select,#langSwitcher,.notranslate,[data-no-translate]";
  const ATTRS = ["placeholder", "title", "aria-label", "alt"];
  const ATTR_SELECTOR = ATTRS.map((a) => "[" + a + "]").join(",");
  const PILL = { hi: "अनुवाद हो रहा है…", mr: "भाषांतर होत आहे…" };

  const textRec = new WeakMap(); // text node  -> { orig, shown, lang }
  const attrRec = new WeakMap(); // element    -> Map(attr -> { orig, shown, lang })
  const cache = { hi: new Map(), mr: new Map() };
  const roots = new Set();
  let lang = localStorage.getItem("lang") || "en";
  if (!["en", "hi", "mr"].includes(lang)) lang = "en";
  let timer = null, pending = 0;

  // Hand-checked words. These ALWAYS win over the machine translation.
  // To fix a wrong word: add it here in lower case, in both languages.
  const GLOSS = {
    hi: {
      "home": "होम", "scam detector": "स्कैम डिटेक्टर", "scam alerts": "स्कैम अलर्ट", "news": "समाचार",
      "awareness": "जागरूकता", "helpline": "हेल्पलाइन", "login": "लॉगिन", "sign up": "साइन अप",
      "check now": "अभी जाँचें", "clear": "साफ़ करें", "message text": "संदेश का टेक्स्ट",
      "quiz": "क्विज़", "report": "रिपोर्ट", "submit": "जमा करें", "next": "अगला", "previous": "पिछला",
      "phishing": "फ़िशिंग", "trends": "ट्रेंड्स", "read more": "और पढ़ें", "alerts": "अलर्ट",
      "scam detector ": "स्कैम डिटेक्टर", "scamtrana": "ScamTrana", "email": "ईमेल", "password": "पासवर्ड", "name": "नाम"
    },
    mr: {
      "home": "मुख्यपृष्ठ", "scam detector": "स्कॅम डिटेक्टर", "scam alerts": "स्कॅम अलर्ट", "news": "बातम्या",
      "awareness": "जनजागृती", "helpline": "हेल्पलाइन", "login": "लॉगिन", "sign up": "साइन अप",
      "check now": "आता तपासा", "clear": "साफ करा", "message text": "संदेशाचा मजकूर",
      "quiz": "क्विझ", "report": "अहवाल", "submit": "सबमिट करा", "next": "पुढील", "previous": "मागील",
      "phishing": "फिशिंग", "trends": "ट्रेंड्स", "read more": "अधिक वाचा", "alerts": "अलर्ट",
      "email": "ईमेल", "password": "पासवर्ड", "name": "नाव"
    },
  };
  function lookup(L, core) {
    return GLOSS[L][core.toLowerCase()] || cache[L].get(core);
  }

  function needs(s) {
    if (!/[A-Za-z]{2,}/.test(s)) return false;          // no English words
    if (/[\u0900-\u097F]/.test(s)) return false;        // already Hindi/Marathi
    if (/^\S+\.\S+$/.test(s) || /^https?:/i.test(s)) return false; // a domain or link
    if (/^(scamtrana|scamguard)$/i.test(s)) return false;          // brand names stay
    return true;
  }

  function addText(node, items) {
    const p = node.parentElement;
    if (!p || p.closest(SKIP)) return;
    const rec = textRec.get(node);
    if (rec && node.data === rec.shown) {
      if (rec.lang !== lang) items.push({ node, src: rec.orig });
    } else items.push({ node, src: node.data });
  }

  function addAttr(el, a, items) {
    if (!el.hasAttribute(a) || el.closest(SKIP)) return;
    const val = el.getAttribute(a);
    const rec = attrRec.get(el) && attrRec.get(el).get(a);
    if (rec && val === rec.shown) {
      if (rec.lang !== lang) items.push({ el, a, src: rec.orig });
    } else items.push({ el, a, src: val });
  }

  function collect(root, items) {
    if (root.nodeType === 3) return addText(root, items);
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) addText(w.currentNode, items);
    [root, ...root.querySelectorAll(ATTR_SELECTOR)].forEach((el) => ATTRS.forEach((a) => addAttr(el, a, items)));
  }

  // Pre-translated files (made by export-translations.js): instant, no server or internet needed
  const snap = {};
  function ensureSnapshot(L) {
    if (!snap[L]) {
      snap[L] = fetch("translations-" + L + ".json", { cache: "no-cache" })
        .then((r) => (r.ok ? r.json() : {}))
        .then((m) => Object.keys(m).forEach((k) => cache[L].set(k, m[k])))
        .catch(() => {});
    }
    return snap[L];
  }

  let lastError = "";
  async function fetchAll(L, list) {
    lastError = "";
    for (let i = 0; i < list.length; i += 40) {
      const part = list.slice(i, i + 40);
      try {
        const r = await fetch("/api/translate", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lang: L, texts: part }),
        });
        if (!r.ok) { lastError = "Server answered " + r.status + ". Is /api/translate added in server.js, and was the server restarted?"; continue; }
        const j = await r.json();
        let ok = 0;
        (j.translations || []).forEach((tr, k) => { if (tr) { cache[L].set(part[k], tr); ok++; } });
        if (!ok) lastError = lastError || "The translation service gave no result (internet blocked, or its daily free limit is used up).";
      } catch (e) { lastError = "Could not reach the server: " + e.message; }
    }
  }

  function showError(msg) {
    console.error("[site-translate] " + msg);
    if (!window.SHOW_TRANSLATE_ERRORS) return; // keep the demo clean: errors only in the console
    const el = document.createElement("div");
    el.className = "notranslate";
    el.style.cssText = "position:fixed;bottom:16px;right:16px;max-width:320px;background:#b91c1c;color:#fff;padding:10px 14px;border-radius:10px;font:600 13px/1.4 sans-serif;z-index:99999";
    el.textContent = "Translator problem: " + msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 10000);
  }

  function pill(on) {
    let el = document.getElementById("trPill");
    if (!el) {
      el = document.createElement("div");
      el.id = "trPill"; el.className = "notranslate";
      el.style.cssText = "position:fixed;bottom:16px;right:16px;background:#1c1917;color:#fff;padding:8px 14px;border-radius:999px;font:600 13px sans-serif;z-index:99999;display:none";
      document.body.appendChild(el);
    }
    el.textContent = PILL[lang] || "";
    el.style.display = on && PILL[lang] ? "block" : "none";
  }

  async function process(rootList) {
    if (lang === "en") return;
    const L = lang;
    await ensureSnapshot(L);
    if (L !== lang) return;
    const items = [];
    rootList.forEach((r) => collect(r, items));
    const todo = items.filter((it) => needs(it.src.trim()));
    const missing = [...new Set(todo.map((it) => it.src.trim()))].filter((s) => !lookup(L, s));

    if (missing.length) {
      pending++; pill(true);
      try { await fetchAll(L, missing); } finally { pending--; if (!pending) pill(false); }
      if (lastError) showError(lastError);
    }
    if (L !== lang) return; // user switched language meanwhile

    todo.forEach((it) => {
      const tr = lookup(L, it.src.trim());
      if (!tr) return;
      const out = it.src.match(/^\s*/)[0] + tr + it.src.match(/\s*$/)[0];
      if (it.node) {
        const rec = textRec.get(it.node);
        const same = it.node.data === it.src || (rec && it.node.data === rec.shown && rec.orig === it.src);
        if (!same) return;
        it.node.data = out;
        textRec.set(it.node, { orig: it.src, shown: out, lang: L });
      } else {
        const map = attrRec.get(it.el) || new Map();
        const rec = map.get(it.a), cur = it.el.getAttribute(it.a);
        if (!(cur === it.src || (rec && cur === rec.shown && rec.orig === it.src))) return;
        it.el.setAttribute(it.a, out);
        map.set(it.a, { orig: it.src, shown: out, lang: L });
        attrRec.set(it.el, map);
      }
    });
  }

  function schedule(root) {
    roots.add(root);
    clearTimeout(timer);
    timer = setTimeout(() => { const list = [...roots]; roots.clear(); process(list); }, 150);
  }

  function restoreEnglish() {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const n = w.currentNode, rec = textRec.get(n);
      if (rec && n.data === rec.shown) { n.data = rec.orig; textRec.delete(n); }
    }
    document.querySelectorAll(ATTR_SELECTOR).forEach((el) => {
      const map = attrRec.get(el);
      if (!map) return;
      map.forEach((rec, a) => { if (el.getAttribute(a) === rec.shown) el.setAttribute(a, rec.orig); });
      attrRec.delete(el);
    });
  }

  function setLang(newLang) {
    lang = newLang;
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;
    const sw = document.getElementById("langSwitcher");
    if (sw) sw.value = lang;
    if (lang === "en") restoreEnglish(); else schedule(document.body);
  }

  function init() {
    const sw = document.getElementById("langSwitcher");
    if (sw) { sw.value = lang; sw.addEventListener("change", () => setLang(sw.value)); }
    document.documentElement.lang = lang;
    new MutationObserver((muts) => {
      if (lang === "en") return;
      muts.forEach((m) => {
        if (m.type === "childList") m.addedNodes.forEach((n) => schedule(n));
        else schedule(m.target);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    if (lang !== "en") schedule(document.body);
  }

  window.setSiteLang = setLang;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();