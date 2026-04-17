import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createState,
  normalizeHands,
  stateKey,
  getValidMoves,
  applyMove,
  isGameOver,
  getWinner,
} from '../js/puzzles/chopsticks.js';

describe('createState', () => {
  it('returns correct initial state', () => {
    const s = createState();
    assert.deepEqual(s.hands, [[1, 1], [1, 1]]);
    assert.equal(s.turn, 0);
  });
});

describe('normalizeHands', () => {
  it('sorts so smaller value comes first', () => {
    assert.deepEqual(normalizeHands([3, 1]), [1, 3]);
  });

  it('leaves already-sorted pair unchanged', () => {
    assert.deepEqual(normalizeHands([1, 4]), [1, 4]);
  });

  it('handles equal values', () => {
    assert.deepEqual(normalizeHands([2, 2]), [2, 2]);
  });

  it('handles a dead hand', () => {
    assert.deepEqual(normalizeHands([3, 0]), [0, 3]);
  });
});

describe('stateKey', () => {
  it('produces consistent key regardless of hand order', () => {
    const s1 = { hands: [[3, 1], [2, 4]], turn: 0 };
    const s2 = { hands: [[1, 3], [2, 4]], turn: 0 };
    assert.equal(stateKey(s1), stateKey(s2));
  });

  it('different turns produce different keys', () => {
    const s1 = { hands: [[1, 1], [1, 1]], turn: 0 };
    const s2 = { hands: [[1, 1], [1, 1]], turn: 1 };
    assert.notEqual(stateKey(s1), stateKey(s2));
  });

  it('different hand values produce different keys', () => {
    const s1 = { hands: [[1, 2], [1, 1]], turn: 0 };
    const s2 = { hands: [[1, 3], [1, 1]], turn: 0 };
    assert.notEqual(stateKey(s1), stateKey(s2));
  });
});

describe('getValidMoves', () => {
  it('returns 4 taps from starting position', () => {
    const s = createState();
    const moves = getValidMoves(s, 5);
    const taps = moves.filter((m) => m.type === 'tap');
    assert.equal(taps.length, 4);
  });

  it('excludes taps involving dead hands', () => {
    const s = { hands: [[0, 2], [0, 3]], turn: 0 };
    const moves = getValidMoves(s, 5);
    const taps = moves.filter((m) => m.type === 'tap');
    // Only one live attacker hand (index 1) and one live target (index 1)
    assert.equal(taps.length, 1);
  });

  it('includes valid splits from [0, 4]', () => {
    const s = { hands: [[0, 4], [1, 1]], turn: 0 };
    const moves = getValidMoves(s, 5);
    const splits = moves.filter((m) => m.type === 'split');
    // Total = 4, possible normalized configs: [1,3], [2,2]
    // Current normalized is [0,4], so [1,3] and [2,2] are valid splits
    assert.equal(splits.length, 2);
    const configs = splits.map((m) => m.hands);
    assert.ok(configs.some((c) => c[0] === 1 && c[1] === 3));
    assert.ok(configs.some((c) => c[0] === 2 && c[1] === 2));
  });

  it('no splits when only one config exists for the total', () => {
    // hands [1,1], total 2: configs are [0,2] and [1,1]
    // Current normalized is [1,1], so only [0,2] is a split option
    const s = { hands: [[1, 1], [1, 1]], turn: 0 };
    const moves = getValidMoves(s, 5);
    const splits = moves.filter((m) => m.type === 'split');
    // [0,2] is the only other config for total=2
    assert.equal(splits.length, 1);
  });

  it('no moves when both hands dead', () => {
    const s = { hands: [[0, 0], [1, 2]], turn: 0 };
    const moves = getValidMoves(s, 5);
    assert.equal(moves.length, 0);
  });
});

describe('applyMove', () => {
  it('tap adds attacker value to target', () => {
    const s = { hands: [[1, 2], [1, 3]], turn: 0 };
    const result = applyMove(s, { type: 'tap', from: 1, to: 0 }, 5);
    // Attacker hand 1 has value 2, target is opponent hand 0 with value 1
    // Result: opponent hand 0 becomes 1+2 = 3
    assert.equal(result.hands[1][0], 3);
    assert.equal(result.turn, 1);
  });

  it('hand dies when result >= 5', () => {
    const s = { hands: [[1, 3], [3, 1]], turn: 0 };
    // Tap from hand 1 (value 3) to opponent hand 0 (value 3): 3+3=6 >= 5 -> dead
    const result = applyMove(s, { type: 'tap', from: 1, to: 0 }, 5);
    assert.equal(result.hands[1][0], 0);
  });

  it('split redistributes fingers', () => {
    const s = { hands: [[0, 4], [1, 1]], turn: 0 };
    const result = applyMove(s, { type: 'split', hands: [2, 2] }, 5);
    // Hands should be normalized [2,2]
    assert.deepEqual(result.hands[0], [2, 2]);
    assert.equal(result.turn, 1);
  });

  it('does not mutate original state', () => {
    const s = { hands: [[1, 2], [1, 3]], turn: 0 };
    const original = JSON.parse(JSON.stringify(s));
    applyMove(s, { type: 'tap', from: 0, to: 0 }, 5);
    assert.deepEqual(s, original);
  });

  it('normalizes hands after tap', () => {
    // tap from hand 0 (value 1) to opponent hand 0 (value 1): target becomes 2
    // opponent hands were [1,3], target index 0 becomes 1+1=2, so [2,3] normalized
    const s = { hands: [[1, 2], [1, 3]], turn: 0 };
    const result = applyMove(s, { type: 'tap', from: 0, to: 0 }, 5);
    // Opponent hand 0: 1 + 1 = 2, opponent becomes [2,3] -> normalized [2,3]
    assert.ok(result.hands[1][0] <= result.hands[1][1]);
  });
});

describe('isGameOver', () => {
  it('returns false for initial state', () => {
    assert.equal(isGameOver(createState()), false);
  });

  it('returns true when player 0 both hands dead', () => {
    assert.equal(isGameOver({ hands: [[0, 0], [1, 2]], turn: 0 }), true);
  });

  it('returns true when player 1 both hands dead', () => {
    assert.equal(isGameOver({ hands: [[1, 2], [0, 0]], turn: 1 }), true);
  });

  it('returns false when each player has a live hand', () => {
    assert.equal(isGameOver({ hands: [[0, 3], [0, 2]], turn: 0 }), false);
  });
});

describe('getWinner', () => {
  it('returns player with live hands when opponent is dead', () => {
    assert.equal(getWinner({ hands: [[0, 0], [1, 2]], turn: 0 }), 1);
    assert.equal(getWinner({ hands: [[3, 1], [0, 0]], turn: 1 }), 0);
  });

  it('returns null when game is not over', () => {
    assert.equal(getWinner(createState()), null);
  });
});
