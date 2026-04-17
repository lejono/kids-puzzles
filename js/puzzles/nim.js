export const meta = {
  id: 'nim',
  title: 'Nim',
  difficulty: 3,
  type: 'game',
  description: 'Take stones, but beware — whoever takes the last one wins',
  icon: '💎',
  color: '#3b82f6',
};

// --- Pure logic ---

export const CONFIGS = [
  { name: 'Classic',     rows: [1, 3, 5] },
  { name: 'Big Classic', rows: [1, 3, 5, 7] },
  { name: 'Tricky',      rows: [2, 5, 7] },
  { name: 'Challenge',   rows: [3, 4, 5, 6] },
];

/** XOR of all row values */
export function nimSum(rows) {
  return rows.reduce((acc, r) => acc ^ r, 0);
}

/** All possible { row, take } moves */
export function getValidMoves(rows) {
  const moves = [];
  for (let r = 0; r < rows.length; r++) {
    for (let t = 1; t <= rows[r]; t++) {
      moves.push({ row: r, take: t });
    }
  }
  return moves;
}

/** Returns new rows array with stones removed — does not mutate */
export function applyMove(rows, { row, take }) {
  return rows.map((v, i) => (i === row ? v - take : v));
}

/** True when all rows are empty */
export function isGameOver(rows) {
  return rows.every((r) => r === 0);
}

/**
 * Best move using XOR (nim-sum) strategy.
 * If already in a losing position (nim-sum = 0), take 1 from first non-empty row.
 */
export function bestMove(rows) {
  const ns = nimSum(rows);

  if (ns !== 0) {
    // Find a move that makes nim-sum 0
    for (let r = 0; r < rows.length; r++) {
      const target = rows[r] ^ ns;
      if (target < rows[r]) {
        return { row: r, take: rows[r] - target };
      }
    }
  }

  // Losing position — take 1 from first non-empty row
  for (let r = 0; r < rows.length; r++) {
    if (rows[r] > 0) {
      return { row: r, take: 1 };
    }
  }

  // Should never reach here if game is not over
  return { row: 0, take: 0 };
}

/** Random valid move for beatable mode */
function randomMove(rows) {
  const moves = getValidMoves(rows);
  return moves[Math.floor(Math.random() * moves.length)];
}

// --- UI ---

export function render(container) {
  let rows = [...CONFIGS[0].rows];
  let selectedConfig = 0;
  let selectedRow = null;
  let gameOver = false;
  let playerTurn = true;
  let thinking = false;
  let difficulty = 'perfect'; // 'perfect' | 'beatable'
  let lastComputerMove = null; // { row, take } — shown briefly after AI moves
  let highlightRow = null;    // row index to flash after AI move

  function getAiMove() {
    if (difficulty === 'beatable' && Math.random() < 0.35) {
      return randomMove(rows);
    }
    return bestMove(rows);
  }

  function draw() {
    const root = document.createElement('div');

    // Title
    const title = document.createElement('div');
    title.className = 'puzzle-title';
    title.textContent = 'Nim 💎';
    root.appendChild(title);

    // Instructions
    const instructions = document.createElement('p');
    instructions.className = 'puzzle-instructions';
    instructions.textContent =
      'Take any number of gems from a single row. Whoever takes the last gem wins!';
    root.appendChild(instructions);

    // "vs computer" line
    const vsLine = document.createElement('p');
    vsLine.style.cssText = 'text-align:center;font-size:0.9rem;color:#555;margin:0 0 0.75rem;';
    vsLine.textContent = "You're playing against the computer. Take turns removing gems.";
    root.appendChild(vsLine);

    // Config selector
    const configGroup = document.createElement('div');
    configGroup.className = 'btn-group';
    configGroup.style.marginTop = '0';
    configGroup.style.marginBottom = '0.5rem';
    CONFIGS.forEach((cfg, i) => {
      const btn = document.createElement('button');
      btn.className = 'btn ' + (i === selectedConfig ? 'btn-primary' : 'btn-secondary');
      btn.textContent = cfg.name;
      btn.addEventListener('click', () => {
        selectedConfig = i;
        rows = [...CONFIGS[i].rows];
        selectedRow = null;
        gameOver = false;
        playerTurn = true;
        thinking = false;
        lastComputerMove = null;
        highlightRow = null;
        redraw();
      });
      configGroup.appendChild(btn);
    });
    root.appendChild(configGroup);

    // Difficulty toggle
    const diffRow = document.createElement('div');
    diffRow.style.cssText = 'display:flex;gap:6px;justify-content:center;margin-bottom:1rem;';
    for (const d of ['perfect', 'beatable']) {
      const btn = document.createElement('button');
      btn.className = 'btn ' + (difficulty === d ? 'btn-primary' : 'btn-secondary');
      btn.style.cssText = '--card-color:#6366f1;padding:6px 14px;font-size:0.85rem;';
      btn.textContent = d === 'perfect' ? '🤖 Perfect' : '😅 Beatable';
      btn.addEventListener('click', () => {
        difficulty = d;
        rows = [...CONFIGS[selectedConfig].rows];
        selectedRow = null;
        gameOver = false;
        playerTurn = true;
        thinking = false;
        lastComputerMove = null;
        highlightRow = null;
        redraw();
      });
      diffRow.appendChild(btn);
    }
    root.appendChild(diffRow);

    // Status
    const status = document.createElement('div');
    status.className = 'game-status';
    if (gameOver) {
      status.textContent = playerTurn ? 'You win! 🎉' : 'Computer wins! 🤖';
    } else if (thinking) {
      status.textContent = '🤖 Computer is thinking...';
    } else if (lastComputerMove !== null) {
      status.textContent =
        `Computer took ${lastComputerMove.take} from row ${lastComputerMove.row + 1}`;
    } else {
      status.textContent = 'Your turn';
    }
    root.appendChild(status);

    // Gem rows
    const rowsContainer = document.createElement('div');
    rows.forEach((count, ri) => {
      const rowEl = document.createElement('div');
      rowEl.style.display = 'flex';
      rowEl.style.alignItems = 'center';
      rowEl.style.gap = '4px';
      rowEl.style.padding = '6px 8px';
      rowEl.style.margin = '4px 0';
      rowEl.style.borderRadius = '8px';
      rowEl.style.minHeight = '2.4rem';
      rowEl.style.transition = 'background 0.2s';

      const clickable = count > 0 && !gameOver && playerTurn && !thinking && lastComputerMove === null;
      if (highlightRow === ri) {
        rowEl.style.background = '#fef08a'; // yellow flash for computer's row
      } else if (selectedRow === ri) {
        rowEl.style.background = '#dbeafe';
      }
      if (clickable) {
        rowEl.style.cursor = 'pointer';
        rowEl.addEventListener('click', () => {
          selectedRow = selectedRow === ri ? null : ri;
          redraw();
        });
      }

      const label = document.createElement('span');
      label.style.width = '1.5rem';
      label.style.color = '#888';
      label.style.fontSize = '0.85rem';
      label.textContent = (ri + 1) + '.';
      rowEl.appendChild(label);

      const gems = document.createElement('span');
      gems.style.fontSize = '1.5rem';
      gems.style.letterSpacing = '2px';
      gems.textContent = '💎'.repeat(count);
      rowEl.appendChild(gems);

      rowsContainer.appendChild(rowEl);
    });
    root.appendChild(rowsContainer);

    // Take-count buttons (only when a row is selected and it's the player's turn)
    if (selectedRow !== null && !gameOver && playerTurn && !thinking && lastComputerMove === null) {
      const takeSection = document.createElement('div');
      takeSection.style.marginTop = '0.75rem';

      const label = document.createElement('span');
      label.style.fontSize = '0.9rem';
      label.style.color = '#666';
      label.textContent = 'How many to take from row ' + (selectedRow + 1) + '?';
      takeSection.appendChild(label);

      const btnGroup = document.createElement('div');
      btnGroup.className = 'btn-group';
      const max = rows[selectedRow];
      for (let n = 1; n <= max; n++) {
        const btn = document.createElement('button');
        btn.className = 'btn btn-secondary';
        btn.textContent = String(n);
        const capturedN = n;
        btn.addEventListener('click', () => {
          const capturedRow = selectedRow;
          rows = applyMove(rows, { row: capturedRow, take: capturedN });
          selectedRow = null;

          if (isGameOver(rows)) {
            gameOver = true;
            playerTurn = true; // player took last stone — player wins
            redraw();
            return;
          }

          // AI turn — show thinking state first
          playerTurn = false;
          thinking = true;
          lastComputerMove = null;
          highlightRow = null;
          redraw();

          setTimeout(() => {
            const move = getAiMove();

            // Show highlight on the row the computer is taking from
            highlightRow = move.row;
            thinking = false;
            lastComputerMove = move;
            rows = applyMove(rows, move);

            if (isGameOver(rows)) {
              gameOver = true;
              playerTurn = false; // AI took last stone — AI wins
              highlightRow = null;
              lastComputerMove = null;
              redraw();
              return;
            }

            redraw();

            // After 1.5 s, clear the "Computer took…" message and restore player's turn
            setTimeout(() => {
              playerTurn = true;
              lastComputerMove = null;
              highlightRow = null;
              redraw();
            }, 1500);
          }, 700);
        });
        btnGroup.appendChild(btn);
      }
      takeSection.appendChild(btnGroup);
      root.appendChild(takeSection);
    }

    // New Game button
    const newGameGroup = document.createElement('div');
    newGameGroup.className = 'btn-group';
    newGameGroup.style.marginTop = '1.25rem';
    const newGameBtn = document.createElement('button');
    newGameBtn.className = 'btn btn-primary';
    newGameBtn.textContent = 'New Game';
    newGameBtn.addEventListener('click', () => {
      rows = [...CONFIGS[selectedConfig].rows];
      selectedRow = null;
      gameOver = false;
      playerTurn = true;
      thinking = false;
      lastComputerMove = null;
      highlightRow = null;
      redraw();
    });
    newGameGroup.appendChild(newGameBtn);
    root.appendChild(newGameGroup);

    container.replaceChildren(root);
  }

  function redraw() {
    draw();
  }

  draw();
}
