/*
 * =========================================================
 * SCAMTRANA HOME PAGE
 * Live alerts + quick link checker + quiz + wisdom quotes
 * =========================================================
 */


/* =========================================================
   SMALL DOM HELPERS
   ========================================================= */

const $ = (id) => document.getElementById(id);

const el = (tag, cls, text) => {
  const element = document.createElement(tag);

  if (cls) {
    element.className = cls;
  }

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
};


/* =========================================================
   1. LIVE SCAM ALERTS
   ========================================================= */

async function loadAlerts() {

  const ticker = $("tickerTrack");
  const level = $("statLevel");
  const count = $("statCount");
  const latest = $("statLatest");

  try {

    const response = await fetch("/api/alerts");

    if (!response.ok) {
      throw new Error("Unable to load alerts.");
    }

    const data = await response.json();

    const list = Array.isArray(data.alerts)
      ? data.alerts
      : [];


    /*
     * No alerts available
     */

    if (!list.length) {

      ticker.replaceChildren(
        el(
          "span",
          "",
          "No new scam alerts are available right now. Stay aware and verify unexpected requests."
        )
      );

      level.textContent = "NORMAL";
      count.textContent = "0";
      latest.textContent = "No current alerts";

      return;
    }


    /*
     * Live ticker
     */

    const tickerItems = list
      .slice(0, 6)
      .map((alert) => {

        return el(
          "span",
          "",
          alert.title || "New scam alert available."
        );

      });

    ticker.replaceChildren(...tickerItems);


    /*
     * Threat level
     */

    const highSeverity = list.filter(
      (alert) => String(alert.severity).toUpperCase() === "HIGH"
    ).length;


    let threatLevel = "ELEVATED";

    if (highSeverity >= 12) {
      threatLevel = "SEVERE";
    } else if (highSeverity >= 5) {
      threatLevel = "HIGH";
    }


    level.textContent = threatLevel;
    level.dataset.level = threatLevel.toLowerCase();


    /*
     * Number of active alerts
     */

    count.textContent = String(list.length);


    /*
     * Latest warning
     */

    latest.textContent =
      list[0].title || "New warning available";

  } catch (error) {

    /*
     * Graceful fallback.
     * The homepage should still look complete
     * even when the backend is temporarily unavailable.
     */

    ticker.replaceChildren(
      el(
        "span",
        "",
        "Scam information is updated regularly. Remember to pause before acting on unexpected messages."
      )
    );

    level.textContent = "—";
    count.textContent = "—";
    latest.textContent = "Temporarily unavailable";

    console.warn("ScamTrana alerts could not be loaded:", error);

  }

}


/* =========================================================
   2. QUICK LINK CHECKER
   ========================================================= */

const quickForm = $("quickForm");

if (quickForm) {

  quickForm.addEventListener("submit", async (event) => {

    event.preventDefault();


    const input = $("qcUrl");
    const button = $("qcBtn");
    const result = $("qcResult");

    const url = input.value.trim();


    /*
     * Empty input
     */

    if (!url) {

      result.hidden = false;

      result.replaceChildren(
        el(
          "p",
          "",
          "Paste a link first so it can be checked."
        )
      );

      input.focus();

      return;
    }


    /*
     * Loading state
     */

    button.disabled = true;

    result.hidden = false;

    result.dataset.level = "";

    result.replaceChildren(
      el(
        "p",
        "",
        "Checking the link. Please wait a moment."
      )
    );


    try {

      const response = await fetch("/api/check-url", {

        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          url: url
        })

      });


      const data = await response.json();


      /*
       * Backend error
       */

      if (!response.ok) {

        result.replaceChildren(
          el(
            "p",
            "",
            data.error || "This link could not be checked."
          )
        );

        return;
      }


      /*
       * Determine risk level
       */

      let riskLevel = "low";

      if (data.score >= 60) {
        riskLevel = "high";
      } else if (data.score >= 30) {
        riskLevel = "medium";
      }

      result.dataset.level = riskLevel;


      /*
       * Risk meter
       */

      const meter = el("meter");

      meter.min = 0;
      meter.max = 100;
      meter.value = Number(data.score) || 0;


      /*
       * Reasons
       */

      const reasonsList = el("ul");

      if (Array.isArray(data.reasons)) {

        data.reasons.forEach((reason) => {

          reasonsList.appendChild(
            el("li", "", reason)
          );

        });

      }


      /*
       * Result content
       */

      const heading = el(
        "h3",
        "",
        data.verdict || "Check complete"
      );


      const details = el(
        "p",
        "",
        `${data.domain || "Unknown domain"} · risk score ${data.score}/100`
      );


      result.replaceChildren(
        heading,
        details,
        meter,
        reasonsList
      );


    } catch (error) {

      result.replaceChildren(
        el(
          "p",
          "",
          "The checker could not reach the server. Please make sure the ScamTrana server is running."
        )
      );

      console.warn(
        "ScamTrana link checker error:",
        error
      );

    } finally {

      button.disabled = false;

    }

  });

}


/* =========================================================
   3. SCAM WISDOM
   ========================================================= */

const WISDOM = [

  {
    quote: "A message can be urgent. Your decision does not have to be.",
    source: "The ScamTrana principle"
  },

  {
    quote: "If someone wants you to act immediately, give yourself a moment longer.",
    source: "A simple habit for safer decisions"
  },

  {
    quote: "Being careful is not being suspicious. It is being informed.",
    source: "ScamTrana"
  },

  {
    quote: "Never let a stranger choose the speed of your decision.",
    source: "A useful rule for unexpected messages"
  },

  {
    quote: "When money, passwords or OTPs are involved, verify first.",
    source: "A safer digital habit"
  }

];


let wisdomIndex = 0;

const wisdomQuote = $("wisdomQuote");
const wisdomSource = $("wisdomSource");


function showWisdom(index) {

  if (!wisdomQuote || !wisdomSource) {
    return;
  }

  const item = WISDOM[index];

  wisdomQuote.textContent = `"${item.quote}"`;
  wisdomSource.textContent = `— ${item.source}`;

}


function rotateWisdom() {

  wisdomIndex++;

  if (wisdomIndex >= WISDOM.length) {
    wisdomIndex = 0;
  }

  showWisdom(wisdomIndex);

}


/*
 * Change the quote periodically.
 * Slow timing keeps the section calm rather than feeling
 * like a fast-moving advertisement.
 */

if (wisdomQuote && wisdomSource) {

  showWisdom(0);

  setInterval(
    rotateWisdom,
    7000
  );

}


/* =========================================================
   4. SCAM OR LEGIT QUIZ
   ========================================================= */

const QUIZ = [

  {
    text:
      "SBI ALERT: Your account will be blocked today. Update KYC now: http://sbi-kyc-update.xyz",

    scam: true,

    why:
      "The message creates urgency and sends you to a suspicious website. A strange domain is a major warning sign."
  },


  {
    text:
      "Your OTP for login is 482910. Do not share it with anyone. – HDFC Bank",

    scam: false,

    why:
      "This message gives an OTP and clearly tells you not to share it. It does not ask you to click a link or make a payment."
  },


  {
    text:
      "Congratulations! You won ₹25,00,000 in our lucky draw. Pay ₹2,000 processing fee to claim.",

    scam: true,

    why:
      "An unexpected prize followed by a request for an upfront payment is a classic warning sign."
  },


  {
    text:
      "Your order has shipped and will arrive Thursday. Track it in the Amazon app.",

    scam: false,

    why:
      "The message does not ask for money, passwords or an OTP and directs you to an app you already use."
  },


  {
    text:
      "This is Mumbai Police. You are under digital arrest. Stay on this video call and transfer money to clear your name.",

    scam: true,

    why:
      "The message uses fear and demands money while keeping the victim on a call. This is a known scam pattern."
  },


  {
    text:
      "Your electricity bill is overdue. Please visit the official electricity provider website or app to check your account.",

    scam: false,

    why:
      "The message does not provide a suspicious payment link or ask for sensitive information. It tells you to verify through the official service."
  }

];


let quizIndex = 0;
let quizScore = 0;


const quizChoices = $("quizChoices");
const quizNext = $("quizNext");


function showQuestion() {

  const question = QUIZ[quizIndex];

  $("quizProgress").textContent =
    `Message ${quizIndex + 1} of ${QUIZ.length}`;

  $("quizMessage").textContent =
    question.text;

  $("quizFeedback").hidden = true;

  $("quizNext").hidden = true;

  $("quizChoices").hidden = false;

}


if (quizChoices) {

  quizChoices.addEventListener(
    "click",
    (event) => {

      const button =
        event.target.closest("button");

      if (!button) {
        return;
      }


      const question =
        QUIZ[quizIndex];


      const answerIsScam =
        button.dataset.answer === "scam";


      const correct =
        answerIsScam === question.scam;


      if (correct) {
        quizScore++;
      }


      const feedback =
        $("quizFeedback");


      feedback.dataset.result =
        correct ? "correct" : "wrong";


      const heading =
        el(
          "strong",
          "",
          correct
            ? "Correct."
            : "Not quite."
        );


      const explanation =
        el(
          "p",
          "",
          question.scam
            ? "This is a scam. " + question.why
            : "This one is genuine. " + question.why
        );


      feedback.replaceChildren(
        heading,
        explanation
      );


      feedback.hidden = false;

      $("quizChoices").hidden = true;


      quizNext.textContent =
        quizIndex === QUIZ.length - 1
          ? "See my result"
          : "Next message";


      quizNext.hidden = false;

    }
  );

}


/* =========================================================
   5. QUIZ NEXT BUTTON
   ========================================================= */

if (quizNext) {

  quizNext.addEventListener(
    "click",
    () => {

      if (quizIndex < QUIZ.length - 1) {

        quizIndex++;

        showQuestion();

        return;
      }


      /*
       * Final result.
       *
       * Important:
       * The result is encouraging rather than judging
       * the user's intelligence.
       */

      let resultMessage;

      if (quizScore === QUIZ.length) {

        resultMessage =
          "Excellent instincts. You gave yourself time to look for the warning signs.";

      } else if (quizScore >= 4) {

        resultMessage =
          "Strong instincts. A little more awareness can make suspicious messages easier to recognise.";

      } else if (quizScore >= 2) {

        resultMessage =
          "Good start. Scam messages are designed to look convincing, so learning the warning signs takes practice.";

      } else {

        resultMessage =
          "No problem. Scams are designed to fool people. The important thing is learning what to look for next time.";

      }


      $("quizProgress").textContent =
        `Your result: ${quizScore} / ${QUIZ.length}`;


      $("quizMessage").textContent =
        resultMessage;


      $("quizFeedback").hidden = true;

      $("quizChoices").hidden = true;


      quizNext.textContent =
        "Try again";


      quizNext.hidden = false;


      /*
       * Replace the click behaviour temporarily
       */

      quizNext.onclick = () => {

        quizIndex = 0;
        quizScore = 0;

        quizNext.onclick = null;

        showQuestion();

      };

    }
  );

}


/* =========================================================
   6. INITIALISE HOMEPAGE
   ========================================================= */

showQuestion();

loadAlerts();