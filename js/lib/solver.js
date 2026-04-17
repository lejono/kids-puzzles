/**
 * Generic memoized minimax solver for two-player zero-sum games.
 *
 * @param {object} game
 * @param {function} game.getKey      - getKey(state) → string, unique cache key
 * @param {function} game.getMoves    - getMoves(state) → move[], legal moves
 * @param {function} game.applyMove   - applyMove(state, move) → state
 * @param {function} game.isTerminal  - isTerminal(state) → boolean
 * @param {function} game.evaluate    - evaluate(state) → number, score terminal states
 *                                      (positive = good for maximizer)
 * @returns {{ bestMove, evaluate, cacheSize }}
 */
export function createSolver({ getKey, getMoves, applyMove, isTerminal, evaluate }) {
  const cache = new Map();

  /**
   * Minimax with memoization.
   * Returns { score, move } where move is the best move found (null at terminal nodes).
   */
  function minimax(state, isMaximizing) {
    const key = `${getKey(state)},${isMaximizing}`;

    if (cache.has(key)) return cache.get(key);

    if (isTerminal(state)) {
      const result = { score: evaluate(state), move: null };
      cache.set(key, result);
      return result;
    }

    const moves = getMoves(state);
    let best = isMaximizing
      ? { score: -Infinity, move: null }
      : { score: +Infinity, move: null };

    for (const move of moves) {
      const nextState = applyMove(state, move);
      const { score } = minimax(nextState, !isMaximizing);

      if (isMaximizing ? score > best.score : score < best.score) {
        best = { score, move };
      }
    }

    cache.set(key, best);
    return best;
  }

  return {
    /** Returns the best move for the current player. */
    bestMove(state, isMaximizing) {
      return minimax(state, isMaximizing).move;
    },

    /** Returns the minimax score from this state. */
    evaluate(state, isMaximizing) {
      return minimax(state, isMaximizing).score;
    },

    /** Returns the number of entries in the memoization cache. */
    cacheSize() {
      return cache.size;
    },
  };
}
