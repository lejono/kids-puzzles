import { createRevealGuard } from '../lib/reveal-guard.js';

const rtGuard = createRevealGuard(
  "If the distance is d km, how long does the outward trip take at 60 km/h?"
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
        Sam drives from <strong>Toronto to Montreal</strong> at
        <strong>60 km/h</strong>. Then they turn around and drive
        <strong>back from Montreal to Toronto</strong> along the same road.
      </p>
      <p style="margin-top:0.75rem;">
        Sam wants their <strong>average speed for the entire round trip
        (Toronto &rarr; Montreal &rarr; Toronto)</strong> to be
        <strong>120 km/h</strong>.
      </p>
      <p style="margin-top:0.75rem; font-weight:600;">
        How fast must they drive on the way back?
      </p>
    </div>

    <div style="background:#fefce8; border-radius:12px; border:1px solid #fde68a; padding:1.1rem 1.25rem; margin:1rem 0;">
      <label for="rt-slider" style="font-weight:600; display:block; margin-bottom:0.6rem;">
        Try a return speed:
      </label>

      <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:0.75rem;">
        <span style="font-size:0.85rem; color:#888; white-space:nowrap;">61 km/h</span>
        <input id="rt-slider" type="range" min="61" max="600" value="180"
          style="flex:1; accent-color:#eab308; cursor:pointer;">
        <span style="font-size:0.85rem; color:#888; white-space:nowrap;">600 km/h</span>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem; margin-bottom:0.75rem;">
        <div style="background:#fff; border-radius:8px; padding:0.85rem; border-left:4px solid #eab308;">
          <div style="font-size:0.75rem; color:#888; text-transform:uppercase; letter-spacing:0.05em;">Return speed</div>
          <div id="rt-return-speed" style="font-size:1.5rem; font-weight:700; margin-top:0.2rem;">180 km/h</div>
        </div>
        <div style="background:#fff; border-radius:8px; padding:0.85rem; border-left:4px solid #eab308;">
          <div style="font-size:0.75rem; color:#888; text-transform:uppercase; letter-spacing:0.05em;">Actual average</div>
          <div id="rt-avg-speed" style="font-size:1.5rem; font-weight:700; margin-top:0.2rem;">90.0 km/h</div>
        </div>
      </div>

      <div id="rt-formula" style="background:#fffbeb; border-radius:8px; padding:0.85rem 1rem; font-size:0.88rem; line-height:1.7; color:#44403c; font-family:monospace;"></div>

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
        Call the one-way distance <em>d</em> km. At 60 km/h, the outward trip
        takes <strong>d &divide; 60 = d/60 hours</strong>.
      </p>

      <p style="font-weight:400; margin-bottom:0.75rem;">
        For a 120 km/h average over the <strong>2d km round trip</strong>, Sam
        needs the total journey to take 2d &divide; 120 = <strong>d/60 hours in
        total</strong>.
      </p>

      <p style="font-weight:400; margin-bottom:0.75rem;">
        But the outward trip <em>already</em> took d/60 hours. That means Sam
        has <strong>zero time left</strong> for the return journey.
      </p>

      <p style="font-weight:400; margin-bottom:0.75rem;">
        No matter how fast Sam drives back, the average can never reach
        120 km/h.
      </p>

      <div style="background:#fef9c3; border-radius:8px; padding:0.85rem 1rem; margin-top:0.75rem; font-size:0.9rem; color:#78350f;">
        <strong>The key insight:</strong> Average speed is <em>total distance
        &divide; total time</em>, not the average of the two speeds. Because the
        outward leg is so slow, it consumes the <em>entire</em> time budget
        all by itself &mdash; leaving nothing for the return.
      </div>
    </div>
  `;

  const slider      = container.querySelector('#rt-slider');
  const returnSpeed = container.querySelector('#rt-return-speed');
  const avgSpeed    = container.querySelector('#rt-avg-speed');
  const formula     = container.querySelector('#rt-formula');
  const note        = container.querySelector('#rt-note');
  const revealBtn   = container.querySelector('#rt-reveal-btn');
  const revealDiv   = container.querySelector('#rt-reveal');

  function update() {
    const v = parseInt(slider.value, 10);
    returnSpeed.textContent = `${v} km/h`;

    // Average speed for a round trip when outward = 60 km/h, return = v km/h:
    // avg = 2d / (d/60 + d/v) = 2 / (1/60 + 1/v) — distance cancels.
    const avg = 2 / (1 / 60 + 1 / v);
    const avgRounded = avg.toFixed(1);
    avgSpeed.textContent = `${avgRounded} km/h`;

    const TARGET = 120;
    avgSpeed.style.color = avg >= TARGET ? '#16a34a' : '#dc2626';

    // Step-by-step formula display
    formula.innerHTML =
      `Distance each way: <strong>d km</strong><br>` +
      `Time Toronto&rarr;Montreal: d &divide; 60 = <strong>d/60 hours</strong><br>` +
      `Time for return at ${v} km/h: d &divide; ${v} = <strong>d/${v} hours</strong><br>` +
      `Total distance: <strong>2d km</strong><br>` +
      `Total time: d/60 + d/${v} = <strong>${(1/60 + 1/v).toFixed(6).replace(/0+$/, '')} &times; d hours</strong><br>` +
      `Average speed: 2d &divide; (d/60 + d/${v}) = <strong>${avgRounded} km/h</strong>`;

    if (v >= 580) {
      note.textContent = 'Even at 600 km/h you can\'t reach 120 km/h average — it\'s mathematically impossible!';
      note.style.color = '#991b1b';
    } else if (v >= 300) {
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
