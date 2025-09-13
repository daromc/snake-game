const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const restartBtn = document.getElementById('restartBtn');

const colors = {
  blackOlive: '#394032',
  olivine: '#8dab7f',
  mindaro: '#cfee9e'
};

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [
  {x: 10, y: 10},
  {x: 9, y: 10},
  {x: 8, y: 10}
];
let dx = 1;
let dy = 0;
let foodX;
let foodY;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameInterval;
let gameSpeed = 150;
let foodsEaten = 0;
let paused = false;
let gameRunning = true;

highScoreEl.textContent = highScore;

function placeFood() {
  foodX = Math.floor(Math.random() * tileCount);
  foodY = Math.floor(Math.random() * tileCount);
  for (let segment of snake) {
    if (segment.x === foodX && segment.y === foodY) {
      placeFood();
      return;
    }
  }
}

function drawGame() {
  // Clear canvas
  ctx.fillStyle = colors.blackOlive;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw snake
  ctx.fillStyle = colors.olivine;
  for (let segment of snake) {
    ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
  }

  // Draw food
  ctx.fillStyle = colors.mindaro;
  ctx.fillRect(foodX * gridSize, foodY * gridSize, gridSize - 2, gridSize - 2);
}

function update() {
  if (!gameRunning || paused) return;

  const head = {x: snake[0].x + dx, y: snake[0].y + dy};

  // Wall collision
  if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
    gameOver();
    return;
  }

  // Self collision
  for (let segment of snake) {
    if (head.x === segment.x && head.y === segment.y) {
      gameOver();
      return;
    }
  }

  snake.unshift(head);

  // Food eaten
  if (head.x === foodX && head.y === foodY) {
    score += 10;
    scoreEl.textContent = score;
    foodsEaten++;
    placeFood();
    if (foodsEaten % 5 === 0) {
      gameSpeed = Math.max(50, gameSpeed - 10);
      clearInterval(gameInterval);
      gameInterval = setInterval(update, gameSpeed);
    }
  } else {
    snake.pop();
  }

  drawGame();
}

function gameOver() {
  gameRunning = false;
  if (score > highScore) {
    highScore = score;
    highScoreEl.textContent = highScore;
    localStorage.setItem('snakeHighScore', highScore);
  }
  alert(`Game Over! Score: ${score}`);
}

function changeDirection(event) {
  const LEFT_KEY = 37;
  const RIGHT_KEY = 39;
  const UP_KEY = 38;
  const DOWN_KEY = 40;
  const SPACE_KEY = 32;

  const goingUp = dy === -1;
  const goingDown = dy === 1;
  const goingRight = dx === 1;
  const goingLeft = dx === -1;

  if (event.keyCode === SPACE_KEY) {
    event.preventDefault();
    paused = !paused;
    if (!paused) {
      gameInterval = setInterval(update, gameSpeed);
    } else {
      clearInterval(gameInterval);
    }
    return;
  }

  if (event.keyCode === LEFT_KEY && !goingRight) {
    dx = -1;
    dy = 0;
  }
  if (event.keyCode === UP_KEY && !goingDown) {
    dx = 0;
    dy = -1;
  }
  if (event.keyCode === RIGHT_KEY && !goingLeft) {
    dx = 1;
    dy = 0;
  }
  if (event.keyCode === DOWN_KEY && !goingUp) {
    dx = 0;
    dy = 1;
  }
}

function restart() {
  snake = [
    {x: 10, y: 10},
    {x: 9, y: 10},
    {x: 8, y: 10}
  ];
  dx = 1;
  dy = 0;
  score = 0;
  foodsEaten = 0;
  gameSpeed = 150;
  paused = false;
  gameRunning = true;
  scoreEl.textContent = score;
  clearInterval(gameInterval);
  gameInterval = setInterval(update, gameSpeed);
  placeFood();
  drawGame();
}

placeFood();
drawGame();
gameInterval = setInterval(update, gameSpeed);

document.addEventListener('keydown', changeDirection);
restartBtn.addEventListener('click', restart);