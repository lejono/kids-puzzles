# puzzles.postquantum.space - Design Spec

A birthday-present puzzle website for two kids (precocious 8-year-old, 12-year-old). Acts as a taster for Martin Gardner's puzzle book (arriving later). Hosted on fly.io at puzzles.postquantum.space.

## Constraints

- **Timeline**: Couple of days
- **Audience**: 8 and 12 year old kids
- **Language**: Gender-neutral throughout (they/them, no gendered names)
- **Tone**: Playful but not babyish. Respects their intelligence.
- **Device**: Mobile-friendly (phone/tablet likely)

## Site Structure

Single-page app. Home screen shows a grid of puzzle cards. Click a card to open the puzzle. Back button returns to grid. No login, no progress tracking, no backend state.

### Home Page

- Clean card grid, each card shows: puzzle name, small icon, difficulty (1-3 stars)
- Cards are filterable/sortable by difficulty (or just ordered easy-to-hard)
- Playful but clean visual style, light background

### Puzzle Page

- Puzzle title and difficulty
- For **reveal puzzles**: puzzle statement, thinking space, "Show Answer" button, animated explanation
- For **interactive puzzles**: playable game area with controls, rules accessible via "How to Play" toggle
- Back button to return to grid

## The 12 Puzzles

### Playable Games (5)

#### 1. Fraction Potion (opener) - Difficulty: 1-3 (progressive levels)
Brew potions by combining measuring cups with fractional amounts to hit an exact target. Drag cups into a cauldron. Overflow = explosion (reset). Teaches adding fractions with unlike denominators.

- ~10 hand-designed levels, progressive difficulty
- Early: 1/2 + 1/4 = 3/4
- Late: combinations requiring finding common denominators
- Visual: cauldron fills up, cups pour in with animation
- Available cups shown as draggable/tappable items

#### 2. Lights Out - Difficulty: 2
Toggle grid of lightbulbs. Clicking one toggles it and its neighbours. Turn all lights off to win.

- 10 hand-designed levels: 3x3, 4x4, 5x5
- Move counter and par (optimal) displayed
- Hint button highlights a useful cell
- Star rating (3 stars for optimal, etc.)

#### 3. Chopsticks - Difficulty: 2-3
The hand game, played against a perfect AI opponent.

- Standard rules: start with 1 on each hand, tap to add, hand dies at 5, splits allowed
- Variant toggle: **Rollover mode** (5+ wraps around instead of dying)
- AI uses precomputed minimax lookup table (state space ~450, computed on page load)
- Visual: stylised hands with finger counts, tap to select your hand, tap opponent's hand to attack
- Split button to redistribute between own hands

#### 4. Rush Hour - Difficulty: 2-3
Slide cars on a grid to free the red car (get it to the exit).

- 6x6 grid
- ~15 hand-designed levels across 3 difficulty tiers
- Cars are horizontal or vertical, different lengths (2-3 cells)
- Drag to slide. Move counter shown.
- Minimal: coloured rectangles on a grid, clear exit marker

#### 5. Nim - Difficulty: 3
Classic take-away game. Multiple rows of objects. Players alternate removing any number from a single row. Take the last object to win (or lose, in misere variant).

- Standard play: take last = win
- AI uses XOR strategy (perfect play)
- 3-4 preset configurations
- Visual: rows of stones/gems. Tap to select how many to remove.
- Brief "why this works" explanation available after losing a few times (binary/XOR connection to Gardner's Silver Bar)

### Interactive Puzzles (3)

#### 6. Cutting the Pie - Difficulty: 2
Draw straight lines across a circle to maximise pieces.

- Interactive: tap two points on the circle edge to draw a line
- Counter shows current number of pieces
- Challenge: "What's the most pieces you can make with N cuts?"
- Levels for N = 1 through 6 (answers: 2, 4, 7, 11, 16, 22)
- After solving, reveals the formula and pattern

#### 7. Circle of Pennies - Difficulty: 2
Two-player strategy game vs AI. Counters in a circle. Remove 1 or 2 adjacent counters per turn. Take the last one to win.

- Configurable number of counters (6-12)
- AI plays perfect strategy (second player always wins with mirroring)
- Visual: coins arranged in a circle, tap to remove
- After a few games, hints toward the winning strategy

#### 8. Fox and Goose - Difficulty: 3
Asymmetric chase game on a cross-shaped grid board.

- Fox (one piece) tries to catch the goose
- Goose tries to reach a safe zone / avoid capture
- Players can choose to be fox or goose, AI plays the other
- AI: brute-force minimax on the small board
- Based on the Gardner board (36 nodes, cross-shaped grid with diagonal connections)

### Reveal Puzzles (4)

#### 9. Colored Socks - Difficulty: 1
"You have 10 red socks and 10 blue socks mixed up in a drawer. The room is completely dark. What's the fewest socks you need to grab to guarantee a matching pair?"

- Interactive version: dark screen, tap to "grab" socks (they appear as mystery silhouettes)
- After grabbing 3, the reveal: pigeonhole principle explanation
- Maybe let them experiment with different numbers of colours

#### 10. Al's Allowance - Difficulty: 1
"Give me a penny today, 2 tomorrow, 4 the next day, doubling each day. Just for April."

- Interactive: slider/stepper showing day number, amount that day, running total
- Watch the numbers explode
- Reveal: total is over $10 million
- Chart/graph showing exponential growth

#### 11. Bicycles and the Fly - Difficulty: 2
Two cyclists 20 miles apart, each going 10mph. A fly going 15mph bounces between them. How far does the fly travel?

- Visual: animated cyclists approaching each other with fly bouncing
- "Hard way" toggle: shows the infinite series approach
- "Easy way" reveal: they meet in 1 hour, fly travels 15 miles. Done.
- Von Neumann anecdote in the explanation

#### 12. Round Trip - Difficulty: 3
Drive somewhere at 30mph. What speed for the return trip to average 60mph overall?

- Interactive calculator: enter return speed, shows actual average
- The answer (impossible) is genuinely surprising
- Clean explanation with the algebra shown step by step

## Tech Stack

- **Static site**: HTML + CSS + JS (vanilla, no framework)
- **Structure**: Single `index.html` shell + individual puzzle modules loaded dynamically, or a simple multi-file structure bundled
- **Testing**: Puzzle logic tested with a lightweight test framework (game AI, fraction math, win conditions)
- **Deploy**: Dockerfile serving static files via nginx, deployed to fly.io
- **No backend**: All state is client-side, no persistence needed

## Visual Design

- Light, clean background (off-white/cream)
- Card grid with subtle shadows and rounded corners
- Each puzzle card has a distinct colour accent
- Difficulty shown as 1-3 filled stars
- Large, readable text (16px+ body)
- Playful but not childish - think "well-designed puzzle book" not "kids app"
- Mobile-first responsive layout
- Satisfying micro-animations (card flips, reveals, game piece movements)

## What We're NOT Building

- No user accounts or login
- No progress persistence (refresh = reset)
- No leaderboards or social features
- No sound (keeps it simple, avoids annoying parents)
- No backend API
