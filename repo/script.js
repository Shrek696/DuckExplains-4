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
  4. Card 1          open the box
  5. Card 2          show the name of each thing
  6. Card 3          drag through time
  7. Card 4          public or private
  8. Card 5          right or wrong answer
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "A repo!" to "Quack!" and reload the page.
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const surpriseBox = document.querySelector("#surprise-box");
const things = [...document.querySelectorAll(".thing")];
const timeSlider = document.querySelector("#time-slider");
const timeButtons = [...document.querySelectorAll(".time-names button")];
const audienceButtons = [...document.querySelectorAll(".switch button")];
const wrongAnswer = document.querySelector("#wrong-answer");
const rightAnswer = document.querySelector("#right-answer");
const playAgainButton = document.querySelector("#play-again");
const [boxCard, thingsCard, timeCard, audienceCard, questionCard] = cards;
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
  const isSideways = event.key === "ArrowLeft" || event.key === "ArrowRight";
  if (!steps[event.key] || (event.target === timeSlider && isSideways)) return;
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

function openBox() {
  if (!boxCard.classList.contains("box-closed")) {
    replayMovement(surpriseBox, "hop");
    return;
  }
  boxCard.classList.remove("box-closed");
  surpriseBox.setAttribute("aria-label", "Make the duck hop");
  writeText(boxCard, "A repo!");
  finishCard(boxCard);
}

surpriseBox.addEventListener("click", openBox);

function openThing(thing) {
  thing.classList.add("open");
  replayMovement(thing, "bounce");
  if (things.every((oneThing) => oneThing.classList.contains("open"))) {
    writeText(thingsCard, "All in one repo.");
    finishCard(thingsCard);
  }
}

things.forEach((thing) => thing.addEventListener("click", () => openThing(thing)));

function showVersion(version) {
  timeCard.dataset.version = version;
  timeSlider.value = version;
  timeSlider.setAttribute("aria-valuetext", timeButtons[version].textContent);
  writeText(timeCard, "Saved versions stay.");
  finishCard(timeCard);
}

timeSlider.addEventListener("input", () => showVersion(timeSlider.value));
timeButtons.forEach((button) => button.addEventListener("click", () => showVersion(button.dataset.version)));

function showAudience(audience) {
  audienceCard.dataset.audience = audience;
  audienceButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.audience === audience));
  writeText(audienceCard, audience === "public" ? "Everyone" : "Only people you choose");
  finishCard(audienceCard);
}

audienceButtons.forEach((button) => button.addEventListener("click", () => showAudience(button.dataset.audience)));

function answerQuestion(isRight) {
  if (!isRight) replayMovement(wrongAnswer, "wrong");
  rightAnswer.classList.add("right");
  questionCard.classList.remove("box-closed");
  writeText(questionCard, isRight ? "Right! The whole project." : "Nope. More than code.");
  finishCard(questionCard);
}

wrongAnswer.addEventListener("click", () => answerQuestion(false));
rightAnswer.addEventListener("click", () => answerQuestion(true));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done", "seen");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  boxCard.classList.add("box-closed");
  questionCard.classList.add("box-closed");
  surpriseBox.classList.remove("hop");
  surpriseBox.setAttribute("aria-label", "Open the box");
  things.forEach((thing) => thing.classList.remove("open", "bounce"));
  timeCard.dataset.version = 0;
  timeSlider.value = 0;
  timeSlider.setAttribute("aria-valuetext", "First");
  delete audienceCard.dataset.audience;
  audienceButtons.forEach((button) => button.setAttribute("aria-pressed", false));
  wrongAnswer.classList.remove("wrong");
  rightAnswer.classList.remove("right");
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
