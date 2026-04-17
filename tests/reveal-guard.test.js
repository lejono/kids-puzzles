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

describe('createRevealGuard with multiple hints', () => {
  it('cycles through all hints before revealing', () => {
    const guard = createRevealGuard(['Hint 1', 'Hint 2', 'Hint 3']);
    guard.advance(); // confirm
    assert.equal(guard.state(), 'confirm');
    guard.advance(); // hint 1
    assert.equal(guard.state(), 'hint');
    assert.equal(guard.message(), 'Hint 1');
    guard.advance(); // hint 2
    assert.equal(guard.state(), 'hint');
    assert.equal(guard.message(), 'Hint 2');
    guard.advance(); // hint 3
    assert.equal(guard.state(), 'hint');
    assert.equal(guard.message(), 'Hint 3');
    guard.advance(); // revealed
    assert.equal(guard.state(), 'revealed');
  });

  it('buttonLabel says "Another hint" between hints', () => {
    const guard = createRevealGuard(['Hint 1', 'Hint 2']);
    guard.advance(); // confirm
    assert.equal(guard.buttonLabel(), 'Yes, give me a hint');
    guard.advance(); // hint 1
    assert.equal(guard.buttonLabel(), 'Another hint');
    guard.advance(); // hint 2 (last)
    assert.equal(guard.buttonLabel(), 'Just tell me');
    guard.advance(); // revealed
    assert.equal(guard.buttonLabel(), null);
  });

  it('shows all accumulated hints', () => {
    const guard = createRevealGuard(['Hint 1', 'Hint 2']);
    guard.advance(); // confirm
    guard.advance(); // hint 1
    assert.deepEqual(guard.allHints(), ['Hint 1']);
    guard.advance(); // hint 2
    assert.deepEqual(guard.allHints(), ['Hint 1', 'Hint 2']);
  });

  it('single string still works as before', () => {
    const guard = createRevealGuard('Only hint');
    guard.advance();
    guard.advance();
    assert.equal(guard.message(), 'Only hint');
    assert.equal(guard.buttonLabel(), 'Just tell me');
    guard.advance();
    assert.equal(guard.state(), 'revealed');
  });
});
