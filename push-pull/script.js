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
  4. Card 1          push the duck to the cloud
  5. Card 2          push three ducks
  6. Card 3          pull the duck down
  7. Card 4          push or pull
  8. Card 5          right or wrong answer
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "That’s a push." to "Quack!" and reload the page.
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const pushDuck = document.querySelector("#push-duck");
const pushButton = document.querySelector("#push-button");
const pullButton = document.querySelector("#pull-button");
const directionButtons = [...document.querySelectorAll(".switch button")];
const wrongAnswer = document.querySelector("#wrong-answer");
const rightAnswer = document.querySelector("#right-answer");
const playAgainButton = document.querySelector("#play-again");
const [duckCard, pushCard, pullCard, directionCard, questionCard] = cards;
const wantsLessMotion = matchMedia("(prefers-reduced-motion: reduce)");
const firstTexts = cards.map((card) => card.querySelector("p")?.textContent);
const pushTexts = ["Tap three times", "1 duck on GitHub", "2 ducks on GitHub", "3 ducks on GitHub!"];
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

function sendDuck() {
  if (duckCard.classList.contains("in-cloud")) {
    replayMovement(duckCard, "jump");
    return;
  }
  duckCard.classList.add("in-cloud");
  pushDuck.setAttribute("aria-label", "Make the duck hop");
  writeText(duckCard, "That’s a push.");
  finishCard(duckCard);
}

pushDuck.addEventListener("click", sendDuck);

function pushOneMore() {
  const pushes = Math.min(3, Number(pushCard.dataset.pushes) + 1);
  pushCard.dataset.pushes = pushes;
  writeText(pushCard, pushTexts[pushes]);
  if (pushes === 3) finishCard(pushCard);
}

pushButton.addEventListener("click", pushOneMore);

function getDuck() {
  if (!pullCard.classList.contains("in-cloud")) {
    replayMovement(pullCard, "jump");
    return;
  }
  pullCard.classList.remove("in-cloud");
  writeText(pullCard, "Now it’s on your computer.");
  finishCard(pullCard);
}

pullButton.addEventListener("click", getDuck);

function showDirection(direction) {
  directionCard.dataset.direction = direction;
  directionButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.direction === direction));
  writeText(directionCard, direction === "push" ? "Computer to GitHub" : "GitHub to computer");
  finishCard(directionCard);
}

directionButtons.forEach((button) => button.addEventListener("click", () => showDirection(button.dataset.direction)));

function answerQuestion(isRight) {
  if (!isRight) replayMovement(wrongAnswer, "wrong");
  rightAnswer.classList.add("right");
  questionCard.classList.add("answered");
  writeText(questionCard, isRight ? "Right! You must push first." : "Nope. You must push first.");
  finishCard(questionCard);
}

wrongAnswer.addEventListener("click", () => answerQuestion(false));
rightAnswer.addEventListener("click", () => answerQuestion(true));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  duckCard.classList.remove("in-cloud", "jump");
  pushDuck.setAttribute("aria-label", "Push the duck");
  pushCard.dataset.pushes = 0;
  pullCard.classList.remove("jump");
  pullCard.classList.add("in-cloud");
  delete directionCard.dataset.direction;
  directionButtons.forEach((button) => button.setAttribute("aria-pressed", false));
  questionCard.classList.remove("answered");
  wrongAnswer.classList.remove("wrong");
  rightAnswer.classList.remove("right");
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
