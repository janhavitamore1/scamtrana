// ==========================================
// SCAMTRANA AWARENESS QUIZ
// ==========================================

const QUIZ_SIZE = 10;

let allQuestions = [];
let currentQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let answered = false;


// ==========================================
// ELEMENTS
// ==========================================

const startQuizBtn = document.getElementById("startQuizBtn");

const quizCard = document.getElementById("quizCard");
const quizResult = document.getElementById("quizResult");

const questionNumber =
    document.getElementById("questionNumber");

const quizScore =
    document.getElementById("quizScore");

const quizProgress =
    document.getElementById("quizProgress");

const quizSender =
    document.getElementById("quizSender");

const quizMessage =
    document.getElementById("quizMessage");

const quizFeedback =
    document.getElementById("quizFeedback");

const feedbackTitle =
    document.getElementById("feedbackTitle");

const feedbackExplanation =
    document.getElementById("feedbackExplanation");

const realBtn =
    document.getElementById("realBtn");

const fakeBtn =
    document.getElementById("fakeBtn");

const nextBtn =
    document.getElementById("nextBtn");

const finalScore =
    document.getElementById("finalScore");

const resultTitle =
    document.getElementById("resultTitle");

const resultMessage =
    document.getElementById("resultMessage");

const playAgainBtn =
    document.getElementById("playAgainBtn");

const shareScoreBtn =
    document.getElementById("shareScoreBtn");


// ==========================================
// FETCH QUESTIONS
// ==========================================

async function loadQuizQuestions() {

    try {

        const response =
            await fetch("/api/awareness/quiz");

        if (!response.ok) {
            throw new Error("Quiz API failed");
        }

        allQuestions = await response.json();

        if (!Array.isArray(allQuestions) ||
            allQuestions.length === 0) {

            throw new Error("No quiz questions found");
        }

        console.log(
            `Loaded ${allQuestions.length} quiz questions`
        );

    } catch (error) {

        console.error(error);

        quizSender.textContent =
            "Quiz unavailable";

        quizMessage.textContent =
            "We could not load the quiz right now. Please make sure the ScamTrana backend is running.";

    }
}


// ==========================================
// SHUFFLE
// ==========================================

function shuffle(array) {

    const copy = [...array];

    for (
        let i = copy.length - 1;
        i > 0;
        i--
    ) {

        const j =
            Math.floor(Math.random() * (i + 1));

        [copy[i], copy[j]] =
            [copy[j], copy[i]];
    }

    return copy;
}


// ==========================================
// START GAME
// ==========================================

function startQuiz() {

    if (allQuestions.length === 0) {

        alert(
            "Quiz questions are still loading. Please try again."
        );

        return;
    }


    currentQuestions =
        shuffle(allQuestions).slice(
            0,
            Math.min(QUIZ_SIZE, allQuestions.length)
        );


    currentQuestionIndex = 0;
    score = 0;


    quizResult.hidden = true;
    quizCard.hidden = false;


    renderQuestion();


    document
        .getElementById("quiz")
        .scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
}


// ==========================================
// DISPLAY QUESTION
// ==========================================

function renderQuestion() {

    const question =
        currentQuestions[currentQuestionIndex];


    answered = false;


    questionNumber.textContent =
        `Question ${currentQuestionIndex + 1} of ${currentQuestions.length}`;


    quizScore.textContent =
        `Score: ${score}`;


    quizProgress.style.width =
        `${((currentQuestionIndex + 1) / currentQuestions.length) * 100}%`;


    quizSender.textContent =
        question.sender;


    quizMessage.textContent =
        question.content;


    quizFeedback.hidden = true;


    nextBtn.hidden = true;


    realBtn.disabled = false;
    fakeBtn.disabled = false;


    realBtn.classList.remove(
        "is-selected",
        "is-correct",
        "is-wrong"
    );


    fakeBtn.classList.remove(
        "is-selected",
        "is-correct",
        "is-wrong"
    );


    quizCard.classList.remove(
        "quiz-card--correct",
        "quiz-card--wrong"
    );
}


// ==========================================
// ANSWER
// ==========================================

function answerQuestion(userAnswer) {

    if (answered) {
        return;
    }


    answered = true;


    const question =
        currentQuestions[currentQuestionIndex];


    const correctAnswer =
        Number(question.is_scam) === 1
            ? "fake"
            : "real";


    const isCorrect =
        userAnswer === correctAnswer;


    if (isCorrect) {
        score++;
    }


    const selectedButton =
        userAnswer === "real"
            ? realBtn
            : fakeBtn;


    selectedButton.classList.add(
        "is-selected"
    );


    if (isCorrect) {

        selectedButton.classList.add(
            "is-correct"
        );

        quizCard.classList.add(
            "quiz-card--correct"
        );

        feedbackTitle.textContent =
            "✓ Correct!";

    } else {

        selectedButton.classList.add(
            "is-wrong"
        );

        quizCard.classList.add(
            "quiz-card--wrong"
        );

        feedbackTitle.textContent =
            "Not quite!";
    }


    quizFeedback.hidden = false;


    const actualAnswer =
        correctAnswer === "fake"
            ? "FAKE"
            : "REAL";


    feedbackExplanation.innerHTML = `
        <strong>This message is ${actualAnswer}.</strong>
        ${escapeHtml(question.explanation)}
    `;


    realBtn.disabled = true;
    fakeBtn.disabled = true;


    nextBtn.hidden = false;


    quizScore.textContent =
        `Score: ${score}`;
}


// ==========================================
// NEXT QUESTION
// ==========================================

function nextQuestion() {

    if (
        currentQuestionIndex <
        currentQuestions.length - 1
    ) {

        currentQuestionIndex++;

        renderQuestion();

    } else {

        finishQuiz();
    }
}


// ==========================================
// FINISH
// ==========================================

async function finishQuiz() {

    quizCard.hidden = true;
    quizResult.hidden = false;


    finalScore.textContent =
        score;


    const percentage =
        Math.round(
            (score / currentQuestions.length) * 100
        );


    if (percentage === 100) {

        resultTitle.textContent =
            "Scam Spotter! 🏆";

        resultMessage.textContent =
            "Perfect score! You spotted every scenario in this round.";

    } else if (percentage >= 80) {

        resultTitle.textContent =
            "Sharp Eyes! 🔥";

        resultMessage.textContent =
            "You caught most of the warning signs. Keep those scam instincts switched on.";

    } else if (percentage >= 50) {

        resultTitle.textContent =
            "Good Start! 👀";

        resultMessage.textContent =
            "You spotted some important clues. Explore the awareness library and try again.";

    } else {

        resultTitle.textContent =
            "Keep Learning! 🛡️";

        resultMessage.textContent =
            "Scams can be convincing. Review the warning signs and give the challenge another try.";

    }


    await saveScore(
        score,
        currentQuestions.length
    );


    quizResult.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


// ==========================================
// SAVE SCORE
// ==========================================

async function saveScore(scoreValue, totalValue) {

    try {

        await fetch(
            "/api/awareness/quiz-score",
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    score: scoreValue,
                    total: totalValue
                })
            }
        );

    } catch (error) {

        console.error(
            "Could not save score:",
            error
        );

    }
}


// ==========================================
// SHARE SCORE
// ==========================================

async function shareScore() {

    const text =
        `I scored ${score}/${currentQuestions.length} in ScamTrana's Real or Fake challenge! 🛡️`;


    if (
        navigator.share
    ) {

        try {

            await navigator.share({
                title: "ScamTrana Awareness Challenge",
                text: text
            });

        } catch (error) {

            console.log(
                "Share cancelled"
            );
        }

    } else {

        try {

            await navigator.clipboard.writeText(
                text
            );

            alert(
                "Score copied! 🎉"
            );

        } catch {

            alert(text);

        }

    }
}


// ==========================================
// HTML ESCAPE
// ==========================================

function escapeHtml(text) {

    const div =
        document.createElement("div");

    div.textContent =
        text;

    return div.innerHTML;
}


// ==========================================
// EVENTS
// ==========================================

startQuizBtn.addEventListener(
    "click",
    startQuiz
);


realBtn.addEventListener(
    "click",
    () => answerQuestion("real")
);


fakeBtn.addEventListener(
    "click",
    () => answerQuestion("fake")
);


nextBtn.addEventListener(
    "click",
    nextQuestion
);


playAgainBtn.addEventListener(
    "click",
    startQuiz
);


shareScoreBtn.addEventListener(
    "click",
    shareScore
);


// ==========================================
// INITIAL LOAD
// ==========================================

loadQuizQuestions();