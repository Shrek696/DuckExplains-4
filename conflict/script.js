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
  4. Card 1          start the hat fight
  5. Card 2          put two notes on one spot
  6. Card 3          pick the hat that wins
  7. Card 4          different places or same place
  8. Card 5          right or wrong answer
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "You decide, not Git." to "Quack!" and reload the page.
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const hatFight = document.querySelector("#hat-fight");
const notesButton = document.querySelector("#notes-button");
const notesVerb = document.querySelector("#notes-verb");
const choices = [...document.querySelectorAll(".choice")];
const placeButtons = [...document.querySelectorAll(".switch button")];
const wrongAnswer = document.querySelector("#wrong-answer");
const rightAnswer = document.querySelector("#right-answer");
const playAgainButton = document.querySelector("#play-again");
const [fightCard, notesCard, winnerCard, placeCard, questionCard] = cards;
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
  cards[number].classList.add("seen");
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

function startFight() {
  hatFight.classList.add("fighting");
  replayMovement(hatFight, "crash");
  writeText(fightCard, "That’s a merge conflict.");
  finishCard(fightCard);
}

hatFight.addEventListener("click", startFight);

function setNotes(hasNotes) {
  notesCard.classList.toggle("has-notes", hasNotes);
  notesVerb.textContent = hasNotes ? "Remove" : "Add";
}

function tapNotes() {
  const hasNotes = !notesCard.classList.contains("has-notes");
  setNotes(hasNotes);
  writeText(notesCard, hasNotes ? "Oops. Which one?" : "");
  finishCard(notesCard);
}

notesButton.addEventListener("click", tapNotes);

function pickWinner(choice) {
  choice.classList.add("open");
  replayMovement(choice, "bounce");
  winnerCard.dataset.winner = choice.dataset.hat;
  replayMovement(winnerCard, "jump");
  if (choices.every((oneChoice) => oneChoice.classList.contains("open"))) {
    writeText(winnerCard, "You decide, not Git.");
    finishCard(winnerCard);
  }
}

choices.forEach((choice) => choice.addEventListener("click", () => pickWinner(choice)));

function showPlace(place) {
  placeCard.dataset.place = place;
  placeButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.place === place));
  writeText(placeCard, place === "different" ? "Git mixes them" : "Git asks you");
  finishCard(placeCard);
}

placeButtons.forEach((button) => button.addEventListener("click", () => showPlace(button.dataset.place)));

function answerQuestion(isRight) {
  if (!isRight) replayMovement(wrongAnswer, "wrong");
  rightAnswer.classList.add("right");
  questionCard.classList.remove("box-closed");
  writeText(questionCard, isRight ? "Right! Git is just asking." : "Nope. Git is just asking.");
  finishCard(questionCard);
}

wrongAnswer.addEventListener("click", () => answerQuestion(false));
rightAnswer.addEventListener("click", () => answerQuestion(true));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done", "seen");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  hatFight.classList.remove("fighting", "crash");
  setNotes(false);
  choices.forEach((choice) => choice.classList.remove("open", "bounce"));
  winnerCard.classList.remove("jump");
  delete winnerCard.dataset.winner;
  delete placeCard.dataset.place;
  placeButtons.forEach((button) => button.setAttribute("aria-pressed", false));
  questionCard.classList.add("box-closed");
  wrongAnswer.classList.remove("wrong");
  rightAnswer.classList.remove("right");
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
