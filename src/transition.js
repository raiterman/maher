import { flushSync } from 'react-dom';

/*
 * Every change of scene is one of two pen gestures, drawn between live snapshots
 * (View Transitions API):
 *   open / close: a nuqta lands where you pressed and opens into the scene, or the scene folds back into it
 *   write:        a reed-pen edge crosses the page in the reading direction of the new language
 * Between old and new, a band of gold shows through.
 */
const DURATION = 1150;
const LAG = 85; // how far the second edge trails the first; this is the width of the gold band
const EASE = 'cubic-bezier(0.76, 0, 0.18, 1)';
const DOT = 13;

const pt = (x, y) => `${x.toFixed(1)}px ${y.toFixed(1)}px`;

// The nuqta's own slightly tilted rhombus.
const rhombus = (x, y, r) =>
  [pt(x, y - r), pt(x + r, y - r * 0.12), pt(x, y + r), pt(x - r, y + r * 0.12)];

export const nuqta = (x, y, r) => `polygon(${rhombus(x, y, r).join(', ')})`;

export const nuqtaHole = (x, y, r) => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const [top, ...others] = rhombus(x, y, r);
  return `polygon(evenodd, ${[pt(0, 0), pt(w, 0), pt(w, h), pt(0, h), pt(0, 0), top, ...others, top].join(', ')})`;
};

export const coverRadius = (x, y) =>
  1.25 * (Math.max(x, window.innerWidth - x) + Math.max(y, window.innerHeight - y));

const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const originOf = (origin) => {
  if (origin instanceof Element) {
    const box = origin.getBoundingClientRect();
    if (box.width) return [box.left + box.width / 2, box.bottom + 5];
  }
  if (origin?.x || origin?.y) return [origin.x, origin.y];
  return [window.innerWidth / 2, window.innerHeight / 2];
};

const animatePart = (part, frames, delay = 0) =>
  document.documentElement.animate(frames, {
    duration: DURATION,
    delay,
    easing: 'linear',
    fill: 'both',
    pseudoElement: `::view-transition-${part}(root)`,
  });

function playOpen([x, y]) {
  const R = coverRadius(x, y);
  const grow = (shape) => [
    { clipPath: shape(x, y, 0), easing: 'cubic-bezier(0.2, 1.4, 0.4, 1)' },
    { clipPath: shape(x, y, DOT), offset: 0.2, easing: EASE },
    { clipPath: shape(x, y, R) },
  ];
  return [animatePart('old', grow(nuqtaHole)), animatePart('new', grow(nuqta), LAG)];
}

function playClose([x, y]) {
  const R = coverRadius(x, y);
  const shrink = (shape) => [
    { clipPath: shape(x, y, R), easing: EASE },
    { clipPath: shape(x, y, DOT), offset: 0.85, easing: 'ease-in' },
    { clipPath: shape(x, y, 0) },
  ];
  return [animatePart('old', shrink(nuqta)), animatePart('new', shrink(nuqtaHole), LAG)];
}

function playWrite(rtl) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const slant = h * 0.32;
  const X = (x) => (rtl ? w - x : x);
  const written = (x) => `polygon(${[pt(X(-slant), 0), pt(X(x + slant), 0), pt(X(x), h), pt(X(-slant), h)].join(', ')})`;
  const blank = (x) => `polygon(${[pt(X(x + slant), 0), pt(X(w + slant), 0), pt(X(w + slant), h), pt(X(x), h)].join(', ')})`;
  const cross = (shape) => [{ clipPath: shape(-slant), easing: EASE }, { clipPath: shape(w) }];
  return [animatePart('old', cross(blank)), animatePart('new', cross(written), LAG)];
}

let active = null;

/** Applies `update` (React state changes) inside a transition. */
export function changeScene(kind, update, { origin, rtl } = {}) {
  if (!document.startViewTransition || prefersStill()) {
    update();
    return;
  }
  const point = originOf(origin);
  const root = document.documentElement;
  root.dataset.scene = kind;
  let parts = [];
  const transition = document.startViewTransition(() => flushSync(update));
  active = transition;
  transition.ready
    .then(() => {
      if (kind === 'write') parts = playWrite(rtl);
      else if (kind === 'close') parts = playClose(point);
      else parts = playOpen(point);
    })
    .catch(() => {}); // skipped (hidden tab or a newer transition): the update itself still applied
  transition.finished.catch(() => {}).then(() => {
    parts.forEach((part) => part.cancel()); // or their end state would leak into the next transition
    if (active === transition) delete root.dataset.scene;
  });
}
