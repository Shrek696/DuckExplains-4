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
  4. Card 1          open the folder
  5. Card 2          stick a note on the board
  6. Card 3          drag the note
  7. Card 4          repositories or projects
  8. Card 5          right or wrong answer
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "It sticks!" to "Quack!" and reload the page.
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const surpriseFolder = document.querySelector("#surprise-folder");
const noteButton = document.querySelector("#note-button");
const noteVerb = document.querySelector("#note-verb");
const noteSlider = document.querySelector("#note-slider");
const stepButtons = [...document.querySelectorAll(".step-names button")];
const placeButtons = [...document.querySelectorAll(".switch button")];
const wrongAnswer = document.querySelector("#wrong-answer");
const rightAnswer = document.querySelector("#right-answer");
const playAgainButton = document.querySelector("#play-again");
const [folderCard, noteCard, stepCard, placeCard, questionCard] = cards;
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
  const isSideways = event.key === "ArrowLeft" || event.key === "ArrowRight";
  if (!steps[event.key] || (event.target === noteSlider && isSideways)) return;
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

function openFolder() {
  if (!folderCard.classList.contains("folder-closed")) {
    replayMovement(surpriseFolder, "hop");
    return;
  }
  folderCard.classList.remove("folder-closed");
  surpriseFolder.setAttribute("aria-label", "Make the board hop");
  writeText(folderCard, "It’s a to-do board.");
  finishCard(folderCard);
}

surpriseFolder.addEventListener("click", openFolder);

function setNote(hasNote) {
  noteCard.classList.toggle("has-note", hasNote);
  noteVerb.textContent = hasNote ? "Remove" : "Add";
}

function tapNote() {
  const hasNote = !noteCard.classList.contains("has-note");
  setNote(hasNote);
  writeText(noteCard, hasNote ? "It sticks!" : "And it’s gone.");
  finishCard(noteCard);
}

noteButton.addEventListener("click", tapNote);

function showStep(step) {
  stepCard.dataset.step = step;
  noteSlider.value = step;
  noteSlider.setAttribute("aria-valuetext", stepButtons[step].textContent);
  writeText(stepCard, "Now you see what’s next.");
  finishCard(stepCard);
}

noteSlider.addEventListener("input", () => showStep(noteSlider.value));
stepButtons.forEach((button) => button.addEventListener("click", () => showStep(button.dataset.step)));

function showPlace(place) {
  placeCard.dataset.place = place;
  placeCard.classList.toggle("box-closed", place !== "repositories");
  placeButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.place === place));
  writeText(placeCard, place === "repositories" ? "Your code lives here" : "Your to-do list lives here");
  finishCard(placeCard);
}

placeButtons.forEach((button) => button.addEventListener("click", () => showPlace(button.dataset.place)));

function answerQuestion(isRight) {
  if (!isRight) replayMovement(wrongAnswer, "wrong");
  rightAnswer.classList.add("right");
  questionCard.classList.remove("box-closed");
  writeText(questionCard, isRight ? "Right! Repos hold code." : "Nope. That’s a to-do board.");
  finishCard(questionCard);
}

wrongAnswer.addEventListener("click", () => answerQuestion(false));
rightAnswer.addEventListener("click", () => answerQuestion(true));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  folderCard.classList.add("folder-closed");
  questionCard.classList.add("box-closed");
  surpriseFolder.classList.remove("hop");
  surpriseFolder.setAttribute("aria-label", "Open the folder");
  setNote(false);
  placeCard.classList.add("box-closed");
  stepCard.dataset.step = 0;
  noteSlider.value = 0;
  noteSlider.setAttribute("aria-valuetext", "To do");
  delete placeCard.dataset.place;
  placeButtons.forEach((button) => button.setAttribute("aria-pressed", false));
  wrongAnswer.classList.remove("wrong");
  rightAnswer.classList.remove("right");
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
