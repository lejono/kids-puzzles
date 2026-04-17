import { createSolver } from '../lib/solver.js';

export const meta = {
  id: 'circle-of-pennies',
  title: 'Circle of Pennies',
  difficulty: 2,
  type: 'game',
  description: 'Take coins from the circle — whoever takes the last one wins',
  icon: '🪙',
  color: '#8b5cf6',
};

// --- Pure logic ---

/** Create initial state: n coins in a circle, player 0 goes first. */
export function createState(n) {
  return { coins: Array(n).fill(true), turn: 0 };
}

/**
 * Return all valid moves.
 * A move is an array of coin indices to remove (1 or 2 coins).
 * Single: [i] — coin i is present.
 * Pair:   [i, j] — both present and adjacent with no gap between them.
 *
 * Adjacency in a circle: i and (i+1)%n are adjacent only if there is no
 * removed coin creating a "gap" — but since we're removing adjacent coins
 * in the ORIGINAL circle sense, the rule is simply that both coins exist
 * and their indices are consecutive in the circle (i and i+1 mod n).
 */
export function getValidMoves(state) {
  const { coins } = state;
  const n = coins.length;
  const moves = [];

  for (let i = 0; i < n; i++) {
    if (!coins[i]) continue;

    // Single coin removal
    moves.push([i]);

    // Pair removal: i and the next coin in the circle
    const j = (i + 1) % n;
    if (coins[j]) {
      moves.push([i, j]);
    }
  }

  return moves;
}

/** Apply a move (array of indices to remove). Returns new state. */
export function applyMove(state, move) {
  const newCoins = [...state.coins];
  for (const idx of move) {
    newCoins[idx] = false;
  }
  return { coins: newCoins, turn: 1 - state.turn };
}

/** True when all coins have been removed. */
export function isGameOver(state) {
  return state.coins.every((c) => !c);
}

// --- AI via minimax solver ---

/**
 * Build a solver for the given circle size n.
 * The game is acyclic (coins are only removed), so minimax with memoization
 * is correct.
 *
 * Player 0 is human (minimizer), Player 1 is AI (maximizer).
 * Score: +1 means AI wins (took the last coin), -1 means human wins.
 *
 * The player who takes the last coin wins, so whoever moves when only the
 * last coin(s) remain wins. At a terminal state (all coins gone), the
 * player whose turn it is LOST (they had no coins to take — but actually
 * terminal means the previous player took the last coin). We evaluate at
 * terminal: the player who just moved (1 - state.turn) took the last coin.
 */
function buildSolver() {
  return createSolver({
    getKey(state) {
      // Encode coins as a binary string + turn
      return state.coins.map((c) => (c ? '1' : '0')).join('') + state.turn;
    },
    getMoves: getValidMoves,
    applyMove,
    isTerminal: isGameOver,
    evaluate(state) {
      // Terminal: all coins removed. The player who just moved took the last coin.
      // state.turn is the NEXT player (who has no move). So the previous player
      // (1 - state.turn) took the last coin and wins.
      const winner = 1 - state.turn;
      return winner === 1 ? 1 : -1; // AI=player1 wins → +1
    },
  });
}

// Cache solvers by circle size
const solverCache = new Map();

function getSolver(n) {
  if (!solverCache.has(n)) {
    solverCache.set(n, buildSolver());
  }
  return solverCache.get(n);
}

/** Return the AI's best move. AI is player 1 (maximizer). */
export function aiMove(state, beatable = false) {
  // In beatable mode, pick a random valid move ~35% of the time
  if (beatable && Math.random() < 0.35) {
    const moves = getValidMoves(state);
    return moves[Math.floor(Math.random() * moves.length)];
  }

  const solver = getSolver(state.coins.length);
  // AI is player 1 = maximizer
  const move = solver.bestMove(state, state.turn === 1);
  // If solver returns null (shouldn't happen in non-terminal states), fall back
  if (!move) {
    const moves = getValidMoves(state);
    return moves[0];
  }
  return move;
}

// --- UI ---

export function render(container) {
  const SIZES = [6, 8, 10, 12];
  let selectedSize = 6;
  let state = createState(selectedSize);
  let selected = []; // indices of coins selected by player
  let gameOver = false;
  let winner = null; // 0 = human, 1 = AI
  let thinking = false;
  let computerGoesFirst = false; // toggle: false = human first, true = computer first
  let beatable = false; // difficulty: false = perfect AI, true = beatable AI
  let lastComputerMove = null; // { count } to briefly display

  function draw() {
    const root = document.createElement('div');

    // Title
    const title = document.createElement('div');
    title.className = 'puzzle-title';
    title.textContent = 'Circle of Pennies 🪙';
    root.appendChild(title);

    // Instructions
    const instructions = document.createElement('p');
    instructions.className = 'puzzle-instructions';
    instructions.textContent =
      'Take 1 or 2 coins per turn. If you take 2, they must be right next to each other with no gaps between them. Whoever takes the last coin wins!';
    root.appendChild(instructions);

    // Size selector
    const sizeGroup = document.createElement('div');
    sizeGroup.className = 'btn-group';
    sizeGroup.style.marginBottom = '0.5rem';
    for (const sz of SIZES) {
      const btn = document.createElement('button');
      btn.className = 'btn ' + (sz === selectedSize ? 'btn-primary' : 'btn-secondary');
      btn.textContent = sz + ' coins';
      btn.addEventListener('click', () => {
        selectedSize = sz;
        resetGame();
      });
      sizeGroup.appendChild(btn);
    }
    root.appendChild(sizeGroup);

    // Who goes first toggle
    const turnGroup = document.createElement('div');
    turnGroup.className = 'btn-group';
    turnGroup.style.marginBottom = '0.5rem';

    const humanFirstBtn = document.createElement('button');
    humanFirstBtn.className = 'btn ' + (!computerGoesFirst ? 'btn-primary' : 'btn-secondary');
    humanFirstBtn.textContent = 'You go first';
    humanFirstBtn.addEventListener('click', () => {
      if (computerGoesFirst) {
        computerGoesFirst = false;
        resetGame();
      }
    });
    turnGroup.appendChild(humanFirstBtn);

    const computerFirstBtn = document.createElement('button');
    computerFirstBtn.className = 'btn ' + (computerGoesFirst ? 'btn-primary' : 'btn-secondary');
    computerFirstBtn.textContent = 'Computer goes first';
    computerFirstBtn.addEventListener('click', () => {
      if (!computerGoesFirst) {
        computerGoesFirst = true;
        resetGame();
      }
    });
    turnGroup.appendChild(computerFirstBtn);

    root.appendChild(turnGroup);

    // Difficulty toggle
    const diffGroup = document.createElement('div');
    diffGroup.className = 'btn-group';
    diffGroup.style.marginBottom = '1rem';

    const perfectBtn = document.createElement('button');
    perfectBtn.className = 'btn ' + (!beatable ? 'btn-primary' : 'btn-secondary');
    perfectBtn.textContent = '🤖 Perfect';
    perfectBtn.addEventListener('click', () => {
      beatable = false;
      redraw();
    });
    diffGroup.appendChild(perfectBtn);

    const beatableBtn = document.createElement('button');
    beatableBtn.className = 'btn ' + (beatable ? 'btn-primary' : 'btn-secondary');
    beatableBtn.textContent = '😅 Beatable';
    beatableBtn.addEventListener('click', () => {
      beatable = true;
      redraw();
    });
    diffGroup.appendChild(beatableBtn);

    root.appendChild(diffGroup);

    // Status
    const status = document.createElement('div');
    status.className = 'game-status';
    if (gameOver) {
      status.textContent = winner === 0 ? 'You win! 🎉' : 'Computer wins! 🤖';
    } else if (thinking) {
      status.textContent = '🤖 Computer is thinking...';
    } else if (lastComputerMove !== null) {
      status.textContent = `Computer took ${lastComputerMove} coin${lastComputerMove === 1 ? '' : 's'}`;
    } else if (state.turn === 0) {
      if (selected.length === 0) {
        status.textContent = 'Your turn — tap a coin to select it';
      } else if (selected.length === 1) {
        status.textContent = 'Tap another adjacent coin or press Take!';
      } else {
        status.textContent = 'Press Take! to remove selected coins';
      }
    } else {
      status.textContent = 'Computer\'s turn…';
    }
    root.appendChild(status);

    // SVG: coins in a circle
    const svgSize = 260;
    const cx = svgSize / 2;
    const cy = svgSize / 2;
    const ringR = 95; // radius of coin ring
    const coinR = 18; // radius of each coin
    const n = state.coins.length;
    const svgNS = 'http://www.w3.org/2000/svg';

    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', String(svgSize));
    svg.setAttribute('height', String(svgSize));
    svg.style.display = 'block';
    svg.style.margin = '0 auto';

    for (let i = 0; i < n; i++) {
      const angle = (2 * Math.PI * i) / n - Math.PI / 2;
      const px = cx + ringR * Math.cos(angle);
      const py = cy + ringR * Math.sin(angle);
      const present = state.coins[i];
      const isSelected = selected.includes(i);

      // Coin circle
      const circle = document.createElementNS(svgNS, 'circle');
      circle.setAttribute('cx', String(px));
      circle.setAttribute('cy', String(py));
      circle.setAttribute('r', String(coinR));

      if (!present) {
        circle.setAttribute('fill', '#e5e7eb');
        circle.setAttribute('stroke', '#d1d5db');
        circle.setAttribute('stroke-width', '1.5');
        circle.setAttribute('opacity', '0.4');
      } else if (isSelected) {
        circle.setAttribute('fill', '#fbbf24');
        circle.setAttribute('stroke', '#d97706');
        circle.setAttribute('stroke-width', '3');
      } else {
        circle.setAttribute('fill', '#f59e0b');
        circle.setAttribute('stroke', '#92400e');
        circle.setAttribute('stroke-width', '2');
      }

      // Click handler: only for player's turn, non-removed coins
      const clickable = present && !gameOver && !thinking && state.turn === 0;
      if (clickable) {
        circle.style.cursor = 'pointer';
        const capturedI = i;
        circle.addEventListener('click', () => handleCoinClick(capturedI));
      }

      svg.appendChild(circle);

      // Coin label (penny symbol) for present coins
      if (present) {
        const text = document.createElementNS(svgNS, 'text');
        text.setAttribute('x', String(px));
        text.setAttribute('y', String(py + 5));
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('font-size', '14');
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('fill', isSelected ? '#92400e' : '#78350f');
        text.setAttribute('pointer-events', 'none');
        text.textContent = '¢';
        svg.appendChild(text);
      }
    }

    root.appendChild(svg);

    // Take button (only when coins selected and it's player's turn)
    if (selected.length > 0 && !gameOver && !thinking && state.turn === 0) {
      const takeGroup = document.createElement('div');
      takeGroup.className = 'btn-group';
      takeGroup.style.marginTop = '0.75rem';

      const takeBtn = document.createElement('button');
      takeBtn.className = 'btn btn-primary';
      takeBtn.textContent = 'Take!';
      takeBtn.addEventListener('click', handleTake);
      takeGroup.appendChild(takeBtn);

      const cancelBtn = document.createElement('button');
      cancelBtn.className = 'btn btn-secondary';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.addEventListener('click', () => {
        selected = [];
        redraw();
      });
      takeGroup.appendChild(cancelBtn);

      root.appendChild(takeGroup);
    }

    // New Game button
    const newGameGroup = document.createElement('div');
    newGameGroup.className = 'btn-group';
    newGameGroup.style.marginTop = '1.25rem';
    const newGameBtn = document.createElement('button');
    newGameBtn.className = 'btn btn-primary';
    newGameBtn.textContent = 'New Game';
    newGameBtn.addEventListener('click', resetGame);
    newGameGroup.appendChild(newGameBtn);
    root.appendChild(newGameGroup);

    container.replaceChildren(root);
  }

  function handleCoinClick(i) {
    if (selected.includes(i)) {
      // Deselect
      selected = selected.filter((x) => x !== i);
      redraw();
      return;
    }

    if (selected.length === 0) {
      selected = [i];
      redraw();
      return;
    }

    if (selected.length === 1) {
      const n = state.coins.length;
      const a = selected[0];
      // Check adjacency: a and i must be neighbors in the circle
      const isAdjacent = (i === (a + 1) % n) || (a === (i + 1) % n);
      if (isAdjacent) {
        selected = [a, i];
      } else {
        // Replace selection with just the new coin
        selected = [i];
      }
      redraw();
      return;
    }

    // Already have 2 selected — replace with new single selection
    selected = [i];
    redraw();
  }

  function handleTake() {
    if (selected.length === 0) return;

    // Validate: all selected coins must be present and adjacent if 2
    const n = state.coins.length;
    if (selected.length === 2) {
      const [a, b] = selected;
      const isAdjacent = (b === (a + 1) % n) || (a === (b + 1) % n);
      if (!isAdjacent) {
        selected = [];
        redraw();
        return;
      }
    }

    // Apply player move
    state = applyMove(state, selected);
    selected = [];

    if (isGameOver(state)) {
      gameOver = true;
      winner = 0; // player took last coin
      redraw();
      return;
    }

    // AI turn
    triggerAiTurn();
  }

  function triggerAiTurn() {
    thinking = true;
    lastComputerMove = null;
    redraw();

    setTimeout(() => {
      const move = aiMove(state, beatable);
      const moveCount = move.length;
      state = applyMove(state, move);
      thinking = false;
      lastComputerMove = moveCount;

      if (isGameOver(state)) {
        gameOver = true;
        winner = 1; // AI took last coin
        lastComputerMove = null;
        redraw();
        return;
      }

      redraw();

      // Clear the "Computer took N coin(s)" message after a short delay
      setTimeout(() => {
        lastComputerMove = null;
        redraw();
      }, 1200);
    }, 600);
  }

  function resetGame() {
    state = createState(selectedSize);
    selected = [];
    gameOver = false;
    winner = null;
    thinking = false;
    lastComputerMove = null;

    if (computerGoesFirst) {
      // Swap turns so AI (player 1) goes first by adjusting whose turn it is.
      // We keep the human as player 0, so instead we trigger AI immediately
      // but set state.turn to 1 so it's the AI's turn.
      state = { ...state, turn: 1 };
      triggerAiTurn();
    } else {
      redraw();
    }
  }

  function redraw() {
    draw();
  }

  draw();
}
