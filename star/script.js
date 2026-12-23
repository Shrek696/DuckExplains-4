/*
==============================================================
      _   ___     ___    ____   ____ ____  ___ ____ _____
     | | / \ \   / / \  / ___| / ___|  _ \|_ _|  _ \_   _|
  _  | |/ _ \ \ / / _ \ \___ \| |   | |_) || || |_) || |
 | |_| / ___ \ V / ___ \ ___) | |___|  _ < | ||  __/ | |
  \___/_/   \_\_/_/   \_\____/ \____|_| \_\___|_|    |_|

  WHAT HAPPENS WHEN YOU TAP
==============================================================

  In this file, from top to bottom:
  1. Find things     get the parts we need from index.html
  2. Move            swipe, arrow button and arrow keys
  3. Helpers         write text and replay a movement
  4. Card 1          tap the big star
  5. Card 2          save a project in your stars
  6. Card 3          star on, star off
  7. Card 4          open the box with many stars
  8. Card 5          right or wrong answer
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "Saved!" to "Quack!" and reload the page.
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const starCount = document.querySelector("#star-count");
const bigStar = document.querySelector("#big-star");
const projects = [...document.querySelectorAll(".project")];
const savedProjects = [...document.querySelectorAll(".saved-project")];
const starSwitch = document.querySelector("#star-switch");
const switchName = document.querySelector("#switch-name");
const switchCount = document.querySelector("#switch-count");
const yesSafe = document.querySelector("#yes-safe");
const notSafe = document.querySelector("#not-safe");
const wrongAnswer = document.querySelector("#wrong-answer");
const rightAnswer = document.querySelector("#right-answer");
const playAgainButton = document.querySelector("#play-again");
const [countCard, saveCard, switchCard, safeCard, questionCard] = cards;
const wantsLessMotion = matchMedia("(prefers-reduced-motion: reduce)");
const firstTexts = cards.map((card) => card.querySelector("p")?.textContent);
let currentCard = 0;

function goToCard(number) {
  const safeNumber = Math.max(0, Math.min(cards.length - 1, number));
  if (feed.contains(document.activeElement)) feed.focus({ preventScroll: true });
  setTimeout(() => {
    cards[safeNumber].scrollIntoView({ behavior: wantsLessMotion.matches ? "auto" : "smooth" });
  }, 50);
}

function showCard(number) {
  currentCard = number;
  dots.forEach((dot, index) => dot.classList.toggle("on", index === number));
  nextButton.hidden = number === cards.length - 1;
  nextButton.classList.toggle("ready", cards[number].classList.contains("done"));
}

function finishCard(card) {
  card.classList.add("done");
  showCard(cards.indexOf(card));
}

const cardWatcher = new IntersectionObserver((changes) => {
  changes.forEach((change) => {
    if (change.isIntersecting) showCard(cards.indexOf(change.target));
  });
}, { root: feed, threshold: 0.51 });

cards.forEach((card) => cardWatcher.observe(card));

nextButton.addEventListener("click", () => goToCard(currentCard + 1));

addEventListener("keydown", (event) => {
  const steps = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 };
  if (!steps[event.key]) return;
  event.preventDefault();
  goToCard(currentCard + steps[event.key]);
});

function writeText(card, text) {
  card.querySelector("p").textContent = text;
}

function replayMovement(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

function tapBigStar() {
  bigStar.classList.add("starred");
  replayMovement(bigStar, "pop");
  starCount.textContent = "71,283";
  writeText(countCard, "+1. That’s you!");
  finishCard(countCard);
}

bigStar.addEventListener("click", tapBigStar);

function setProject(project, isStarred) {
  const savedProject = savedProjects.find((saved) => saved.dataset.project === project.dataset.project);
  project.classList.toggle("starred", isStarred);
  project.setAttribute("aria-pressed", isStarred);
  savedProject.classList.toggle("saved", isStarred);
}

function tapProject(project) {
  const isStarred = !project.classList.contains("starred");
  setProject(project, isStarred);
  replayMovement(project, "pop");
  writeText(saveCard, isStarred ? "Saved!" : "Removed.");
  finishCard(saveCard);
}

projects.forEach((project) => project.addEventListener("click", () => tapProject(project)));

function setSwitch(isStarred) {
  switchCard.classList.toggle("starred", isStarred);
  starSwitch.setAttribute("aria-pressed", isStarred);
  switchName.textContent = isStarred ? "Starred" : "Star";
  switchCount.textContent = isStarred ? "13" : "12";
}

function tapSwitch() {
  const isStarred = !switchCard.classList.contains("starred");
  setSwitch(isStarred);
  writeText(switchCard, isStarred ? "Now tap again" : "Gone. No problem.");
  if (!isStarred) finishCard(switchCard);
}

starSwitch.addEventListener("click", tapSwitch);

function answerSafe(saidNo) {
  if (!saidNo) replayMovement(yesSafe, "wrong");
  notSafe.classList.add("right");
  safeCard.classList.remove("box-closed");
  writeText(safeCard, saidNo ? "Right! Just popular." : "Nope. Just popular.");
  finishCard(safeCard);
}

yesSafe.addEventListener("click", () => answerSafe(false));
notSafe.addEventListener("click", () => answerSafe(true));

function answerQuestion(isRight) {
  if (!isRight) replayMovement(wrongAnswer, "wrong");
  rightAnswer.classList.add("right");
  questionCard.classList.add("starred");
  writeText(questionCard, isRight ? "Right! No copy." : "Nope. That’s a fork.");
  finishCard(questionCard);
}

wrongAnswer.addEventListener("click", () => answerQuestion(false));
rightAnswer.addEventListener("click", () => answerQuestion(true));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  starCount.textContent = "71,282";
  bigStar.classList.remove("starred", "pop");
  projects.forEach((project) => {
    setProject(project, false);
    project.classList.remove("pop");
  });
  setSwitch(false);
  safeCard.classList.add("box-closed");
  questionCard.classList.remove("starred");
  [yesSafe, notSafe, wrongAnswer, rightAnswer].forEach((button) => button.classList.remove("right", "wrong"));
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
