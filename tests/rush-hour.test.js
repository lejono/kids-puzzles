import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createBoard, isSolved, getValidMoves, applyMove, LEVELS } from '../js/puzzles/rush-hour.js';

describe('createBoard', () => {
  it('creates a 6x6 grid filled with -1 for empty cells', () => {
    const cars = [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
    ];
    const board = createBoard(cars);
    assert.equal(board.grid.length, 6);
    for (let r = 0; r < 6; r++) {
      assert.equal(board.grid[r].length, 6);
    }
  });

  it('places a horizontal car on the grid', () => {
    const cars = [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
    ];
    const board = createBoard(cars);
    assert.equal(board.grid[2][0], 0);
    assert.equal(board.grid[2][1], 0);
    assert.equal(board.grid[2][2], -1);
  });

  it('places a vertical car on the grid', () => {
    const cars = [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
      { id: 1, row: 0, col: 3, len: 3, dir: 'v', isTarget: false },
    ];
    const board = createBoard(cars);
    assert.equal(board.grid[0][3], 1);
    assert.equal(board.grid[1][3], 1);
    assert.equal(board.grid[2][3], 1);
    assert.equal(board.grid[3][3], -1);
  });

  it('returns a copy of the cars array', () => {
    const cars = [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
    ];
    const board = createBoard(cars);
    assert.notEqual(board.cars, cars);
    assert.equal(board.cars.length, 1);
    assert.equal(board.cars[0].id, 0);
  });
});

describe('isSolved', () => {
  it('returns false when target car is not at exit', () => {
    const cars = [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
    ];
    const board = createBoard(cars);
    assert.equal(isSolved(board), false);
  });

  it('returns true when target car reaches col 4 with len 2 (col+len-1 >= 5)', () => {
    const cars = [
      { id: 0, row: 2, col: 4, len: 2, dir: 'h', isTarget: true },
    ];
    const board = createBoard(cars);
    assert.equal(isSolved(board), true);
  });

  it('returns true when target car len 3 reaches col 3 (col+len-1 >= 5)', () => {
    const cars = [
      { id: 0, row: 2, col: 3, len: 3, dir: 'h', isTarget: true },
    ];
    const board = createBoard(cars);
    assert.equal(isSolved(board), true);
  });

  it('returns false when target car len 2 is at col 3', () => {
    const cars = [
      { id: 0, row: 2, col: 3, len: 2, dir: 'h', isTarget: true },
    ];
    const board = createBoard(cars);
    assert.equal(isSolved(board), false);
  });
});

describe('getValidMoves', () => {
  it('returns moves with carId and delta', () => {
    const cars = [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
    ];
    const board = createBoard(cars);
    const moves = getValidMoves(board);
    assert.ok(Array.isArray(moves));
    assert.ok(moves.length > 0);
    for (const m of moves) {
      assert.ok('carId' in m);
      assert.ok('delta' in m);
    }
  });

  it('horizontal car can slide right when unblocked', () => {
    const cars = [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
    ];
    const board = createBoard(cars);
    const moves = getValidMoves(board);
    const rightMoves = moves.filter(m => m.carId === 0 && m.delta > 0);
    assert.ok(rightMoves.length > 0);
    // Should be able to slide right up to 4 spaces (cols 2,3,4,5 - but len 2 means col can go to 4)
    assert.ok(rightMoves.some(m => m.delta === 4));
  });

  it('horizontal car cannot slide through another car', () => {
    const cars = [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
      { id: 1, row: 2, col: 4, len: 2, dir: 'h', isTarget: false },
    ];
    const board = createBoard(cars);
    const moves = getValidMoves(board);
    const rightMoves = moves.filter(m => m.carId === 0 && m.delta > 0);
    // Can only slide right by 1 or 2 (to col 1 or col 2, since car at col 4)
    assert.ok(rightMoves.every(m => m.delta <= 2));
    assert.ok(rightMoves.some(m => m.delta === 2));
  });

  it('vertical car can slide up and down', () => {
    const cars = [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
      { id: 1, row: 1, col: 3, len: 2, dir: 'v', isTarget: false },
    ];
    const board = createBoard(cars);
    const moves = getValidMoves(board);
    const car1Moves = moves.filter(m => m.carId === 1);
    const upMoves = car1Moves.filter(m => m.delta < 0);
    const downMoves = car1Moves.filter(m => m.delta > 0);
    assert.ok(upMoves.length > 0, 'vertical car should be able to slide up');
    assert.ok(downMoves.length > 0, 'vertical car should be able to slide down');
  });
});

describe('applyMove', () => {
  it('slides horizontal car right', () => {
    const cars = [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
    ];
    const board = createBoard(cars);
    const newBoard = applyMove(board, { carId: 0, delta: 2 });
    assert.equal(newBoard.cars[0].col, 2);
    assert.equal(newBoard.grid[2][0], -1);
    assert.equal(newBoard.grid[2][1], -1);
    assert.equal(newBoard.grid[2][2], 0);
    assert.equal(newBoard.grid[2][3], 0);
  });

  it('slides vertical car down', () => {
    const cars = [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
      { id: 1, row: 0, col: 3, len: 2, dir: 'v', isTarget: false },
    ];
    const board = createBoard(cars);
    const newBoard = applyMove(board, { carId: 1, delta: 2 });
    assert.equal(newBoard.cars[1].row, 2);
    assert.equal(newBoard.grid[0][3], -1);
    assert.equal(newBoard.grid[1][3], -1);
    assert.equal(newBoard.grid[2][3], 1);
    assert.equal(newBoard.grid[3][3], 1);
  });

  it('does not mutate the original board', () => {
    const cars = [
      { id: 0, row: 2, col: 0, len: 2, dir: 'h', isTarget: true },
    ];
    const board = createBoard(cars);
    const newBoard = applyMove(board, { carId: 0, delta: 1 });
    assert.equal(board.cars[0].col, 0);
    assert.equal(newBoard.cars[0].col, 1);
  });
});

describe('LEVELS', () => {
  it('has at least 10 levels', () => {
    assert.ok(LEVELS.length >= 10, `Expected at least 10 levels, got ${LEVELS.length}`);
  });

  it('each level has exactly one target car', () => {
    for (let i = 0; i < LEVELS.length; i++) {
      const level = LEVELS[i];
      const targets = level.cars.filter(c => c.isTarget);
      assert.equal(targets.length, 1, `Level ${i + 1} should have exactly 1 target car`);
    }
  });

  it('none of the levels are pre-solved', () => {
    for (let i = 0; i < LEVELS.length; i++) {
      const board = createBoard(LEVELS[i].cars);
      assert.equal(isSolved(board), false, `Level ${i + 1} should not be pre-solved`);
    }
  });

  it('each level has valid car placements (no overlaps, within 6x6)', () => {
    for (let i = 0; i < LEVELS.length; i++) {
      const level = LEVELS[i];
      const grid = Array.from({ length: 6 }, () => Array(6).fill(-1));
      for (const car of level.cars) {
        for (let s = 0; s < car.len; s++) {
          const r = car.dir === 'v' ? car.row + s : car.row;
          const c = car.dir === 'h' ? car.col + s : car.col;
          assert.ok(r >= 0 && r < 6, `Level ${i + 1} car ${car.id} row ${r} out of bounds`);
          assert.ok(c >= 0 && c < 6, `Level ${i + 1} car ${car.id} col ${c} out of bounds`);
          assert.equal(grid[r][c], -1, `Level ${i + 1} car ${car.id} overlaps at (${r},${c})`);
          grid[r][c] = car.id;
        }
      }
    }
  });

  it('target car is always horizontal on row 2', () => {
    for (let i = 0; i < LEVELS.length; i++) {
      const target = LEVELS[i].cars.find(c => c.isTarget);
      assert.equal(target.row, 2, `Level ${i + 1} target should be on row 2`);
      assert.equal(target.dir, 'h', `Level ${i + 1} target should be horizontal`);
    }
  });
});
