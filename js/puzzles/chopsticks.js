export const meta = {
  id: 'chopsticks',
  title: 'Chopsticks',
  difficulty: 2,
  type: 'game',
  description: 'The classic hand game — can you beat the computer?',
  icon: '✋',
  color: '#10b981',
};

// --- Pure logic (parameterized by mod) ---

export function createState() {
  return { hands: [[1, 1], [1, 1]], turn: 0 };
}

export function normalizeHands(pair) {
  return pair[0] <= pair[1] ? [pair[0], pair[1]] : [pair[1], pair[0]];
}

export function stateKey(state) {
  const h0 = normalizeHands(state.hands[0]);
  const h1 = normalizeHands(state.hands[1]);
  return `${h0[0]},${h0[1]}|${h1[0]},${h1[1]}|${state.turn}`;
}

export function getValidMoves(state, mod) {
  const me = state.turn;
  const opp = 1 - me;
  const myHands = state.hands[me];
  const oppHands = state.hands[opp];
  const moves = [];
  const maxFingers = mod - 1;

  if (myHands[0] === 0 && myHands[1] === 0) return moves;

  // Taps
  for (let f = 0; f < 2; f++) {
    if (myHands[f] === 0) continue;
    for (let t = 0; t < 2; t++) {
      if (oppHands[t] === 0) continue;
      moves.push({ type: 'tap', from: f, to: t });
    }
  }

  // Splits
  const total = myHands[0] + myHands[1];
  const currentNorm = normalizeHands(myHands);
  for (let a = 0; a <= Math.min(total, maxFingers); a++) {
    const b = total - a;
    if (b < 0 || b > maxFingers) continue;
    const norm = normalizeHands([a, b]);
    if (norm[0] === currentNorm[0] && norm[1] === currentNorm[1]) continue;
    if (a !== norm[0]) continue;
    moves.push({ type: 'split', hands: norm });
  }

  return moves;
}

export function applyMove(state, move, mod) {
  const me = state.turn;
  const opp = 1 - me;
  const newHands = [[...state.hands[0]], [...state.hands[1]]];

  if (move.type === 'tap') {
    const val = newHands[me][move.from] + newHands[opp][move.to];
    newHands[opp][move.to] = val >= mod ? 0 : val;
  } else {
    newHands[me] = [...move.hands];
  }

  newHands[0] = normalizeHands(newHands[0]);
  newHands[1] = normalizeHands(newHands[1]);

  return { hands: newHands, turn: opp };
}

export function isGameOver(state) {
  return (
    (state.hands[0][0] === 0 && state.hands[0][1] === 0) ||
    (state.hands[1][0] === 0 && state.hands[1][1] === 0)
  );
}

export function getWinner(state) {
  if (state.hands[0][0] === 0 && state.hands[0][1] === 0) return 1;
  if (state.hands[1][0] === 0 && state.hands[1][1] === 0) return 0;
  return null;
}

// --- AI: minimax with cycle detection, per-modulus cache ---

const caches = new Map(); // mod -> Map of stateKey -> {score, move}

function minimax(state, path, mod) {
  const key = stateKey(state);
  let cache = caches.get(mod);
  if (!cache) { cache = new Map(); caches.set(mod, cache); }

  if (cache.has(key)) return cache.get(key);
  if (path.has(key)) return { score: 0, move: null };

  if (isGameOver(state)) {
    const w = getWinner(state);
    const result = { score: w === 0 ? 1 : -1, move: null };
    cache.set(key, result);
    return result;
  }

  path.add(key);

  const moves = getValidMoves(state, mod);
  const isMax = state.turn === 0;
  let best = isMax
    ? { score: -Infinity, move: null }
    : { score: +Infinity, move: null };

  for (const move of moves) {
    const next = applyMove(state, move, mod);
    const { score } = minimax(next, path, mod);
    if (isMax ? score > best.score : score < best.score) {
      best = { score, move };
    }
  }

  path.delete(key);
  cache.set(key, best);
  return best;
}

const precomputed = new Set();
function ensurePrecomputed(mod) {
  if (precomputed.has(mod)) return;
  minimax(createState(), new Set(), mod);
  precomputed.add(mod);
}

function aiBestMove(state, mod) {
  ensurePrecomputed(mod);
  return minimax(state, new Set(), mod).move;
}

function aiRandomMove(state, mod) {
  const moves = getValidMoves(state, mod);
  return moves[Math.floor(Math.random() * moves.length)];
}

// --- UI ---

const HAND_EMOJI = ['', '☝️', '✌️', '🤟', '🖖', '🖐️', '🤙'];

function handLabel(value) {
  if (value === 0) return '✊';
  return HAND_EMOJI[value] || String(value);
}

const VARIANTS = [
  { mod: 5, label: '5 fingers' },
  { mod: 6, label: '6 fingers' },
  { mod: 7, label: '7 fingers' },
];

export function render(container) {
  let mod = 5;
  let difficulty = 'perfect'; // 'perfect' | 'beatable'
  let state = createState();
  let selectedHand = null;
  let gameOver = false;
  let winner = null;
  let thinking = false;
  let showSplitOptions = false;

  function resetGame() {
    state = createState();
    selectedHand = null;
    gameOver = false;
    winner = null;
    thinking = false;
    showSplitOptions = false;
  }

  function getAiMove() {
    if (difficulty === 'beatable' && Math.random() < 0.35) {
      return aiRandomMove(state, mod);
    }
    return aiBestMove(state, mod);
  }

  function doAiTurn() {
    const move = getAiMove();
    state = applyMove(state, move, mod);
    thinking = false;
    if (isGameOver(state)) {
      gameOver = true;
      winner = getWinner(state);
    }
    draw();
  }

  function draw() {
    const root = document.createElement('div');

    // Instructions
    const instr = document.createElement('p');
    instr.className = 'puzzle-instructions';
    instr.textContent =
      `This is Chopsticks — but each hand can hold ${mod - 1} fingers! `
      + `Tap your hand, then tap the computer's hand to add your fingers to theirs. `
      + `A hand that reaches ${mod} or more is knocked out. Knock out both hands to win!`;
    root.appendChild(instr);

    // Variant buttons
    const varRow = document.createElement('div');
    varRow.style.cssText = 'display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:8px;';
    for (const v of VARIANTS) {
      const btn = document.createElement('button');
      btn.className = 'btn ' + (v.mod === mod ? 'btn-primary' : 'btn-secondary');
      btn.style.cssText = '--card-color:#10b981;padding:6px 14px;font-size:0.85rem;';
      btn.textContent = v.label;
      btn.addEventListener('click', () => {
        mod = v.mod;
        resetGame();
        draw();
      });
      varRow.appendChild(btn);
    }
    root.appendChild(varRow);

    // Difficulty toggle
    const diffRow = document.createElement('div');
    diffRow.style.cssText = 'display:flex;gap:6px;justify-content:center;margin-bottom:12px;';
    for (const d of ['perfect', 'beatable']) {
      const btn = document.createElement('button');
      btn.className = 'btn ' + (difficulty === d ? 'btn-primary' : 'btn-secondary');
      btn.style.cssText = '--card-color:#6366f1;padding:6px 14px;font-size:0.85rem;';
      btn.textContent = d === 'perfect' ? '🤖 Perfect' : '😅 Beatable';
      btn.addEventListener('click', () => {
        difficulty = d;
        resetGame();
        draw();
      });
      diffRow.appendChild(btn);
    }
    root.appendChild(diffRow);

    // Status
    const status = document.createElement('div');
    status.className = 'game-status';
    if (gameOver) {
      status.textContent = winner === 0 ? 'You win! 🎉' : 'Computer wins! 🤖';
    } else if (thinking) {
      status.textContent = 'Thinking…';
    } else if (selectedHand !== null) {
      status.textContent = "Now tap an opponent's hand to attack";
    } else {
      status.textContent = 'Your turn';
    }
    root.appendChild(status);

    // Opponent hands (AI = player 1)
    const oppSection = document.createElement('div');
    oppSection.style.textAlign = 'center';
    oppSection.style.marginBottom = '1.5rem';

    const oppLabel = document.createElement('div');
    oppLabel.style.cssText = 'font-size:0.85rem;color:#888;margin-bottom:0.25rem;';
    oppLabel.textContent = 'Computer';
    oppSection.appendChild(oppLabel);

    const oppRow = document.createElement('div');
    oppRow.className = 'btn-group';
    for (let i = 0; i < 2; i++) {
      const btn = document.createElement('button');
      const val = state.hands[1][i];
      btn.className = 'btn ' + (val === 0 ? 'btn-disabled' : 'btn-secondary');
      btn.textContent = handLabel(val) + ' ' + val;
      btn.style.cssText = 'font-size:1.5rem;min-width:5rem;';
      btn.disabled = val === 0 || gameOver || thinking || selectedHand === null || state.turn !== 0;

      if (!btn.disabled) {
        const targetIdx = i;
        btn.addEventListener('click', () => {
          state = applyMove(state, { type: 'tap', from: selectedHand, to: targetIdx }, mod);
          selectedHand = null;
          showSplitOptions = false;
          if (isGameOver(state)) {
            gameOver = true;
            winner = getWinner(state);
            draw();
            return;
          }
          thinking = true;
          draw();
          setTimeout(doAiTurn, 500);
        });
      }
      oppRow.appendChild(btn);
    }
    oppSection.appendChild(oppRow);
    root.appendChild(oppSection);

    // Player hands
    const playerSection = document.createElement('div');
    playerSection.style.textAlign = 'center';
    playerSection.style.marginTop = '1rem';

    const playerLabel = document.createElement('div');
    playerLabel.style.cssText = 'font-size:0.85rem;color:#888;margin-bottom:0.25rem;';
    playerLabel.textContent = 'You';
    playerSection.appendChild(playerLabel);

    const playerRow = document.createElement('div');
    playerRow.className = 'btn-group';
    for (let i = 0; i < 2; i++) {
      const btn = document.createElement('button');
      const val = state.hands[0][i];
      const isSelected = selectedHand === i;
      btn.className = 'btn ' + (val === 0 ? 'btn-disabled' : isSelected ? 'btn-primary' : 'btn-secondary');
      btn.textContent = handLabel(val) + ' ' + val;
      btn.style.cssText = 'font-size:1.5rem;min-width:5rem;';
      btn.disabled = val === 0 || gameOver || thinking || state.turn !== 0;

      if (!btn.disabled) {
        const handIdx = i;
        btn.addEventListener('click', () => {
          selectedHand = selectedHand === handIdx ? null : handIdx;
          showSplitOptions = false;
          draw();
        });
      }
      playerRow.appendChild(btn);
    }
    playerSection.appendChild(playerRow);
    root.appendChild(playerSection);

    // Split
    if (!gameOver && !thinking && state.turn === 0) {
      const splits = getValidMoves(state, mod).filter(m => m.type === 'split');
      if (splits.length > 0) {
        const splitSection = document.createElement('div');
        splitSection.style.cssText = 'text-align:center;margin-top:1rem;';

        if (!showSplitOptions) {
          const splitBtn = document.createElement('button');
          splitBtn.className = 'btn btn-secondary';
          splitBtn.textContent = 'Split';
          splitBtn.addEventListener('click', () => {
            selectedHand = null;
            showSplitOptions = true;
            draw();
          });
          splitSection.appendChild(splitBtn);
        } else {
          const label = document.createElement('div');
          label.style.cssText = 'font-size:0.9rem;color:#666;margin-bottom:0.5rem;';
          label.textContent = 'Choose a split:';
          splitSection.appendChild(label);

          const splitGroup = document.createElement('div');
          splitGroup.className = 'btn-group';
          for (const move of splits) {
            const btn = document.createElement('button');
            btn.className = 'btn btn-secondary';
            btn.textContent = `${handLabel(move.hands[0])} ${move.hands[0]}  /  ${handLabel(move.hands[1])} ${move.hands[1]}`;
            btn.addEventListener('click', () => {
              state = applyMove(state, move, mod);
              selectedHand = null;
              showSplitOptions = false;
              if (isGameOver(state)) {
                gameOver = true;
                winner = getWinner(state);
                draw();
                return;
              }
              thinking = true;
              draw();
              setTimeout(doAiTurn, 500);
            });
            splitGroup.appendChild(btn);
          }
          splitSection.appendChild(splitGroup);

          const cancelBtn = document.createElement('button');
          cancelBtn.className = 'btn btn-secondary';
          cancelBtn.style.marginTop = '0.5rem';
          cancelBtn.textContent = 'Cancel';
          cancelBtn.addEventListener('click', () => { showSplitOptions = false; draw(); });
          splitSection.appendChild(cancelBtn);
        }
        root.appendChild(splitSection);
      }
    }

    // New Game
    const newGameGroup = document.createElement('div');
    newGameGroup.className = 'btn-group';
    newGameGroup.style.marginTop = '1.25rem';
    const newGameBtn = document.createElement('button');
    newGameBtn.className = 'btn btn-primary';
    newGameBtn.textContent = 'New Game';
    newGameBtn.addEventListener('click', () => { resetGame(); draw(); });
    newGameGroup.appendChild(newGameBtn);
    root.appendChild(newGameGroup);

    container.replaceChildren(root);
  }

  draw();
}
