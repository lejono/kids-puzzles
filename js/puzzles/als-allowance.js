import { createRevealGuard } from '../lib/reveal-guard.js';

const aaGuard = createRevealGuard(
  "Try sliding to day 20 first. Notice anything about how fast it's growing?"
);

export const meta = {
  id: 'als-allowance',
  title: "Alex's Allowance",
  difficulty: 1,
  type: 'reveal',
  description: 'A penny today, double tomorrow — how bad could it be?',
  icon: '💰',
  color: '#22c55e',
};

function formatMoney(cents) {
  if (cents < 100) return `${cents}¢`;
  const dollars = cents / 100;
  if (dollars < 1_000) return `$${dollars.toFixed(2)}`;
  if (dollars < 1_000_000) return `$${(dollars / 1_000).toFixed(1)}k`;
  return `$${(dollars / 1_000_000).toFixed(2)}m`;
}

function growthColor(t) {
  const stops = [
    { t: 0.0, r: 34,  g: 197, b: 94  },
    { t: 0.5, r: 245, g: 158, b: 11  },
    { t: 1.0, r: 239, g: 68,  b: 68  },
  ];
  let lo = stops[0], hi = stops[1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (t <= stops[i + 1].t) { lo = stops[i]; hi = stops[i + 1]; break; }
  }
  const u = (t - lo.t) / (hi.t - lo.t);
  const r = Math.round(lo.r + u * (hi.r - lo.r));
  const g = Math.round(lo.g + u * (hi.g - lo.g));
  const b = Math.round(lo.b + u * (hi.b - lo.b));
  return `rgb(${r},${g},${b})`;
}

export function render(container) {
  const MAX_DAY = 30;
  const dayPayment  = (d) => Math.pow(2, d - 1);
  const runningTotal = (d) => Math.pow(2, d) - 1;
  const maxPayment = dayPayment(MAX_DAY);
  const totalAnswer = formatMoney(runningTotal(MAX_DAY));

  let guessed = false;
  let guessValue = null;

  function renderPuzzle() {
    // Developer-controlled content only.
    container.innerHTML = `
      <h2 class="puzzle-title">Alex's Allowance</h2>

      <div class="reveal-text">
        <p>Alex walks up to their parent with a big smile.</p>
        <p style="margin-top:0.75rem; font-style:italic; border-left:3px solid #22c55e; padding-left:0.75rem;">
          "Here's a deal. Give me <strong>1 penny</strong> today.
          Tomorrow, <strong>2 pennies</strong>. Next day, <strong>4 pennies</strong>.
          Just keep doubling every day for all of April — then I'll never ask for
          pocket money again!"
        </p>
        <p style="margin-top:0.75rem;">
          Their parent laughs. <em>"A penny? You've got a deal!"</em>
          After all, how much could a few pennies add up to?
        </p>
      </div>

      ${!guessed ? `
        <div style="margin:1.5rem 0; padding:1.25rem; background:#f0fdf4; border-radius:12px; text-align:center;">
          <p style="font-weight:700; font-size:1.1rem; margin-bottom:1rem;">
            How much do you think Alex's parent will end up paying in total?
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
            <button class="btn btn-secondary guess-btn" data-guess="$1">About $1</button>
            <button class="btn btn-secondary guess-btn" data-guess="$100">About $100</button>
            <button class="btn btn-secondary guess-btn" data-guess="$10,000">About $10,000</button>
            <button class="btn btn-secondary guess-btn" data-guess="$1 million">About $1 million</button>
            <button class="btn btn-secondary guess-btn" data-guess="$10 million">About $10 million</button>
          </div>
        </div>
      ` : `
        <div style="margin:1rem 0; padding:0.75rem 1rem; background:#fef3c7; border-radius:8px; text-align:center;">
          Your guess: <strong>${guessValue}</strong>
        </div>

        <p style="margin:1rem 0; font-weight:600;">Drag the slider to watch the pennies pile up...</p>

        <div style="display:flex; align-items:center; gap:1rem; margin-bottom:1rem;">
          <label for="aa-slider" style="white-space:nowrap; font-weight:600;">Day:</label>
          <input id="aa-slider" type="range" min="1" max="${MAX_DAY}" value="1"
            style="flex:1; accent-color:#22c55e; cursor:pointer;">
          <span id="aa-day-label" style="font-weight:700; min-width:2.5ch; text-align:right;">1</span>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem; margin-bottom:1.25rem;">
          <div id="aa-today-box" style="background:#f0fdf4; border-radius:12px; padding:1rem; border-left:4px solid #22c55e;">
            <div style="font-size:0.8rem; color:#555; text-transform:uppercase; letter-spacing:0.05em;">Today's payment</div>
            <div id="aa-today-val" style="font-size:1.6rem; font-weight:700; margin-top:0.25rem;">1¢</div>
          </div>
          <div id="aa-total-box" style="background:#f0fdf4; border-radius:12px; padding:1rem; border-left:4px solid #22c55e;">
            <div style="font-size:0.8rem; color:#555; text-transform:uppercase; letter-spacing:0.05em;">Running total</div>
            <div id="aa-total-val" style="font-size:1.6rem; font-weight:700; margin-top:0.25rem;">1¢</div>
          </div>
        </div>

        <div style="margin-bottom:1.25rem;">
          <div style="position:relative; height:28px; background:#eee; border-radius:8px; overflow:hidden;">
            <div id="aa-bar" style="height:100%; width:0%; border-radius:8px; background:#22c55e; transition:width 0.2s ease, background 0.2s ease;"></div>
          </div>
          <div style="display:flex; justify-content:space-between; font-size:0.72rem; color:#888; margin-top:0.2rem;">
            <span>Day 1 = 1¢</span>
            <span>Day 30 = $5,368,709.12</span>
          </div>
        </div>

        ${aaGuard.message() ? `
          <p style="margin-bottom:0.75rem; font-size:0.95rem; color:#b45309; text-align:center;
            background:#fef3c7; border-radius:8px; padding:0.75rem 1rem;">
            ${aaGuard.message()}
          </p>
        ` : ''}

        ${aaGuard.state() !== 'revealed' ? `
          <div class="btn-group">
            <button id="aa-reveal-btn" class="btn btn-primary">${aaGuard.buttonLabel()}</button>
          </div>
        ` : ''}

        <div id="aa-reveal" class="reveal-answer${aaGuard.state() !== 'revealed' ? ' hidden' : ''}" style="margin-top:1.25rem;">
          <div style="font-size:1.1rem; margin-bottom:0.75rem;">
            &#x1F4B8; <strong>Alex's parent owes $10,737,418.23 in total.</strong>
            On day 30 alone, the payment is <strong>$5,368,709.12</strong>.
          </div>
          <p style="font-size:0.95rem; font-weight:400; margin-bottom:0.5rem;">
            That's over <strong>ten million dollars</strong> from a single penny.
          </p>
          <p style="font-size:0.9rem; color:#555; margin-bottom:0.5rem;">
            <strong>Why does it grow so fast?</strong> Each day's payment is bigger than
            <em>all previous days combined</em>. The running total is always exactly
            one penny less than twice the last day's payment.
          </p>
          <p style="font-size:0.9rem; color:#555;">
            This is <strong>exponential growth</strong>: the amount doubles at every step,
            so it starts invisibly small but becomes enormous shockingly quickly.
            By day 10, the total is less than $11. By day 20, over $10,000.
            By day 30 — over $10 million.
          </p>
        </div>
      `}
    `;

    // Guess buttons
    container.querySelectorAll('.guess-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        guessed = true;
        guessValue = btn.dataset.guess;
        renderPuzzle();
      });
    });

    if (!guessed) return;

    // Slider logic
    const slider    = container.querySelector('#aa-slider');
    const dayLabel  = container.querySelector('#aa-day-label');
    const todayVal  = container.querySelector('#aa-today-val');
    const totalVal  = container.querySelector('#aa-total-val');
    const bar       = container.querySelector('#aa-bar');
    const todayBox  = container.querySelector('#aa-today-box');
    const totalBox  = container.querySelector('#aa-total-box');
    const revealBtn = container.querySelector('#aa-reveal-btn');
    const revealDiv = container.querySelector('#aa-reveal');

    function update() {
      const day     = parseInt(slider.value, 10);
      dayLabel.textContent = day;

      const payment = dayPayment(day);
      const total   = runningTotal(day);
      const t       = (day - 1) / (MAX_DAY - 1);
      const col     = growthColor(t);

      todayVal.textContent = formatMoney(payment);
      totalVal.textContent = formatMoney(total);

      todayBox.style.borderLeftColor = col;
      totalBox.style.borderLeftColor = col;
      const alpha  = 0.07 + t * 0.10;
      const tintR  = Math.round(34  + t * (239 - 34));
      const tintG  = Math.round(197 + t * (68  - 197));
      const tintB  = Math.round(94  + t * (68  - 94));
      todayBox.style.background = `rgba(${tintR},${tintG},${tintB},${alpha})`;
      totalBox.style.background = `rgba(${tintR},${tintG},${tintB},${alpha})`;

      const logMax = Math.log2(maxPayment + 1);
      const logPay = Math.log2(payment + 1);
      bar.style.width      = `${(logPay / logMax) * 100}%`;
      bar.style.background = col;
      slider.style.accentColor = col;
    }

    slider.addEventListener('input', update);
    update();

    if (aaGuard.state() === 'revealed') {
      slider.value = String(MAX_DAY);
      update();
    }

    revealBtn?.addEventListener('click', () => {
      aaGuard.advance();
      renderPuzzle();
    });
  }

  renderPuzzle();
}
