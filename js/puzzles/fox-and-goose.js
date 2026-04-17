export const meta = {
  id: 'fox-and-goose',
  title: 'Fox and Goose',
  difficulty: 3,
  type: 'game',
  description: 'The fox hunts, the goose runs — who will outsmart whom?',
  icon: '🦊',
  color: '#14b8a6',
};

// --- Board definition ---
//
//        1  2  3          (row 0: cols 2-4)
//        4  5  6          (row 1: cols 2-4)
//  7  8  9 10 11 12 13    (row 2: cols 0-6)
// 14 15 16 17 18 19 20    (row 3: cols 0-6)
// 21 22 23 24 25 26 27    (row 4: cols 0-6)
//       28 29 30          (row 5: cols 2-4)
//       31 32 33          (row 6: cols 2-4)
//
// Orthogonal connections only.

// Map each node to its (row, col) for adjacency computation.
const NODE_POS = {
  1: [0,2],  2: [0,3],  3: [0,4],
  4: [1,2],  5: [1,3],  6: [1,4],
  7: [2,0],  8: [2,1],  9: [2,2], 10: [2,3], 11: [2,4], 12: [2,5], 13: [2,6],
  14: [3,0], 15: [3,1], 16: [3,2], 17: [3,3], 18: [3,4], 19: [3,5], 20: [3,6],
  21: [4,0], 22: [4,1], 23: [4,2], 24: [4,3], 25: [4,4], 26: [4,5], 27: [4,6],
  28: [5,2], 29: [5,3], 30: [5,4],
  31: [6,2], 32: [6,3], 33: [6,4],
};

// Build adjacency map from positions. Two nodes are adjacent if they differ by exactly 1
// in one coordinate and 0 in the other (orthogonal neighbors on the cross-shaped grid).
function buildBoard() {
  const adj = {};
  const entries = Object.entries(NODE_POS);
  for (const [id] of entries) {
    adj[Number(id)] = [];
  }
  for (let i = 0; i < entries.length; i++) {
    const [idA, [rA, cA]] = entries[i];
    for (let j = i + 1; j < entries.length; j++) {
      const [idB, [rB, cB]] = entries[j];
      const dr = Math.abs(rA - rB);
      const dc = Math.abs(cA - cB);
      if ((dr === 1 && dc === 0) || (dr === 0 && dc === 1)) {
        adj[Number(idA)].push(Number(idB));
        adj[Number(idB)].push(Number(idA));
      }
    }
  }
  // Sort neighbor lists for consistent output
  for (const id of Object.keys(adj)) {
    adj[Number(id)].sort((a, b) => a - b);
  }
  return adj;
}

export const BOARD = buildBoard();

const TOP_ROW = [1, 2, 3];

// --- Pure logic ---

export function createState() {
  return { fox: 5, goose: 29, turn: 'goose' };
}

/**
 * Returns valid target nodes for the current player's piece.
 * Goose cannot move onto fox. Fox CAN move onto goose (capture).
 */
export function getValidMoves(state) {
  const piece = state.turn === 'goose' ? state.goose : state.fox;
  const other = state.turn === 'goose' ? state.fox : state.goose;
  const neighbors = BOARD[piece];
  if (state.turn === 'goose') {
    // Goose cannot move onto fox
    return neighbors.filter(n => n !== other);
  }
  // Fox can move anywhere adjacent, including onto goose (capture)
  return neighbors.slice();
}

/** Move current player's piece to target node. Returns new state. */
export function applyMove(state, target) {
  if (state.turn === 'goose') {
    return { fox: state.fox, goose: target, turn: 'fox' };
  }
  return { fox: target, goose: state.goose, turn: 'goose' };
}

/**
 * Check if the game is over.
 * Fox wins if fox === goose (captured).
 * Goose wins if goose is in the top row [1,2,3].
 * Also over if current player has no valid moves (other player wins).
 */
export function checkGameOver(state) {
  // Fox captures goose
  if (state.fox === state.goose) {
    return { over: true, winner: 'fox' };
  }
  // Goose reached top row
  if (TOP_ROW.includes(state.goose)) {
    return { over: true, winner: 'goose' };
  }
  // No valid moves for current player
  const moves = getValidMoves(state);
  if (moves.length === 0) {
    const winner = state.turn === 'goose' ? 'fox' : 'goose';
    return { over: true, winner };
  }
  return { over: false, winner: null };
}

// --- AI: custom minimax with cycle detection ---

const aiCache = new Map();

function stateKey(state) {
  return `${state.fox},${state.goose},${state.turn}`;
}

/**
 * Minimax with memoization and cycle detection via visited set.
 * Fox is maximizer (wants +1), goose is minimizer (wants -1).
 * Cycles evaluate as 0 (draw).
 */
function minimax(state, path, depth) {
  const key = stateKey(state);

  if (aiCache.has(key)) return aiCache.get(key);

  // Cycle: already seen this state on the current search path
  if (path.has(key)) return { score: 0, move: null };

  // Depth limit as a safety net
  if (depth >= 80) return { score: 0, move: null };

  const gameResult = checkGameOver(state);
  if (gameResult.over) {
    const score = gameResult.winner === 'fox' ? 1 : -1;
    const result = { score, move: null };
    aiCache.set(key, result);
    return result;
  }

  path.add(key);

  const moves = getValidMoves(state);
  const isMax = state.turn === 'fox';
  let best = isMax
    ? { score: -Infinity, move: null }
    : { score: +Infinity, move: null };

  for (const move of moves) {
    const next = applyMove(state, move);
    const { score } = minimax(next, path, depth + 1);
    if (isMax ? score > best.score : score < best.score) {
      best = { score, move };
    }
    // Alpha-beta style early exit
    if (isMax && score === 1) break;
    if (!isMax && score === -1) break;
  }

  path.delete(key);
  aiCache.set(key, best);
  return best;
}

/** Precompute on first use. */
let precomputed = false;
function ensurePrecomputed() {
  if (precomputed) return;
  minimax(createState(), new Set(), 0);
  precomputed = true;
}

/** Returns the best move (target node) for the AI. */
function aiBestMove(state) {
  ensurePrecomputed();
  return minimax(state, new Set(), 0).move;
}

/** Returns a random valid move. */
function aiRandomMove(state) {
  const moves = getValidMoves(state);
  return moves[Math.floor(Math.random() * moves.length)];
}

// --- UI ---

// Layout: which nodes appear on which row, with column positions for visual placement.
// null entries represent empty cells in the grid.
const GRID_ROWS = [
  [null, null, 1, 2, 3, null, null],
  [null, null, 4, 5, 6, null, null],
  [7, 8, 9, 10, 11, 12, 13],
  [14, 15, 16, 17, 18, 19, 20],
  [21, 22, 23, 24, 25, 26, 27],
  [null, null, 28, 29, 30, null, null],
  [null, null, 31, 32, 33, null, null],
];

export function render(container) {
  let playerRole = null; // 'fox' or 'goose'
  let state = null;
  let gameOver = false;
  let winner = null;
  let thinking = false;
  let validMoves = [];
  let difficulty = 'perfect'; // 'perfect' | 'beatable'
  let lastComputerMove = null; // { piece: 'fox'|'goose', to: node } — shown briefly

  function getAiMove() {
    if (difficulty === 'beatable' && Math.random() < 0.35) {
      return aiRandomMove(state);
    }
    return aiBestMove(state);
  }

  function startGame(role) {
    playerRole = role;
    state = createState();
    gameOver = false;
    winner = null;
    thinking = false;
    validMoves = [];
    lastComputerMove = null;

    // If player is fox, AI (goose) moves first
    if (playerRole === 'fox') {
      thinking = true;
      draw();
      setTimeout(doAiTurn, 600);
    } else {
      validMoves = getValidMoves(state);
      draw();
    }
  }

  function doAiTurn() {
    const move = getAiMove();
    const aiPiece = state.turn; // 'fox' or 'goose' — whichever is AI's
    state = applyMove(state, move);
    thinking = false;
    lastComputerMove = { piece: aiPiece, to: move };

    const result = checkGameOver(state);
    if (result.over) {
      gameOver = true;
      winner = result.winner;
      validMoves = [];
      lastComputerMove = null;
      draw();
      return;
    }

    draw();

    // Show the move message for 1 second, then switch to player's turn
    setTimeout(() => {
      lastComputerMove = null;
      validMoves = getValidMoves(state);
      draw();
    }, 1000);
  }

  function handleNodeClick(node) {
    if (gameOver || thinking || lastComputerMove !== null) return;
    if (!validMoves.includes(node)) return;

    state = applyMove(state, node);
    validMoves = [];

    const result = checkGameOver(state);
    if (result.over) {
      gameOver = true;
      winner = result.winner;
      draw();
      return;
    }

    thinking = true;
    draw();
    setTimeout(doAiTurn, 600);
  }

  function draw() {
    const root = document.createElement('div');

    // Title
    const title = document.createElement('div');
    title.className = 'puzzle-title';
    title.textContent = 'Fox and Goose 🦊';
    root.appendChild(title);

    // Instructions
    const instr = document.createElement('p');
    instr.className = 'puzzle-instructions';
    if (!playerRole) {
      instr.textContent =
        'Fox and Goose is a classic chase game on a cross-shaped board. '
        + 'The goose tries to reach the top row to escape. '
        + 'The fox tries to catch the goose by landing on it. '
        + 'Choose your side!';
    } else if (playerRole === 'goose') {
      instr.textContent =
        'You are the goose. Reach the top row (marked with a dashed border) to win! '
        + 'Avoid the fox — if it lands on you, you lose.';
    } else {
      instr.textContent =
        'You are the fox. Catch the goose by landing on it! '
        + 'Don\'t let the goose reach the top row.';
    }
    root.appendChild(instr);

    // Difficulty toggle (always visible)
    const diffRow = document.createElement('div');
    diffRow.style.cssText = 'display:flex;gap:6px;justify-content:center;margin-bottom:0.75rem;';
    for (const d of ['perfect', 'beatable']) {
      const btn = document.createElement('button');
      btn.className = 'btn ' + (difficulty === d ? 'btn-primary' : 'btn-secondary');
      btn.style.cssText = '--card-color:#6366f1;padding:6px 14px;font-size:0.85rem;';
      btn.textContent = d === 'perfect' ? '🤖 Perfect' : '😅 Beatable';
      btn.addEventListener('click', () => {
        if (difficulty !== d) {
          difficulty = d;
          // Reset back to role chooser
          playerRole = null;
          state = null;
          gameOver = false;
          winner = null;
          thinking = false;
          validMoves = [];
          lastComputerMove = null;
          draw();
        }
      });
      diffRow.appendChild(btn);
    }
    root.appendChild(diffRow);

    if (!playerRole) {
      // Role chooser
      const chooser = document.createElement('div');
      chooser.className = 'btn-group';

      const gooseBtn = document.createElement('button');
      gooseBtn.className = 'btn btn-secondary';
      gooseBtn.textContent = 'Play as 🪿 Goose';
      gooseBtn.style.fontSize = '1.1rem';
      gooseBtn.addEventListener('click', () => startGame('goose'));
      chooser.appendChild(gooseBtn);

      const foxBtn = document.createElement('button');
      foxBtn.className = 'btn btn-secondary';
      foxBtn.textContent = 'Play as 🦊 Fox';
      foxBtn.style.fontSize = '1.1rem';
      foxBtn.addEventListener('click', () => startGame('fox'));
      chooser.appendChild(foxBtn);

      root.appendChild(chooser);
      container.replaceChildren(root);
      return;
    }

    // Status
    const status = document.createElement('div');
    status.className = 'game-status';
    if (gameOver) {
      if (winner === playerRole) {
        status.textContent = 'You win! 🎉';
      } else {
        status.textContent = 'You lose! 🤖';
      }
    } else if (thinking) {
      status.textContent = '🤖 Thinking\u2026';
    } else if (lastComputerMove !== null) {
      const pieceEmoji = lastComputerMove.piece === 'fox' ? '🦊 Fox' : '🪿 Goose';
      status.textContent = `${pieceEmoji} moved to square ${lastComputerMove.to}`;
    } else {
      const piece = state.turn === 'goose' ? '🪿' : '🦊';
      status.textContent = `Your turn ${piece}`;
    }
    root.appendChild(status);

    // Board grid
    const board = document.createElement('div');
    board.style.display = 'inline-block';
    board.style.margin = '0.75rem 0';

    for (const row of GRID_ROWS) {
      const rowDiv = document.createElement('div');
      rowDiv.style.display = 'flex';
      rowDiv.style.justifyContent = 'center';

      for (const node of row) {
        const cell = document.createElement('div');
        cell.style.width = '46px';
        cell.style.height = '46px';
        cell.style.display = 'flex';
        cell.style.alignItems = 'center';
        cell.style.justifyContent = 'center';
        cell.style.margin = '1px';
        cell.style.borderRadius = '6px';
        cell.style.fontSize = '1.3rem';
        cell.style.transition = 'background 0.1s';
        cell.style.userSelect = 'none';

        if (node === null) {
          // Empty space in the cross shape
          cell.style.visibility = 'hidden';
        } else {
          cell.style.border = '1px solid #ccc';
          cell.style.background = '#fff';
          cell.style.cursor = 'default';

          // Highlight top row as goal
          if (TOP_ROW.includes(node)) {
            cell.style.border = '2px dashed #14b8a6';
          }

          // Highlight the square the computer just moved to
          if (lastComputerMove !== null && lastComputerMove.to === node) {
            cell.style.background = '#fef08a';
          }

          // Place pieces
          if (state.fox === node && state.goose === node) {
            // Fox caught goose (game over state)
            cell.textContent = '🦊';
            cell.style.background = '#fee2e2';
          } else if (state.fox === node) {
            cell.textContent = '🦊';
            cell.style.background = '#fef3c7';
          } else if (state.goose === node) {
            cell.textContent = '🪿';
            cell.style.background = '#ecfdf5';
          } else if (validMoves.includes(node)) {
            // Valid move target
            cell.style.background = '#dbeafe';
            cell.style.cursor = 'pointer';
            // Small dot to indicate valid move
            const dot = document.createElement('div');
            dot.style.width = '12px';
            dot.style.height = '12px';
            dot.style.borderRadius = '50%';
            dot.style.background = '#93c5fd';
            cell.appendChild(dot);

            cell.addEventListener('click', () => handleNodeClick(node));
          } else {
            // Empty node: small grey dot
            const dot = document.createElement('div');
            dot.style.width = '8px';
            dot.style.height = '8px';
            dot.style.borderRadius = '50%';
            dot.style.background = '#d1d5db';
            cell.appendChild(dot);
          }
        }

        rowDiv.appendChild(cell);
      }

      board.appendChild(rowDiv);
    }
    root.appendChild(board);

    // New Game button
    const btnGroup = document.createElement('div');
    btnGroup.className = 'btn-group';
    const newBtn = document.createElement('button');
    newBtn.className = 'btn btn-primary';
    newBtn.textContent = 'New Game';
    newBtn.addEventListener('click', () => {
      playerRole = null;
      state = null;
      gameOver = false;
      winner = null;
      thinking = false;
      validMoves = [];
      lastComputerMove = null;
      draw();
    });
    btnGroup.appendChild(newBtn);
    root.appendChild(btnGroup);

    container.replaceChildren(root);
  }

  draw();
}
