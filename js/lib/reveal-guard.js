/**
 * State machine for guarding answer reveals.
 * ready → confirm ("are you sure?") → hint → revealed
 */
const STATES = ['ready', 'confirm', 'hint', 'revealed'];

const LABELS = {
  ready: 'Show me the answer',
  confirm: 'Yes, give me a hint',
  hint: 'Just tell me',
  revealed: null,
};

const CONFIRM_MSG = "Are you sure? You don't want to figure it out yourself?";

export function createRevealGuard(hint) {
  let idx = 0;

  return {
    state()  { return STATES[idx]; },
    message() {
      if (idx === 0) return null;
      if (idx === 1) return CONFIRM_MSG;
      if (idx === 2) return hint;
      return null;
    },
    buttonLabel() { return LABELS[STATES[idx]]; },
    advance() {
      if (idx < STATES.length - 1) idx++;
    },
    reset() { idx = 0; },
  };
}
