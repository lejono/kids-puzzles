export const meta = {
  id: 'rush-hour',
  title: 'Rush Hour',
  difficulty: 2,
  type: 'game',
  description: 'Slide the cars to free the red one',
  icon: '\uD83D\uDE97',
  color: '#ef4444',
};

// --- Logic ---

export function createBoard(cars) {
  const grid = Array.from({ length: 6 }, () => Array(6).fill(-1));
  const carsCopy = cars.map(c => ({ ...c }));
  for (const car of carsCopy) {
    for (let s = 0; s < car.len; s++) {
      const r = car.dir === 'v' ? car.row + s : car.row;
      const c = car.dir === 'h' ? car.col + s : car.col;
      grid[r][c] = car.id;
    }
  }
  return { grid, cars: carsCopy };
}

export function isSolved(board) {
  const target = board.cars.find(c => c.isTarget);
  return target.col + target.len - 1 >= 5;
}

export function getValidMoves(board) {
  const moves = [];
  for (const car of board.cars) {
    if (car.dir === 'h') {
      // Try sliding left
      for (let d = -1; car.col + d >= 0; d--) {
        if (board.grid[car.row][car.col + d] !== -1) break;
        moves.push({ carId: car.id, delta: d });
      }
      // Try sliding right
      for (let d = 1; car.col + car.len - 1 + d <= 5; d++) {
        if (board.grid[car.row][car.col + car.len - 1 + d] !== -1) break;
        moves.push({ carId: car.id, delta: d });
      }
    } else {
      // Vertical: try sliding up
      for (let d = -1; car.row + d >= 0; d--) {
        if (board.grid[car.row + d][car.col] !== -1) break;
        moves.push({ carId: car.id, delta: d });
      }
      // Try sliding down
      for (let d = 1; car.row + car.len - 1 + d <= 5; d++) {
        if (board.grid[car.row + car.len - 1 + d][car.col] !== -1) break;
        moves.push({ carId: car.id, delta: d });
      }
    }
  }
  return moves;
}

export function applyMove(board, move) {
  const carsCopy = board.cars.map(c => ({ ...c }));
  const car = carsCopy.find(c => c.id === move.carId);
  if (car.dir === 'h') {
    car.col += move.delta;
  } else {
    car.row += move.delta;
  }
  return createBoard(carsCopy);
}

// --- Levels ---
// Each level: { cars: [...] } with exactly one target car (isTarget: true, row: 2, dir: 'h')
// Cars: { id, row, col, len (2|3), dir ('h'|'v'), isTarget }

export const LEVELS = [
  // Level 1: Simple - just one blocker
  {
    cars: [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
      { id: 1, row: 0, col: 5, len: 3, dir: 'v', isTarget: false },
    ],
  },
  // Level 2: Two blockers
  {
    cars: [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
      { id: 1, row: 1, col: 4, len: 3, dir: 'v', isTarget: false },
      { id: 2, row: 0, col: 2, len: 2, dir: 'h', isTarget: false },
    ],
  },
  // Level 3: Need to move a vertical car out of the way
  {
    cars: [
      { id: 0, row: 2, col: 1, len: 2, dir: 'h', isTarget: true },
      { id: 1, row: 1, col: 3, len: 3, dir: 'v', isTarget: false },
      { id: 2, row: 0, col: 0, len: 2, dir: 'v', isTarget: false },
      { id: 3, row: 4, col: 1, len: 2, dir: 'h', isTarget: false },
    ],
  },
  // Level 4: Multiple vertical blockers
  {
    cars: [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
      { id: 1, row: 0, col: 3, len: 2, dir: 'v', isTarget: false },
      { id: 2, row: 1, col: 5, len: 2, dir: 'v', isTarget: false },
      { id: 3, row: 4, col: 3, len: 2, dir: 'h', isTarget: false },
      { id: 4, row: 0, col: 0, len: 2, dir: 'h', isTarget: false },
    ],
  },
  // Level 5: Truck (len 3) blocking
  {
    cars: [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
      { id: 1, row: 0, col: 4, len: 3, dir: 'v', isTarget: false },
      { id: 2, row: 3, col: 0, len: 3, dir: 'h', isTarget: false },
      { id: 3, row: 0, col: 2, len: 2, dir: 'v', isTarget: false },
      { id: 4, row: 5, col: 4, len: 2, dir: 'h', isTarget: false },
    ],
  },
  // Level 6: More congested
  {
    cars: [
      { id: 0, row: 2, col: 1, len: 2, dir: 'h', isTarget: true },
      { id: 1, row: 0, col: 3, len: 3, dir: 'v', isTarget: false },
      { id: 2, row: 0, col: 5, len: 2, dir: 'v', isTarget: false },
      { id: 3, row: 3, col: 5, len: 2, dir: 'v', isTarget: false },
      { id: 4, row: 4, col: 0, len: 3, dir: 'h', isTarget: false },
      { id: 5, row: 0, col: 0, len: 2, dir: 'h', isTarget: false },
    ],
  },
  // Level 7: Dense traffic
  {
    cars: [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
      { id: 1, row: 0, col: 2, len: 3, dir: 'v', isTarget: false },
      { id: 2, row: 0, col: 4, len: 2, dir: 'v', isTarget: false },
      { id: 3, row: 3, col: 4, len: 2, dir: 'v', isTarget: false },
      { id: 4, row: 5, col: 3, len: 3, dir: 'h', isTarget: false },
      { id: 5, row: 0, col: 0, len: 2, dir: 'h', isTarget: false },
      { id: 6, row: 4, col: 0, len: 2, dir: 'h', isTarget: false },
    ],
  },
  // Level 8: Challenging layout
  {
    cars: [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
      { id: 1, row: 0, col: 3, len: 2, dir: 'v', isTarget: false },
      { id: 2, row: 2, col: 4, len: 2, dir: 'v', isTarget: false },
      { id: 3, row: 0, col: 5, len: 3, dir: 'v', isTarget: false },
      { id: 4, row: 4, col: 4, len: 2, dir: 'v', isTarget: false },
      { id: 5, row: 0, col: 0, len: 2, dir: 'h', isTarget: false },
      { id: 6, row: 5, col: 0, len: 3, dir: 'h', isTarget: false },
      { id: 7, row: 1, col: 1, len: 2, dir: 'h', isTarget: false },
    ],
  },
  // Level 9: Many cars
  {
    cars: [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
      { id: 1, row: 0, col: 2, len: 2, dir: 'v', isTarget: false },
      { id: 2, row: 2, col: 3, len: 3, dir: 'v', isTarget: false },
      { id: 3, row: 0, col: 4, len: 2, dir: 'v', isTarget: false },
      { id: 4, row: 3, col: 0, len: 2, dir: 'v', isTarget: false },
      { id: 5, row: 5, col: 0, len: 3, dir: 'h', isTarget: false },
      { id: 6, row: 0, col: 0, len: 2, dir: 'h', isTarget: false },
      { id: 7, row: 5, col: 4, len: 2, dir: 'h', isTarget: false },
    ],
  },
  // Level 10: Hard - lots of interlocking
  {
    cars: [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
      { id: 1, row: 0, col: 2, len: 3, dir: 'v', isTarget: false },
      { id: 2, row: 0, col: 4, len: 2, dir: 'v', isTarget: false },
      { id: 3, row: 2, col: 5, len: 3, dir: 'v', isTarget: false },
      { id: 4, row: 3, col: 3, len: 2, dir: 'h', isTarget: false },
      { id: 5, row: 4, col: 0, len: 2, dir: 'v', isTarget: false },
      { id: 6, row: 5, col: 1, len: 3, dir: 'h', isTarget: false },
      { id: 7, row: 0, col: 0, len: 2, dir: 'h', isTarget: false },
      { id: 8, row: 1, col: 0, len: 2, dir: 'h', isTarget: false },
    ],
  },
];

// --- UI ---
// Note: All innerHTML content is developer-controlled (no user input rendered).

const CAR_COLORS = [
  '#ef4444', // red (target)
  '#3b82f6', '#22c55e', '#f59e0b', '#a855f7',
  '#ec4899', '#14b8a6', '#f97316', '#06b6d4',
  '#84cc16', '#8b5cf6', '#e11d48', '#0ea5e9',
];

export function render(container) {
  let levelIndex = 0;
  let board = null;
  let moves = 0;
  let selectedCarId = -1;

  function setupLevel(idx) {
    levelIndex = idx;
    moves = 0;
    selectedCarId = -1;
    board = createBoard(LEVELS[levelIndex].cars);
    draw();
  }

  function tryMove(carId, delta) {
    if (isSolved(board)) return; // no moves after winning
    const validMoves = getValidMoves(board);
    const matching = validMoves
      .filter(m => m.carId === carId && Math.sign(m.delta) === Math.sign(delta));
    if (matching.length > 0) {
      board = applyMove(board, { carId, delta: Math.sign(delta) });
      moves++;
      draw();
    }
  }

  function handleKey(e) {
    if (selectedCarId < 0) return;
    const car = board.cars.find(c => c.id === selectedCarId);
    if (!car) return;

    let delta = 0;
    if (car.dir === 'h') {
      if (e.key === 'ArrowLeft') delta = -1;
      else if (e.key === 'ArrowRight') delta = 1;
    } else {
      if (e.key === 'ArrowUp') delta = -1;
      else if (e.key === 'ArrowDown') delta = 1;
    }
    if (delta !== 0) {
      e.preventDefault();
      tryMove(selectedCarId, delta);
    }
  }

  function draw() {
    const won = isSolved(board);
    const cellSize = Math.min(56, Math.floor((window.innerWidth - 120) / 7));

    // Level selector buttons
    let levelBtns = '';
    for (let i = 0; i < LEVELS.length; i++) {
      const active = i === levelIndex;
      const bg = active ? '#ef4444' : '#374151';
      const color = active ? '#fff' : '#aaa';
      levelBtns += '<button class="rh-level-btn" data-level="' + i + '" style="width:32px;height:32px;background:' + bg + ';color:' + color + ';border:none;border-radius:6px;cursor:pointer;font-size:0.85rem;font-weight:bold;">' + (i + 1) + '</button>';
    }

    // Build grid with cars
    let gridHtml = '<div class="rh-grid-wrap" style="position:relative;display:inline-block;">';
    gridHtml += '<div class="rh-grid" style="display:grid;grid-template-columns:repeat(6,' + cellSize + 'px);grid-template-rows:repeat(6,' + cellSize + 'px);gap:2px;background:#1e293b;padding:4px;border-radius:8px;border:2px solid #334155;">';

    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        gridHtml += '<div style="width:' + cellSize + 'px;height:' + cellSize + 'px;background:#0f172a;border-radius:4px;"></div>';
      }
    }
    gridHtml += '</div>';

    // Exit marker — bright gap on right edge of row 2
    const exitTop = 4 + 2 * (cellSize + 2);
    gridHtml += '<div style="position:absolute;right:-4px;top:' + exitTop + 'px;width:8px;height:' + cellSize + 'px;background:#ef4444;border-radius:0 4px 4px 0;box-shadow:0 0 12px #ef4444;" aria-label="exit"></div>';
    gridHtml += '<div style="position:absolute;right:-36px;top:' + exitTop + 'px;height:' + cellSize + 'px;display:flex;align-items:center;font-size:24px;color:#ef4444;font-weight:bold;">EXIT</div>';

    // Car overlays
    const drawn = new Set();
    for (const car of board.cars) {
      if (drawn.has(car.id)) continue;
      drawn.add(car.id);

      const colorIdx = car.isTarget ? 0 : ((car.id % (CAR_COLORS.length - 1)) + 1);
      const bg = CAR_COLORS[colorIdx];
      const isSelected = car.id === selectedCarId;
      const border = isSelected ? '3px solid #fff' : '2px solid ' + bg;
      const shadow = isSelected ? 'box-shadow:0 0 8px 2px rgba(255,255,255,0.4);' : '';

      const w = car.dir === 'h' ? (car.len * cellSize + (car.len - 1) * 2) : cellSize;
      const h = car.dir === 'v' ? (car.len * cellSize + (car.len - 1) * 2) : cellSize;
      const left = 4 + car.col * (cellSize + 2);
      const top = 4 + car.row * (cellSize + 2);

      const label = car.isTarget ? '\uD83D\uDE97' : '';
      const fontSize = Math.floor(cellSize * 0.5);

      gridHtml += '<div class="rh-car" data-car="' + car.id + '" style="position:absolute;left:' + left + 'px;top:' + top + 'px;width:' + w + 'px;height:' + h + 'px;background:' + bg + ';border:' + border + ';' + shadow + 'border-radius:6px;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:' + fontSize + 'px;user-select:none;transition:left 0.15s,top 0.15s;" aria-label="car ' + car.id + (car.isTarget ? ' target' : '') + '">' + label + '</div>';
    }

    gridHtml += '</div>';

    // Navigation buttons
    const prevDisabled = levelIndex <= 0;
    const nextDisabled = levelIndex >= LEVELS.length - 1;

    // All content below is developer-controlled strings, no user input.
    container.innerHTML = '<div class="rh-wrap" style="display:flex;flex-direction:column;align-items:center;gap:14px;padding:16px;">'
      + '<p style="margin:0;text-align:center;color:#ccc;font-size:0.95rem;">Slide the cars to get the red car to the exit \u2192</p>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">' + levelBtns + '</div>'
      + '<div style="display:flex;gap:24px;font-size:0.9rem;color:#aaa;">'
      + '<span>Level <strong style="color:#fff;">' + (levelIndex + 1) + '</strong></span>'
      + '<span>Moves <strong style="color:#fff;">' + moves + '</strong></span>'
      + '</div>'
      + (selectedCarId >= 0 && !won ? '<div style="font-size:0.85rem;color:#aaa;">Use arrow keys to slide the selected car</div>' : '')
      + '<div style="position:relative;display:inline-block;">'
      + gridHtml
      + (won ? '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(0,0,0,0.6);border-radius:12px;z-index:10;pointer-events:none;"><div style="font-size:4rem;">🎉</div><div style="font-size:1.4rem;color:#fff;font-weight:bold;margin-top:8px;">Escaped in ' + moves + ' moves!</div></div>' : '')
      + '</div>'
      + '<div style="display:flex;gap:12px;">'
      + '<button id="rh-prev"' + (prevDisabled ? ' disabled' : '') + ' style="padding:8px 16px;background:' + (prevDisabled ? '#1f2937' : '#374151') + ';color:' + (prevDisabled ? '#555' : '#fff') + ';border:none;border-radius:8px;cursor:' + (prevDisabled ? 'default' : 'pointer') + ';font-size:0.9rem;">Prev</button>'
      + '<button id="rh-reset" style="padding:8px 16px;background:#374151;color:#fff;border:none;border-radius:8px;cursor:pointer;font-size:0.9rem;">Reset</button>'
      + '<button id="rh-next"' + (nextDisabled ? ' disabled' : '') + ' style="padding:8px 16px;background:' + (nextDisabled ? '#1f2937' : '#ef4444') + ';color:' + (nextDisabled ? '#555' : '#fff') + ';border:none;border-radius:8px;cursor:' + (nextDisabled ? 'default' : 'pointer') + ';font-size:0.9rem;font-weight:bold;">Next</button>'
      + '</div>'
      + '</div>';

    // Event listeners
    container.querySelector('#rh-reset').addEventListener('click', () => setupLevel(levelIndex));
    if (!prevDisabled) {
      container.querySelector('#rh-prev').addEventListener('click', () => setupLevel(levelIndex - 1));
    }
    if (!nextDisabled) {
      container.querySelector('#rh-next').addEventListener('click', () => setupLevel(levelIndex + 1));
    }

    container.querySelectorAll('.rh-level-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        setupLevel(parseInt(btn.dataset.level));
      });
    });

    container.querySelectorAll('.rh-car').forEach(el => {
      el.addEventListener('click', () => {
        const id = parseInt(el.dataset.car);
        if (won) return;
        selectedCarId = selectedCarId === id ? -1 : id;
        draw();
      });
    });

    // Click on grid background to move selected car toward click
    container.querySelector('.rh-grid-wrap').addEventListener('click', (e) => {
      if (selectedCarId < 0 || won) return;
      if (e.target.classList.contains('rh-car')) return;
      const rect = container.querySelector('.rh-grid').getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const clickCol = Math.floor(x / (cellSize + 2));
      const clickRow = Math.floor(y / (cellSize + 2));

      const car = board.cars.find(c => c.id === selectedCarId);
      if (!car) return;

      if (car.dir === 'h') {
        if (clickRow === car.row) {
          if (clickCol < car.col) tryMove(car.id, -1);
          else if (clickCol >= car.col + car.len) tryMove(car.id, 1);
        }
      } else {
        if (clickCol === car.col) {
          if (clickRow < car.row) tryMove(car.id, -1);
          else if (clickRow >= car.row + car.len) tryMove(car.id, 1);
        }
      }
    });

    // Keyboard handler
    document.removeEventListener('keydown', handleKey);
    document.addEventListener('keydown', handleKey);
  }

  setupLevel(0);
}
