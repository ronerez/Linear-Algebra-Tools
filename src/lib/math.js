// Pure logic with no Svelte in it. Import it elsewhere as `#lib/math.js`
// (#lib is mapped to src/lib by "imports" in package.json).
const EPS = 1e-10;

export function parseVector(text) {
  const parts = text.split(/[\s,;]+/).filter(Boolean);
  if (!parts.length) throw Error('Please enter a vector.');
  const nums = parts.map(Number);
  if (!nums.every(Number.isFinite)) throw Error('Please use only valid numbers in the vector and basis.');
  return nums;
}

/**
 * Format a number as LaTeX, as a fraction where possible. Continued fractions
 * give successively better approximations h/k; stop at the first one that
 * matches x up to floating-point error.
 */
export function num(x) {
  const target = Math.abs(x);
  const tolerance = 1e-10 * Math.max(1, target);
  let [h0, h, k0, k] = [0, 1, 1, 0];
  let rest = target;

  while (true) {
    const a = Math.floor(rest);
    [h0, h] = [h, a * h + h0];
    [k0, k] = [k, a * k + k0];
    if (k > 1e6) return String(Number(x.toFixed(6))); // no reasonably small fraction
    if (Math.abs(target - h / k) <= tolerance) break;
    rest = 1 / (rest - a);
  }
  const sign = x < 0 && h !== 0 ? '-' : '';
  return k === 1 ? `${sign}${h}` : `${sign}\\frac{${h}}{${k}}`;
}

export const column = (values) =>
  `\\begin{bmatrix}${values.map(num).join('\\\\')}\\end{bmatrix}`;

export const matrix = (rows) =>
  `\\begin{bmatrix}${rows.map((r) => r.map(num).join('&')).join('\\\\')}\\end{bmatrix}`;

// [ A | v ]: the last column is separated by a vertical bar.
const augmented = (M) =>
  `\\left[\\begin{array}{${'c'.repeat(M.length)}|c}` +
  M.map((r) => r.map(num).join('&')).join('\\\\') +
  '\\end{array}\\right]';

/** Gauss-Jordan elimination with partial pivoting. */
function eliminate(A, v) {
  const n = v.length;
  const M = A.map((row, i) => [...row, v[i]]);
  const steps = [{ ops: ['\\text{Start with } [A \\mid v]'], matrix: augmented(M) }];

  for (let col = 0; col < n; col++) {
    const ops = [];
    let pivot = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    if (Math.abs(M[pivot][col]) < EPS)
      throw Error('These vectors do not form a basis: the matrix is singular.');

    if (pivot !== col) {
      [M[col], M[pivot]] = [M[pivot], M[col]];
      ops.push(`R_{${col + 1}} \\leftrightarrow R_{${pivot + 1}}`);
    }
    const p = M[col][col];
    if (Math.abs(p - 1) > EPS) {
      M[col] = M[col].map((x) => x / p);
      ops.push(`R_{${col + 1}} \\leftarrow R_{${col + 1}} \\cdot \\left(${num(p)}\\right)^{ -1 }`);
    }
    for (let r = 0; r < n; r++) {
      const f = M[r][col];
      if (r === col || Math.abs(f) <= EPS) continue;
      M[r] = M[r].map((x, j) => x - f * M[col][j]);
      ops.push(`R_{${r + 1}} \\leftarrow R_{${r + 1}} - \\left(${num(f)}\\right) R_{${col + 1}}`);
    }
    if (ops.length) steps.push({ ops, matrix: augmented(M) });
  }
  return { x: M.map((row) => row[n]), steps };
}

/** Takes the two textarea strings; returns everything the page displays. */
export function findCoordinates(vectorText, basisText) {
  const v = parseVector(vectorText);
  const basis = basisText.split('\n').filter((line) => line.trim()).map(parseVector);
  const n = v.length;
  if (basis.length !== n) throw Error(`For a basis of R^${n}, enter exactly ${n} basis vectors.`);
  if (basis.some((b) => b.length !== n)) throw Error(`Every basis vector must have exactly ${n} coordinates.`);

  // Basis vectors become the COLUMNS of A.
  const A = v.map((_, row) => basis.map((b) => b[row]));
  return { n, A, v, ...eliminate(A, v) };
}

/** Split text into entries, without converting them to numbers yet. */
export const entries = (text) => text.split(/[\s,;]+/).filter(Boolean);

export const rowsOf = (basisText) => basisText.split('\n').filter((line) => line.trim());

/**
 * Make the basis n x n. Extra entries and vectors are cut off; missing entries become 0.
 * A brand new vector gets a 1 on the diagonal, because an all-zero vector
 * can never be part of a basis.
 */
export function resizeBasis(basisText, n) {
  const rows = rowsOf(basisText).map(entries);
  if (rows.length === n && rows.every((row) => row.length === n)) return basisText;

  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (rows[i] ? (rows[i][j] ?? '0') : i === j ? '1' : '0')).join(', ')
  ).join('\n');
}

// Math.random() is in [0, 1), so this gives an integer from -10 to 10 inclusive.
const randomEntry = () => Math.floor(Math.random() * 21) - 10;

export const randomVector = (n) => Array.from({ length: n }, randomEntry).join(', ');

/** Draw random matrices until one is invertible, so the result is always a basis. */
export function randomBasis(n) {
  const zero = Array(n).fill(0).join(', ');
  for (;;) {
    const text = Array.from({ length: n }, () => randomVector(n)).join('\n');
    try {
      findCoordinates(zero, text); // throws if singular
      return text;
    } catch {
      // singular: try again
    }
  }
}