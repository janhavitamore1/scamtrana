// awareness-video.js - fills the "Watch & Learn" section that already exists in awareness.html (#pinVideoSection).
// Files needed in the frontend folder:  videos/pin-en.mp4   videos/pin-en.vtt   videos/pin-hi.vtt   videos/pin-mr.vtt
// (optional)  videos/pin-hi.mp4  videos/pin-mr.mp4  - if they exist they are used for that language.
// Otherwise the English video plays with captions in the chosen language. If no video exists, the section hides.
(function () {
  const sec = document.getElementById("pinVideoSection");
  if (!sec) return; // this page has no video section

  const TEXT = {
    en: { eyebrow: "WATCH & LEARN", title: "Receiving money never needs your PIN", note: "Watch this short video. Captions are on." },
    hi: { eyebrow: "देखें और सीखें", title: "पैसे पाने के लिए पिन कभी नहीं डालना पड़ता", note: "यह छोटा सा वीडियो देखें। कैप्शन चालू हैं।" },
    mr: { eyebrow: "पाहा आणि शिका", title: "पैसे मिळवण्यासाठी पिन कधीच टाकावा लागत नाही", note: "हा छोटा व्हिडिओ पाहा. कॅप्शन चालू आहेत." },
  };
  const getLang = () => (document.getElementById("langSwitcher") || {}).value || localStorage.getItem("lang") || "en";
  const video = document.getElementById("pinVideo");

  // videoCode = which video file to play, capCode = which language the captions are in
  function setSource(videoCode, capCode) {
    video.querySelectorAll("track").forEach((t) => t.remove());
    video.src = "videos/pin-" + videoCode + ".mp4";
    const track = document.createElement("track");
    track.kind = "captions";
    track.srclang = capCode;
    track.label = capCode === "hi" ? "हिन्दी" : capCode === "mr" ? "मराठी" : "English";
    track.src = "videos/pin-" + capCode + ".vtt";
    track.default = true;
    video.appendChild(track);
    track.addEventListener("load", () => { track.track.mode = "showing"; });
  }

  function load() {
    const L = TEXT[getLang()] ? getLang() : "en";
    document.getElementById("pinVideoEyebrow").textContent = TEXT[L].eyebrow;
    document.getElementById("pinVideoTitle").textContent = TEXT[L].title;
    document.getElementById("pinVideoNote").textContent = TEXT[L].note;
    let triedEnglish = L === "en";
    video.onerror = () => {
      if (!triedEnglish) { triedEnglish = true; setSource("en", L); }
      else sec.style.display = "none";
    };
    sec.style.display = "";
    setSource(L, L);
  }

  const sw = document.getElementById("langSwitcher");
  if (sw) sw.addEventListener("change", load);
  load();
})();
