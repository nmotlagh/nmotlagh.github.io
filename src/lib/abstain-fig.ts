// Geometry, wording and SVG/HTML builders for the live reject-option figure
// (components/figures/AbstainFigure.astro). Every builder is a pure function
// that returns markup, so the server render (the figure with JavaScript off)
// and the client redraws come from the same code.
//
// Encoding, on every panel: blue = answered, vermillion = declined; solid =
// right, hatched (or slashed) = wrong. Colours come from lab.css tokens only.

import type { Split } from './abstain';

/** Axis extent and bin width, in demo score units (log-odds of the max softmax x 1000). */
export const XMIN = -2500;
export const XMAX = 13000;
export const BIN = 250;
export const NBINS = Math.round((XMAX - XMIN) / BIN);
export const DELTAS = [0.05, 0.25, 0.5, 0.75, 0.95] as const;
export const DEFAULT_DELTA = 0.05;
const SCALE = 1000;

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const confOf = (score: number) => 1 / (1 + Math.exp(-score / SCALE));
const scoreOf = (p: number) => Math.log(p / (1 - p)) * SCALE;
/** Position of a score along the histogram axis, 0..1. */
export const fracOf = (score: number) => (clamp(score, XMIN, XMAX) - XMIN) / (XMAX - XMIN);

// ------------------------------------------------------------------ wording

const LOCALE = 'en-US';
export const nf = new Intl.NumberFormat(LOCALE);
const pf = new Intl.NumberFormat(LOCALE, {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const fixedCache = new Map<number, Intl.NumberFormat>();
const fixed = (digits: number) => {
  let f = fixedCache.get(digits);
  if (!f) {
    f = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: digits, maximumFractionDigits: digits });
    fixedCache.set(digits, f);
  }
  return f;
};
const half = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });

export const pct = (x: number) => (Number.isFinite(x) ? pf.format(x) : '–');
/** A confidence with enough digits to stay short of 1 ("0.728", "0.99990"). */
export const fmtConf = (p: number) => {
  const q = 1 - p;
  return fixed(q >= 5e-4 ? 3 : Math.min(6, Math.ceil(-Math.log10(q)) + 1)).format(p);
};
export const fmtDelta = (d: number) => String(d).replace(/^0/, '');
const fmtProb = (p: number) =>
  p < 0.001 ? 'less than 0.001' : p > 0.999 ? 'more than 0.999' : fixed(3).format(p);
/** The data file abbreviates class 26; the figure spells it out. */
export const nameOf = (classes: readonly string[], i: number) => (classes[i] === 'cra' ? 'crab' : classes[i]);

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r1 = (v: number) => Math.round(v * 10) / 10;

export interface Texts {
  answered: string;
  cov: string;
  covDen: string;
  sel: string;
  selDen: string;
  rej: string;
  rejDen: string;
  all: string;
  allDen: string;
  note: string;
  valueText: string;
  live: string;
  atLearned: boolean;
}

/** Every changing string in the figure, from the test-set split at threshold `t`. */
export const texts = (s: Split, testRight: number, nVal: number, t: number, learned: number, delta: number): Texts => {
  const atLearned = Math.abs(t - learned) < 1;
  const c = fmtConf(confOf(t));
  const cl = fmtConf(confOf(learned));
  const d = fmtDelta(delta);
  return {
    answered: nf.format(s.answered),
    cov: pct(s.coverage),
    covDen: `${nf.format(s.answered)} of ${nf.format(s.total)} test images`,
    sel: s.answered ? pct(s.selectAcc) : '–',
    selDen: `${nf.format(s.answeredRight)} right of ${nf.format(s.answered)}`,
    rej: s.declined ? pct(s.rejectAcc) : '–',
    rejDen: s.declined
      ? `${nf.format(s.declinedRight)} right of ${nf.format(s.declined)}; as often right as wrong would be 50%`
      : 'nothing declined',
    all: pct(testRight / s.total),
    allDen: `${nf.format(testRight)} right of ${nf.format(s.total)}`,
    note: atLearned
      ? `The rule set this line on ${nf.format(nVal)} held-out training images (δ = ${d}): answer when confidence is above ${cl}.`
      : `Moved by hand to confidence ${c}. The dashed line is the rule’s (${cl}, δ = ${d}).`,
    valueText: `Answer above confidence ${c}: ${pct(s.coverage)} answered, ${s.answered ? pct(s.selectAcc) : 'none'} of those right`,
    live:
      `Line at confidence ${c}. Answering ${pct(s.coverage)} of test images, ${nf.format(s.answered)} of ${nf.format(s.total)}, ` +
      `at ${s.answered ? pct(s.selectAcc) : '–'} accuracy. ` +
      (s.declined
        ? `Declined images right ${pct(s.rejectAcc)} of the time, ${nf.format(s.declinedRight)} of ${nf.format(s.declined)}.`
        : 'Nothing declined.'),
    atLearned,
  };
};

// ---------------------------------------------------------------- histogram

export interface Hist {
  right: Int32Array;
  wrong: Int32Array;
  yTop: number;
}

export const histOf = (right: ArrayLike<number>, wrong: ArrayLike<number>): Hist => {
  const r = new Int32Array(NBINS);
  const w = new Int32Array(NBINS);
  const bin = (s: number) => clamp(Math.floor((s - XMIN) / BIN), 0, NBINS - 1);
  for (let i = 0; i < right.length; i++) r[bin(right[i])]++;
  for (let i = 0; i < wrong.length; i++) w[bin(wrong[i])]++;
  let max = 1;
  for (let i = 0; i < NBINS; i++) max = Math.max(max, r[i] + w[i]);
  return { right: r, wrong: w, yTop: Math.ceil(max / 100) * 100 };
};

const TICKS = [0.1, 0.5, 0.9, 0.99, 0.999, 0.9999, 0.99999];

const svgOpen = (W: number, H: number, cls: string) =>
  `<svg class="af-svg ${cls}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true" focusable="false">`;

/**
 * Stacked histogram of the test images over confidence: wrong (hatched) under
 * right (solid), coloured by which side of the threshold `t` each part falls.
 * `id` keeps clip-path ids unique between the copies on a page.
 */
export const histSvg = (
  W: number, h: Hist, t: number, learned: number, s: Split,
  id: string, { compact = false, cls = '' } = {},
) => {
  const narrow = W < 560;
  const H = compact ? clamp(Math.round(W / 4), 118, 246) : narrow ? 200 : 260;
  const top = compact ? (narrow ? 16 : 28) : 40;
  const base = compact ? H - 1 : H - 34;
  const ph = base - top;
  const x = (score: number) => r1(fracOf(score) * W);
  const y = (count: number) => r1(base - (count / h.yTop) * ph);
  const bw = W / NBINS;
  let dR = '';
  let dW = '';
  for (let i = 0; i < NBINS; i++) {
    const x0 = r1(i * bw + 0.5);
    const w = r1(Math.max(1, bw - 1));
    const cw = h.wrong[i];
    const cr = h.right[i];
    if (cw) dW += `M${x0} ${y(cw)}h${w}V${base}h${-w}z`;
    if (cr) dR += `M${x0} ${y(cw + cr)}h${w}V${y(cw)}h${-w}z`;
  }
  const step = h.yTop > 600 ? 200 : 100;
  let grid = '';
  for (let v = step; v <= h.yTop; v += step) {
    grid += `<line class="af-gl" x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}"/>`;
    if (!compact) grid += `<text x="0" y="${y(v) - 4}">${nf.format(v)}</text>`;
  }
  const xt = x(t);
  const xl = x(learned);
  const moved = Math.abs(t - learned) >= 1;
  const plot =
    svgOpen(W, H, cls) +
    `<defs><path id="af-r-${id}" d="${dR}"/><path id="af-w-${id}" d="${dW}"/>` +
    `<clipPath id="af-cd-${id}"><rect x="-1" y="0" width="${r1(xt + 1)}" height="${H}"/></clipPath>` +
    `<clipPath id="af-ca-${id}"><rect x="${xt}" y="0" width="${r1(W - xt + 1)}" height="${H}"/></clipPath></defs>` +
    grid +
    `<g clip-path="url(#af-cd-${id})"><use href="#af-w-${id}" fill="url(#af-hd)"/><use href="#af-r-${id}" class="af-dec"/></g>` +
    `<g clip-path="url(#af-ca-${id})"><use href="#af-w-${id}" fill="url(#af-ha)"/><use href="#af-r-${id}" class="af-ans"/></g>` +
    `<line class="af-base" x1="0" x2="${W}" y1="${base}" y2="${base}"/>` +
    (moved
      ? `<line class="af-ll" x1="${xl}" x2="${xl}" y1="${top - 6}" y2="${base}"/><path class="af-lm" d="M${xl - 5} ${top - 13}h10l-5 7z"/>`
      : '') +
    `<line class="af-tl" x1="${xt}" x2="${xt}" y1="4" y2="${base}"/>`;

  // The homepage has its labels below the slider. The paper also shows the axes and counts.
  if (compact) return plot + '</svg>';

  let ticks = '';
  for (const p of TICKS) {
    const xx = x(scoreOf(p));
    ticks += `<line class="af-tk" x1="${xx}" x2="${xx}" y1="${base}" y2="${base + 4}"/>`;
    ticks += `<text x="${xx}" y="${base + 16}" text-anchor="middle">${String(p).replace(/^0/, '')}</text>`;
  }
  return (
    plot + ticks +
    `<text x="${W}" y="${y(h.yTop) - 4}" text-anchor="end">images per bin</text>` +
    `<text x="${W}" y="${H - 2}" text-anchor="end">${
      narrow ? 'model’s confidence (stretched near 1)' : 'the model’s confidence in its answer (axis stretched near 1)'
    }</text>` +
    (xt > 72
      ? `<text class="af-ld" x="${xt - 8}" y="14" text-anchor="end">Declined</text><text class="af-lc" x="${xt - 8}" y="29" text-anchor="end">${nf.format(s.declined)}</text>`
      : '') +
    (W - xt > 86
      ? `<text class="af-la" x="${xt + 8}" y="14">Answered</text><text class="af-lc" x="${xt + 8}" y="29">${nf.format(s.answered)}</text>`
      : '') +
    '</svg>'
  );
};

// ------------------------------------------------------ accuracy–coverage

export interface Curve {
  n: number;
  right: number;
  /** Every test score, ascending. */
  sorted: Int32Array;
  /** pts[2i], pts[2i+1] = coverage, accuracy on answered. */
  pts: Float64Array;
}

const thresholdAtRank = (sorted: Int32Array, d: number) =>
  clamp(d <= 0 ? XMIN : sorted[d - 1], XMIN, XMAX);

export const curveOf = (right: ArrayLike<number>, wrong: ArrayLike<number>): Curve => {
  const n = right.length + wrong.length;
  const sorted = new Int32Array(n);
  const ok = new Uint8Array(n);
  for (let i = 0, j = 0, k = 0; k < n; k++) {
    if (j >= wrong.length || (i < right.length && right[i] <= wrong[j])) {
      sorted[k] = right[i++];
      ok[k] = 1;
    } else sorted[k] = wrong[j++];
  }
  // Sample every 50 ranks, using the same inclusive threshold as the slider.
  // A single score can span several ranks, so emit each reachable split once.
  const pts: number[] = [];
  let declined = 0;
  let rightDeclined = 0;
  const sample = (rank: number) => {
    const t = thresholdAtRank(sorted, rank);
    const previous = declined;
    while (declined < n && sorted[declined] <= t) rightDeclined += ok[declined++];
    const answered = n - declined;
    if (answered >= 100 && (declined !== previous || !pts.length)) {
      pts.push(answered / n, (right.length - rightDeclined) / answered);
    }
  };
  for (let d = 0; d < n - 100; d += 50) sample(d);
  if (n >= 100) sample(n - 100);
  return { n, right: right.length, sorted, pts: Float64Array.from(pts) };
};

/** Threshold for the requested share `cov`. Ties can reduce the actual share. */
export const thresholdAtCoverage = (c: Curve, cov: number) => {
  const d = Math.round((1 - clamp(cov, 0, 1)) * c.n);
  return thresholdAtRank(c.sorted, d);
};

export const curveGeom = (W: number) => {
  const H = clamp(Math.round(W * 0.6), 190, 250);
  const m = { l: 38, r: 12, t: 22, b: 40 };
  return { W, H, m, iw: W - m.l - m.r, ih: H - m.t - m.b };
};

const Y0 = 0.8;

/** Selective accuracy against coverage, with the learned point (ring) and the current one (dot). */
export const curveSvg = (W: number, c: Curve, cur: Split, learned: Split, delta: number) => {
  const { H, m, iw, ih } = curveGeom(W);
  const x = (cov: number) => r1(m.l + cov * iw);
  const y = (acc: number) => r1(m.t + (1 - (clamp(acc, Y0, 1) - Y0) / (1 - Y0)) * ih);
  let ax = '';
  for (let a = Y0; a <= 1.0001; a += 0.05) {
    ax += `<line class="${a < Y0 + 1e-6 ? 'af-base' : 'af-gl'}" x1="${m.l}" x2="${W - m.r}" y1="${y(a)}" y2="${y(a)}"/>`;
    ax += `<text x="${m.l - 6}" y="${y(a) + 4}" text-anchor="end">${Math.round(a * 100)}%</text>`;
  }
  for (const cv of [0, 0.25, 0.5, 0.75, 1]) {
    ax += `<line class="af-tk" x1="${x(cv)}" x2="${x(cv)}" y1="${y(Y0)}" y2="${y(Y0) + 4}"/>`;
    ax += `<text x="${x(cv)}" y="${y(Y0) + 16}" text-anchor="middle">${Math.round(cv * 100)}%</text>`;
  }
  ax += `<text x="${m.l + iw / 2}" y="${H - 4}" text-anchor="middle">share of test images answered</text>`;
  ax += `<text x="0" y="12">accuracy on answered</text>`;
  let d = '';
  for (let i = 0; i < c.pts.length; i += 2) d += `${i ? 'L' : 'M'}${x(c.pts[i])} ${y(c.pts[i + 1])}`;
  const base = c.right / c.n;
  const lx = x(learned.coverage);
  const ly = y(learned.selectAcc);
  const ox = x(cur.coverage);
  const oy = y(cur.answered ? cur.selectAcc : 1);
  return (
    svgOpen(W, H, '') +
    ax +
    `<path class="af-cv" d="${d}"/>` +
    `<circle class="af-end" cx="${x(1)}" cy="${y(base)}" r="3"/>` +
    `<text class="af-lbl dim" x="${x(1) - 6}" y="${y(base) + 17}" text-anchor="end">answer everything, ${pct(base)}</text>` +
    `<line class="af-gd" x1="${ox}" x2="${ox}" y1="${oy}" y2="${y(Y0)}"/>` +
    `<line class="af-gd" x1="${m.l}" x2="${ox}" y1="${oy}" y2="${oy}"/>` +
    `<circle class="af-ring" cx="${lx}" cy="${ly}" r="7"/>` +
    `<text class="af-lbl" x="${lx - 11}" y="${ly + 18}" text-anchor="end">learned, δ = ${fmtDelta(delta)}</text>` +
    `<circle class="af-dot" cx="${ox}" cy="${oy}" r="4"/>` +
    '</svg>'
  );
};

export const curveLabel = (cur: Split, learned: Split, base: number) =>
  `Accuracy on answered images against the share answered, at sampled thresholds on the test images. Tied scores stay together. ` +
  `The learned line answers ${pct(learned.coverage)} at ${pct(learned.selectAcc)} accuracy; ` +
  `the current line answers ${pct(cur.coverage)} at ${cur.answered ? pct(cur.selectAcc) : '–'}; ` +
  `answering everything gives ${pct(base)}.`;

// ------------------------------------------------------- nearest images

export interface Sample {
  score: readonly number[];
  pred: readonly number[];
  label: readonly number[];
  cols: number;
}

const tile = (
  sprite: string,
  S: Sample,
  classes: readonly string[],
  i: number,
  side: 'ans' | 'dec',
  rank: number,
  lazy: boolean,
) => {
  const right = S.pred[i] === S.label[i];
  const said = esc(nameOf(classes, S.pred[i]));
  const truth = esc(nameOf(classes, S.label[i]));
  const sr = `${side === 'ans' ? 'Answered' : 'Declined'}, ${right ? 'right' : 'wrong'}: predicted ${said}${right ? '' : `, actually ${truth}`}.`;
  return (
    `<li class="af-tile ${side}" data-r="${rank}" title="${said}${right ? ', right' : `, actually ${truth}`}">` +
    `<span class="af-img" style="--c:${i % S.cols};--r:${Math.floor(i / S.cols)}">` +
    `<img src="${sprite}" alt="" width="1280" height="800"${lazy ? ' loading="lazy" decoding="async"' : ''}></span>` +
    `<span class="af-nm" aria-hidden="true"><i class="sw ${side}${right ? '' : ' hatch'}"></i><span>${said}</span></span>` +
    `<span class="af-tr" aria-hidden="true">${right ? 'right' : `is ${truth}`}</span>` +
    `<span class="vh">${sr}</span></li>`
  );
};

/** Up to `per` sample images on each side of the cut; CSS shows as many as fit.
 * `lazy` for the server render; client redraws use the already-loaded sprite. */
export const stripHtml = (sprite: string, S: Sample, classes: readonly string[], k: number, lazy = false, per = 6) => {
  let dec = '';
  let ans = '';
  for (let i = Math.max(0, k - per); i < k; i++) dec += tile(sprite, S, classes, i, 'dec', k - i, lazy);
  for (let i = k; i < Math.min(S.score.length, k + per); i++) ans += tile(sprite, S, classes, i, 'ans', i - k + 1, lazy);
  return (
    `<div class="af-side dec"><p class="af-sl t-dec">Just declined</p><ol class="af-tiles">${dec || '<li class="af-none">none</li>'}</ol></div>` +
    `<div class="af-cutbar" aria-hidden="true"></div>` +
    `<div class="af-side ans"><p class="af-sl t-ans">Just answered</p><ol class="af-tiles">${ans || '<li class="af-none">none</li>'}</ol></div>`
  );
};

// ------------------------------------------------------- the image wall

/** Declined region, answered region and the cut between them, in grid cells. */
export const wallCut = (k: number, cols: number, rows: number) => {
  const kk = clamp(k, 0, cols * rows);
  const rf = Math.floor(kk / cols);
  const rr = kk % cols;
  if (!rr) {
    return {
      dec: `0,0 ${cols},0 ${cols},${rf} 0,${rf}`,
      ans: `0,${rf} ${cols},${rf} ${cols},${rows} 0,${rows}`,
      cut: `0,${rf} ${cols},${rf}`,
    };
  }
  return {
    dec: `0,0 ${cols},0 ${cols},${rf} ${rr},${rf} ${rr},${rf + 1} 0,${rf + 1}`,
    ans: `${rr},${rf} ${cols},${rf} ${cols},${rows} 0,${rows} 0,${rf + 1} ${rr},${rf + 1}`,
    cut: `0,${rf + 1} ${rr},${rf + 1} ${rr},${rf} ${cols},${rf}`,
  };
};

export const wallSvg = (S: Sample, k: number) => {
  const rows = Math.ceil(S.score.length / S.cols);
  let x = '';
  for (let i = 0; i < S.score.length; i++) {
    if (S.pred[i] === S.label[i]) continue;
    const c = i % S.cols;
    const r = Math.floor(i / S.cols);
    x += `M${c + 0.22} ${r + 0.78}L${c + 0.78} ${r + 0.22}`;
  }
  const g = wallCut(k, S.cols, rows);
  const ns = 'vector-effect="non-scaling-stroke"';
  return (
    `<svg class="af-wall-ov" viewBox="0 0 ${S.cols} ${rows}" preserveAspectRatio="none" aria-hidden="true" focusable="false">` +
    `<defs><path id="af-wx" d="${x}" ${ns}/>` +
    `<clipPath id="af-wcd"><polygon data-af="wcd" points="${g.dec}"/></clipPath>` +
    `<clipPath id="af-wca"><polygon data-af="wca" points="${g.ans}"/></clipPath></defs>` +
    `<polygon class="af-wash" data-af="wash" points="${g.dec}"/>` +
    `<g clip-path="url(#af-wcd)"><use href="#af-wx" class="af-xu"/><use href="#af-wx" class="af-xd"/></g>` +
    `<g clip-path="url(#af-wca)"><use href="#af-wx" class="af-xu"/><use href="#af-wx" class="af-xa"/></g>` +
    `<polyline class="af-cut-u" data-af="cutu" points="${g.cut}" ${ns}/>` +
    `<polyline class="af-cut-l" data-af="cutl" points="${g.cut}" ${ns}/>` +
    '</svg>'
  );
};

export const wallNote = (S: Sample, k: number) => {
  let wrongDec = 0;
  let wrongAll = 0;
  for (let i = 0; i < S.score.length; i++) {
    if (S.pred[i] === S.label[i]) continue;
    wrongAll++;
    if (i < k) wrongDec++;
  }
  const n = S.score.length;
  return (
    `Declined: <b class="t-dec">${nf.format(k)}</b> of these ${nf.format(n)} (${nf.format(wrongDec)} of them wrong). ` +
    `Answered: <b class="t-ans">${nf.format(n - k)}</b> (${nf.format(wrongAll - wrongDec)} wrong).`
  );
};

// ------------------------------------------------------ the coin-flip test

let logFact = new Float64Array([0]);
const lf = (n: number) => {
  if (logFact.length <= n) {
    const next = new Float64Array(n + 1);
    next.set(logFact);
    for (let i = logFact.length; i <= n; i++) next[i] = next[i - 1] + Math.log(i);
    logFact = next;
  }
  return logFact;
};

const niceStep = (span: number) => {
  const p = 10 ** Math.floor(Math.log10(Math.max(1, span)));
  const f = span / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
};

/**
 * Binomial(n, 1/2): how many of `n` declined images a coin flip would get
 * right. The mass at or below the observed `k` is shaded.
 */
export const coinSvg = (W: number, n: number, k: number) => {
  const H = 168;
  const top = 40;
  const base = H - 32;
  if (n <= 0) return svgOpen(W, H, '') + `<text x="0" y="${top}">Nothing declined.</text></svg>`;
  const mu = n / 2;
  const sd = Math.sqrt(n) / 2;
  let lo = n <= 40 ? 0 : Math.max(0, Math.floor(mu - 4.5 * sd));
  let hi = n <= 40 ? n : Math.min(n, Math.ceil(mu + 4.5 * sd));
  lo = Math.max(0, Math.min(lo, k - 3));
  hi = Math.min(n, Math.max(hi, k + 3));
  const L = lf(n);
  const pm = (i: number) => Math.exp(L[n] - L[i] - L[n - i] - n * Math.LN2);
  const pmax = pm(Math.floor(mu));
  const span = hi - lo + 1;
  const x = (v: number) => r1(((v - lo + 0.5) / span) * W);
  const y = (p: number) => r1(base - (p / pmax) * (base - top));
  const area = (a: number, b: number) => {
    if (a > b) return '';
    let d = `M${x(a - 0.5)} ${base}`;
    for (let i = a; i <= b; i++) d += `V${y(pm(i))}H${x(i + 0.5)}`;
    return d + `V${base}z`;
  };
  const kk = clamp(k, lo - 1, hi);
  const step = niceStep(span / 4);
  let ticks = '';
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
    ticks += `<line class="af-tk" x1="${x(v)}" x2="${x(v)}" y1="${base}" y2="${base + 4}"/>`;
    ticks += `<text x="${x(v)}" y="${base + 16}" text-anchor="middle">${nf.format(v)}</text>`;
  }
  const xm = x(mu);
  const xk = x(k);
  const side = (xx: number) => (xx < W / 2 ? `x="${r1(xx + 6)}"` : `x="${r1(xx - 6)}" text-anchor="end"`);
  return (
    svgOpen(W, H, '') +
    `<path class="af-cin" d="${area(lo, kk)}"/><path class="af-cout" d="${area(kk + 1, hi)}"/>` +
    `<line class="af-base" x1="0" x2="${W}" y1="${base}" y2="${base}"/>` +
    ticks +
    `<text x="${W}" y="${H - 2}" text-anchor="end">right answers among the ${nf.format(n)} declined</text>` +
    `<line class="af-ll" x1="${xm}" x2="${xm}" y1="${top - 22}" y2="${base}"/>` +
    `<text ${side(xm)} y="${top - 26}">a coin flip expects ${half.format(mu)}</text>` +
    `<line class="af-tl" x1="${xk}" x2="${xk}" y1="${top - 8}" y2="${base}"/>` +
    `<text class="af-lbl" ${side(xk)} y="${top - 4}">observed: ${nf.format(k)} right</text>` +
    '</svg>'
  );
};

/** The verdict under the coin-flip plot. `cdf` = P(X <= k) for X ~ Binomial(n, 1/2). */
export const coinText = (n: number, k: number, cdf: number, delta: number, pass: boolean) => {
  if (n <= 0) return 'Nothing is declined at this line, so there is nothing to test.';
  const lim = fixed(2).format(1 - delta);
  return (
    `If these ${nf.format(n)} declined test images were coin flips, the number right would follow the shape above: ` +
    `a binomial with p = ½. Observed: ${nf.format(k)} right. P(X ≤ ${nf.format(k)}) = ${fmtProb(cdf)}; ` +
    `the rule’s limit at δ = ${fmtDelta(delta)} is 1 − δ = ${lim}. ` +
    (pass
      ? `<b class="t-dec">Passes: no better than a coin flip.</b>`
      : `<b class="t-ans">Fails: too many right to pass as coin flips at this δ.</b>`)
  );
};
