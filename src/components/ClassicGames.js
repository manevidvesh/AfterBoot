// ============================================================================
// Classic Internet & Retro Desktop Games (Minesweeper, Snake, Brick Breaker)
// ============================================================================

import { SoundEngine } from '../engines/SoundEngine.js';

// 1. MINESWEEPER
export function renderMinesweeper(container, winApi) {
  const ROWS = 9;
  const COLS = 9;
  const MINES = 10;

  let grid = [];
  let revealed = [];
  let flagged = [];
  let firstClick = true;
  let gameOver = false;
  let won = false;
  let flagMode = false;
  let seconds = 0;
  let timerId = null;

  const stopTimer = () => {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  };

  const reset = () => {
    stopTimer();
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    revealed = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    flagged = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    firstClick = true;
    gameOver = false;
    won = false;
    seconds = 0;
    render();
  };

  const placeMines = (safeR, safeC) => {
    let placed = 0;
    while (placed < MINES) {
      const r = Math.floor(Math.random() * ROWS);
      const c = Math.floor(Math.random() * COLS);
      if ((Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) || grid[r][c] === -1) continue;
      grid[r][c] = -1;
      placed += 1;
    }
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === -1) continue;
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && grid[nr][nc] === -1) count += 1;
          }
        }
        grid[r][c] = count;
      }
    }
    timerId = window.setInterval(() => {
      if (!gameOver && !won) {
        seconds += 1;
        const tEl = container.querySelector('#mine-time');
        if (tEl) tEl.textContent = String(Math.min(999, seconds)).padStart(3, '0');
      }
    }, 1000);
  };

  const revealCell = (r, c) => {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS || revealed[r][c] || flagged[r][c]) return;
    revealed[r][c] = true;
    if (grid[r][c] === 0) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr !== 0 || dc !== 0) revealCell(r + dr, c + dc);
        }
      }
    }
  };

  const checkWin = () => {
    let safeRevealed = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (revealed[r][c] && grid[r][c] !== -1) safeRevealed += 1;
      }
    }
    if (safeRevealed === ROWS * COLS - MINES) {
      won = true;
      stopTimer();
      SoundEngine.playPuzzleSolved();
    }
  };

  const render = () => {
    const flagCount = flagged.flat().filter(Boolean).length;
    const face = won ? '😎' : gameOver ? '😵' : '🙂';
    winApi.setTitle('💣 Minesweeper');
    winApi.setStatus(
      won ? `Cleared in ${seconds}s!` : gameOver ? 'Boom! Click face to retry' : `Mines left: ${MINES - flagCount}`,
      'Classic 9×9'
    );

    const numColors = {
      1: '#1a4fd6',
      2: '#1f7a38',
      3: '#c22929',
      4: '#1d2273',
      5: '#7a1c1c',
      6: '#177575',
      7: '#222222',
      8: '#666666'
    };

    container.innerHTML = `
      <div class="game-shell">
        <div class="game-topbar retro-inset">
          <span class="game-lcd" id="mine-left">${String(MINES - flagCount).padStart(3, '0')}</span>
          <button class="retro-btn" id="mine-reset-btn" title="New Game">${face}</button>
          <button class="retro-btn ${flagMode ? 'primary' : ''}" id="mine-flag-btn" title="Toggle Flag Mode">🚩 ${flagMode ? 'ON' : 'OFF'}</button>
          <span class="game-lcd" id="mine-time">${String(Math.min(999, seconds)).padStart(3, '0')}</span>
        </div>
        <div class="mine-grid retro-inset" id="mine-grid"></div>
      </div>
    `;

    container.querySelector('#mine-reset-btn').addEventListener('click', () => {
      SoundEngine.playClick();
      reset();
    });
    container.querySelector('#mine-flag-btn').addEventListener('click', () => {
      SoundEngine.playClick();
      flagMode = !flagMode;
      render();
    });

    const gridEl = container.querySelector('#mine-grid');
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = document.createElement('button');
        const isRev = revealed[r][c];
        const isFlag = flagged[r][c];
        cell.className = `mine-cell ${isRev ? 'revealed' : ''}`;

        if (isRev) {
          if (grid[r][c] === -1) {
            cell.textContent = '💣';
            cell.style.background = '#f0a6ad';
          } else if (grid[r][c] > 0) {
            cell.textContent = String(grid[r][c]);
            cell.style.color = numColors[grid[r][c]] || '#111';
          }
        } else if (gameOver && grid[r][c] === -1) {
          cell.textContent = isFlag ? '🚩' : '💣';
        } else if (isFlag) {
          cell.textContent = '🚩';
        }

        cell.addEventListener('click', () => {
          if (gameOver || won) return;
          if (flagMode) {
            if (!revealed[r][c]) {
              flagged[r][c] = !flagged[r][c];
              SoundEngine.playClick();
              render();
            }
            return;
          }
          if (flagged[r][c]) return;
          if (firstClick) {
            firstClick = false;
            placeMines(r, c);
          }
          if (grid[r][c] === -1) {
            revealed[r][c] = true;
            gameOver = true;
            stopTimer();
            SoundEngine.playError();
            render();
            return;
          }
          SoundEngine.playClick();
          revealCell(r, c);
          checkWin();
          render();
        });

        cell.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          if (gameOver || won || revealed[r][c]) return;
          flagged[r][c] = !flagged[r][c];
          SoundEngine.playClick();
          render();
        });

        gridEl.appendChild(cell);
      }
    }
  };

  reset();
  return () => stopTimer();
}

// 2. SNAKE
export function renderSnakeGame(container, winApi) {
  const COLS = 16;
  const ROWS = 13;
  const CELL = 20;

  let snake = [];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let food = { x: 10, y: 6 };
  let score = 0;
  let best = 0;
  let paused = false;
  let dead = false;
  let tickTimer = null;

  const spawnFood = () => {
    const empty = [];
    for (let x = 0; x < COLS; x++) {
      for (let y = 0; y < ROWS; y++) {
        if (!snake.some((s) => s.x === x && s.y === y)) empty.push({ x, y });
      }
    }
    food = empty.length ? empty[Math.floor(Math.random() * empty.length)] : { x: 0, y: 0 };
  };

  const reset = () => {
    snake = [
      { x: 5, y: 6 },
      { x: 4, y: 6 },
      { x: 3, y: 6 }
    ];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    score = 0;
    paused = false;
    dead = false;
    spawnFood();
    updateHeader();
    draw();
  };

  container.innerHTML = `
    <div class="game-shell">
      <div class="game-topbar retro-inset">
        <span id="snake-score" style="font-family:var(--font-mono); font-size:12px;">SCORE: 0</span>
        <div style="display:flex; gap:6px;">
          <button class="retro-btn" id="snake-pause-btn">Pause</button>
          <button class="retro-btn primary" id="snake-reset-btn">Restart</button>
        </div>
        <span id="snake-best" style="font-family:var(--font-mono); font-size:12px;">BEST: 0</span>
      </div>
      <canvas class="game-canvas retro-inset" id="snake-canvas" width="${COLS * CELL}" height="${ROWS * CELL}"></canvas>
      <div class="snake-dpad">
        <button class="retro-btn" data-dir="up">▲</button>
        <div style="display:flex; gap:6px;">
          <button class="retro-btn" data-dir="left">◀</button>
          <button class="retro-btn" data-dir="down">▼</button>
          <button class="retro-btn" data-dir="right">▶</button>
        </div>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#snake-canvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = container.querySelector('#snake-score');
  const bestEl = container.querySelector('#snake-best');
  const pauseBtn = container.querySelector('#snake-pause-btn');

  const updateHeader = () => {
    scoreEl.textContent = `SCORE: ${score}`;
    bestEl.textContent = `BEST: ${best}`;
    winApi.setTitle('🐍 Snake.exe');
    winApi.setStatus(dead ? 'Game Over — Press Restart' : paused ? 'Paused' : `Score: ${score}`, 'Arrow Keys / WASD');
  };

  const setDirection = (nx, ny) => {
    if (dead) return;
    if (nx === -dir.x && ny === -dir.y) return;
    nextDir = { x: nx, y: ny };
  };

  const draw = () => {
    ctx.fillStyle = '#0c1610';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(110, 210, 140, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL, 0);
      ctx.lineTo(x * CELL, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL);
      ctx.lineTo(canvas.width, y * CELL);
      ctx.stroke();
    }

    // Food
    ctx.fillStyle = '#f28b96';
    ctx.fillRect(food.x * CELL + 3, food.y * CELL + 3, CELL - 6, CELL - 6);

    // Snake
    snake.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? '#a8f5be' : '#58c47d';
      ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
    });

    if (dead) {
      ctx.fillStyle = 'rgba(7, 12, 9, 0.72)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#f6eed9';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 6);
      ctx.font = '12px monospace';
      ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2 + 16);
    }
  };

  const step = () => {
    if (paused || dead) return;
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    if (
      head.x < 0 ||
      head.x >= COLS ||
      head.y < 0 ||
      head.y >= ROWS ||
      snake.some((s) => s.x === head.x && s.y === head.y)
    ) {
      dead = true;
      SoundEngine.playError();
      updateHeader();
      draw();
      return;
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      if (score > best) best = score;
      SoundEngine.playFolderOpen();
      spawnFood();
      updateHeader();
    } else {
      snake.pop();
    }
    draw();
  };

  const onKeyDown = (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const k = e.key.toLowerCase();
    if (k === 'arrowup' || k === 'w') {
      e.preventDefault();
      setDirection(0, -1);
    } else if (k === 'arrowdown' || k === 's') {
      e.preventDefault();
      setDirection(0, 1);
    } else if (k === 'arrowleft' || k === 'a') {
      e.preventDefault();
      setDirection(-1, 0);
    } else if (k === 'arrowright' || k === 'd') {
      e.preventDefault();
      setDirection(1, 0);
    }
  };

  window.addEventListener('keydown', onKeyDown);
  container.querySelector('#snake-reset-btn').addEventListener('click', () => {
    SoundEngine.playClick();
    reset();
  });
  pauseBtn.addEventListener('click', () => {
    SoundEngine.playClick();
    paused = !paused;
    pauseBtn.textContent = paused ? 'Resume' : 'Pause';
    updateHeader();
  });
  container.querySelectorAll('[data-dir]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const d = btn.dataset.dir;
      if (d === 'up') setDirection(0, -1);
      if (d === 'down') setDirection(0, 1);
      if (d === 'left') setDirection(-1, 0);
      if (d === 'right') setDirection(1, 0);
    });
  });

  reset();
  tickTimer = window.setInterval(step, 135);

  return () => {
    clearInterval(tickTimer);
    window.removeEventListener('keydown', onKeyDown);
  };
}

// 3. BRICK BREAKER
export function renderBrickBreaker(container, winApi) {
  const W = 340;
  const H = 260;
  const PADDLE_W = 66;
  const PADDLE_H = 10;
  const ROWS = 4;
  const COLS = 8;

  let paddleX = (W - PADDLE_W) / 2;
  let ball = { x: W / 2, y: H - 40, vx: 2.3, vy: -2.4, r: 5 };
  let bricks = [];
  let score = 0;
  let lives = 3;
  let stateMode = 'playing'; // playing | won | lost
  let rafId = null;
  const keys = { left: false, right: false };

  const colors = ['#eb7c86', '#f2b86d', '#98d69a', '#8ab4e8'];

  const reset = () => {
    paddleX = (W - PADDLE_W) / 2;
    ball = { x: W / 2, y: H - 40, vx: 2.3, vy: -2.4, r: 5 };
    score = 0;
    lives = 3;
    stateMode = 'playing';
    bricks = [];
    const bw = Math.floor((W - 28) / COLS);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        bricks.push({
          x: 14 + c * bw + 2,
          y: 26 + r * 18 + 2,
          w: bw - 4,
          h: 14,
          color: colors[r % colors.length],
          alive: true
        });
      }
    }
    updateStatus();
  };

  container.innerHTML = `
    <div class="game-shell">
      <div class="game-topbar retro-inset">
        <span id="bb-score" style="font-family:var(--font-mono); font-size:12px;">SCORE: 0</span>
        <button class="retro-btn primary" id="bb-reset-btn">New Game</button>
        <span id="bb-lives" style="font-family:var(--font-mono); font-size:12px;">LIVES: 3</span>
      </div>
      <canvas class="game-canvas retro-inset" id="bb-canvas" width="${W}" height="${H}"></canvas>
      <div style="font-family:var(--font-mono); font-size:11px; color:var(--ink-muted); text-align:center;">
        Move paddle with Mouse or Arrow / A-D keys
      </div>
    </div>
  `;

  const canvas = container.querySelector('#bb-canvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = container.querySelector('#bb-score');
  const livesEl = container.querySelector('#bb-lives');

  const updateStatus = () => {
    scoreEl.textContent = `SCORE: ${score}`;
    livesEl.textContent = `LIVES: ${lives}`;
    winApi.setTitle('🧱 Brick Breaker');
    winApi.setStatus(
      stateMode === 'won' ? 'Stage Cleared!' : stateMode === 'lost' ? 'Game Over' : `Score: ${score}`,
      `Lives: ${lives}`
    );
  };

  const loop = () => {
    if (!document.body.contains(canvas)) return;

    if (stateMode === 'playing') {
      if (keys.left) paddleX -= 4.5;
      if (keys.right) paddleX += 4.5;
      paddleX = Math.max(4, Math.min(W - PADDLE_W - 4, paddleX));

      ball.x += ball.vx;
      ball.y += ball.vy;

      if (ball.x - ball.r <= 0 || ball.x + ball.r >= W) ball.vx = -ball.vx;
      if (ball.y - ball.r <= 0) ball.vy = -ball.vy;

      // Paddle bounce
      const py = H - 22;
      if (
        ball.vy > 0 &&
        ball.y + ball.r >= py &&
        ball.y - ball.r <= py + PADDLE_H &&
        ball.x >= paddleX &&
        ball.x <= paddleX + PADDLE_W
      ) {
        const hitPos = (ball.x - (paddleX + PADDLE_W / 2)) / (PADDLE_W / 2);
        ball.vx = hitPos * 3.4;
        ball.vy = -Math.abs(ball.vy);
        SoundEngine.playClick();
      }

      // Brick collision
      for (const b of bricks) {
        if (!b.alive) continue;
        if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w && ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
          b.alive = false;
          ball.vy = -ball.vy;
          score += 10;
          SoundEngine.playKey();
          if (bricks.every((br) => !br.alive)) {
            stateMode = 'won';
            SoundEngine.playPuzzleSolved();
          }
          updateStatus();
          break;
        }
      }

      // Missed ball
      if (ball.y - ball.r > H) {
        lives -= 1;
        SoundEngine.playError();
        if (lives <= 0) {
          stateMode = 'lost';
        } else {
          ball = { x: W / 2, y: H - 40, vx: 2.3, vy: -2.4, r: 5 };
        }
        updateStatus();
      }
    }

    // Render
    ctx.fillStyle = '#0e1320';
    ctx.fillRect(0, 0, W, H);

    for (const b of bricks) {
      if (!b.alive) continue;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }

    ctx.fillStyle = '#f3ede0';
    ctx.fillRect(paddleX, H - 22, PADDLE_W, PADDLE_H);

    ctx.fillStyle = '#f6e292';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fill();

    if (stateMode !== 'playing') {
      ctx.fillStyle = 'rgba(7, 10, 18, 0.72)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f6eed9';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(stateMode === 'won' ? 'YOU CLEARED IT!' : 'GAME OVER', W / 2, H / 2 - 4);
    }

    rafId = requestAnimationFrame(loop);
  };

  const onMouseMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    paddleX = Math.max(4, Math.min(W - PADDLE_W - 4, mx - PADDLE_W / 2));
  };
  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keys.left = true;
    if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keys.right = true;
  };
  const onKeyUp = (e) => {
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keys.left = false;
    if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keys.right = false;
  };

  canvas.addEventListener('mousemove', onMouseMove);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  container.querySelector('#bb-reset-btn').addEventListener('click', () => {
    SoundEngine.playClick();
    reset();
  });

  reset();
  rafId = requestAnimationFrame(loop);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    canvas.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  };
}
