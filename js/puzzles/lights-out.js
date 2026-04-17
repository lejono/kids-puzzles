export const meta = {
  id: 'lights-out',
  title: 'Lights Out',
  difficulty: 2,
  type: 'game',
  description: 'Toggle lights to turn them all off',
  icon: '💡',
  color: '#f59e0b',
};

// --- Logic ---

export function createBoard(size) {
  return Array.from({ length: size }, () => Array(size).fill(false));
}

export function toggle(board, row, col) {
  const size = board.length;
  const next = board.map(r => r.slice());
  const neighbors = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of neighbors) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r < size && c >= 0 && c < size) {
      next[r][c] = !next[r][c];
    }
  }
  return next;
}

export function isSolved(board) {
  return board.every(row => row.every(cell => !cell));
}

export const LEVELS = [
  { size: 3, moves: [[1, 1]] },
  { size: 3, moves: [[0, 0], [2, 2]] },
  { size: 3, moves: [[0, 1], [1, 0]] },
  { size: 3, moves: [[0, 0], [1, 1], [2, 2]] },
  { size: 4, moves: [[0, 0], [1, 2]] },
  { size: 4, moves: [[0, 1], [2, 0], [3, 3]] },
  { size: 4, moves: [[1, 1], [2, 2], [0, 3]] },
  { size: 5, moves: [[0, 0], [2, 2], [4, 4]] },
  { size: 5, moves: [[1, 0], [0, 2], [3, 1], [4, 3]] },
  { size: 5, moves: [[0, 0], [1, 2], [2, 4], [3, 1], [4, 3]] },
];

// --- UI ---

export function render(container) {
  let levelIndex = 0;
  let board = null;
  let moves = 0;

  function setupLevel(idx) {
    levelIndex = idx;
    moves = 0;
    const { size, moves: setupMoves } = LEVELS[levelIndex];
    board = createBoard(size);
    for (const [r, c] of setupMoves) {
      board = toggle(board, r, c);
    }
    draw();
  }

  function draw() {
    const { size, moves: par } = LEVELS[levelIndex];
    const won = isSolved(board);
    const cellSize = Math.min(60, Math.floor((window.innerWidth - 80) / size));

    let starsHtml = '';
    if (won) {
      const stars = moves <= par.length ? 3 : moves <= par.length + 2 ? 2 : 1;
      starsHtml = '<div class="lo-stars">' + '\u2B50'.repeat(stars) + '</div>';
    }

    let gridHtml = '<div class="lo-grid" style="display:grid;grid-template-columns:repeat(' + size + ',' + cellSize + 'px);gap:6px;">';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const on = board[r][c];
        const bg = on ? '#f59e0b' : '#2d2d2d';
        const glow = on ? 'box-shadow:0 0 12px 4px #f59e0b88;' : '';
        gridHtml += '<button class="lo-cell" data-r="' + r + '" data-c="' + c + '" style="width:' + cellSize + 'px;height:' + cellSize + 'px;background:' + bg + ';' + glow + 'border:none;border-radius:8px;cursor:pointer;font-size:' + Math.floor(cellSize * 0.45) + 'px;transition:background 0.15s,box-shadow 0.15s;" aria-label="cell ' + r + ',' + c + ' ' + (on ? 'on' : 'off') + '">' + (on ? '\uD83D\uDCA1' : '') + '</button>';
      }
    }
    gridHtml += '</div>';

    const nextDisabled = levelIndex >= LEVELS.length - 1;
    const nextBg = nextDisabled ? '#1f2937' : '#f59e0b';
    const nextColor = nextDisabled ? '#555' : '#000';
    const nextCursor = nextDisabled ? 'default' : 'pointer';
    const nextDisabledAttr = nextDisabled ? 'disabled' : '';

    container.innerHTML = '<div class="lo-wrap" style="display:flex;flex-direction:column;align-items:center;gap:16px;padding:16px;"><p style="margin:0;text-align:center;color:#ccc;font-size:0.95rem;">Tap a light to toggle it and its neighbours. Turn them all off!</p><div style="display:flex;gap:24px;font-size:0.9rem;color:#aaa;"><span>Level <strong style="color:#fff;">' + (levelIndex + 1) + '/' + LEVELS.length + '</strong></span><span>Moves <strong style="color:#fff;">' + moves + '</strong></span><span>Par <strong style="color:#f59e0b;">' + par.length + '</strong></span></div>' + (won ? '<div style="font-size:1.2rem;color:#f59e0b;font-weight:bold;">All off! \uD83C\uDF89</div>' + starsHtml : '') + gridHtml + '<div style="display:flex;gap:12px;"><button id="lo-reset" style="padding:8px 20px;background:#374151;color:#fff;border:none;border-radius:8px;cursor:pointer;font-size:0.9rem;">Reset</button><button id="lo-next" ' + nextDisabledAttr + ' style="padding:8px 20px;background:' + nextBg + ';color:' + nextColor + ';border:none;border-radius:8px;cursor:' + nextCursor + ';font-size:0.9rem;font-weight:bold;">Next Level</button></div></div>';

    container.querySelector('#lo-reset').addEventListener('click', () => setupLevel(levelIndex));
    if (!nextDisabled) {
      container.querySelector('#lo-next').addEventListener('click', () => setupLevel(levelIndex + 1));
    }

    container.querySelectorAll('.lo-cell').forEach(btn => {
      btn.addEventListener('click', () => {
        const r = parseInt(btn.dataset.r);
        const c = parseInt(btn.dataset.c);
        board = toggle(board, r, c);
        moves++;
        draw();
      });
    });
  }

  setupLevel(0);
}
