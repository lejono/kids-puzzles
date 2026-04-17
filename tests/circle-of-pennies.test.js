import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createState,
  getValidMoves,
  applyMove,
  isGameOver,
  aiMove,
} from '../js/puzzles/circle-of-pennies.js';

describe('createState', () => {
  it('createState(6) produces 6 coins all true', () => {
    const state = createState(6);
    assert.equal(state.coins.length, 6);
    assert.ok(state.coins.every((c) => c === true));
  });

  it('createState(6) starts on turn 0', () => {
    const state = createState(6);
    assert.equal(state.turn, 0);
  });

  it('createState(8) produces 8 coins', () => {
    const state = createState(8);
    assert.equal(state.coins.length, 8);
  });
});

describe('getValidMoves', () => {
  it('full circle of 6: 6 singles + 6 pairs = 12 moves', () => {
    const state = createState(6);
    const moves = getValidMoves(state);
    assert.equal(moves.length, 12);
  });

  it('all singles are length 1', () => {
    const state = createState(6);
    const moves = getValidMoves(state);
    const singles = moves.filter((m) => m.length === 1);
    assert.equal(singles.length, 6);
  });

  it('all pairs are length 2', () => {
    const state = createState(6);
    const moves = getValidMoves(state);
    const pairs = moves.filter((m) => m.length === 2);
    assert.equal(pairs.length, 6);
  });

  it('pairs wrap around: [5, 0] is a valid pair in circle of 6', () => {
    const state = createState(6);
    const moves = getValidMoves(state);
    const wrapping = moves.find(
      (m) => m.length === 2 && m.includes(5) && m.includes(0)
    );
    assert.ok(wrapping, 'Expected wrap-around pair [5, 0] to be valid');
  });

  it('cannot take non-adjacent pair when there is a gap', () => {
    // Remove coin 1 so coins 0 and 2 are not adjacent
    const state = {
      coins: [true, false, true, true, true, true],
      turn: 0,
    };
    const moves = getValidMoves(state);
    const invalidPair = moves.find(
      (m) => m.length === 2 && m.includes(0) && m.includes(2)
    );
    assert.equal(invalidPair, undefined, 'Coins 0 and 2 should not form a valid pair');
  });

  it('pair is not valid when one coin is already removed', () => {
    const state = {
      coins: [true, false, true, true, true, true],
      turn: 0,
    };
    const moves = getValidMoves(state);
    // No move should reference coin index 1
    const involvingRemoved = moves.find((m) => m.includes(1));
    assert.equal(involvingRemoved, undefined, 'No move should involve a removed coin');
  });

  it('only singles available when no adjacent pairs exist', () => {
    // Alternating: coins at 0, 2, 4 present; 1, 3, 5 removed
    const state = {
      coins: [true, false, true, false, true, false],
      turn: 0,
    };
    const moves = getValidMoves(state);
    const pairs = moves.filter((m) => m.length === 2);
    assert.equal(pairs.length, 0, 'No adjacent pairs should be available');
    assert.equal(moves.length, 3, 'Only 3 singles expected');
  });

  it('returns empty array when no coins remain', () => {
    const state = {
      coins: [false, false, false, false],
      turn: 0,
    };
    const moves = getValidMoves(state);
    assert.equal(moves.length, 0);
  });
});

describe('applyMove', () => {
  it('removes a single coin and switches turn', () => {
    const state = createState(6);
    const next = applyMove(state, [2]);
    assert.equal(next.coins[2], false);
    assert.equal(next.turn, 1);
  });

  it('removes a pair of coins and switches turn', () => {
    const state = createState(6);
    const next = applyMove(state, [3, 4]);
    assert.equal(next.coins[3], false);
    assert.equal(next.coins[4], false);
    assert.equal(next.turn, 1);
  });

  it('does not mutate the original state', () => {
    const state = createState(6);
    applyMove(state, [0]);
    assert.equal(state.coins[0], true, 'Original state should be unchanged');
    assert.equal(state.turn, 0, 'Original turn should be unchanged');
  });

  it('switches turn from 1 back to 0', () => {
    const state = { coins: [true, true, true], turn: 1 };
    const next = applyMove(state, [0]);
    assert.equal(next.turn, 0);
  });

  it('leaves other coins unchanged', () => {
    const state = createState(6);
    const next = applyMove(state, [2]);
    for (let i = 0; i < 6; i++) {
      if (i !== 2) assert.equal(next.coins[i], true);
    }
  });
});

describe('isGameOver', () => {
  it('returns true when all coins are false', () => {
    const state = { coins: [false, false, false, false], turn: 0 };
    assert.equal(isGameOver(state), true);
  });

  it('returns false when any coin is present', () => {
    const state = { coins: [false, false, true, false], turn: 1 };
    assert.equal(isGameOver(state), false);
  });

  it('returns false for a fresh state', () => {
    assert.equal(isGameOver(createState(6)), false);
  });

  it('returns true for a fully cleared state', () => {
    const state = { coins: Array(6).fill(false), turn: 0 };
    assert.equal(isGameOver(state), true);
  });
});

describe('aiMove', () => {
  it('returns a valid move (array of indices) from a fresh state', () => {
    const state = createState(6);
    // Set turn to 1 so it's AI's turn
    const aiState = { ...state, turn: 1 };
    const move = aiMove(aiState);
    assert.ok(Array.isArray(move), 'aiMove should return an array');
    assert.ok(move.length >= 1 && move.length <= 2, 'Move should take 1 or 2 coins');
  });

  it('returned move only references present coins', () => {
    const aiState = { coins: Array(6).fill(true), turn: 1 };
    const move = aiMove(aiState);
    for (const idx of move) {
      assert.equal(aiState.coins[idx], true, `Coin ${idx} should be present`);
    }
  });

  it('returned move is in getValidMoves list', () => {
    const aiState = { coins: Array(6).fill(true), turn: 1 };
    const move = aiMove(aiState);
    const validMoves = getValidMoves(aiState);
    const found = validMoves.some(
      (m) => m.length === move.length && m.every((v, i) => v === move[i])
    );
    assert.ok(found, 'aiMove should return one of the valid moves');
  });

  it('AI wins from a 2-coin state (takes the last coins)', () => {
    // 2 coins left, it's AI's turn — AI should win by taking both
    const aiState = { coins: [true, true], turn: 1 };
    const move = aiMove(aiState);
    const next = applyMove(aiState, move);
    assert.equal(isGameOver(next), true, 'AI should be able to end the game');
  });
});
