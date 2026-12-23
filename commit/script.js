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
  4. Card 1          break the duck, then go back
  5. Card 2          make three save points
  6. Card 3          pick the best note
  7. Card 4          go back in time
  8. Card 5          right or wrong answer
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "Oops." to "Quack!" and reload the page.
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const redButton = document.querySelector("#red-button");
const saveButton = document.querySelector("#save-button");
const badNote = document.querySelector("#bad-note");
const goodNote = document.querySelector("#good-note");
const historyButtons = [...document.querySelectorAll(".history button")];
const wrongAnswer = document.querySelector("#wrong-answer");
const rightAnswer = document.querySelector("#right-answer");
const playAgainButton = document.querySelector("#play-again");
const [breakCard, saveCard, noteCard, historyCard, questionCard] = cards;
const wantsLessMotion = matchMedia("(prefers-reduced-motion: reduce)");
const firstTexts = cards.map((card) => card.querySelector("p")?.textContent);
const saveTexts = ["Tap three times", "1 save point", "2 save points", "3 save points!"];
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

function setBroken(isBroken) {
  breakCard.classList.toggle("broken", isBroken);
  redButton.textContent = isBroken ? "Go back" : "!";
  redButton.setAttribute("aria-label", isBroken ? "Go back" : "Do not tap");
}

function tapRedButton() {
  const isBroken = !breakCard.classList.contains("broken");
  setBroken(isBroken);
  writeText(breakCard, isBroken ? "Oops." : "Phew! A commit saved it.");
  if (!isBroken) finishCard(breakCard);
}

redButton.addEventListener("click", tapRedButton);

function makeSavePoint() {
  const saves = Math.min(3, Number(saveCard.dataset.saves) + 1);
  saveCard.dataset.saves = saves;
  replayMovement(saveCard, "jump");
  writeText(saveCard, saveTexts[saves]);
  if (saves === 3) finishCard(saveCard);
}

saveButton.addEventListener("click", makeSavePoint);

function pickNote(isGood) {
  if (!isGood) replayMovement(badNote, "wrong");
  if (isGood) replayMovement(noteCard, "jump");
  goodNote.classList.add("right");
  writeText(noteCard, isGood ? "Right! Now you know." : "Nope. What stuff?");
  finishCard(noteCard);
}

badNote.addEventListener("click", () => pickNote(false));
goodNote.addEventListener("click", () => pickNote(true));

function setVersion(version) {
  historyCard.dataset.version = version;
  historyButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.version === version));
}

function goBack(version) {
  setVersion(version);
  replayMovement(historyCard, "jump");
  writeText(historyCard, "Saved stays saved.");
  finishCard(historyCard);
}

historyButtons.forEach((button) => button.addEventListener("click", () => goBack(button.dataset.version)));

function answerQuestion(isRight) {
  if (!isRight) replayMovement(wrongAnswer, "wrong");
  rightAnswer.classList.add("right");
  questionCard.dataset.saves = 3;
  writeText(questionCard, isRight ? "Right! Small steps." : "Nope. Save often.");
  finishCard(questionCard);
}

wrongAnswer.addEventListener("click", () => answerQuestion(false));
rightAnswer.addEventListener("click", () => answerQuestion(true));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done", "jump");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  setBroken(false);
  saveCard.dataset.saves = 0;
  questionCard.dataset.saves = 0;
  setVersion("2");
  [badNote, goodNote, wrongAnswer, rightAnswer].forEach((button) => button.classList.remove("right", "wrong"));
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
