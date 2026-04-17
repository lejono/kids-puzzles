const PUZZLE_MODULES = [
  './puzzles/fraction-potion.js',
  './puzzles/lights-out.js',
  './puzzles/nim.js',
  './puzzles/colored-socks.js',
  './puzzles/als-allowance.js',
  './puzzles/chopsticks.js',
  './puzzles/rush-hour.js',
  './puzzles/cutting-the-pie.js',
  './puzzles/circle-of-pennies.js',
  './puzzles/fox-and-goose.js',
  './puzzles/number-bracelets.js',
  './puzzles/tower-of-hanoi.js',
];

const puzzles = new Map();

const cardGrid = document.getElementById('card-grid');
const home = document.getElementById('home');
const puzzleContainer = document.getElementById('puzzle-container');
const backBtn = document.getElementById('back-btn');

async function loadPuzzles() {
  const results = await Promise.allSettled(
    PUZZLE_MODULES.map((path) => import(path))
  );

  for (const result of results) {
    if (result.status === 'fulfilled' && result.value.meta) {
      const mod = result.value;
      puzzles.set(mod.meta.id, mod);
    }
  }

  renderCardGrid();
  handleRoute();
}

function renderCardGrid() {
  const sorted = [...puzzles.values()].sort(
    (a, b) => a.meta.difficulty - b.meta.difficulty
  );

  // Developer-controlled content only; no user input rendered.
  cardGrid.innerHTML = sorted
    .map((mod) => {
      const m = mod.meta;
      const stars = Array.from({ length: 3 }, (_, i) =>
        i < m.difficulty
          ? '<span class="star-on">&#9733;</span>'
          : '<span class="star-off">&#9733;</span>'
      ).join('');

      return `
        <a href="#puzzle/${m.id}" class="puzzle-card" style="border-left-color: ${m.color}">
          <div class="card-icon">${m.icon}</div>
          <div class="card-title">${m.title}</div>
          <div class="card-desc">${m.description}</div>
          <div class="card-stars">${stars}</div>
        </a>`;
    })
    .join('');
}

function showHome() {
  home.classList.remove('hidden');
  puzzleContainer.classList.add('hidden');
  backBtn.classList.add('hidden');
  puzzleContainer.innerHTML = '';  // developer-controlled
}

function showPuzzle(id) {
  const mod = puzzles.get(id);
  if (!mod) {
    showHome();
    return;
  }

  home.classList.add('hidden');
  puzzleContainer.classList.remove('hidden');
  backBtn.classList.remove('hidden');
  puzzleContainer.innerHTML = '';  // developer-controlled
  mod.render(puzzleContainer);
}

function handleRoute() {
  const hash = location.hash;
  const match = hash.match(/^#puzzle\/(.+)$/);
  if (match) {
    showPuzzle(match[1]);
  } else {
    showHome();
  }
}

window.addEventListener('hashchange', handleRoute);

backBtn.addEventListener('click', () => {
  location.hash = '';
});

loadPuzzles();
