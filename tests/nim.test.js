import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  nimSum,
  bestMove,
  getValidMoves,
  applyMove,
  isGameOver,
  CONFIGS,
} from '../js/puzzles/nim.js';

describe('nimSum', () => {
  it('nimSum([1,3,5]) === 7', () => {
    assert.equal(nimSum([1, 3, 5]), 7);
  });

  it('nimSum([1,2,3]) === 0', () => {
    assert.equal(nimSum([1, 2, 3]), 0);
  });

  it('nimSum([0,0,0]) === 0', () => {
    assert.equal(nimSum([0, 0, 0]), 0);
  });

  it('nimSum([5]) === 5', () => {
    assert.equal(nimSum([5]), 5);
  });

  it('nimSum([4,4]) === 0', () => {
    assert.equal(nimSum([4, 4]), 0);
  });
});

describe('bestMove', () => {
  it('takes last stone from [1,0,0]', () => {
    const move = bestMove([1, 0, 0]);
    assert.equal(move.row, 0);
    assert.equal(move.take, 1);
  });

  it('from [1,3,5] makes nim-sum zero after move', () => {
    const rows = [1, 3, 5];
    const move = bestMove(rows);
    const newRows = applyMove(rows, move);
    assert.equal(nimSum(newRows), 0);
  });

  it('from losing position [1,2,3] returns a valid move', () => {
    const rows = [1, 2, 3];
    const move = bestMove(rows);
    assert.ok(move.row >= 0 && move.row < rows.length);
    assert.ok(move.take >= 1 && move.take <= rows[move.row]);
  });

  it('from losing position takes 1 from first non-empty row', () => {
    const rows = [1, 2, 3]; // nim-sum is 0, losing position
    const move = bestMove(rows);
    assert.equal(move.row, 0);
    assert.equal(move.take, 1);
  });

  it('returns a winning move from [1,3,5,6]', () => {
    const rows = [1, 3, 5, 6]; // nim-sum = 1, winning position
    const move = bestMove(rows);
    const newRows = applyMove(rows, move);
    assert.equal(nimSum(newRows), 0);
  });
});

describe('getValidMoves', () => {
  it('returns correct count for [1,3,5]', () => {
    // row 0: 1 move, row 1: 3 moves, row 2: 5 moves = 9 total
    const moves = getValidMoves([1, 3, 5]);
    assert.equal(moves.length, 9);
  });

  it('returns empty array when game is over', () => {
    const moves = getValidMoves([0, 0, 0]);
    assert.equal(moves.length, 0);
  });

  it('returns correct moves for [2,0,1]', () => {
    // row 0: take 1 or 2; row 2: take 1 = 3 total
    const moves = getValidMoves([2, 0, 1]);
    assert.equal(moves.length, 3);
  });

  it('each move has row and take properties', () => {
    const moves = getValidMoves([1, 2]);
    for (const move of moves) {
      assert.ok('row' in move);
      assert.ok('take' in move);
    }
  });
});

describe('applyMove', () => {
  it('removes stones from the correct row', () => {
    const rows = [1, 3, 5];
    const result = applyMove(rows, { row: 1, take: 2 });
    assert.deepEqual(result, [1, 1, 5]);
  });

  it('does not mutate original rows array', () => {
    const rows = [1, 3, 5];
    applyMove(rows, { row: 0, take: 1 });
    assert.deepEqual(rows, [1, 3, 5]);
  });

  it('can reduce a row to zero', () => {
    const rows = [3, 3];
    const result = applyMove(rows, { row: 0, take: 3 });
    assert.deepEqual(result, [0, 3]);
  });
});

describe('isGameOver', () => {
  it('returns true when all rows are 0', () => {
    assert.equal(isGameOver([0, 0, 0]), true);
  });

  it('returns false when any row has stones', () => {
    assert.equal(isGameOver([0, 1, 0]), false);
  });

  it('returns false for fresh starting position', () => {
    assert.equal(isGameOver([1, 3, 5]), false);
  });
});

describe('CONFIGS', () => {
  it('has 4 or more configurations', () => {
    assert.ok(CONFIGS.length >= 4, `expected >= 4 configs, got ${CONFIGS.length}`);
  });

  it('each config has a name and rows array', () => {
    for (const [i, cfg] of CONFIGS.entries()) {
      assert.ok(typeof cfg.name === 'string', `config ${i} missing name`);
      assert.ok(Array.isArray(cfg.rows), `config ${i} rows is not an array`);
      assert.ok(cfg.rows.length > 0, `config ${i} has no rows`);
    }
  });

  it('Classic config has rows [1,3,5]', () => {
    const classic = CONFIGS.find((c) => c.name === 'Classic');
    assert.ok(classic, 'Classic config not found');
    assert.deepEqual(classic.rows, [1, 3, 5]);
  });

  it('each config has at least one stone', () => {
    for (const cfg of CONFIGS) {
      const total = cfg.rows.reduce((s, r) => s + r, 0);
      assert.ok(total > 0, `config ${cfg.name} has no stones`);
    }
  });
});
