const gridContainer = document.querySelector(".grid-container");
const scoreDisplay = document.querySelector(".score");
const timerDisplay = document.querySelector(".timer");
const bestScoreDisplay = document.querySelector(".best-score");
const bestTimeDisplay = document.querySelector(".best-time");
const winMessage = document.querySelector(".win-message");
const finalScore = document.querySelector(".final-score");
const finalTime = document.querySelector(".final-time");
const leaderboardList = document.querySelector(".leaderboard-list");

let cards = [];
let firstCard, secondCard;
let lockBoard = false;
let score = 0;
let matches = 0;
let timer = 0;
let timerInterval = null;
let timerStarted = false; // ✅ new flag

// Load leaderboard & best results
let leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || [];
let bestScore = localStorage.getItem("bestScore") || null;
let bestTime = localStorage.getItem("bestTime") || null;

updateBestStats();
renderLeaderboard();

fetch("./data/cards.json")
  .then((res) => res.json())
  .then((data) => {
    cards = [...data, ...data];
    shuffleCards();
    generateCards();
  });

function shuffleCards() {
  let currentIndex = cards.length,
    randomIndex,
    temporaryValue;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex -= 1;
    temporaryValue = cards[currentIndex];
    cards[currentIndex] = cards[randomIndex];
    cards[randomIndex] = temporaryValue;
  }
}

function generateCards() {
  gridContainer.innerHTML = "";
  for (let card of cards) {
    const cardElement = document.createElement("div");
    cardElement.classList.add("card");
    cardElement.setAttribute("data-name", card.name);
    cardElement.innerHTML = `
      <div class="front">
        <img class="front-image" src="${card.image}" alt="${card.name}" />
      </div>
      <div class="back"></div>
    `;
    gridContainer.appendChild(cardElement);
    cardElement.addEventListener("click", flipCard);
  }
}

function flipCard() {
  if (!timerStarted) {
    startTimer();   // ✅ start only on first card click
    timerStarted = true;
  }

  if (lockBoard) return;
  if (this === firstCard) return;

  this.classList.add("flipped");

  if (!firstCard) {
    firstCard = this;
    return;
  }

  secondCard = this;
  score++;
  scoreDisplay.textContent = score;
  lockBoard = true;

  checkForMatch();
}

function checkForMatch() {
  let isMatch = firstCard.dataset.name === secondCard.dataset.name;
  isMatch ? disableCards() : unflipCards();
}

function disableCards() {
  firstCard.removeEventListener("click", flipCard);
  secondCard.removeEventListener("click", flipCard);
  matches++;
  if (matches === cards.length / 2) {
    endGame();
  }
  resetBoard();
}

function unflipCards() {
  setTimeout(() => {
    firstCard.classList.remove("flipped");
    secondCard.classList.remove("flipped");
    resetBoard();
  }, 1000);
}

function resetBoard() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

function startTimer() {
  timer = 0;
  timerDisplay.textContent = timer;
  timerInterval = setInterval(() => {
    timer++;
    timerDisplay.textContent = timer;
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

function endGame() {
  stopTimer();
  finalScore.textContent = score;
  finalTime.textContent = timer;
  winMessage.classList.remove("hidden");

  // Update best stats
  if (!bestScore || score < bestScore) {
    bestScore = score;
    localStorage.setItem("bestScore", bestScore);
  }
  if (!bestTime || timer < bestTime) {
    bestTime = timer;
    localStorage.setItem("bestTime", bestTime);
  }

  updateBestStats();
}

function saveResult() {
  const playerName = document.getElementById("playerName").value.trim() || "Player";
  leaderboard.push({ name: playerName, score: score, time: timer });

  // Sort leaderboard: best score first, then fastest time
  leaderboard.sort((a, b) => {
    if (a.score === b.score) {
      return a.time - b.time;
    }
    return a.score - b.score;
  });

  // Keep only top 5
  leaderboard = leaderboard.slice(0, 5);

  localStorage.setItem("leaderboard", JSON.stringify(leaderboard));
  renderLeaderboard();
  winMessage.classList.add("hidden");
  restart();
}

function renderLeaderboard() {
  leaderboardList.innerHTML = "";
  leaderboard.forEach((entry, index) => {
    const li = document.createElement("li");
    li.textContent = `${index + 1}. ${entry.name} - Cubaan: ${entry.score}, Masa: ${entry.time}s`;
    leaderboardList.appendChild(li);
  });
}

function updateBestStats() {
  bestScoreDisplay.textContent = bestScore ? bestScore : "--";
  bestTimeDisplay.textContent = bestTime ? bestTime : "--";
}

function restart() {
  stopTimer();
  resetBoard();
  shuffleCards();
  score = 0;
  matches = 0;
  scoreDisplay.textContent = score;
  timerDisplay.textContent = 0;
  winMessage.classList.add("hidden");
  generateCards();
  timerStarted = false; // ✅ reset flag
}

