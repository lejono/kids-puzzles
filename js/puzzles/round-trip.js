import { createRevealGuard } from '../lib/reveal-guard.js';

const rtGuard = createRevealGuard(
  "If the distance is 30 miles each way, how long does the outward trip take at 30mph?"
);

export const meta = {
  id: 'round-trip',
  title: 'The Round Trip',
  difficulty: 3,
  type: 'reveal',
  description: 'Can you make up for a slow journey on the way back?',
  icon: '🏎️',
  color: '#eab308',
};

export function render(container) {
  // innerHTML is safe here: all content is developer-controlled static strings.
  // The only dynamic output is number-formatted values computed from the slider.
  container.innerHTML = `
    <h2 class="puzzle-title">🏎️ The Round Trip</h2>

    <div class="reveal-text">
      <p>
        Sam drives from <strong>London to Brighton</strong> at
        <strong>30 mph</strong>. It&rsquo;s about 50 miles &mdash; but the exact
        distance doesn&rsquo;t matter for this puzzle.
      </p>
      <p style="margin-top:0.75rem;">
        Sam wants their <strong>overall average speed</strong> for the whole round
        trip to be <strong>60 mph</strong>.
      </p>
      <p style="margin-top:0.75rem; font-weight:600;">
        How fast must they drive on the return journey?
      </p>
    </div>

    <div style="background:#fefce8; border-radius:12px; border:1px solid #fde68a; padding:1.1rem 1.25rem; margin:1rem 0;">
      <label for="rt-slider" style="font-weight:600; display:block; margin-bottom:0.6rem;">
        Try a return speed:
      </label>

      <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:0.75rem;">
        <span style="font-size:0.85rem; color:#888; white-space:nowrap;">31 mph</span>
        <input id="rt-slider" type="range" min="31" max="300" value="90"
          style="flex:1; accent-color:#eab308; cursor:pointer;">
        <span style="font-size:0.85rem; color:#888; white-space:nowrap;">300 mph</span>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem;">
        <div style="background:#fff; border-radius:8px; padding:0.85rem; border-left:4px solid #eab308;">
          <div style="font-size:0.75rem; color:#888; text-transform:uppercase; letter-spacing:0.05em;">Return speed</div>
          <div id="rt-return-speed" style="font-size:1.5rem; font-weight:700; margin-top:0.2rem;">90 mph</div>
        </div>
        <div style="background:#fff; border-radius:8px; padding:0.85rem; border-left:4px solid #eab308;">
          <div style="font-size:0.75rem; color:#888; text-transform:uppercase; letter-spacing:0.05em;">Actual average</div>
          <div id="rt-avg-speed" style="font-size:1.5rem; font-weight:700; margin-top:0.2rem;">45.0 mph</div>
        </div>
      </div>

      <div id="rt-note" style="margin-top:0.65rem; font-size:0.85rem; font-style:italic; color:#92400e; min-height:1.2em;"></div>
    </div>

    <div id="rt-guard-msg"></div>

    ${rtGuard.state() !== 'revealed' ? `
      <div class="btn-group">
        <button id="rt-reveal-btn" class="btn btn-primary">${rtGuard.buttonLabel()}</button>
      </div>
    ` : ''}

    <div id="rt-reveal" class="reveal-answer${rtGuard.state() !== 'revealed' ? ' hidden' : ''}" style="margin-top:1.25rem;">
      <div style="font-size:1.15rem; margin-bottom:0.75rem;">
        🚫 <strong>It&rsquo;s impossible. No speed exists &mdash; not even the speed of light.</strong>
      </div>

      <p style="font-weight:400; margin-bottom:0.75rem;">
        Say the distance each way is 30 miles (it cancels out, but the numbers
        are clean). The outward leg takes <strong>1 hour</strong> (30 miles at 30 mph).
      </p>

      <p style="font-weight:400; margin-bottom:0.75rem;">
        For a 60 mph average over the <strong>60-mile round trip</strong>, the
        total journey must take exactly <strong>1 hour</strong>.
      </p>

      <p style="font-weight:400; margin-bottom:0.75rem;">
        But the outward leg already used up that entire hour. The return journey
        must take <strong>zero time</strong> &mdash; which means infinite speed.
        No finite speed can ever close the gap.
      </p>

      <div style="background:#fef9c3; border-radius:8px; padding:0.85rem 1rem; margin-top:0.75rem; font-size:0.9rem; color:#78350f;">
        <strong>The key insight:</strong> Average speed is <em>total distance
        &divide; total time</em>, not the average of the two speeds. Doubling
        your speed on the return leg doesn&rsquo;t halve the total time &mdash;
        the outward half already dominates the time budget.
      </div>
    </div>
  `;

  const slider      = container.querySelector('#rt-slider');
  const returnSpeed = container.querySelector('#rt-return-speed');
  const avgSpeed    = container.querySelector('#rt-avg-speed');
  const note        = container.querySelector('#rt-note');
  const revealBtn   = container.querySelector('#rt-reveal-btn');
  const revealDiv   = container.querySelector('#rt-reveal');

  function update() {
    const v = parseInt(slider.value, 10);
    returnSpeed.textContent = `${v} mph`;

    // Average speed for a round trip when outward = 30 mph, return = v mph:
    // avg = 2d / (d/30 + d/v) = 2 / (1/30 + 1/v) — distance cancels.
    const avg = 2 / (1 / 30 + 1 / v);
    const avgRounded = avg.toFixed(1);
    avgSpeed.textContent = `${avgRounded} mph`;

    const TARGET = 60;
    if (avg >= TARGET) {
      avgSpeed.style.color = '#16a34a'; // green — but this can't actually happen
    } else {
      avgSpeed.style.color = '#dc2626'; // red
    }

    if (v >= 290) {
      note.textContent = 'Even at 300 mph you can\'t reach 60 mph average — it\'s mathematically impossible!';
      note.style.color = '#991b1b';
    } else if (v >= 150) {
      note.textContent = 'Getting faster… but the average keeps falling short.';
      note.style.color = '#92400e';
    } else {
      note.textContent = '';
    }
  }

  slider.addEventListener('input', update);
  update();

  // Developer-controlled content only — innerHTML is safe here.
  const guardMsgEl = container.querySelector('#rt-guard-msg');

  revealBtn?.addEventListener('click', () => {
    rtGuard.advance();
    if (rtGuard.state() === 'revealed') {
      revealDiv.classList.remove('hidden');
      revealBtn.parentElement.remove();
      guardMsgEl.remove();
      revealDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
      revealBtn.textContent = rtGuard.buttonLabel();
      const msg = rtGuard.message();
      if (msg) {
        guardMsgEl.innerHTML = `<p style="margin-bottom:0.75rem; font-size:0.95rem; color:#b45309; text-align:center;
          background:#fef3c7; border-radius:8px; padding:0.75rem 1rem;">${msg}</p>`;
      }
    }
  });
}
