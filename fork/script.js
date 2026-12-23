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
  4. Card 2          make your own duck
  5. Card 3          paint your duck and give it a hat
  6. Card 4          star or fork
  7. Card 5          right or wrong answer
  8. Card 6          play again
  9. Start           show the first card

  Try it: change "You got it." to "Quack!" and reload the page.
==============================================================
*/

const page = document.documentElement;
const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const forkButton = document.querySelector("#fork-button");
const colorButtons = [...document.querySelectorAll(".color-button")];
const hatButton = document.querySelector("#hat-button");
const choiceButtons = [...document.querySelectorAll(".ask button")];
const wrongAnswer = document.querySelector("#wrong-answer");
const rightAnswer = document.querySelector("#right-answer");
const playAgainButton = document.querySelector("#play-again");
const [, forkCard, paintCard, choiceCard, questionCard] = cards;
const wantsLessMotion = matchMedia("(prefers-reduced-motion: reduce)");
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
  nextButton.classList.toggle("ready", number === 0 || cards[number].classList.contains("done"));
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

function makeFork() {
  writeText(forkCard, "Done. This one is yours.");
  finishCard(forkCard);
}

forkButton.addEventListener("click", makeFork);

function finishPainting() {
  writeText(paintCard, "The original stays the same.");
  finishCard(paintCard);
}

function paintDuck(chosenButton) {
  page.dataset.paint = chosenButton.dataset.paint;
  colorButtons.forEach((button) => button.setAttribute("aria-pressed", button === chosenButton));
  finishPainting();
}

function switchHat() {
  const hatIsOn = page.dataset.hat === "on";
  page.dataset.hat = hatIsOn ? "off" : "on";
  hatButton.setAttribute("aria-pressed", !hatIsOn);
  finishPainting();
}

colorButtons.forEach((button) => button.addEventListener("click", () => paintDuck(button)));
hatButton.addEventListener("click", switchHat);

function chooseStarOrFork(button) {
  const rightChoice = button.closest(".ask").dataset.right;
  if (button.dataset.choice === rightChoice) {
    button.classList.add("right");
    writeText(choiceCard, "Right!");
  } else {
    replayMovement(button, "wrong");
    writeText(choiceCard, "Nope, the other one.");
  }
  if (choiceCard.querySelectorAll(".right").length === 2) {
    writeText(choiceCard, "You got it.");
    finishCard(choiceCard);
  }
}

choiceButtons.forEach((button) => button.addEventListener("click", () => chooseStarOrFork(button)));

function answerQuestion(isRight) {
  rightAnswer.classList.add("right");
  writeText(questionCard, isRight ? "Right! Only yours changes." : "Nope. Only yours changes.");
  finishCard(questionCard);
}

wrongAnswer.addEventListener("click", () => answerQuestion(false));
rightAnswer.addEventListener("click", () => answerQuestion(true));

function playAgain() {
  cards.forEach((card) => card.classList.remove("done"));
  [forkCard, paintCard, choiceCard, questionCard].forEach((card) => writeText(card, ""));
  [...choiceButtons, rightAnswer].forEach((button) => button.classList.remove("right", "wrong"));
  [...colorButtons, hatButton].forEach((button) => button.setAttribute("aria-pressed", false));
  delete page.dataset.paint;
  delete page.dataset.hat;
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
