export const meta = {
  id: 'als-allowance',
  title: "Alex's Allowance",
  difficulty: 1,
  type: 'reveal',
  description: 'A penny today, double tomorrow — how bad could it be?',
  icon: '💰',
  color: '#22c55e',
};

/**
 * Format a penny count into a human-readable £ string.
 * Keeps it as pennies for tiny amounts, then switches to pounds.
 */
function formatMoney(pennies) {
  if (pennies < 100) {
    return `${pennies}p`;
  }
  const pounds = pennies / 100;
  if (pounds < 1_000) {
    return `£${pounds.toFixed(2)}`;
  }
  if (pounds < 1_000_000) {
    return `£${(pounds / 1_000).toFixed(2)}k`;
  }
  return `£${(pounds / 1_000_000).toFixed(2)}m`;
}

/**
 * Pick a colour that shifts from green (#22c55e) through amber to red (#ef4444)
 * as t goes from 0 to 1.
 */
function growthColor(t) {
  const stops = [
    { t: 0.0, r: 34,  g: 197, b: 94  },  // #22c55e green
    { t: 0.5, r: 245, g: 158, b: 11  },  // #f59e0b amber
    { t: 1.0, r: 239, g: 68,  b: 68  },  // #ef4444 red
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

  const dayPayment  = (d) => Math.pow(2, d - 1);  // pennies on day d
  const runningTotal = (d) => Math.pow(2, d) - 1;  // total pennies through day d

  const maxPayment = dayPayment(MAX_DAY);

  // innerHTML is acceptable — developer-controlled content only.
  container.innerHTML = `
    <h2 class="puzzle-title">Alex's Allowance</h2>

    <div class="reveal-text">
      <p>Alex walks up to their dad with a big smile.</p>
      <p style="margin-top:0.75rem; font-style:italic; border-left:3px solid #22c55e; padding-left:0.75rem;">
        "Dad, I have a proposal. Give me <strong>1 penny</strong> today.
        Tomorrow, <strong>2 pennies</strong>. Next day, <strong>4 pennies</strong>.
        Just keep doubling every day for all of April — then I'll never ask for
        anything again!"
      </p>
      <p style="margin-top:0.75rem;">
        Dad laughs. <em>"A penny? Deal!"</em> After all, how much could a few pennies add up to?
      </p>
      <p style="margin-top:0.75rem;">
        <strong>Drag the slider to watch the pennies pile up...</strong>
      </p>
    </div>

    <div style="display:flex; align-items:center; gap:1rem; margin-bottom:1rem;">
      <label for="aa-slider" style="white-space:nowrap; font-weight:600;">Day:</label>
      <input id="aa-slider" type="range" min="1" max="${MAX_DAY}" value="1"
        style="flex:1; accent-color:#22c55e; cursor:pointer;">
      <span id="aa-day-label" style="font-weight:700; min-width:2.5ch; text-align:right;">1</span>
    </div>

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem; margin-bottom:1.25rem;">
      <div id="aa-today-box" style="background:#f0fdf4; border-radius:12px; padding:1rem; border-left:4px solid #22c55e;">
        <div style="font-size:0.8rem; color:#555; text-transform:uppercase; letter-spacing:0.05em;">Today's payment</div>
        <div id="aa-today-val" style="font-size:1.6rem; font-weight:700; margin-top:0.25rem;">1p</div>
        <div id="aa-today-sub" style="font-size:0.75rem; color:#888;">Day 1 = 2&#x2070; pennies</div>
      </div>
      <div id="aa-total-box" style="background:#f0fdf4; border-radius:12px; padding:1rem; border-left:4px solid #22c55e;">
        <div style="font-size:0.8rem; color:#555; text-transform:uppercase; letter-spacing:0.05em;">Running total</div>
        <div id="aa-total-val" style="font-size:1.6rem; font-weight:700; margin-top:0.25rem;">1p</div>
        <div id="aa-total-sub" style="font-size:0.75rem; color:#888;">2&#xb9; &minus; 1 pennies</div>
      </div>
    </div>

    <div style="margin-bottom:1.25rem;">
      <div style="font-size:0.8rem; color:#555; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:0.4rem;">
        Today's payment relative to day 30
      </div>
      <div style="position:relative; height:28px; background:#eee; border-radius:8px; overflow:hidden;">
        <div id="aa-bar" style="height:100%; width:0%; border-radius:8px; background:#22c55e; transition:width 0.2s ease, background 0.2s ease;"></div>
      </div>
      <div style="display:flex; justify-content:space-between; font-size:0.72rem; color:#888; margin-top:0.2rem;">
        <span>Day 1 = 1p</span>
        <span>Day 30 = £5,368,709.12</span>
      </div>
    </div>

    <div class="btn-group">
      <button id="aa-reveal-btn" class="btn btn-primary">Skip to the end &rarr;</button>
    </div>

    <div id="aa-reveal" class="reveal-answer hidden" style="margin-top:1.25rem;">
      <div style="font-size:1.1rem; margin-bottom:0.75rem;">
        &#x1F4B8; <strong>Dad owes Alex &pound;10,737,418.23 in total.</strong>
        On day 30 alone, the payment is <strong>&pound;5,368,709.12</strong>.
      </div>
      <p style="font-size:0.95rem; font-weight:400; margin-bottom:0.5rem;">
        That's over <strong>ten million pounds</strong> &mdash; from a single penny.
      </p>
      <p style="font-size:0.9rem; color:#555; margin-bottom:0.5rem;">
        <strong>Why does it grow so fast?</strong> Each day's payment is bigger than
        <em>all previous days combined</em>. The running total is always exactly
        one penny less than twice the last day's payment.
      </p>
      <p style="font-size:0.9rem; color:#555;">
        This is <strong>exponential growth</strong>: the amount doubles at every step,
        so it starts invisibly small but becomes enormous shockingly quickly.
        By day 10, total paid is less than &pound;11. By day 20, over &pound;10,000.
        By day 30 &mdash; over &pound;10 million.
      </p>
    </div>
  `;

  const slider    = container.querySelector('#aa-slider');
  const dayLabel  = container.querySelector('#aa-day-label');
  const todayVal  = container.querySelector('#aa-today-val');
  const todaySub  = container.querySelector('#aa-today-sub');
  const totalVal  = container.querySelector('#aa-total-val');
  const totalSub  = container.querySelector('#aa-total-sub');
  const bar       = container.querySelector('#aa-bar');
  const todayBox  = container.querySelector('#aa-today-box');
  const totalBox  = container.querySelector('#aa-total-box');
  const revealBtn = container.querySelector('#aa-reveal-btn');
  const revealDiv = container.querySelector('#aa-reveal');

  // Unicode superscript digits 0-9
  const SUP = ['⁰','¹','²','³','⁴','⁵','⁶','⁷','⁸','⁹'];
  function sup(n) {
    return String(n).split('').map(c => SUP[+c] ?? c).join('');
  }

  function update() {
    const day     = parseInt(slider.value, 10);
    dayLabel.textContent = day;

    const payment = dayPayment(day);
    const total   = runningTotal(day);
    const t       = (day - 1) / (MAX_DAY - 1);  // 0..1
    const col     = growthColor(t);

    todayVal.textContent = formatMoney(payment);
    todaySub.textContent = `Day ${day} = 2${sup(day - 1)} pennies`;

    totalVal.textContent = formatMoney(total);
    totalSub.textContent = `2${sup(day)} \u2212 1 pennies`;

    // Colour the stat boxes
    todayBox.style.borderLeftColor = col;
    totalBox.style.borderLeftColor = col;
    const alpha  = 0.07 + t * 0.10;
    const tintR  = Math.round(34  + t * (239 - 34));
    const tintG  = Math.round(197 + t * (68  - 197));
    const tintB  = Math.round(94  + t * (68  - 94));
    const tint   = `rgba(${tintR},${tintG},${tintB},${alpha})`;
    todayBox.style.background = tint;
    totalBox.style.background = tint;

    // Log scale for the bar (linear collapses everything to the final bar)
    const logMax = Math.log2(maxPayment + 1);
    const logPay = Math.log2(payment + 1);
    bar.style.width      = `${(logPay / logMax) * 100}%`;
    bar.style.background = col;

    slider.style.accentColor = col;
  }

  slider.addEventListener('input', update);
  update();

  revealBtn.addEventListener('click', () => {
    slider.value = String(MAX_DAY);
    update();
    revealDiv.classList.remove('hidden');
    revealBtn.classList.add('hidden');
    revealDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}
