import { frac, add, equals, compare, toString } from '../lib/fractions.js';

export const meta = {
  id: 'fraction-potion',
  title: 'Fraction Potion',
  difficulty: 1,
  type: 'game',
  description: 'Mix magical ingredients to brew the perfect potion',
  icon: '🧪',
  color: '#7c3aed',
};

// Level data — 10 progressive levels
export const LEVELS = [
  { target: frac(1, 2),  cups: [frac(1, 4), frac(1, 4), frac(1, 3)] },
  { target: frac(3, 4),  cups: [frac(1, 2), frac(1, 4), frac(1, 3)] },
  { target: frac(2, 3),  cups: [frac(1, 2), frac(1, 6), frac(1, 4)] },
  { target: frac(1, 1),  cups: [frac(1, 2), frac(1, 3), frac(1, 6), frac(1, 4)] },
  { target: frac(5, 6),  cups: [frac(1, 2), frac(1, 3), frac(1, 4), frac(1, 6)] },
  { target: frac(7, 12), cups: [frac(1, 3), frac(1, 4), frac(1, 2), frac(1, 6)] },
  { target: frac(5, 8),  cups: [frac(1, 2), frac(1, 4), frac(1, 8), frac(1, 3)] },
  { target: frac(11, 12), cups: [frac(1, 2), frac(1, 3), frac(1, 4), frac(1, 6), frac(1, 12)] },
  { target: frac(3, 5),  cups: [frac(1, 5), frac(2, 5), frac(1, 10), frac(1, 2)] },
  { target: frac(23, 24), cups: [frac(1, 2), frac(1, 3), frac(1, 8), frac(1, 4), frac(1, 6)] },
];

/**
 * Check whether an array of selected cups hits, exceeds, or falls below a target.
 * @param {Array<{n:number,d:number}>} selectedCups
 * @param {{n:number,d:number}} target
 * @returns {'exact'|'over'|'under'}
 */
export function checkSolution(selectedCups, target) {
  const sum = selectedCups.reduce((acc, cup) => add(acc, cup), frac(0, 1));
  if (equals(sum, target)) return 'exact';
  if (compare(sum, target) > 0) return 'over';
  return 'under';
}

// --- UI ---

export function render(container) {
  let currentLevel = 0;
  let selected = new Set(); // indices of selected cups

  function currentSum() {
    const level = LEVELS[currentLevel];
    const chosen = [...selected].map(i => level.cups[i]);
    return chosen.reduce((acc, cup) => add(acc, cup), frac(0, 1));
  }

  function fillPercent(sum, target) {
    // sum/target as a percentage, capped at 120% for display
    const pct = (sum.n * target.d) / (sum.d * target.n) * 100;
    return Math.min(pct, 120);
  }

  function draw() {
    const level = LEVELS[currentLevel];
    const { target, cups } = level;
    const sum = currentSum();
    const result = checkSolution([...selected].map(i => cups[i]), target);

    const pct = selected.size > 0 ? fillPercent(sum, target) : 0;

    let fillColor;
    if (result === 'exact') fillColor = '#16a34a';
    else if (result === 'over') fillColor = '#dc2626';
    else fillColor = '#7c3aed';

    const sumLabel = selected.size === 0 ? '0' : toString(sum);

    const isComplete = result === 'exact';
    const isFinal = currentLevel === LEVELS.length - 1;

    // Cup buttons
    const cupButtons = cups.map((cup, i) => {
      const active = selected.has(i);
      return '<button class="fp-cup' + (active ? ' fp-cup--active' : '') + '" data-idx="' + i + '" aria-pressed="' + active + '">' + toString(cup) + '</button>';
    }).join('');

    // Action buttons
    const resetBtn = '<button class="btn btn-secondary fp-reset">Reset</button>';
    const nextBtn = isComplete && !isFinal
      ? '<button class="btn btn-primary fp-next">Next Level &rarr;</button>'
      : '';
    const doneMsg = isComplete && isFinal
      ? '<div class="fp-done">&#127881; You completed all levels!</div>'
      : '';

    // Status message
    let statusMsg = 'Level ' + (currentLevel + 1) + ' of ' + LEVELS.length;
    if (result === 'exact') statusMsg = 'Perfect brew! &#10024;';
    else if (result === 'over') statusMsg = 'Overflow! &#128165;';

    const html = '<style>'
      + '.fp-target{font-size:1.5rem;font-weight:700;color:#7c3aed;margin-bottom:1.25rem;text-align:center}'
      + '.fp-cauldron-wrap{display:flex;flex-direction:column;align-items:center;margin-bottom:1.5rem}'
      + '.fp-cauldron{position:relative;width:140px;height:140px;border:4px solid #4b2d8a;border-radius:0 0 70px 70px;background:#f3f0ff;overflow:hidden;margin-bottom:0.5rem}'
      + '.fp-fill{position:absolute;bottom:0;left:0;width:100%;transition:height 0.3s ease,background 0.3s ease}'
      + '.fp-sum-label{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:1.2rem;font-weight:700;color:#2d2d2d;z-index:1}'
      + '.fp-status{font-size:1rem;font-weight:600;color:#2d2d2d;min-height:1.5em;text-align:center}'
      + '.fp-cups{display:flex;flex-wrap:wrap;gap:0.5rem;justify-content:center;margin-bottom:1.25rem}'
      + '.fp-cup{padding:0.6rem 1rem;border:2px solid #7c3aed;border-radius:10px;background:#f3f0ff;color:#7c3aed;font-size:1.1rem;font-weight:700;cursor:pointer;transition:background 0.15s,color 0.15s,transform 0.1s}'
      + '.fp-cup:hover{background:#ede9fe}'
      + '.fp-cup--active{background:#7c3aed;color:#fff;transform:translateY(-2px)}'
      + '.fp-cup--active:hover{background:#6d28d9}'
      + '.fp-done{margin-top:0.75rem;font-size:1.1rem;font-weight:700;color:#16a34a;text-align:center}'
      + '</style>'
      + '<div class="puzzle-title">&#129514; Fraction Potion</div>'
      + '<div class="puzzle-instructions">Tap measuring cups to pour them in. Hit the exact target to brew the perfect potion!</div>'
      + '<div class="fp-target">Fill to: ' + toString(target) + '</div>'
      + '<div class="fp-cauldron-wrap">'
      + '  <div class="fp-cauldron">'
      + '    <div class="fp-fill" style="height:' + pct + '%;background:' + fillColor + '"></div>'
      + '    <div class="fp-sum-label">' + sumLabel + '</div>'
      + '  </div>'
      + '  <div class="fp-status">' + statusMsg + '</div>'
      + '</div>'
      + '<div class="fp-cups">' + cupButtons + '</div>'
      + '<div class="btn-group" style="justify-content:center">' + resetBtn + nextBtn + '</div>'
      + doneMsg;

    // developer-controlled content only; no user input rendered
    container.innerHTML = html;  // eslint-disable-line no-unsanitized/property

    // Bind cup toggle events
    container.querySelectorAll('.fp-cup').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        if (selected.has(idx)) {
          selected.delete(idx);
        } else {
          selected.add(idx);
        }
        draw();
      });
    });

    container.querySelector('.fp-reset').addEventListener('click', () => {
      selected.clear();
      draw();
    });

    const nextButton = container.querySelector('.fp-next');
    if (nextButton) {
      nextButton.addEventListener('click', () => {
        currentLevel++;
        selected.clear();
        draw();
      });
    }
  }

  draw();
}
