import "./style.css";
import { loadQuestions } from "./questions-api.ts";
import type { Question } from "./types.ts";

const title = document.querySelector<HTMLHeadingElement>("#question")!;
const progress = document.querySelector<HTMLParagraphElement>("#progress")!;
const choices = document.querySelector<HTMLDivElement>("#choices")!;
const feedback = document.querySelector<HTMLParagraphElement>("#feedback")!;

const startButton = document.querySelector<HTMLButtonElement>("#start")!;
const nextButton = document.querySelector<HTMLButtonElement>("#next")!;
const retryButton = document.querySelector<HTMLButtonElement>("#retry")!;

// Ces identifiants correspondent aux éléments déclarés dans index.html.
const settings = document.querySelector<HTMLFieldSetElement>("#quiz-settings")!;
const categorySelect = document.querySelector<HTMLSelectElement>("#category")!;
const difficultySelect = document.querySelector<HTMLSelectElement>("#difficulty")!;

let questions: Question[] = [];
let missedQuestions: Question[] = [];
let currentIndex = 0;
let score = 0;

function startRound(roundQuestions: Question[]) {
  questions = roundQuestions;
  missedQuestions = [];
  currentIndex = 0;
  score = 0;

  // Les réglages sont disponibles entre les manches.
  settings.hidden = true;
  startButton.hidden = true;
  retryButton.hidden = true;

  showQuestion();
}

function showQuestion() {
  const question = questions[currentIndex];

  progress.textContent = `Question ${currentIndex + 1} sur ${questions.length}`;
  title.textContent = question.text;
  feedback.textContent = "";
  nextButton.hidden = true;
  choices.replaceChildren();

  question.choices.forEach((choice, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = choice;
    button.addEventListener("click", () => checkAnswer(question, index));
    choices.append(button);
  });

  title.focus();
}

function checkAnswer(question: Question, selectedIndex: number) {
  const isCorrect = selectedIndex === question.correctChoiceIndex;

  if (isCorrect) {
    score++;
    feedback.textContent = "Bonne réponse !";
  } else {
    missedQuestions.push(question);
    feedback.textContent = `Bonne réponse : ${question.choices[question.correctChoiceIndex]}`;
  }

  choices.querySelectorAll("button").forEach((button, index) => {
    button.disabled = true;

    if (index === question.correctChoiceIndex) {
      button.classList.add("correct");
    } else if (index === selectedIndex) {
      button.classList.add("incorrect");
    }
  });

  nextButton.textContent =
    currentIndex + 1 === questions.length ? "Voir le score" : "Question suivante";
  nextButton.hidden = false;
  nextButton.focus();
}

function showResults() {
  progress.textContent = "";
  title.textContent = `Score : ${score} sur ${questions.length}`;
  choices.replaceChildren();

  feedback.textContent =
    missedQuestions.length === 0
      ? "Sans faute !"
      : `Questions à retenter : ${missedQuestions.length}`;

  nextButton.hidden = true;
  retryButton.hidden = missedQuestions.length === 0;
  startButton.textContent = "Nouvelle partie";
  startButton.hidden = false;

  // Les listes réapparaissent avec les dernières valeurs sélectionnées.
  settings.hidden = false;
  title.focus();
}

startButton.addEventListener("click", async () => {
  startButton.disabled = true;
  retryButton.disabled = true;
  settings.disabled = true;
  feedback.textContent = "Chargement des questions…";

  try {
    // .value lit la valeur de l'option choisie au moment du clic.
    const roundQuestions = await loadQuestions({
      category: categorySelect.value,
      difficulty: difficultySelect.value,
    });

    startRound(roundQuestions);
  } catch {
    feedback.textContent =
      "Impossible de charger les questions. Réessaie ou change les réglages.";
  } finally {
    // Le joueur peut réessayer si l'appel à l'API échoue.
    startButton.disabled = false;
    retryButton.disabled = false;
    settings.disabled = false;
  }
});

nextButton.addEventListener("click", () => {
  currentIndex++;

  if (currentIndex === questions.length) {
    showResults();
  } else {
    showQuestion();
  }
});

retryButton.addEventListener("click", () => {
  // Le rattrapage utilise les questions déjà chargées pendant la manche.
  startRound(missedQuestions);
});