import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import { createSolver } from '../js/lib/solver.js';

// Countdown game: start at N, subtract 1 or 2, whoever takes last wins.
// If it's your turn and n=0, you lose.
const countdownGame = {
  getKey: state => `${state.n},${state.turn}`,
  getMoves: state => state.n >= 2 ? [1, 2] : state.n === 1 ? [1] : [],
  applyMove: (state, move) => ({ n: state.n - move, turn: state.turn === 'A' ? 'B' : 'A' }),
  isTerminal: state => state.n <= 0,
  evaluate: state => state.turn === 'A' ? -1 : 1, // current player lost (nothing to take)
};

describe('createSolver', () => {
  it('returns an object with bestMove, evaluate, and cacheSize', () => {
    const solver = createSolver(countdownGame);
    assert.equal(typeof solver.bestMove, 'function');
    assert.equal(typeof solver.evaluate, 'function');
    assert.equal(typeof solver.cacheSize, 'function');
  });

  it('cache starts empty', () => {
    const solver = createSolver(countdownGame);
    assert.equal(solver.cacheSize(), 0);
  });
});

describe('Countdown game — n=1', () => {
  let solver;
  before(() => { solver = createSolver(countdownGame); });

  it('bestMove from n=1 is 1 (only move, wins immediately)', () => {
    const state = { n: 1, turn: 'A' };
    assert.equal(solver.bestMove(state, true), 1);
  });

  it('evaluate from n=1 as maximizer returns +1 (win)', () => {
    const state = { n: 1, turn: 'A' };
    assert.equal(solver.evaluate(state, true), 1);
  });
});

describe('Countdown game — n=3 (losing position)', () => {
  let solver;
  before(() => { solver = createSolver(countdownGame); });

  it('evaluate from n=3 as maximizer returns -1 (loss with perfect play)', () => {
    // n=3 is a multiple of 3: any move (subtract 1 or 2) leaves opponent at 2 or 1,
    // both winning positions for the opponent.
    const state = { n: 3, turn: 'A' };
    assert.equal(solver.evaluate(state, true), -1);
  });
});

describe('Countdown game — n=4 (winning position)', () => {
  let solver;
  before(() => { solver = createSolver(countdownGame); });

  it('bestMove from n=4 is 1 (leaves opponent at n=3, a losing position)', () => {
    const state = { n: 4, turn: 'A' };
    assert.equal(solver.bestMove(state, true), 1);
  });

  it('evaluate from n=4 as maximizer returns +1 (win)', () => {
    const state = { n: 4, turn: 'A' };
    assert.equal(solver.evaluate(state, true), 1);
  });
});

describe('Memoization cache', () => {
  it('cache populates after solving', () => {
    const solver = createSolver(countdownGame);
    solver.evaluate({ n: 5, turn: 'A' }, true);
    assert.ok(solver.cacheSize() > 0, 'cache should have entries after solving');
  });

  it('solving the same state twice gives consistent results', () => {
    const solver = createSolver(countdownGame);
    const state = { n: 6, turn: 'A' };
    const first = solver.evaluate(state, true);
    const second = solver.evaluate(state, true);
    assert.equal(first, second);
  });
});
