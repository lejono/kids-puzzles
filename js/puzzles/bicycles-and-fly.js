import { createRevealGuard } from '../lib/reveal-guard.js';

const bfGuard = createRevealGuard([
  "How long until the two cyclists meet?",
  "Each bike goes 10mph. They start 20 miles apart and ride toward each other. What's their combined speed?",
  "Together they close the gap at 20mph. So they meet in 1 hour.",
  "The fly travels for the same amount of time as the bikes. How fast is the fly going?",
  "The fly goes 15mph for 1 hour...",
]);

export const meta = {
  id: 'bicycles-and-fly',
  title: 'The Bicycles and the Fly',
  difficulty: 2,
  type: 'reveal',
  description: 'A fly bounces between two cyclists — how far does it travel?',
  icon: '🚲',
  color: '#06b6d4',
};

export function render(container) {
  // innerHTML is safe here: all content is developer-controlled static strings.
  // No user input is ever inserted into the DOM via innerHTML.
  container.innerHTML = `
    <h2 class="puzzle-title">🚲 The Bicycles and the Fly</h2>

    <div class="reveal-text">
      <p>
        Two cyclists start <strong>20 miles apart</strong>, each riding toward the other
        at <strong>10 mph</strong>.
      </p>
      <p style="margin-top:0.75rem;">
        At the moment they set off, a fly launches from the front wheel of one bike
        and zooms toward the other at <strong>15 mph</strong>. When it reaches the
        second bike, it instantly turns around and flies back. It keeps bouncing back
        and forth between the two bikes until they collide.
      </p>
      <p style="margin-top:0.75rem; font-weight:600;">How far does the fly travel in total?</p>
    </div>

    <div id="bf-anim" style="
      position: relative;
      height: 80px;
      background: #f0f9ff;
      border-radius: 12px;
      border: 1px solid #bae6fd;
      margin: 1rem 0;
      overflow: hidden;
    ">
      <div id="bf-track" style="position:absolute; top:50%; left:10%; right:10%; height:2px; background:#bae6fd; transform:translateY(-50%);"></div>
      <div id="bf-left-bike" style="position:absolute; top:50%; transform:translateY(-50%); font-size:1.8rem; left:4%;">🚴</div>
      <div id="bf-right-bike" style="position:absolute; top:50%; transform:translateY(-50%) scaleX(-1); font-size:1.8rem; right:4%;">🚴</div>
      <div id="bf-fly" style="position:absolute; top:50%; transform:translateY(-50%); font-size:1.2rem; left:12%;">🪰</div>
    </div>

    <div style="margin-bottom:1rem; font-size:0.9rem; color:#555; text-align:center;">
      Watch the fly bounce as the cyclists close in&hellip;
    </div>

    <div id="bf-hints-list"></div>

    ${bfGuard.state() !== 'revealed' ? `
      <div class="btn-group">
        <button id="bf-know-btn" class="btn btn-primary">${bfGuard.buttonLabel()}</button>
      </div>
    ` : ''}

    <div id="bf-reveal" class="reveal-answer${bfGuard.state() !== 'revealed' ? ' hidden' : ''}" style="margin-top:1.25rem;">
      <div style="font-size:1.2rem; margin-bottom:0.75rem;">
        🪰 <strong>The fly travels exactly 15 miles.</strong>
      </div>

      <p style="font-weight:400; margin-bottom:0.75rem;">
        <strong>The hard way:</strong> Calculate every zigzag &mdash; an infinite series of
        shorter and shorter legs. The first leg is a bit over 7.5 miles, then a bit less,
        then even less&hellip; You can sum the series, but it takes real effort.
      </p>

      <p style="font-weight:400; margin-bottom:0.75rem;">
        <strong>The easy way:</strong> The two cyclists together close a 20-mile gap at
        a combined speed of 20 mph, so they meet after exactly <strong>1 hour</strong>.
        The fly travels continuously at 15 mph for that whole hour:
        15 mph &times; 1 hour = <strong>15 miles</strong>.
      </p>

      <div style="background:#f0f9ff; border-radius:8px; padding:0.85rem 1rem; margin-top:0.75rem; font-style:italic; font-size:0.9rem; color:#0e7490;">
        <strong>Von Neumann story:</strong> The great mathematician John von Neumann was
        posed this puzzle at a party. He gave the answer almost instantly. &ldquo;Ah,&rdquo;
        said the host, &ldquo;most people try to sum the infinite series.&rdquo; Von Neumann
        looked puzzled. &ldquo;But that <em>is</em> what I did.&rdquo;
      </div>
    </div>
  `;

  const leftBike  = container.querySelector('#bf-left-bike');
  const rightBike = container.querySelector('#bf-right-bike');
  const fly       = container.querySelector('#bf-fly');
  const knowBtn   = container.querySelector('#bf-know-btn');
  const revealDiv = container.querySelector('#bf-reveal');
  const hintsList = container.querySelector('#bf-hints-list');

  function renderHints() {
    const shown = bfGuard.allHints();
    if (shown.length === 0) {
      hintsList.innerHTML = '';
      return;
    }
    hintsList.innerHTML = `
      <div style="background:#fef3c7; border-radius:8px; padding:0.75rem 1rem; margin-bottom:0.75rem;">
        <div style="font-size:0.85rem; font-weight:600; color:#92400e; margin-bottom:0.5rem;">Hints so far:</div>
        <ol style="margin:0; padding-left:1.25rem; color:#b45309; font-size:0.95rem;">
          ${shown.map(h => `<li style="margin-bottom:0.35rem;">${h}</li>`).join('')}
        </ol>
      </div>
    `;
  }

  // Animation constants (all in % of container width)
  const BIKE_L_START = 4;   // left edge of left bike at t=0
  const BIKE_R_START = 4;   // right edge of right bike at t=0 (mirror)
  const INNER_L = 12;       // approximate front wheel position of left bike at t=0
  const INNER_R = 88;       // approximate front wheel position of right bike at t=0
  const DURATION = 6000;    // ms for one full animation loop

  let animStart = null;
  let rafId = null;

  function step(ts) {
    if (!animStart) animStart = ts;
    const t = ((ts - animStart) % DURATION) / DURATION; // 0..1 looping

    // Bikes advance toward the centre; they meet at 50% when t=1.
    const leftFront  = INNER_L + (50 - INNER_L) * t;
    const rightFront = INNER_R - (INNER_R - 50) * t;

    leftBike.style.left  = `${BIKE_L_START + (46 - BIKE_L_START) * t}%`;
    rightBike.style.right = `${BIKE_R_START + (46 - BIKE_R_START) * t}%`;

    // Fly bounces faster and faster (more bounces as gap closes).
    // Use a triangle wave whose frequency scales with 1/(rightFront - leftFront).
    const gap = rightFront - leftFront;
    // Fly speed in % per second: 15/20 * (INNER_R - INNER_L) per second, scaled.
    // Keep it visual: use an accelerating phase.
    const bouncePhase = t * t * 20; // accelerating oscillation count
    const u = bouncePhase - Math.floor(bouncePhase); // 0..1
    const ping = u < 0.5 ? u * 2 : 2 - u * 2;       // triangle 0->1->0
    const flyPct = leftFront + ping * gap;

    fly.style.left = `${flyPct}%`;
    // Flip fly based on direction (rising = going right)
    const goingRight = u < 0.5;
    fly.style.transform = goingRight
      ? 'translateY(-50%)'
      : 'translateY(-50%) scaleX(-1)';

    rafId = requestAnimationFrame(step);
  }

  rafId = requestAnimationFrame(step);

  knowBtn?.addEventListener('click', () => {
    bfGuard.advance();
    renderHints();
    if (bfGuard.state() === 'revealed') {
      revealDiv.classList.remove('hidden');
      knowBtn.parentElement.remove();
      revealDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
      knowBtn.textContent = bfGuard.buttonLabel();
    }
  });

  // Stop the animation loop when the puzzle is unloaded.
  const observer = new MutationObserver(() => {
    if (!document.contains(fly)) {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}
