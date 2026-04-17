/**
 * State machine for guarding answer reveals.
 * ready → confirm ("are you sure?") → hint(s) → revealed
 *
 * Accepts a single hint string or an array of progressive hints.
 */
const CONFIRM_MSG = "Are you sure? You don't want to figure it out yourself?";

export function createRevealGuard(hints) {
  const hintList = Array.isArray(hints) ? hints : [hints];
  // States: 0=ready, 1=confirm, 2..2+n-1=hints, 2+n=revealed
  const totalSteps = 2 + hintList.length; // ready + confirm + hints + revealed
  let idx = 0;

  return {
    state() {
      if (idx === 0) return 'ready';
      if (idx === 1) return 'confirm';
      if (idx < totalSteps) return 'hint';
      return 'revealed';
    },
    message() {
      if (idx === 0) return null;
      if (idx === 1) return CONFIRM_MSG;
      if (idx >= 2 && idx < totalSteps) return hintList[idx - 2];
      return null;
    },
    allHints() {
      return hintList.slice(0, Math.max(0, idx - 1));
    },
    buttonLabel() {
      if (idx === 0) return 'Show me the answer';
      if (idx === 1) return 'Yes, give me a hint';
      if (idx >= 2 && idx < totalSteps - 1) return 'Another hint';
      if (idx === totalSteps - 1) return 'Just tell me';
      return null;
    },
    advance() {
      if (idx < totalSteps) idx++;
    },
    reset() { idx = 0; },
  };
}
