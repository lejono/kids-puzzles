import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { maxRegions, countIntersections, countRegions } from '../js/puzzles/cutting-the-pie.js';

describe('maxRegions', () => {
  it('0 cuts → 1 region', () => {
    assert.equal(maxRegions(0), 1);
  });

  it('1 cut → 2 regions', () => {
    assert.equal(maxRegions(1), 2);
  });

  it('2 cuts → 4 regions', () => {
    assert.equal(maxRegions(2), 4);
  });

  it('3 cuts → 7 regions', () => {
    assert.equal(maxRegions(3), 7);
  });

  it('6 cuts → 22 regions', () => {
    assert.equal(maxRegions(6), 22);
  });
});

describe('countIntersections', () => {
  it('parallel horizontal lines → 0 intersections', () => {
    const lines = [
      { x1: -0.9, y1: 0.3, x2: 0.9, y2: 0.3 },
      { x1: -0.9, y1: -0.3, x2: 0.9, y2: -0.3 },
    ];
    assert.equal(countIntersections(lines), 0);
  });

  it('crossing diagonal lines → 1 intersection', () => {
    const lines = [
      { x1: -0.8, y1: -0.8, x2: 0.8, y2: 0.8 },
      { x1: -0.8, y1: 0.8, x2: 0.8, y2: -0.8 },
    ];
    assert.equal(countIntersections(lines), 1);
  });
});

describe('countRegions', () => {
  it('0 lines, 0 intersections → 1', () => {
    assert.equal(countRegions(0, 0), 1);
  });

  it('1 line, 0 intersections → 2', () => {
    assert.equal(countRegions(1, 0), 2);
  });

  it('2 lines, 1 intersection → 4', () => {
    assert.equal(countRegions(2, 1), 4);
  });

  it('3 lines, 3 intersections → 7', () => {
    assert.equal(countRegions(3, 3), 7);
  });
});
