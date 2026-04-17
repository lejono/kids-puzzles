import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { frac, add, equals } from '../js/lib/fractions.js';
import { checkSolution, LEVELS } from '../js/puzzles/fraction-potion.js';

describe('checkSolution', () => {
  it('returns "exact" when selected cups sum to target', () => {
    const target = frac(1, 2);
    const cups = [frac(1, 4), frac(1, 4)];
    assert.equal(checkSolution(cups, target), 'exact');
  });

  it('returns "over" when selected cups exceed target', () => {
    const target = frac(1, 2);
    const cups = [frac(1, 2), frac(1, 4)];
    assert.equal(checkSolution(cups, target), 'over');
  });

  it('returns "under" when selected cups are below target', () => {
    const target = frac(3, 4);
    const cups = [frac(1, 4)];
    assert.equal(checkSolution(cups, target), 'under');
  });

  it('returns "under" when no cups selected', () => {
    const target = frac(1, 2);
    assert.equal(checkSolution([], target), 'under');
  });

  it('handles unlike denominators: 1/2 + 1/3 = 5/6', () => {
    const target = frac(5, 6);
    const cups = [frac(1, 2), frac(1, 3)];
    assert.equal(checkSolution(cups, target), 'exact');
  });

  it('handles unlike denominators resulting in over', () => {
    const target = frac(1, 3);
    const cups = [frac(1, 2), frac(1, 3)];
    assert.equal(checkSolution(cups, target), 'over');
  });
});

describe('LEVELS', () => {
  it('has at least 10 levels', () => {
    assert.ok(LEVELS.length >= 10, `expected >= 10 levels, got ${LEVELS.length}`);
  });

  it('each level has a target and cups array', () => {
    for (const [i, level] of LEVELS.entries()) {
      assert.ok(level.target, `level ${i} missing target`);
      assert.ok(Array.isArray(level.cups), `level ${i} cups is not an array`);
      assert.ok(level.cups.length > 0, `level ${i} has no cups`);
    }
  });

  it('each level is solvable (some subset of cups equals target)', () => {
    for (const [i, level] of LEVELS.entries()) {
      const { target, cups } = level;
      const n = cups.length;
      let solvable = false;

      // Bitmask over all non-empty subsets
      for (let mask = 1; mask < (1 << n); mask++) {
        let sum = frac(0, 1);
        for (let j = 0; j < n; j++) {
          if (mask & (1 << j)) {
            sum = add(sum, cups[j]);
          }
        }
        if (equals(sum, target)) {
          solvable = true;
          break;
        }
      }

      assert.ok(solvable, `level ${i} is not solvable: target=${target.n}/${target.d}`);
    }
  });
});
