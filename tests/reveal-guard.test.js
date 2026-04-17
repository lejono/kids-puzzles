import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRevealGuard } from '../js/lib/reveal-guard.js';

describe('createRevealGuard', () => {
  it('starts in ready state', () => {
    const guard = createRevealGuard('Try thinking about time.');
    assert.equal(guard.state(), 'ready');
    assert.equal(guard.message(), null);
  });

  it('first advance goes to confirm state with nudge message', () => {
    const guard = createRevealGuard('Try thinking about time.');
    guard.advance();
    assert.equal(guard.state(), 'confirm');
    assert.equal(guard.message(), "Are you sure? You don't want to figure it out yourself?");
  });

  it('second advance goes to hint state with the hint', () => {
    const guard = createRevealGuard('Try thinking about time.');
    guard.advance();
    guard.advance();
    assert.equal(guard.state(), 'hint');
    assert.equal(guard.message(), 'Try thinking about time.');
  });

  it('third advance goes to revealed state', () => {
    const guard = createRevealGuard('Try thinking about time.');
    guard.advance();
    guard.advance();
    guard.advance();
    assert.equal(guard.state(), 'revealed');
  });

  it('stays in revealed state on further advances', () => {
    const guard = createRevealGuard('A hint.');
    guard.advance();
    guard.advance();
    guard.advance();
    guard.advance();
    assert.equal(guard.state(), 'revealed');
  });

  it('reset returns to ready state', () => {
    const guard = createRevealGuard('A hint.');
    guard.advance();
    guard.advance();
    guard.reset();
    assert.equal(guard.state(), 'ready');
    assert.equal(guard.message(), null);
  });

  it('buttonLabel changes at each stage', () => {
    const guard = createRevealGuard('A hint.');
    assert.equal(guard.buttonLabel(), 'Show me the answer');
    guard.advance();
    assert.equal(guard.buttonLabel(), 'Yes, give me a hint');
    guard.advance();
    assert.equal(guard.buttonLabel(), 'Just tell me');
    guard.advance();
    assert.equal(guard.buttonLabel(), null); // no button once revealed
  });
});
