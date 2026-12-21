import { findCoordinates, parseVector, num } from '#lib/math.js';

// A space is { type: 'R' | 'P' | 'M', m, n }. P means R_n[x], of dimension n + 1.
export const dim = (s) => (s.type === 'R' ? s.n : s.type === 'P' ? s.n + 1 : s.m * s.n);

const table = (rows, cols, f) =>
  Array.from({ length: rows }, (_, i) =>
    Array.from({ length: cols }, (_, j) => f(i, j)).join(', ')).join('\n');
export const identity = (n) => table(n, n, (i, j) => +(i === j));
export const zeros = (rows, cols) => table(rows, cols, () => 0);

/** LaTeX for the element of a space with these standard coordinates (strings). */
export function element(s, parts) {
  if (s.type === 'P') {
    const terms = parts.flatMap((p, i) => {
      if (p === '0') return [];
      if (i === 0) return [p];
      const x = i === 1 ? 'x' : `x^{${i}}`;
      if (p === '1') return [x];
      if (p === '-1') return [`-${x}`];
      return [/.[+-]/.test(p) ? `(${p})${x}` : p + x];
    });
    return terms.join(' + ').replaceAll('+ -', '- ') || '0';
  }
  const width = s.type === 'M' ? s.n : 1;
  const rows = [];
  for (let i = 0; i < parts.length; i += width) rows.push(parts.slice(i, i + width).join('&'));
  return `\\begin{bmatrix}${rows.join('\\\\')}\\end{bmatrix}`;
}

// Names of the coefficients of a general element.
const variables = (s) =>
  Array.from({ length: dim(s) }, (_, i) => {
    if (s.type === 'P') return `a_{${i}}`;
    if (s.type === 'R') return `a_{${i + 1}}`;
    return `a_{${Math.floor(i / s.n) + 1}${(i % s.n) + 1}}`;
  });

// c1*a1 + c2*a2 + ..., skipping zeros and hiding coefficients of 1.
function combo(coefs, names) {
  let out = '';
  coefs.forEach((c, i) => {
    if (Math.abs(c) < 1e-10) return;
    const size = Math.abs(c);
    const term = (Math.abs(size - 1) < 1e-10 ? '' : num(size)) + names[i];
    out += c < 0 ? (out ? ' - ' : '-') + term : (out ? ' + ' : '') + term;
  });
  return out || '0';
}

function parseRows(text, count, size, name) {
  const rows = text.split('\n').filter((l) => l.trim()).map(parseVector);
  if (rows.length !== count || rows.some((r) => r.length !== size))
    throw Error(`${name} needs ${count} lines with ${size} numbers each.`);
  return rows;
}

export function analyse(V, W, tText, bText, cText) {
  const n = dim(V), m = dim(W);
  const images = parseRows(tText, n, m, 'T');
  const B = parseRows(bText, n, n, 'Basis B');
  parseRows(cText, m, m, 'Basis C');
  findCoordinates(Array(n).fill(0).join(','), bText); // throws if B is not a basis

  // Standard matrix: the images are its columns.
  const A = Array.from({ length: m }, (_, i) => images.map((img) => img[i]));

  // Column j of [T] is the C-coordinates of T(b_j).
  const columns = B.map((b) => {
    const image = A.map((row) => row.reduce((sum, a, k) => sum + a * b[k], 0));
    return { b, image, coords: findCoordinates(image.join(','), cText).x };
  });

  const names = variables(V);
  return {
    columns,
    result: Array.from({ length: m }, (_, i) => columns.map((col) => col.coords[i])),
    formula: `T\\left(${element(V, names)}\\right) = ${element(W, A.map((row) => combo(row, names)))}`
  };
}