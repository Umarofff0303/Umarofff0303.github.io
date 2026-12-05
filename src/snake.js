export class SnakeGame {
  constructor({ canvas, scoreEl, bestEl, onExit }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.scoreEl = scoreEl;
    this.bestEl = bestEl;
    this.onExit = onExit;
    this.cell = 20;
    this.cols = Math.floor(canvas.width / this.cell);
    this.rows = Math.floor(canvas.height / this.cell);
    this.timer = null;
    this.best = Number(localStorage.getItem("umarov_snake_best") || "0");
    this.bestEl.textContent = String(this.best);
  }

  start() {
    this.stop();
    this.snake = [
      { x: 6, y: 6 },
      { x: 5, y: 6 },
      { x: 4, y: 6 },
    ];
    this.dir = { x: 1, y: 0 };
    this.nextDir = { x: 1, y: 0 };
    this.score = 0;
    this.gameOver = false;
    this.scoreEl.textContent = "0";
    this.spawnFood();
    this.draw();
    this.timer = window.setInterval(() => this.tick(), 125);
  }

  stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  setDirection(name) {
    const map = {
      UP: { x: 0, y: -1 },
      DOWN: { x: 0, y: 1 },
      LEFT: { x: -1, y: 0 },
      RIGHT: { x: 1, y: 0 },
    };
    const cand = map[name];
    if (!cand) return;
    if (cand.x === -this.dir.x && cand.y === -this.dir.y) return;
    this.nextDir = cand;
  }

  spawnFood() {
    const occupied = new Set(this.snake.map((s) => `${s.x},${s.y}`));
    const free = [];
    for (let x = 0; x < this.cols; x += 1) {
      for (let y = 0; y < this.rows; y += 1) {
        if (!occupied.has(`${x},${y}`)) free.push({ x, y });
      }
    }
    this.food = free.length ? free[Math.floor(Math.random() * free.length)] : { x: 0, y: 0 };
  }

  tick() {
    if (this.gameOver) return;
    this.dir = this.nextDir;
    const head = { x: this.snake[0].x + this.dir.x, y: this.snake[0].y + this.dir.y };
    const hitWall = head.x < 0 || head.y < 0 || head.x >= this.cols || head.y >= this.rows;
    const hitSelf = this.snake.some((seg) => seg.x === head.x && seg.y === head.y);

    if (hitWall || hitSelf) {
      this.gameOver = true;
      this.draw();
      return;
    }

    this.snake.unshift(head);
    if (head.x === this.food.x && head.y === this.food.y) {
      this.score += 1;
      this.scoreEl.textContent = String(this.score);
      if (this.score > this.best) {
        this.best = this.score;
        this.bestEl.textContent = String(this.best);
        localStorage.setItem("umarov_snake_best", String(this.best));
      }
      this.spawnFood();
    } else {
      this.snake.pop();
    }
    this.draw();
  }

  draw() {
    const styles = getComputedStyle(document.documentElement);
    const bg = styles.getPropertyValue("--bg").trim() || "#0a0e17";
    const accent = styles.getPropertyValue("--accent").trim() || "#58a6ff";
    const green = styles.getPropertyValue("--green").trim() || "#3fb950";
    const danger = styles.getPropertyValue("--danger").trim() || "#f85149";
    const text = styles.getPropertyValue("--text").trim() || "#e6edf3";

    this.ctx.fillStyle = bg;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Food
    this.ctx.fillStyle = danger;
    this.ctx.fillRect(this.food.x * this.cell + 3, this.food.y * this.cell + 3, this.cell - 6, this.cell - 6);

    // Snake
    this.snake.forEach((seg, idx) => {
      this.ctx.fillStyle = idx === 0 ? accent : green;
      this.ctx.fillRect(seg.x * this.cell + 2, seg.y * this.cell + 2, this.cell - 4, this.cell - 4);
    });

    if (this.gameOver) {
      this.ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.fillStyle = text;
      this.ctx.font = "bold 16px monospace";
      this.ctx.textAlign = "center";
      this.ctx.fillText(`GAME OVER — SCORE: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 - 6);
      this.ctx.font = "12px monospace";
      this.ctx.fillText("Click Restart to play again", this.canvas.width / 2, this.canvas.height / 2 + 18);
    }
  }
}
