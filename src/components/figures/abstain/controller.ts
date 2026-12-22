// Client side of AbstainFigure.astro. The server render already shows the
// default state (δ = .05, learned line); this script makes it live. The demo
// data is imported only when the figure nears the viewport (or on first use).

import { binomHalfCdf, countAtMost, learnThreshold, looksLikeCoinFlip, splitAt } from '../../../lib/abstain';
import {
  XMAX,
  XMIN,
  clamp,
  coinSvg,
  coinText,
  curveGeom,
  curveLabel,
  curveOf,
  curveSvg,
  fracOf,
  histOf,
  histSvg,
  stripHtml,
  texts,
  thresholdAtCoverage,
  wallCut,
  wallNote,
  type Curve,
  type Hist,
} from '../../../lib/abstain-fig';

type Demo = typeof import('../../../data/abstain-demo.json');

interface Model {
  D: Demo;
  hist: Hist;
  curve: Curve;
  nVal: number;
  learnedAt: (delta: number) => number;
}

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
let loading: Promise<Model> | null = null;
const loadModel = () =>
  (loading ??= import('../../../data/abstain-demo.json').then((mod) => {
    const D = mod.default as Demo;
    const cache = new Map<number, number>();
    return {
      D,
      hist: histOf(D.test.right, D.test.wrong),
      curve: curveOf(D.test.right, D.test.wrong),
      nVal: D.val.right.length + D.val.wrong.length,
      learnedAt: (delta: number) => {
        let t = cache.get(delta);
        if (t === undefined) {
          t = learnThreshold(D.val.right, D.val.wrong, delta);
          cache.set(delta, t);
        }
        return t;
      },
    };
  }));

function mount(root: HTMLElement) {
  const q = <T extends Element = HTMLElement>(name: string) => root.querySelector<T>(`[data-af="${name}"]`);
  const hist = q('hist')!;
  const compact = root.dataset.variant === 'home';
  const track = q('track')!;
  const note = q('note')!;
  const reset = q<HTMLButtonElement>('reset')!;
  const live = q('live')!;
  const curveBox = q('curve');
  const strip = q('strip');
  const coin = q('coin');
  const coinTxt = q('coin-text');
  const wall = q('wall');
  const wallTxt = q('wall-text');
  const radios = Array.from(root.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
  const outs = Array.from(root.querySelectorAll<HTMLElement>('[data-out]'));
  const sprite = root.dataset.sprite ?? '';

  let M: Model | null = null;
  let delta = Number(root.dataset.delta);
  let learned = Number(root.dataset.t);
  let t = learned;
  // The server already drew the strip and the wall for this cut.
  let stripK = Number(root.dataset.k ?? -1);
  let frame = 0;
  let tween = 0;
  let liveTimer = 0;
  // Speak only after the reader changes δ, resets, or drags; the slider's own
  // aria-valuetext covers keyboard moves, and nothing is said on load.
  let announce = false;
  let liveText = '';
  const speak = () => {
    announce = true;
  };

  // ---------------------------------------------------------------- draw

  const draw = () => {
    frame = 0;
    const f = fracOf(t);
    track.style.setProperty('--f', String(f));
    track.setAttribute('aria-valuenow', String(Math.round(t)));
    if (!M) return;
    const { D } = M;
    const s = splitAt(D.test.right, D.test.wrong, t);
    const L = splitAt(D.test.right, D.test.wrong, learned);
    const tx = texts(s, D.test.right.length, M.nVal, t, learned, delta);

    hist.innerHTML = histSvg(Math.max(240, hist.clientWidth), M.hist, t, learned, s, 'c', { compact });
    track.setAttribute('aria-valuetext', tx.valueText);
    note.textContent = tx.note;
    reset.hidden = tx.atLearned;
    for (const o of outs) o.textContent = tx[o.dataset.out as 'cov'];

    if (curveBox) {
      const cw = Math.max(240, Math.round(curveBox.clientWidth));
      curveBox.innerHTML = curveSvg(cw, M.curve, s, L, delta);
      curveBox.setAttribute('aria-label', curveLabel(s, L, D.test.right.length / s.total));
    }

    const S = D.sample;
    const k = countAtMost(S.score, t);
    if (k !== stripK) {
      stripK = k;
      if (strip) strip.innerHTML = stripHtml(sprite, S, D.classes, k, false, compact ? 2 : 6);
      if (wall) {
        const g = wallCut(k, S.cols, Math.ceil(S.score.length / S.cols));
        const set = (name: string, pts: string) => wall.querySelector(`[data-af="${name}"]`)?.setAttribute('points', pts);
        set('wcd', g.dec);
        set('wash', g.dec);
        set('wca', g.ans);
        set('cutu', g.cut);
        set('cutl', g.cut);
        if (wallTxt) wallTxt.innerHTML = wallNote(S, k);
      }
    }
    if (coin && coinTxt) {
      coin.innerHTML = coinSvg(Math.max(240, Math.round(coin.clientWidth)), s.declined, s.declinedRight);
      const cdf = s.declined ? binomHalfCdf(s.declinedRight, s.declined) : 1;
      coinTxt.innerHTML = coinText(s.declined, s.declinedRight, cdf, delta, looksLikeCoinFlip(s.declinedRight, s.declined, delta));
    }

    liveText = tx.live;
    if (announce) {
      announce = false;
      clearTimeout(liveTimer);
      liveTimer = window.setTimeout(() => (live.textContent = liveText), 450);
    }
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };

  const setT = (v: number) => {
    cancelAnimationFrame(tween);
    t = clamp(Math.round(v), XMIN, XMAX);
    schedule();
  };

  const goTo = (target: number) => {
    cancelAnimationFrame(tween);
    if (reduce.matches || Math.abs(target - t) < 2) {
      t = target;
      schedule();
      return;
    }
    const from = t;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 320);
      t = k < 1 ? Math.round(from + (target - from) * (1 - (1 - k) ** 3)) : target;
      draw();
      if (k < 1) tween = requestAnimationFrame(step);
    };
    tween = requestAnimationFrame(step);
  };

  // ----------------------------------------------------------- loading

  const ready = () =>
    loadModel().then((m) => {
      if (!M) {
        M = m;
        const checked = radios.find((r) => r.checked);
        if (checked) delta = Number(checked.value);
        learned = m.learnedAt(delta);
        if (t === Number(root.dataset.t)) t = learned;
        draw();
      }
      return m;
    });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          ready();
        }
      },
      { rootMargin: '600px 0px' },
    );
    io.observe(root);
  } else ready();

  // ------------------------------------------------------------ controls

  for (const r of radios) {
    r.disabled = false;
    r.addEventListener('change', () => {
      if (!r.checked) return;
      delta = Number(r.value);
      speak();
      ready().then((m) => {
        learned = m.learnedAt(delta);
        goTo(learned);
      });
    });
  }

  // Panels inside the homepage disclosure have no width while it is closed;
  // redraw them at their real size when it opens.
  q('more')?.addEventListener('toggle', () => {
    if (!M) ready();
    else schedule();
  });

  reset.addEventListener('click', () => {
    speak();
    goTo(learned);
    track.focus({ preventScroll: true });
  });

  track.removeAttribute('aria-hidden');
  track.setAttribute('role', 'slider');
  track.tabIndex = 0;
  track.setAttribute('aria-label', 'Decision line: the model declines below this confidence');
  track.setAttribute('aria-valuemin', String(XMIN));
  track.setAttribute('aria-valuemax', String(XMAX));
  track.addEventListener('keydown', (e) => {
    const small = e.shiftKey ? 250 : 50;
    let v: number;
    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        v = t - small;
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        v = t + small;
        break;
      case 'PageDown':
        v = t - 1000;
        break;
      case 'PageUp':
        v = t + 1000;
        break;
      case 'Home':
        v = XMIN;
        break;
      case 'End':
        v = XMAX;
        break;
      case 'Enter':
        e.preventDefault();
        if (!M) ready();
        goTo(learned);
        return;
      default:
        return;
    }
    e.preventDefault();
    if (!M) ready().then(() => setT(v));
    else setT(v);
  });

  // ------------------------------------------------------------- pointer

  // Mouse and pen drag at once. Touch drags only once the finger moves
  // sideways, so a vertical swipe still scrolls the page (touch-action: pan-y).
  const drag = (el: HTMLElement, toT: (e: PointerEvent) => number | null) => {
    let p: { id: number; x0: number; y0: number; armed: boolean } | null = null;
    const apply = (e: PointerEvent) => {
      const v = toT(e);
      if (v === null) return;
      speak();
      if (!M) ready().then(() => setT(v));
      else setT(v);
    };
    el.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      ready();
      p = { id: e.pointerId, x0: e.clientX, y0: e.clientY, armed: e.pointerType !== 'touch' };
      if (p.armed) {
        el.setPointerCapture(e.pointerId);
        apply(e);
      }
    });
    el.addEventListener('pointermove', (e) => {
      if (!p || p.id !== e.pointerId) return;
      if (!p.armed) {
        const dx = Math.abs(e.clientX - p.x0);
        const dy = Math.abs(e.clientY - p.y0);
        if (dy > 8 && dy > dx) {
          p = null;
          return;
        }
        if (dx < 6) return;
        p.armed = true;
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          /* pointer already gone */
        }
      }
      apply(e);
    });
    el.addEventListener('pointerup', (e) => {
      if (p && !p.armed && p.id === e.pointerId) apply(e); // a tap
      p = null;
    });
    el.addEventListener('pointercancel', () => (p = null));
  };

  const xFrac = (el: HTMLElement, e: PointerEvent, l = 0, r = 0) => {
    const box = el.getBoundingClientRect();
    return clamp((e.clientX - box.left - l) / Math.max(1, box.width - l - r), 0, 1);
  };
  const tOfFrac = (f: number) => XMIN + f * (XMAX - XMIN);
  drag(hist, (e) => tOfFrac(xFrac(hist, e)));
  drag(track, (e) => tOfFrac(xFrac(track, e)));
  if (curveBox) drag(curveBox, (e) => {
    if (!M) return null;
    const g = curveGeom(Math.max(240, Math.round(curveBox.clientWidth)));
    return thresholdAtCoverage(M.curve, xFrac(curveBox, e, g.m.l, g.m.r));
  });

  // ------------------------------------------------------------- resize

  let lastW = hist.clientWidth;
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const w = hist.clientWidth;
      if (w === lastW) return;
      lastW = w;
      schedule();
    }).observe(hist);
  }

  root.classList.add('is-live');
  draw();
}

for (const root of document.querySelectorAll<HTMLElement>('[data-af-root]')) mount(root);
