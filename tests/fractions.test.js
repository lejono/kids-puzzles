import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { frac, simplify, add, equals, compare, toString } from '../js/lib/fractions.js';

describe('frac', () => {
  it('creates a fraction object with n and d', () => {
    const f = frac(3, 4);
    assert.equal(f.n, 3);
    assert.equal(f.d, 4);
  });
});

describe('simplify', () => {
  it('reduces 2/4 to 1/2', () => {
    assert.deepEqual(simplify(frac(2, 4)), frac(1, 2));
  });

  it('reduces 6/9 to 2/3', () => {
    assert.deepEqual(simplify(frac(6, 9)), frac(2, 3));
  });

  it('leaves 3/7 unchanged', () => {
    assert.deepEqual(simplify(frac(3, 7)), frac(3, 7));
  });

  it('reduces 0/5 to 0/1', () => {
    assert.deepEqual(simplify(frac(0, 5)), frac(0, 1));
  });
});

describe('add', () => {
  it('1/4 + 1/4 = 1/2', () => {
    assert.deepEqual(add(frac(1, 4), frac(1, 4)), frac(1, 2));
  });

  it('1/2 + 1/3 = 5/6', () => {
    assert.deepEqual(add(frac(1, 2), frac(1, 3)), frac(5, 6));
  });

  it('1/3 + 1/6 = 1/2', () => {
    assert.deepEqual(add(frac(1, 3), frac(1, 6)), frac(1, 2));
  });

  it('0 + 3/4 = 3/4', () => {
    assert.deepEqual(add(frac(0, 1), frac(3, 4)), frac(3, 4));
  });
});

describe('equals', () => {
  it('1/2 equals 2/4', () => {
    assert.equal(equals(frac(1, 2), frac(2, 4)), true);
  });

  it('1/3 does not equal 1/2', () => {
    assert.equal(equals(frac(1, 3), frac(1, 2)), false);
  });
});

describe('compare', () => {
  it('1/2 > 1/3 returns 1', () => {
    assert.equal(compare(frac(1, 2), frac(1, 3)), 1);
  });

  it('1/4 < 1/3 returns -1', () => {
    assert.equal(compare(frac(1, 4), frac(1, 3)), -1);
  });

  it('2/4 = 1/2 returns 0', () => {
    assert.equal(compare(frac(2, 4), frac(1, 2)), 0);
  });
});

describe('toString', () => {
  it('3/4 renders as "3/4"', () => {
    assert.equal(toString(frac(3, 4)), '3/4');
  });

  it('1/1 renders as "1"', () => {
    assert.equal(toString(frac(1, 1)), '1');
  });

  it('0/1 renders as "0"', () => {
    assert.equal(toString(frac(0, 1)), '0');
  });
});
