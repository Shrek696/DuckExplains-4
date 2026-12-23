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
  4. Card 1          answer the yelling file
  5. Card 2          put a README on the box
  6. Card 3          show the lines on the paper
  7. Card 4          scroll the page down and up
  8. Card 5          right or wrong answer
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "Huh?" to "Quack?" and reload the page.
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const yellingFile = document.querySelector("#yelling-file");
const noteButton = document.querySelector("#note-button");
const noteVerb = document.querySelector("#note-verb");
const paperLines = [...document.querySelectorAll(".paper-line")];
const scrollButton = document.querySelector("#scroll-button");
const wrongAnswer = document.querySelector("#wrong-answer");
const rightAnswer = document.querySelector("#right-answer");
const playAgainButton = document.querySelector("#play-again");
const [yellCard, noteCard, paperCard, pageCard, questionCard] = cards;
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

function hearFile() {
  yellingFile.classList.add("heard");
  replayMovement(yellingFile, "jump");
  writeText(yellCard, "Read me. Get it?");
  finishCard(yellCard);
}

yellingFile.addEventListener("click", hearFile);

function setNote(hasNote) {
  noteCard.classList.toggle("has-note", hasNote);
  noteCard.classList.toggle("box-closed", !hasNote);
  noteVerb.textContent = hasNote ? "Remove" : "Add";
}

function tapNote() {
  const hasNote = !noteCard.classList.contains("has-note");
  setNote(hasNote);
  writeText(noteCard, hasNote ? "Oh! A duck game." : "Huh?");
  finishCard(noteCard);
}

noteButton.addEventListener("click", tapNote);

function openLine(line) {
  line.classList.add("open");
  replayMovement(line, "jump");
  if (paperLines.every((oneLine) => oneLine.classList.contains("open"))) {
    writeText(paperCard, "Short is fine.");
    finishCard(paperCard);
  }
}

paperLines.forEach((line) => line.addEventListener("click", () => openLine(line)));

function setScroll(isDown) {
  pageCard.classList.toggle("scrolled", isDown);
  scrollButton.textContent = isDown ? "Scroll up" : "Scroll down";
}

function tapScroll() {
  const isDown = !pageCard.classList.contains("scrolled");
  setScroll(isDown);
  writeText(pageCard, isDown ? "There it is!" : "");
  finishCard(pageCard);
}

scrollButton.addEventListener("click", tapScroll);

function answerQuestion(isRight) {
  if (!isRight) replayMovement(wrongAnswer, "wrong");
  rightAnswer.classList.add("right");
  questionCard.classList.remove("box-closed");
  writeText(questionCard, isRight ? "Right! Start there." : "Nope. README first.");
  finishCard(questionCard);
}

wrongAnswer.addEventListener("click", () => answerQuestion(false));
rightAnswer.addEventListener("click", () => answerQuestion(true));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  yellingFile.classList.remove("heard", "jump");
  setNote(false);
  paperLines.forEach((line) => line.classList.remove("open", "jump"));
  setScroll(false);
  questionCard.classList.add("box-closed");
  wrongAnswer.classList.remove("wrong");
  rightAnswer.classList.remove("right");
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
