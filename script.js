let score = 0;
let highScore = Number(localStorage.getItem("highScore")) || 0;

let gameRunning = true;
let lastTime = 0;
let speed = 120;

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const size = 20;

/* ---------------- SOUND (MOBILE SAFE) ---------------- */
const eatSound = new Audio("assets/sounds/eat.mp3");
const popSound = new Audio("assets/sounds/pop.mp3");
const gameoverSound = new Audio("assets/sounds/gameover.mp3");

function playSound(sound) {
  if (!sound) return;
  try {
    sound.currentTime = 0;
    sound.play().catch(() => {});
  } catch (e) {}
}

/* unlock audio for mobile */
document.addEventListener("click", () => {
  eatSound.play().then(() => {
    eatSound.pause();
    eatSound.currentTime = 0;
  }).catch(() => {});
}, { once: true });

/* ---------------- GAME OVER UI ---------------- */
const gameOverScreen = document.getElementById("gameOverScreen");
const finalScore = document.getElementById("finalScore");

/* ---------------- SNAKE ---------------- */
let snake = [
  { x: 200, y: 200 },
  { x: 180, y: 200 },
  { x: 160, y: 200 }
];

let dx = size;
let dy = 0;
let currentDirection = "RIGHT";

/* ---------------- FOOD ---------------- */
function spawnFood() {
  return {
    x: Math.floor(Math.random() * 20) * size,
    y: Math.floor(Math.random() * 20) * size
  };
}

let food = spawnFood();

/* ---------------- SCORE ---------------- */
function updateScore() {
  document.getElementById("scoreBoard").innerText =
    `Score: ${score} | High: ${highScore}`;
}

/* ---------------- MOVE ---------------- */
function moveSnake() {
  const head = snake[0];

  const newHead = {
    x: head.x + dx,
    y: head.y + dy
  };

  snake.unshift(newHead);

  if (newHead.x === food.x && newHead.y === food.y) {
    score++;
    playSound(eatSound);

    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highScore", highScore);
    }

    food = spawnFood();
    updateScore();
  } else {
    snake.pop();
  }
}

/* ---------------- COLLISION ---------------- */
function checkCollision() {
  const head = snake[0];

  if (
    head.x < 0 ||
    head.x >= canvas.width ||
    head.y < 0 ||
    head.y >= canvas.height
  ) {
    gameOver();
  }

  for (let i = 1; i < snake.length; i++) {
    if (head.x === snake[i].x && head.y === snake[i].y) {
      gameOver();
    }
  }
}

/* ---------------- DRAW ---------------- */
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  /* FOOD */
  ctx.fillStyle = "red";
  ctx.fillRect(food.x, food.y, size, size);

  /* SNAKE */
  snake.forEach((p, i) => {
    ctx.fillStyle = i === 0 ? "#00ffcc" : "#00aa66";
    ctx.fillRect(p.x, p.y, size, size);
  });
}

/* ---------------- GAME LOOP ---------------- */
function gameLoop(time = 0) {
  if (!gameRunning) return;

  if (time - lastTime > speed) {
    moveSnake();
    checkCollision();
    draw();
    lastTime = time;
  }

  requestAnimationFrame(gameLoop);
}

/* ---------------- CONTROLS ---------------- */
function goUp() {
  if (currentDirection !== "DOWN") {
    dx = 0; dy = -size;
    currentDirection = "UP";
    playSound(popSound);
  }
}

function goDown() {
  if (currentDirection !== "UP") {
    dx = 0; dy = size;
    currentDirection = "DOWN";
    playSound(popSound);
  }
}

function goLeft() {
  if (currentDirection !== "RIGHT") {
    dx = -size; dy = 0;
    currentDirection = "LEFT";
    playSound(popSound);
  }
}

function goRight() {
  if (currentDirection !== "LEFT") {
    dx = size; dy = 0;
    currentDirection = "RIGHT";
    playSound(popSound);
  }
}

/* ---------------- JOYSTICK ---------------- */
const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");

if (joystick && stick) {
  joystick.addEventListener("touchmove", (e) => {
    if (!gameRunning) return;

    const rect = joystick.getBoundingClientRect();
    const touch = e.touches[0];

    let x = touch.clientX - rect.left - 60;
    let y = touch.clientY - rect.top - 60;

    const max = 40;
    const dist = Math.sqrt(x * x + y * y);

    if (dist > max) {
      x = (x / dist) * max;
      y = (y / dist) * max;
    }

    stick.style.transform = `translate(${x}px, ${y}px)`;

    let moveX = x / max;
    let moveY = y / max;

    if (Math.abs(moveX) > Math.abs(moveY)) {
      moveX > 0 ? goRight() : goLeft();
    } else {
      moveY > 0 ? goDown() : goUp();
    }
  });

  joystick.addEventListener("touchend", () => {
    stick.style.transform = "translate(0px,0px)";
  });
}

/* ---------------- GAME OVER ---------------- */
function gameOver() {
  if (!gameRunning) return;

  gameRunning = false;
  playSound(gameoverSound);

  finalScore.innerText = `Score: ${score} | High: ${highScore}`;
  gameOverScreen.style.display = "flex";
}

/* ---------------- RESTART ---------------- */
function restartGame() {
  score = 0;
  speed = 120;
  gameRunning = true;

  dx = size;
  dy = 0;
  currentDirection = "RIGHT";

  snake = [
    { x: 200, y: 200 },
    { x: 180, y: 200 },
    { x: 160, y: 200 }
  ];

  food = spawnFood();
  gameOverScreen.style.display = "none";

  updateScore();
  requestAnimationFrame(gameLoop);
}

/* ---------------- START ---------------- */
updateScore();
requestAnimationFrame(gameLoop);