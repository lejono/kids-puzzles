import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createBoard, toggle, isSolved, LEVELS } from '../js/puzzles/lights-out.js';

describe('createBoard', () => {
  it('creates a 3x3 board of all false', () => {
    const board = createBoard(3);
    assert.equal(board.length, 3);
    for (let r = 0; r < 3; r++) {
      assert.equal(board[r].length, 3);
      for (let c = 0; c < 3; c++) {
        assert.equal(board[r][c], false);
      }
    }
  });

  it('creates a 5x5 board of all false', () => {
    const board = createBoard(5);
    assert.equal(board.length, 5);
    assert.equal(board[4].length, 5);
    assert.equal(board[4][4], false);
  });
});

describe('toggle', () => {
  it('toggling center of 3x3 flips center and 4 neighbours, corners unchanged', () => {
    const board = createBoard(3);
    const next = toggle(board, 1, 1);
    // Center
    assert.equal(next[1][1], true);
    // 4 orthogonal neighbours
    assert.equal(next[0][1], true); // up
    assert.equal(next[2][1], true); // down
    assert.equal(next[1][0], true); // left
    assert.equal(next[1][2], true); // right
    // Corners unchanged
    assert.equal(next[0][0], false);
    assert.equal(next[0][2], false);
    assert.equal(next[2][0], false);
    assert.equal(next[2][2], false);
  });

  it('toggling corner only flips corner and valid neighbours', () => {
    const board = createBoard(3);
    const next = toggle(board, 0, 0);
    assert.equal(next[0][0], true);
    assert.equal(next[0][1], true); // right neighbour
    assert.equal(next[1][0], true); // down neighbour
    // No out-of-bounds flipped; others stay false
    assert.equal(next[1][1], false);
    assert.equal(next[0][2], false);
    assert.equal(next[2][0], false);
    assert.equal(next[2][2], false);
  });

  it('toggling same cell twice returns to original board', () => {
    const board = createBoard(3);
    const once = toggle(board, 1, 1);
    const twice = toggle(once, 1, 1);
    assert.deepEqual(twice, board);
  });

  it('returns a new board (does not mutate original)', () => {
    const board = createBoard(3);
    const next = toggle(board, 0, 0);
    assert.equal(board[0][0], false);
    assert.equal(next[0][0], true);
  });

  it('toggling top-right corner on 4x4 only flips valid neighbours', () => {
    const board = createBoard(4);
    const next = toggle(board, 0, 3);
    assert.equal(next[0][3], true);
    assert.equal(next[0][2], true); // left
    assert.equal(next[1][3], true); // down
    // No row -1 or col 4
    assert.equal(next[0][0], false);
    assert.equal(next[1][2], false);
  });
});

describe('isSolved', () => {
  it('returns true for all-false board', () => {
    assert.equal(isSolved(createBoard(3)), true);
  });

  it('returns false when any cell is true', () => {
    const board = createBoard(3);
    const next = toggle(board, 1, 1);
    assert.equal(isSolved(next), false);
  });

  it('returns true after toggle-toggle restores all-off', () => {
    const board = createBoard(3);
    const toggled = toggle(toggle(board, 0, 0), 0, 0);
    assert.equal(isSolved(toggled), true);
  });
});

describe('LEVELS', () => {
  it('has at least 10 levels', () => {
    assert.ok(LEVELS.length >= 10);
  });

  it('each level has size and moves properties', () => {
    for (const level of LEVELS) {
      assert.ok(typeof level.size === 'number');
      assert.ok(Array.isArray(level.moves));
      assert.ok(level.moves.length > 0);
    }
  });

  it('each level starts non-solved (applying moves to blank board produces a lit board)', () => {
    for (let i = 0; i < LEVELS.length; i++) {
      const { size, moves } = LEVELS[i];
      let board = createBoard(size);
      for (const [r, c] of moves) {
        board = toggle(board, r, c);
      }
      assert.equal(isSolved(board), false, `Level ${i + 1} should not be solved after setup moves`);
    }
  });

  it('each level is solvable by applying the same moves again', () => {
    for (let i = 0; i < LEVELS.length; i++) {
      const { size, moves } = LEVELS[i];
      // Set up the puzzle
      let board = createBoard(size);
      for (const [r, c] of moves) {
        board = toggle(board, r, c);
      }
      // Solve it with the same moves
      for (const [r, c] of moves) {
        board = toggle(board, r, c);
      }
      assert.equal(isSolved(board), true, `Level ${i + 1} should be solvable`);
    }
  });
});
