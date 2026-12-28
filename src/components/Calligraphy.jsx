import { PHRASES } from '../data/calligraphy';

const ZWJ = '\u200d'; // keeps the split letters in their joined forms

// Stretched stroke in Amiri Bold's own pen width (1000 units = 1em, baseline at 0).
export const KASHIDA_STROKE =
  'M0 -104C20 -104 28 -4 50 -4S80 -104 100 -104V15C80 15 72 145 50 145S20 15 0 15Z';

// Justifies a phrase the way a calligrapher does: one stroke lengthens until the line is full.
export function Kashida({ name, className = '' }) {
  const { text, label } = PHRASES[name];
  const [stem, rest] = text.split('|');

  return (
    <div className={`kashida ${className}`} lang="ar" dir="rtl" role="img" aria-label={label}>
      <span aria-hidden="true">{stem + ZWJ}</span>
      <svg viewBox="0 -105 100 251" preserveAspectRatio="none" aria-hidden="true">
        <path d={KASHIDA_STROKE} fill="currentColor" />
      </svg>
      <span aria-hidden="true">{ZWJ + rest}</span>
    </div>
  );
}
