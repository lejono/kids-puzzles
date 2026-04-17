import { createRevealGuard } from '../lib/reveal-guard.js';

const csGuard = createRevealGuard(
  "Think about how many colours there are, and what happens after 2 socks."
);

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
  return shuffle([...Array(10).fill('red'), ...Array(10).fill('blue')]);
}

export function render(container) {
  let phase = 'guess';   // 'guess' → 'experiment' → 'explain'
  let guess = null;
  let deck = makeDeck();
  let grabbed = [];       // colors grabbed so far
  let lightsOn = false;
  let tries = 0;

  function hasMatch(socks) {
    const counts = {};
    for (const c of socks) counts[c] = (counts[c] || 0) + 1;
    return Object.values(counts).some(v => v >= 2);
  }

  function matchColor(socks) {
    const counts = {};
    for (const c of socks) counts[c] = (counts[c] || 0) + 1;
    return Object.entries(counts).find(([, v]) => v >= 2)?.[0];
  }

  function sockVisual(color, visible) {
    // Draw a simple sock shape with CSS instead of the pair-of-socks emoji
    const bg = !visible ? '#444' : color === 'red' ? '#ef4444' : '#3b82f6';
    const border = !visible ? '#333' : color === 'red' ? '#dc2626' : '#2563eb';
    return `<div style="
      width:32px; height:48px; border-radius:6px 6px 12px 12px;
      background:${bg}; border:2px solid ${border};
      display:inline-block; position:relative;
      ${!visible ? 'box-shadow:0 0 8px rgba(0,0,0,0.5);' : 'box-shadow:0 0 8px ' + bg + '44;'}
    "><div style="
      position:absolute; top:0; left:0; right:0; height:10px;
      background:${!visible ? '#555' : color === 'red' ? '#f87171' : '#60a5fa'};
      border-radius:6px 6px 0 0;
    "></div></div>`;
  }

  function renderPhase() {
    // Developer-controlled content only.
    if (phase === 'guess') {
      container.innerHTML = `
        <h2 class="puzzle-title">The Sock Drawer</h2>
        <div class="reveal-text">
          <p>You have a drawer with <strong>10 red socks</strong> and <strong>10 blue socks</strong>, all mixed up.</p>
          <p style="margin-top:0.75rem;">The room is <strong>completely dark</strong>. You can't see the colours.</p>
          <p style="margin-top:1rem; font-size:1.1rem; font-weight:700;">
            What's the fewest socks you need to grab to <em>guarantee</em> you have a matching pair?
          </p>
        </div>
        <div style="margin:1.5rem 0; display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
          <button class="btn btn-secondary guess-btn" data-val="2">2</button>
          <button class="btn btn-secondary guess-btn" data-val="3">3</button>
          <button class="btn btn-secondary guess-btn" data-val="11">11</button>
          <button class="btn btn-secondary guess-btn" data-val="12">12</button>
          <button class="btn btn-secondary guess-btn" data-val="20">20</button>
        </div>
      `;

      container.querySelectorAll('.guess-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          guess = parseInt(btn.dataset.val, 10);
          phase = 'experiment';
          deck = makeDeck();
          grabbed = [];
          lightsOn = false;
          tries = 0;
          renderPhase();
        });
      });
      return;
    }

    if (phase === 'experiment') {
      const matched = lightsOn && hasMatch(grabbed);
      const matchCol = matched ? matchColor(grabbed) : null;

      container.innerHTML = `
        <h2 class="puzzle-title">The Sock Drawer</h2>
        <p style="margin-bottom:0.5rem;">Your guess: <strong>${guess} socks</strong></p>
        <p class="puzzle-instructions">
          ${!lightsOn
            ? "Let's test it. Grab exactly <strong>3 socks</strong> from the dark drawer, then we'll turn on the lights."
            : matched
              ? `<span style="color:#22c55e; font-weight:700;">Match found! A pair of ${matchCol} socks.</span>`
              : "No match yet..."
          }
        </p>

        <div style="
          background:#1a1a2e; border-radius:12px; padding:1.25rem; margin:1rem 0;
          text-align:center; min-height:100px; display:flex; flex-direction:column;
          align-items:center; gap:0.75rem;
        ">
          <p style="color:#aaa; font-size:0.85rem; margin:0;">
            ${lightsOn ? '💡 Lights on!' : '🌑 Pitch dark...'}
          </p>
          <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap; min-height:3rem;">
            ${grabbed.map((c, i) => `
              <div style="text-align:center;">
                ${sockVisual(c, lightsOn)}
                <span style="font-size:0.75rem; color:#aaa; display:block; margin-top:4px;">#${i + 1}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="btn-group" style="justify-content:center;">
          ${!lightsOn && grabbed.length < 3 ? `
            <button id="cs-grab" class="btn btn-primary" style="--card-color:#ec4899; font-size:1rem;">
              ${grabbed.length === 0 ? '🌑 Reach into the drawer...' : `🌑 Grab sock #${grabbed.length + 1}`}
            </button>
          ` : ''}
          ${!lightsOn && grabbed.length === 3 ? `
            <button id="cs-lights" class="btn btn-primary" style="--card-color:#f59e0b; font-size:1rem;">
              💡 Turn on the lights!
            </button>
          ` : ''}
          ${lightsOn && matched ? `
            <button id="cs-again" class="btn btn-secondary">Try again (attempt ${tries + 1})</button>
            ${csGuard.state() !== 'revealed' ? `
              <button id="cs-explain" class="btn btn-primary" style="--card-color:#22c55e;">
                ${csGuard.buttonLabel()}
              </button>
            ` : ''}
          ` : ''}
        </div>

        ${csGuard.message() ? `
          <p style="margin-top:0.75rem; font-size:0.95rem; color:#b45309; text-align:center;
            background:#fef3c7; border-radius:8px; padding:0.75rem 1rem;">
            ${csGuard.message()}
          </p>
        ` : ''}

        ${tries > 0 ? `
          <p style="margin-top:0.75rem; font-size:0.85rem; color:var(--text-dim); text-align:center;">
            Matched ${tries} out of ${tries} times with just 3 socks.
            ${tries >= 2 ? 'Coincidence? Or is 3 always enough?' : ''}
          </p>
        ` : ''}
      `;

      container.querySelector('#cs-grab')?.addEventListener('click', () => {
        grabbed.push(deck.pop());
        renderPhase();
      });

      container.querySelector('#cs-lights')?.addEventListener('click', () => {
        lightsOn = true;
        tries++;
        renderPhase();
      });

      container.querySelector('#cs-again')?.addEventListener('click', () => {
        deck = makeDeck();
        grabbed = [];
        lightsOn = false;
        renderPhase();
      });

      container.querySelector('#cs-explain')?.addEventListener('click', () => {
        csGuard.advance();
        if (csGuard.state() === 'revealed') {
          phase = 'explain';
        }
        renderPhase();
      });
      return;
    }

    // phase === 'explain'
    const gotIt = guess === 3;
    container.innerHTML = `
      <h2 class="puzzle-title">The Sock Drawer</h2>

      <div style="padding:1.25rem; background:${gotIt ? '#f0fdf4' : '#fef3c7'}; border-radius:12px; margin-bottom:1rem; border-left:4px solid ${gotIt ? '#22c55e' : '#f59e0b'};">
        <p style="font-size:1.3rem; font-weight:800; margin-bottom:0.5rem;">
          ${gotIt ? '✅ You got it! The answer is 3.' : `The answer is 3 — not ${guess}.`}
        </p>
      </div>

      <div class="reveal-answer" style="margin-bottom:1rem;">
        <p style="margin-bottom:0.75rem;">
          Many people guess <strong>11</strong> or <strong>12</strong>, thinking: "What if I grab
          10 blue socks in a row? I'd need an 11th to get a red one." But the question doesn't ask
          for a pair of a <em>specific</em> colour. Just <em>any</em> matching pair.
        </p>
        <p style="margin-bottom:0.75rem;">
          There are only <strong>2 colours</strong>. So when you grab your first two socks, they're
          either already the same colour (done!) or one of each. Either way, the <strong>third sock</strong>
          must match one of the two you're holding. There's no third colour it could be.
        </p>
        <p>
          This is the <strong>pigeonhole principle</strong>: if you have more items than categories,
          at least two must share a category. The "pigeonholes" are the two colours; the "pigeons"
          are your socks.
        </p>
      </div>

      <div style="background:var(--bg); border-radius:8px; padding:1rem 1.25rem; font-style:italic; color:var(--text-dim);">
        🤔 <strong>Think further:</strong> What if there were 3 different colours?
        Or 10 colours? How many socks would you need then?
      </div>

      <div class="btn-group" style="margin-top:1rem;">
        <button id="cs-restart" class="btn btn-secondary">Start over</button>
      </div>
    `;

    container.querySelector('#cs-restart')?.addEventListener('click', () => {
      phase = 'guess';
      guess = null;
      deck = makeDeck();
      grabbed = [];
      lightsOn = false;
      tries = 0;
      csGuard.reset();
      renderPhase();
    });
  }

  renderPhase();
}
