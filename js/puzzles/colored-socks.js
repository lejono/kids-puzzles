export const meta = {
  id: 'colored-socks',
  title: 'The Sock Drawer',
  difficulty: 1,
  type: 'reveal',
  description: 'How many socks do you need to grab in the dark?',
  icon: '🧦',
  color: '#ec4899',
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeDeck() {
  return shuffle([
    ...Array(10).fill('red'),
    ...Array(10).fill('blue'),
  ]);
}

export function render(container) {
  let deck = makeDeck();
  let grabbed = [];
  let matchFound = false;
  let revealed = false;
  let explainerShown = false;

  // All innerHTML below is developer-controlled static strings — no user input is rendered.
  container.innerHTML = `
    <h2 class="puzzle-title">🧦 The Sock Drawer</h2>
    <p class="puzzle-instructions">
      You have <strong>10 red socks</strong> and <strong>10 blue socks</strong>
      all jumbled up in a drawer. The room is completely dark — you can't see
      a thing. What's the fewest socks you must grab to
      <em>guarantee</em> a matching pair?
    </p>

    <div id="cs-drawer-area" style="
      background: #1a1a2e;
      border-radius: 12px;
      padding: 1.25rem;
      margin: 1rem 0;
      text-align: center;
      min-height: 120px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    ">
      <p style="color: #aaa; font-size: 0.9rem; margin: 0;">
        It's pitch dark in here…
      </p>
      <div id="cs-grabbed-row" style="
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.5rem;
        min-height: 2.5rem;
      "></div>
      <p id="cs-match-msg" style="
        color: #4ade80;
        font-weight: 700;
        font-size: 1.05rem;
        display: none;
        margin: 0;
      "></p>
    </div>

    <div class="btn-group" id="cs-btn-group">
      <button id="cs-grab-btn" class="btn btn-primary">Reach into the drawer…</button>
      <button id="cs-explain-btn" class="btn btn-secondary" style="display:none;">Show me why</button>
      <button id="cs-reset-btn" class="btn btn-secondary" style="display:none;">Try again</button>
    </div>

    <div id="cs-explainer" style="display:none; margin-top: 1.25rem;">
      <div class="reveal-answer" style="background: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 8px; padding: 1rem 1.25rem;">
        <div style="font-size: 1.4rem; font-weight: 800; margin-bottom: 0.5rem;">The answer is <span style="color: #ec4899;">3 socks</span>.</div>
        <p style="font-weight: normal; margin-bottom: 0.75rem;">
          Many people guess <strong>11</strong> or <strong>12</strong> — enough to be certain
          you've got one of each colour. But that's not what the question asks.
          You just need <em>any</em> matching pair.
        </p>
        <p style="font-weight: normal; margin-bottom: 0.75rem;">
          There are only 2 colours. So your first two socks are <em>either</em>
          the same colour (done — you have a pair!) <em>or</em> one of each.
          Either way, the <strong>third sock</strong> must match one of the two
          you're already holding.
        </p>
        <p style="font-weight: normal; margin-bottom: 0;">
          This is the <strong>pigeonhole principle</strong>: if you have more
          items than categories, at least two items must share a category.
          Here the "pigeonholes" are the two colours, and the "pigeons" are
          your socks.
        </p>
      </div>

      <div style="
        background: var(--bg);
        border-radius: 8px;
        padding: 1rem 1.25rem;
        margin-top: 0.75rem;
        font-style: italic;
        color: var(--text-dim);
      ">
        🤔 <strong>Think further:</strong> What if there were 3 different colours?
        Or 10 colours? How many socks would you need then?
      </div>
    </div>
  `;

  const grabbedRow  = container.querySelector('#cs-grabbed-row');
  const matchMsg    = container.querySelector('#cs-match-msg');
  const grabBtn     = container.querySelector('#cs-grab-btn');
  const explainBtn  = container.querySelector('#cs-explain-btn');
  const resetBtn    = container.querySelector('#cs-reset-btn');
  const explainer   = container.querySelector('#cs-explainer');

  function sockFilter(colour) {
    if (colour === 'silhouette') return 'brightness(0)';
    if (colour === 'red') return 'invert(18%) sepia(92%) saturate(3000%) hue-rotate(340deg)';
    return 'invert(27%) sepia(85%) saturate(700%) hue-rotate(195deg) brightness(0.8)';
  }

  function makeSockEl(colour) {
    const span = document.createElement('span');
    span.style.cssText = [
      'font-size: 2rem',
      'display: inline-block',
      `filter: ${sockFilter(colour)}`,
      'transition: filter 0.5s ease',
    ].join('; ');
    span.textContent = '🧦';
    return span;
  }

  function checkForMatch() {
    const counts = {};
    for (const c of grabbed) counts[c] = (counts[c] || 0) + 1;
    return Object.values(counts).some(v => v >= 2);
  }

  function matchedColour() {
    const counts = {};
    for (const c of grabbed) counts[c] = (counts[c] || 0) + 1;
    return Object.entries(counts).find(([, v]) => v >= 2)[0];
  }

  function revealColours() {
    revealed = true;
    const spans = grabbedRow.querySelectorAll('span');
    spans.forEach((span, i) => {
      span.style.filter = sockFilter(grabbed[i]);
    });
  }

  function showMatch() {
    const colour = matchedColour();
    matchMsg.style.display = 'block';
    const label = colour.charAt(0).toUpperCase() + colour.slice(1);
    matchMsg.textContent = `You have a matching pair! (Both ${label})`;
    grabBtn.style.display = 'none';
    explainBtn.style.display = '';
    resetBtn.style.display = '';
  }

  grabBtn.addEventListener('click', () => {
    if (matchFound || deck.length === 0) return;

    const colour = deck.pop();
    grabbed.push(colour);

    const el = makeSockEl('silhouette');
    el.style.transform = 'scale(0)';
    el.style.transition = 'transform 0.2s ease, filter 0.5s ease';
    grabbedRow.appendChild(el);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => { el.style.transform = 'scale(1)'; });
    });

    if (checkForMatch()) {
      matchFound = true;
      setTimeout(revealColours, 400);
      showMatch();
    } else if (grabbed.length >= 2) {
      explainBtn.style.display = '';
    }
  });

  explainBtn.addEventListener('click', () => {
    if (!explainerShown) {
      explainerShown = true;
      explainer.style.display = 'block';
      resetBtn.style.display = '';
      explainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  resetBtn.addEventListener('click', () => {
    deck           = makeDeck();
    grabbed        = [];
    matchFound     = false;
    revealed       = false;
    explainerShown = false;

    grabbedRow.innerHTML = '';  // no user input — safe to clear
    matchMsg.style.display   = 'none';
    matchMsg.textContent     = '';
    grabBtn.style.display    = '';
    grabBtn.disabled         = false;
    grabBtn.textContent      = 'Reach into the drawer…';
    explainBtn.style.display = 'none';
    resetBtn.style.display   = 'none';
    explainer.style.display  = 'none';
  });
}
