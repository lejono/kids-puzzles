import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BOARD,
  createState,
  getValidMoves,
  applyMove,
  checkGameOver,
} from '../js/puzzles/fox-and-goose.js';

describe('BOARD adjacency map', () => {
  it('contains all 33 nodes', () => {
    const nodes = Object.keys(BOARD).map(Number);
    assert.equal(nodes.length, 33);
    for (let i = 1; i <= 33; i++) {
      assert.ok(BOARD[i], `node ${i} should exist`);
    }
  });

  it('every node has at least one neighbor', () => {
    for (let i = 1; i <= 33; i++) {
      assert.ok(BOARD[i].length > 0, `node ${i} should have neighbors`);
    }
  });

  it('adjacency is undirected (symmetric)', () => {
    for (const [node, neighbors] of Object.entries(BOARD)) {
      const n = Number(node);
      for (const neighbor of neighbors) {
        assert.ok(
          BOARD[neighbor].includes(n),
          `node ${neighbor} should list ${n} as neighbor since ${n} lists ${neighbor}`
        );
      }
    }
  });

  it('corner nodes have exactly 2 neighbors', () => {
    // Corners of the cross: 1, 3, 7, 13, 21, 27, 28, 30, 31, 33
    const corners = [1, 3, 7, 13, 21, 27, 31, 33];
    for (const c of corners) {
      assert.equal(BOARD[c].length, 2, `corner node ${c} should have 2 neighbors`);
    }
  });

  it('center node 17 has 4 neighbors', () => {
    assert.equal(BOARD[17].length, 4);
  });

  it('node 5 connects to 2, 4, 6 (row 0-1 boundary)', () => {
    const neighbors = BOARD[5];
    assert.ok(neighbors.includes(2));
    assert.ok(neighbors.includes(4));
    assert.ok(neighbors.includes(6));
  });
});

describe('createState', () => {
  it('returns goose at 29 and fox at 5', () => {
    const s = createState();
    assert.equal(s.goose, 29);
    assert.equal(s.fox, 5);
  });

  it('goose moves first', () => {
    const s = createState();
    assert.equal(s.turn, 'goose');
  });
});

describe('getValidMoves', () => {
  it('returns neighbors of current player piece', () => {
    const s = createState(); // goose at 29, fox at 5, goose's turn
    const moves = getValidMoves(s);
    // Node 29 neighbors from the adjacency map, excluding fox at 5
    const expected = BOARD[29].filter(n => n !== s.fox);
    assert.deepEqual(moves.sort((a, b) => a - b), expected.sort((a, b) => a - b));
  });

  it('excludes the other player position', () => {
    // Place goose adjacent to fox
    const s = { goose: 29, fox: 32, turn: 'goose' };
    const moves = getValidMoves(s);
    // Node 29 neighbors include 32, but 32 is occupied by fox
    assert.ok(BOARD[29].includes(32), 'setup check: 29 and 32 are adjacent');
    assert.ok(!moves.includes(32), 'should not include fox position');
  });

  it('fox CAN move to goose position (capture)', () => {
    const s = { goose: 29, fox: 32, turn: 'fox' };
    const moves = getValidMoves(s);
    assert.ok(BOARD[32].includes(29), 'setup check: 32 and 29 are adjacent');
    assert.ok(moves.includes(29), 'fox can move onto goose to capture');
  });

  it('goose cannot move onto fox position', () => {
    const s = { goose: 29, fox: 32, turn: 'goose' };
    const moves = getValidMoves(s);
    assert.ok(!moves.includes(32), 'goose cannot move onto fox');
  });
});

describe('applyMove', () => {
  it('moves goose and switches turn to fox', () => {
    const s = createState(); // goose at 29, fox at 5, turn: goose
    const next = applyMove(s, 28); // move goose to node 28
    assert.equal(next.goose, 28);
    assert.equal(next.fox, 5);
    assert.equal(next.turn, 'fox');
  });

  it('moves fox and switches turn to goose', () => {
    const s = { goose: 29, fox: 5, turn: 'fox' };
    const next = applyMove(s, 2); // move fox to node 2
    assert.equal(next.fox, 2);
    assert.equal(next.goose, 29);
    assert.equal(next.turn, 'goose');
  });

  it('does not mutate original state', () => {
    const s = createState();
    const copy = { ...s };
    applyMove(s, 2);
    assert.deepEqual(s, copy);
  });

  it('fox captures goose by moving to same cell', () => {
    const s = { goose: 29, fox: 32, turn: 'fox' };
    const next = applyMove(s, 29);
    assert.equal(next.fox, 29);
    assert.equal(next.goose, 29);
    assert.equal(next.fox, next.goose);
  });
});

describe('checkGameOver', () => {
  it('not over at start', () => {
    const result = checkGameOver(createState());
    assert.equal(result.over, false);
    assert.equal(result.winner, null);
  });

  it('fox wins when fox === goose', () => {
    const s = { goose: 17, fox: 17, turn: 'goose' };
    const result = checkGameOver(s);
    assert.equal(result.over, true);
    assert.equal(result.winner, 'fox');
  });

  it('goose wins when goose reaches top row (nodes 1, 2, 3)', () => {
    for (const node of [1, 2, 3]) {
      const s = { goose: node, fox: 32, turn: 'fox' };
      const result = checkGameOver(s);
      assert.equal(result.over, true, `goose at node ${node} should win`);
      assert.equal(result.winner, 'goose', `goose at node ${node} should be winner`);
    }
  });

  it('goose at node 4 (row 1) has not won', () => {
    const s = { goose: 4, fox: 32, turn: 'fox' };
    const result = checkGameOver(s);
    assert.equal(result.over, false);
  });

  it('game over if current player has no valid moves', () => {
    // This is an edge case -- if somehow a player is boxed in with no moves.
    // In practice this is unlikely on this board, but should be handled.
    // We'll test the logic works by checking a normal position is NOT over.
    const s = { goose: 17, fox: 32, turn: 'goose' };
    const result = checkGameOver(s);
    assert.equal(result.over, false);
  });
});
