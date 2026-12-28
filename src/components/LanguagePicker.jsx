import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { LANGUAGES } from '../data/translations';
import { changeScene } from '../transition';
import { KASHIDA_STROKE } from './Calligraphy';

const ZWJ = '\u200d';
// A pen flourish that leaves the last letter and thins out
const FLOURISH = 'M0 -50C16 34 60 44 100 -70C74 128 20 168 0 -50Z';

const Stroke = ({ d }) => (
  <svg viewBox="0 -105 100 251" preserveAspectRatio="none">
    <path d={d} fill="currentColor" />
  </svg>
);

// Each name in its own script. Its stroke runs to the end of the line when chosen or pointed at:
// inside the word in Arabic, after it in Latin.
function LanguageName({ item }) {
  if (item.dir === 'rtl') {
    return (
      <span className="lang-word" aria-hidden="true">
        <span>{`العرب${ZWJ}`}</span>
        <Stroke d={KASHIDA_STROKE} />
        <span>{`${ZWJ}ية`}</span>
      </span>
    );
  }
  return (
    <span className="lang-word" aria-hidden="true">
      <span>{item.label}</span>
      <Stroke d={FLOURISH} />
    </span>
  );
}

export default function LanguagePicker({ lang, onChangeLang, visible, title }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const active = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  const close = () => changeScene('close', () => setOpen(false), { origin: triggerRef.current });

  const choose = (item) => {
    if (item.code === lang) {
      close();
      return;
    }
    changeScene(
      'write',
      () => {
        onChangeLang(item.code);
        setOpen(false);
      },
      { rtl: item.dir === 'rtl' }
    );
  };

  useEffect(() => {
    if (!open) return undefined;
    const trigger = triggerRef.current;
    panelRef.current?.querySelector('[aria-checked="true"]')?.focus({ preventScroll: true });
    return () => trigger?.focus({ preventScroll: true });
  }, [open]);

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
      return;
    }
    const step = { ArrowDown: 1, ArrowUp: -1, Tab: e.shiftKey ? -1 : 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const selector = e.key === 'Tab' ? 'button' : '[role="radio"]';
    const stops = [...panelRef.current.querySelectorAll(selector)];
    const at = stops.indexOf(document.activeElement);
    stops[(at + step + stops.length) % stops.length].focus();
  };

  return (
    <>
      <div className={`lang-picker-root${visible ? ' is-visible' : ''}`} dir="ltr">
        <button
          ref={triggerRef}
          type="button"
          className="lang-trigger-btn"
          onClick={() => changeScene('open', () => setOpen(true), { origin: triggerRef.current })}
          aria-label={`${title}: ${active.label}`}
          aria-expanded={open}
          aria-haspopup="dialog"
        >
          {active.code === 'ar' ? 'ع' : active.short}
        </button>
      </div>

      {open && (
        <div
          ref={panelRef}
          className="lang-panel"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onKeyDown={onKeyDown}
        >
          <div className="lang-list" role="radiogroup" aria-label={title}>
            {LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                role="radio"
                aria-checked={item.code === lang}
                aria-label={item.label}
                className="lang-line"
                data-cursor=""
                lang={item.code}
                dir={item.dir}
                onClick={() => choose(item)}
              >
                <LanguageName item={item} />
              </button>
            ))}
          </div>
          <button type="button" className="lang-close" onClick={close} aria-label="×">
            <X size={24} strokeWidth={1.8} />
          </button>
        </div>
      )}
    </>
  );
}
