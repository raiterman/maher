import { useEffect, useRef } from 'react';

const TRAIL_MS = 380;
const NIB = 5.5; // half the width of the reed
const NIB_X = Math.cos(-Math.PI / 4) * NIB;
const NIB_Y = Math.sin(-Math.PI / 4) * NIB;

/*
 * The pointer is a reed pen: a nuqta at the exact point, trailing ink from a nib held at 45°,
 * so strokes swell and thin with direction as they do on paper.
 */
export default function PenCursor() {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const html = document.documentElement;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const dot = dotRef.current;
    const ctx = canvas.getContext('2d');
    let points = [];
    let frame = 0;
    let settle = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = () => {
      const now = performance.now();
      points = points.filter((p) => now - p.t < TRAIL_MS);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const ink = getComputedStyle(root).color;
      ctx.fillStyle = ink;
      ctx.strokeStyle = ink;
      for (let i = 1; i < points.length; i += 1) {
        const a = points[i - 1];
        const b = points[i];
        const wa = 1 - (now - a.t) / TRAIL_MS;
        const wb = 1 - (now - b.t) / TRAIL_MS;
        ctx.beginPath();
        ctx.moveTo(a.x - NIB_X * wa, a.y - NIB_Y * wa);
        ctx.lineTo(a.x + NIB_X * wa, a.y + NIB_Y * wa);
        ctx.lineTo(b.x + NIB_X * wb, b.y + NIB_Y * wb);
        ctx.lineTo(b.x - NIB_X * wb, b.y - NIB_Y * wb);
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = wb; // keeps a hairline where the nib runs along its own edge
        ctx.stroke();
      }
      frame = points.length > 1 ? requestAnimationFrame(draw) : 0;
    };

    const readTarget = (target) => {
      const el = target instanceof Element ? target : null;
      const field = el?.closest('input, textarea, iframe');
      root.classList.toggle('is-shown', Boolean(el) && !field);
      root.classList.toggle('is-ink', Boolean(el?.closest('.lang-panel, [type="submit"]')));
      const named = el?.closest('[data-cursor]');
      dot.dataset.mode = named ? named.dataset.cursor : el?.closest('a, button, [role="button"], .logo.docked') ? 'link' : '';
    };

    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      html.classList.add('has-pen');
      dot.style.translate = `${e.clientX}px ${e.clientY}px`;
      readTarget(e.target);
      if (still) return;
      const now = performance.now();
      const steps = e.getCoalescedEvents?.() ?? [];
      (steps.length ? steps : [e]).forEach((s) => points.push({ x: s.clientX, y: s.clientY, t: now }));
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const onDown = () => dot.classList.add('is-down');
    const onUp = (e) => {
      dot.classList.remove('is-down');
      if (e.pointerType !== 'mouse' || !html.classList.contains('has-pen')) return;
      // The scene may change under a resting pointer
      clearTimeout(settle);
      settle = setTimeout(() => readTarget(document.elementFromPoint(e.clientX, e.clientY)), 120);
    };
    const onLeave = () => root.classList.remove('is-shown');

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    html.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      html.removeEventListener('mouseleave', onLeave);
      html.classList.remove('has-pen');
      cancelAnimationFrame(frame);
      clearTimeout(settle);
    };
  }, []);

  return (
    <div ref={rootRef} className="pen" aria-hidden="true">
      <canvas ref={canvasRef} />
      <svg ref={dotRef} className="pen-dot" viewBox="-50 -50 100 100">
        <polygon points="0,-50 50,-6 0,50 -50,6" />
        <path className="pen-play" d="M-9 -16L19 0L-9 16Z" />
        <path className="pen-pause" d="M-13 -15H-4V15H-13ZM4 -15H13V15H4Z" />
        <path className="pen-view" d="M-2.5 -16H2.5V-2.5H16V2.5H2.5V16H-2.5V2.5H-16V-2.5H-2.5Z" />
      </svg>
    </div>
  );
}
