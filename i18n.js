/* ============================================================
   SCAMTRANA — i18n.js
   Multi-language support: English, Hindi, Marathi
   ------------------------------------------------------------
   HOW TO USE:
   1. Include this file in every page:
        <script src="js/i18n.js" defer></script>
   2. In your HTML, add a `data-i18n` attribute to any element
      whose text should be translated, using a key from the
      dictionary below:
        <h1 data-i18n="hero_title">Stay Safe From Scams</h1>
        <button data-i18n="btn_report">Report a Scam</button>
      For placeholders on inputs, use data-i18n-placeholder:
        <input data-i18n-placeholder="search_placeholder">
      For title/tooltip attributes, use data-i18n-title.
   3. Add a language switcher anywhere in your nav:
        <select id="langSwitcher">
          <option value="en">English</option>
          <option value="hi">हिंदी</option>
          <option value="mr">मराठी</option>
        </select>
   That's it — this script auto-wires the switcher and applies
   the saved language on every page load.
   ============================================================ */

const SCAMTRANA_TRANSLATIONS = {
  en: {
    nav_home: "Home",
    nav_report: "Report a Scam",
    nav_alerts: "Scam Alerts",
    nav_about: "About Us",
    nav_login: "Login",
    nav_signup: "Sign Up",
    nav_logout: "Logout",
    nav_dashboard: "Dashboard",

    hero_title: "Stay One Step Ahead of Scammers",
    hero_subtitle: "Detect, report, and learn about scams in your language — simple, safe, and fast.",
    btn_report: "Report a Scam",
    btn_check: "Check for Scams",
    btn_learn_more: "Learn More",
    btn_get_started: "Get Started",

    stats_reports: "Scams Reported",
    stats_users: "Users Protected",
    stats_alerts: "Active Alerts",

    form_name: "Full Name",
    form_email: "Email Address",
    form_password: "Password",
    form_confirm_password: "Confirm Password",
    form_submit: "Submit",
    form_phone: "Phone Number",
    search_placeholder: "Search recent scam alerts...",

    alerts_title: "Recent Scam Alerts",
    alerts_empty: "No new alerts right now. Stay safe!",

    footer_tagline: "Protecting communities from online and offline scams.",
    footer_rights: "All rights reserved.",

    accessibility_label: "Accessibility Options",
    font_increase: "Increase Text Size",
    font_decrease: "Decrease Text Size",
    contrast_toggle: "High Contrast Mode",
    read_aloud: "Read This Page Aloud",
    stop_reading: "Stop Reading",
  },

  hi: {
    nav_home: "होम",
    nav_report: "धोखाधड़ी की शिकायत करें",
    nav_alerts: "धोखाधड़ी अलर्ट",
    nav_about: "हमारे बारे में",
    nav_login: "लॉगिन",
    nav_signup: "साइन अप करें",
    nav_logout: "लॉगआउट",
    nav_dashboard: "डैशबोर्ड",

    hero_title: "धोखेबाज़ों से हमेशा एक कदम आगे रहें",
    hero_subtitle: "अपनी भाषा में धोखाधड़ी की पहचान करें, शिकायत करें और जानकारी पाएं — आसान, सुरक्षित और तेज़।",
    btn_report: "धोखाधड़ी की शिकायत करें",
    btn_check: "धोखाधड़ी जांचें",
    btn_learn_more: "और जानें",
    btn_get_started: "शुरू करें",

    stats_reports: "दर्ज शिकायतें",
    stats_users: "सुरक्षित उपयोगकर्ता",
    stats_alerts: "सक्रिय अलर्ट",

    form_name: "पूरा नाम",
    form_email: "ईमेल पता",
    form_password: "पासवर्ड",
    form_confirm_password: "पासवर्ड की पुष्टि करें",
    form_submit: "जमा करें",
    form_phone: "फ़ोन नंबर",
    search_placeholder: "हाल की धोखाधड़ी अलर्ट खोजें...",

    alerts_title: "हाल की धोखाधड़ी अलर्ट",
    alerts_empty: "अभी कोई नई अलर्ट नहीं है। सुरक्षित रहें!",

    footer_tagline: "ऑनलाइन और ऑफ़लाइन धोखाधड़ी से समुदायों की सुरक्षा।",
    footer_rights: "सर्वाधिकार सुरक्षित।",

    accessibility_label: "सुगमता विकल्प",
    font_increase: "टेक्स्ट का आकार बढ़ाएं",
    font_decrease: "टेक्स्ट का आकार घटाएं",
    contrast_toggle: "हाई कॉन्ट्रास्ट मोड",
    read_aloud: "पेज को ज़ोर से पढ़ें",
    stop_reading: "पढ़ना बंद करें",
  },

  mr: {
    nav_home: "मुख्यपृष्ठ",
    nav_report: "फसवणुकीची तक्रार करा",
    nav_alerts: "फसवणूक सूचना",
    nav_about: "आमच्याबद्दल",
    nav_login: "लॉगिन",
    nav_signup: "साइन अप करा",
    nav_logout: "लॉगआउट",
    nav_dashboard: "डॅशबोर्ड",

    hero_title: "फसवणूक करणाऱ्यांच्या एक पाऊल पुढे रहा",
    hero_subtitle: "तुमच्या भाषेत फसवणूक ओळखा, तक्रार करा आणि माहिती मिळवा — सोपे, सुरक्षित आणि जलद.",
    btn_report: "फसवणुकीची तक्रार करा",
    btn_check: "फसवणूक तपासा",
    btn_learn_more: "अधिक जाणून घ्या",
    btn_get_started: "सुरुवात करा",

    stats_reports: "नोंदवलेल्या तक्रारी",
    stats_users: "सुरक्षित वापरकर्ते",
    stats_alerts: "सक्रिय सूचना",

    form_name: "पूर्ण नाव",
    form_email: "ईमेल पत्ता",
    form_password: "पासवर्ड",
    form_confirm_password: "पासवर्डची पुष्टी करा",
    form_submit: "सबमिट करा",
    form_phone: "फोन नंबर",
    search_placeholder: "अलीकडील फसवणूक सूचना शोधा...",

    alerts_title: "अलीकडील फसवणूक सूचना",
    alerts_empty: "सध्या नवीन सूचना नाहीत. सुरक्षित रहा!",

    footer_tagline: "ऑनलाइन आणि ऑफलाइन फसवणुकीपासून समुदायांचे संरक्षण.",
    footer_rights: "सर्व हक्क राखीव.",

    accessibility_label: "सुलभता पर्याय",
    font_increase: "मजकूर आकार वाढवा",
    font_decrease: "मजकूर आकार कमी करा",
    contrast_toggle: "हाय कॉन्ट्रास्ट मोड",
    read_aloud: "हे पान मोठ्याने वाचा",
    stop_reading: "वाचणे थांबवा",
  },
};

// Speech-synthesis locale codes, used by accessibility.js for read-aloud
const SCAMTRANA_LANG_LOCALE = { en: "en-US", hi: "hi-IN", mr: "mr-IN" };

function scamtranaApplyLanguage(lang) {
  if (!SCAMTRANA_TRANSLATIONS[lang]) lang = "en";
  const dict = SCAMTRANA_TRANSLATIONS[lang];

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (dict[key]) el.setAttribute("placeholder", dict[key]);
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.getAttribute("data-i18n-title");
    if (dict[key]) el.setAttribute("title", dict[key]);
  });

  document.documentElement.setAttribute("lang", lang);
  localStorage.setItem("scamtrana_lang", lang);

  // Optional: tell the backend, so language preference follows a
  // logged-in user across devices. Silently ignored if not logged in.
  fetch("/api/user/language", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ language: lang }),
    credentials: "include",
  }).catch(() => {});

  document.dispatchEvent(new CustomEvent("scamtrana:languagechange", { detail: { lang } }));
}

function scamtranaInitLanguage() {
  const saved = localStorage.getItem("scamtrana_lang") || "en";
  const switcher = document.getElementById("langSwitcher");
  if (switcher) {
    switcher.value = saved;
    switcher.addEventListener("change", (e) => scamtranaApplyLanguage(e.target.value));
  }
  scamtranaApplyLanguage(saved);
}

document.addEventListener("DOMContentLoaded", scamtranaInitLanguage);
