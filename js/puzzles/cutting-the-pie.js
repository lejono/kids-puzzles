import { createRevealGuard } from '../lib/reveal-guard.js';

const ctpGuard = createRevealGuard(
  "Try making cuts so every new line crosses ALL the previous ones inside the pie."
);

export const meta = {
  id: 'cutting-the-pie',
  title: 'Cutting the Pie',
  difficulty: 2,
  type: 'interactive',
  description: 'How many pieces can you make with straight cuts?',
  icon: '🥧',
  color: '#f97316',
};

// --- Pure logic ---

/** Maximum regions with n straight cuts: 1 + n(n+1)/2 */
export function maxRegions(n) {
  return 1 + (n * (n + 1)) / 2;
}

/**
 * Find the intersection point of two infinite lines defined by segments,
 * then check if the point lies strictly inside the unit circle.
 * Returns { x, y } or null.
 */
function lineIntersectionInsideCircle(a, b) {
  const dx1 = a.x2 - a.x1;
  const dy1 = a.y2 - a.y1;
  const dx2 = b.x2 - b.x1;
  const dy2 = b.y2 - b.y1;

  const denom = dx1 * dy2 - dy1 * dx2;
  if (Math.abs(denom) < 1e-10) return null; // parallel

  const t = ((b.x1 - a.x1) * dy2 - (b.y1 - a.y1) * dx2) / denom;

  const x = a.x1 + t * dx1;
  const y = a.y1 + t * dy1;

  // Must be strictly inside unit circle
  if (x * x + y * y >= 1) return null;

  return { x, y };
}

/**
 * Count pairs of lines whose intersection lies strictly inside the unit circle.
 * Each line is { x1, y1, x2, y2 } in normalized coords (-1 to 1).
 */
export function countIntersections(lines) {
  let count = 0;
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      if (lineIntersectionInsideCircle(lines[i], lines[j]) !== null) {
        count++;
      }
    }
  }
  return count;
}

/** Regions = 1 + number of lines + number of interior intersections */
export function countRegions(nLines, nIntersections) {
  return 1 + nLines + nIntersections;
}

// --- UI ---

export function render(container) {
  const SVG_SIZE = 300;
  const CX = 150;
  const CY = 150;
  const RADIUS = 120;

  // State
  let lines = []; // { x1, y1, x2, y2 } in SVG coords
  let pendingPoint = null; // first click SVG coords

  function toNorm(svgX, svgY) {
    return {
      x: (svgX - CX) / RADIUS,
      y: (svgY - CY) / RADIUS,
    };
  }

  function toNormLine(line) {
    return {
      x1: (line.x1 - CX) / RADIUS,
      y1: (line.y1 - CY) / RADIUS,
      x2: (line.x2 - CX) / RADIUS,
      y2: (line.y2 - CY) / RADIUS,
    };
  }

  function computeStatus() {
    const normLines = lines.map(toNormLine);
    const nIntersections = countIntersections(normLines);
    const pieces = countRegions(lines.length, nIntersections);
    const maxPossible = maxRegions(lines.length);
    return { pieces, maxPossible, nCuts: lines.length };
  }

  /**
   * Snap a point on or near the circle edge to the exact circle boundary
   * by projecting along the angle from center.
   */
  function snapToCircle(svgX, svgY) {
    const dx = svgX - CX;
    const dy = svgY - CY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 1e-6) return { x: CX + RADIUS, y: CY };
    return {
      x: CX + (dx / dist) * RADIUS,
      y: CY + (dy / dist) * RADIUS,
    };
  }

  let revealed = false;

  function draw() {
    const { pieces, maxPossible, nCuts } = computeStatus();
    const target = maxRegions(6); // 22

    const root = document.createElement('div');

    // Challenge question
    const challenge = document.createElement('div');
    challenge.style.cssText = 'padding:1rem 1.25rem;background:#fff7ed;border-radius:12px;border-left:4px solid #f97316;margin-bottom:1rem;';
    const challengeText = document.createElement('p');
    challengeText.style.cssText = 'font-size:1.1rem;font-weight:700;margin:0;';
    challengeText.textContent = "What's the most pieces you can make with 6 straight cuts?";
    challenge.appendChild(challengeText);
    root.appendChild(challenge);

    // Instructions
    const instructions = document.createElement('p');
    instructions.className = 'puzzle-instructions';
    instructions.textContent = pendingPoint
      ? 'Now click a second point on the edge to complete the cut.'
      : "Click two points on the pie's edge to make a cut. You can make as many cuts as you like!";
    root.appendChild(instructions);

    // Status — show cuts and pieces, but NOT the maximum
    const status = document.createElement('div');
    status.className = 'game-status';
    status.textContent = nCuts === 0
      ? 'No cuts yet'
      : `Cuts: ${nCuts} \u2022 Pieces: ${pieces}`;
    root.appendChild(status);

    // SVG
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', String(SVG_SIZE));
    svg.setAttribute('height', String(SVG_SIZE));
    svg.style.display = 'block';
    svg.style.margin = '0.75rem auto';
    svg.style.cursor = 'crosshair';

    // Circle
    const circle = document.createElementNS(svgNS, 'circle');
    circle.setAttribute('cx', String(CX));
    circle.setAttribute('cy', String(CY));
    circle.setAttribute('r', String(RADIUS));
    circle.setAttribute('fill', '#fde68a');
    circle.setAttribute('stroke', '#d97706');
    circle.setAttribute('stroke-width', '3');
    svg.appendChild(circle);

    // Draw existing lines
    for (const line of lines) {
      const el = document.createElementNS(svgNS, 'line');
      el.setAttribute('x1', String(line.x1));
      el.setAttribute('y1', String(line.y1));
      el.setAttribute('x2', String(line.x2));
      el.setAttribute('y2', String(line.y2));
      el.setAttribute('stroke', '#92400e');
      el.setAttribute('stroke-width', '2');
      svg.appendChild(el);
    }

    // Draw pending first point
    if (pendingPoint) {
      const dot = document.createElementNS(svgNS, 'circle');
      dot.setAttribute('cx', String(pendingPoint.x));
      dot.setAttribute('cy', String(pendingPoint.y));
      dot.setAttribute('r', '5');
      dot.setAttribute('fill', '#ef4444');
      svg.appendChild(dot);
    }

    // Click handler
    svg.addEventListener('click', (e) => {
      const rect = svg.getBoundingClientRect();
      const rawX = e.clientX - rect.left;
      const rawY = e.clientY - rect.top;

      // Only accept clicks near or on the circle edge (within ±20px of radius)
      const dx = rawX - CX;
      const dy = rawY - CY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < RADIUS * 0.4) return; // too close to centre

      const pt = snapToCircle(rawX, rawY);

      if (!pendingPoint) {
        pendingPoint = pt;
      } else {
        // Check they're not the same point
        const ddx = pt.x - pendingPoint.x;
        const ddy = pt.y - pendingPoint.y;
        if (Math.sqrt(ddx * ddx + ddy * ddy) > 2) {
          lines.push({ x1: pendingPoint.x, y1: pendingPoint.y, x2: pt.x, y2: pt.y });
        }
        pendingPoint = null;
      }
      redraw();
    });

    root.appendChild(svg);

    // Buttons row
    const btnGroup = document.createElement('div');
    btnGroup.className = 'btn-group';
    btnGroup.style.marginTop = '1rem';

    const undoBtn = document.createElement('button');
    undoBtn.className = 'btn btn-secondary';
    undoBtn.textContent = 'Undo';
    undoBtn.addEventListener('click', () => {
      if (pendingPoint) { pendingPoint = null; } else { lines.pop(); }
      redraw();
    });
    btnGroup.appendChild(undoBtn);

    const clearBtn = document.createElement('button');
    clearBtn.className = 'btn btn-secondary';
    clearBtn.textContent = 'Clear';
    clearBtn.addEventListener('click', () => {
      lines = [];
      pendingPoint = null;
      redraw();
    });
    btnGroup.appendChild(clearBtn);

    root.appendChild(btnGroup);

    // Guess section
    if (!revealed) {
      const guessSection = document.createElement('div');
      guessSection.style.cssText = 'margin-top:1.25rem;text-align:center;';

      const guessLabel = document.createElement('p');
      guessLabel.style.cssText = 'font-size:0.95rem;color:#666;margin-bottom:0.5rem;';
      guessLabel.textContent = 'Think you know the answer? What\'s the most pieces with 6 cuts?';
      guessSection.appendChild(guessLabel);

      const guessRow = document.createElement('div');
      guessRow.style.cssText = 'display:flex;gap:8px;justify-content:center;align-items:center;';

      const input = document.createElement('input');
      input.type = 'number';
      input.min = '1';
      input.max = '100';
      input.placeholder = 'Your answer';
      input.id = 'ctp-guess-input';
      input.style.cssText = 'width:100px;padding:8px;border-radius:8px;border:2px solid #ddd;font-size:1rem;text-align:center;';
      guessRow.appendChild(input);

      const guessBtn = document.createElement('button');
      guessBtn.className = 'btn btn-primary';
      guessBtn.style.cssText = '--card-color:#f97316;';
      guessBtn.textContent = 'Check!';
      guessBtn.addEventListener('click', () => {
        const val = parseInt(input.value, 10);
        if (!val || val < 1) return;
        revealed = true;
        redraw();
      });
      guessRow.appendChild(guessBtn);

      guessSection.appendChild(guessRow);

      const guardMsg = document.createElement('p');
      guardMsg.id = 'ctp-guard-msg';
      guardMsg.style.cssText = 'margin-top:0.75rem;font-size:0.95rem;color:#b45309;text-align:center;background:#fef3c7;border-radius:8px;padding:0.75rem 1rem;display:none;';
      guessSection.appendChild(guardMsg);

      if (ctpGuard.state() !== 'revealed') {
        if (ctpGuard.message()) {
          guardMsg.textContent = ctpGuard.message();
          guardMsg.style.display = 'block';
        }

        const giveUpBtn = document.createElement('button');
        giveUpBtn.className = 'btn btn-secondary';
        giveUpBtn.style.cssText = 'margin-top:0.75rem;font-size:0.85rem;';
        giveUpBtn.textContent = ctpGuard.buttonLabel();
        giveUpBtn.addEventListener('click', () => {
          ctpGuard.advance();
          if (ctpGuard.state() === 'revealed') {
            revealed = true;
            redraw();
          } else {
            giveUpBtn.textContent = ctpGuard.buttonLabel();
            const msg = ctpGuard.message();
            if (msg) {
              guardMsg.textContent = msg;
              guardMsg.style.display = 'block';
            }
          }
        });
        guessSection.appendChild(giveUpBtn);
      }

      root.appendChild(guessSection);
    }

    // Answer reveal
    if (revealed) {
      const answerBox = document.createElement('div');
      answerBox.className = 'reveal-answer';
      answerBox.style.cssText = 'margin-top:1.25rem;';

      const answerTitle = document.createElement('p');
      answerTitle.style.cssText = 'font-size:1.2rem;font-weight:800;margin-bottom:0.75rem;';
      answerTitle.textContent = 'The answer is 22 pieces!';
      answerBox.appendChild(answerTitle);

      const table = document.createElement('p');
      table.style.cssText = 'margin-bottom:0.75rem;font-family:monospace;line-height:1.6;';
      let tableText = '';
      for (let i = 1; i <= 6; i++) {
        tableText += `${i} cut${i > 1 ? 's' : ' '} \u2192 ${maxRegions(i)} pieces\n`;
      }
      table.textContent = tableText;
      table.style.whiteSpace = 'pre';
      answerBox.appendChild(table);

      const explanation = document.createElement('p');
      explanation.style.cssText = 'font-size:0.95rem;color:#555;';
      explanation.textContent =
        'Each new cut crosses all the previous lines inside the pie. '
        + 'The nth cut adds n new pieces. '
        + 'The pattern is: 1 + n(n+1)/2. Try it with 7 cuts — can you get 29?';
      answerBox.appendChild(explanation);

      root.appendChild(answerBox);
    }

    container.replaceChildren(root);
  }

  function redraw() {
    draw();
  }

  draw();
}
