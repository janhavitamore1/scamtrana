// scam-i18n.js - text for the NEW features (highlighter, screenshot reader, trends page).
// Separate from the site's own i18n.js so the two never clash. Follows the #langSwitcher dropdown.
// HTML: <span data-tx="shotBtn"></span>   <input data-tx-placeholder="key">
// JS:   tx("checkNow")
// Add new keys to ALL THREE languages below.
const SCAM_TEXT = {
  en: {
    checkNow: "Check Now", checking: "Checking...",
    nothingTitle: "Nothing to check", pasteFirst: "Please paste a message first.",
    wordingTitle: "Suspicious wording found",
    wordingLine: "This message uses phrases common in scams:",
    noLinksTitle: "No links found", noLinksLine: "There were no links in this message to check.",
    neverShare: "Never share OTPs, PINs or passwords, even if the sender sounds official.",
    riskScore: "Risk score", couldNotCheck: "Could not check this link",
    serverDown: "Could not reach the server. Is it running?",
    hlTitle: "Red flags in your message", hlNone: "No red-flag words found.",
    rfPressure: "Creates panic so you act without thinking.",
    rfSecret: "Banks never ask for OTPs, passwords or 'verify' clicks.",
    rfMoney: "Promises money or prizes you never earned.",
    rfDocs: "Scammers use KYC, PAN and Aadhaar as an excuse.",
    rfLink: "Link in the message: check it before opening.",
    shotBtn: "Upload screenshot", shotReading: "Reading screenshot",
    shotDone: "Text extracted. Checking now...",
    shotFail: "Could not read the screenshot. Check your internet and try again.",
    statsTitle: "Scam Trends Dashboard", victims: "People who sought help",
    reports: "Community reports", lost: "Total money lost (₹)",
    byType: "Scam types reported to the helpline", byCategory: "Community reports by category",
    noData: "No data yet."
  },
  hi: {
    checkNow: "अभी जाँचें", checking: "जाँच हो रही है...",
    nothingTitle: "जाँचने के लिए कुछ नहीं", pasteFirst: "कृपया पहले कोई संदेश पेस्ट करें।",
    wordingTitle: "संदिग्ध शब्द मिले",
    wordingLine: "इस संदेश में ठगी में आम तौर पर इस्तेमाल होने वाले शब्द हैं:",
    noLinksTitle: "कोई लिंक नहीं मिला", noLinksLine: "जाँचने के लिए इस संदेश में कोई लिंक नहीं थी।",
    neverShare: "OTP, PIN या पासवर्ड कभी साझा न करें, भले ही भेजने वाला आधिकारिक लगे।",
    riskScore: "जोखिम स्कोर", couldNotCheck: "यह लिंक जाँची नहीं जा सकी",
    serverDown: "सर्वर से संपर्क नहीं हो सका। क्या वह चालू है?",
    hlTitle: "आपके संदेश में खतरे के संकेत", hlNone: "कोई खतरे वाला शब्द नहीं मिला।",
    rfPressure: "घबराहट पैदा करता है ताकि आप बिना सोचे कदम उठाएँ।",
    rfSecret: "बैंक कभी OTP, पासवर्ड या 'वेरिफाई' क्लिक नहीं माँगते।",
    rfMoney: "ऐसे पैसे या इनाम का वादा जो आपने कमाया ही नहीं।",
    rfDocs: "ठग KYC, PAN और आधार का बहाना बनाते हैं।",
    rfLink: "संदेश में लिंक: खोलने से पहले जाँचें।",
    shotBtn: "स्क्रीनशॉट अपलोड करें", shotReading: "स्क्रीनशॉट पढ़ रहे हैं",
    shotDone: "टेक्स्ट मिल गया। जाँच हो रही है...",
    shotFail: "स्क्रीनशॉट पढ़ा नहीं जा सका। इंटरनेट जाँचकर फिर कोशिश करें।",
    statsTitle: "स्कैम ट्रेंड्स डैशबोर्ड", victims: "मदद माँगने वाले लोग",
    reports: "समुदाय की रिपोर्ट", lost: "कुल खोई रकम (₹)",
    byType: "हेल्पलाइन पर बताए गए स्कैम के प्रकार", byCategory: "श्रेणी के अनुसार समुदाय रिपोर्ट",
    noData: "अभी कोई डेटा नहीं।"
  },
  mr: {
    checkNow: "आता तपासा", checking: "तपासत आहे...",
    nothingTitle: "तपासण्यासारखे काही नाही", pasteFirst: "कृपया आधी संदेश पेस्ट करा.",
    wordingTitle: "संशयास्पद शब्द आढळले",
    wordingLine: "या संदेशात फसवणुकीत नेहमी वापरले जाणारे शब्द आहेत:",
    noLinksTitle: "कोणतीही लिंक आढळली नाही", noLinksLine: "तपासण्यासाठी या संदेशात लिंक नव्हती.",
    neverShare: "OTP, PIN किंवा पासवर्ड कधीही शेअर करू नका, पाठवणारा अधिकृत वाटला तरीही.",
    riskScore: "धोका स्कोअर", couldNotCheck: "ही लिंक तपासता आली नाही",
    serverDown: "सर्व्हरशी संपर्क होऊ शकला नाही. तो सुरू आहे का?",
    hlTitle: "तुमच्या संदेशातील धोक्याचे संकेत", hlNone: "धोक्याचे शब्द आढळले नाहीत.",
    rfPressure: "घाबरवून विचार न करता कृती करायला लावते.",
    rfSecret: "बँका कधीही OTP, पासवर्ड किंवा 'व्हेरिफाय' क्लिक मागत नाहीत.",
    rfMoney: "तुम्ही न कमावलेल्या पैशांचे किंवा बक्षिसाचे आमिष.",
    rfDocs: "फसवणूक करणारे KYC, PAN, आधारचे कारण सांगतात.",
    rfLink: "संदेशातील लिंक: उघडण्यापूर्वी तपासा.",
    shotBtn: "स्क्रीनशॉट अपलोड करा", shotReading: "स्क्रीनशॉट वाचत आहे",
    shotDone: "मजकूर मिळाला. तपासत आहे...",
    shotFail: "स्क्रीनशॉट वाचता आला नाही. इंटरनेट तपासून पुन्हा प्रयत्न करा.",
    statsTitle: "स्कॅम ट्रेंड्स डॅशबोर्ड", victims: "मदत मागणारे लोक",
    reports: "समुदायाचे अहवाल", lost: "एकूण गमावलेली रक्कम (₹)",
    byType: "हेल्पलाइनवर नोंदवलेले स्कॅम प्रकार", byCategory: "श्रेणीनुसार समुदायाचे अहवाल",
    noData: "अद्याप डेटा नाही."
  }
};


function getLang() {
  const sw = document.getElementById("langSwitcher");
  return (sw && sw.value) || localStorage.getItem("lang") || "en";
}

function tx(key) {
  const lang = getLang();
  return (SCAM_TEXT[lang] && SCAM_TEXT[lang][key]) || SCAM_TEXT.en[key] || key;
}

function applyScamText() {
  document.querySelectorAll("[data-tx]").forEach((el) => (el.textContent = tx(el.dataset.tx)));
  document.querySelectorAll("[data-tx-placeholder]").forEach((el) => (el.placeholder = tx(el.dataset.txPlaceholder)));
  document.dispatchEvent(new Event("scamlangchange")); // cards/charts can redraw on this
}

document.addEventListener("DOMContentLoaded", () => {
  const sw = document.getElementById("langSwitcher");
  if (sw) sw.addEventListener("change", applyScamText);
  applyScamText();
  setTimeout(applyScamText, 300); // after the site's own i18n.js has set the dropdown
});
