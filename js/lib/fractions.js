// Fraction math utilities

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

export function frac(n, d) {
  return { n, d };
}

export function simplify(f) {
  if (f.n === 0) return { n: 0, d: 1 };
  const g = gcd(f.n, f.d);
  return { n: f.n / g, d: f.d / g };
}

export function add(a, b) {
  const n = a.n * b.d + b.n * a.d;
  const d = a.d * b.d;
  return simplify({ n, d });
}

export function equals(a, b) {
  const sa = simplify(a);
  const sb = simplify(b);
  return sa.n === sb.n && sa.d === sb.d;
}

export function compare(a, b) {
  const diff = a.n * b.d - b.n * a.d;
  if (diff > 0) return 1;
  if (diff < 0) return -1;
  return 0;
}

export function toString(f) {
  if (f.n === 0) return '0';
  if (f.d === 1) return String(f.n);
  return `${f.n}/${f.d}`;
}
