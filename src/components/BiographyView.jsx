import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import LazyGhostImage from './LazyGhostImage';
import { Kashida } from './Calligraphy';
import { localizeDigits } from '../data/calligraphy';

const EASE = [0.22, 1, 0.36, 1];

export default function BiographyView({ t, isRtl, lang }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const timeline = t.bio.timeline;
  const activeEntry = timeline[activeIndex] || timeline[0];

  // Quietly prefetch next era photo so year switching feels instantaneous
  useEffect(() => {
    const nextEntry = timeline[(activeIndex + 1) % timeline.length];
    if (nextEntry?.backdrop) {
      const pre = new Image();
      pre.src = nextEntry.backdrop;
    }
  }, [activeIndex, timeline]);

  return (
    <div className="page page--bio" role="region" aria-label={t.bio.heading} dir={isRtl ? 'rtl' : 'ltr'}>
      <LazyGhostImage
        key={activeEntry.backdrop}
        src={activeEntry.backdrop}
        alt={`Maher Zain, ${activeEntry.year}`}
        eager
        className="bio-photo"
      />

      <div className="bio-text">
        <Kashida name="bio" />
        <h1 className="page-title">{t.bio.heading}</h1>

        <AnimatePresence mode="wait">
          <motion.article
            key={`${t.bio.heading}-${activeEntry.year}`}
            className="bio-entry"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
          >
            <h2>{activeEntry.title}</h2>
            <p className="bio-lead">{activeEntry.lead}</p>
            <p>{activeEntry.text}</p>
          </motion.article>
        </AnimatePresence>

        <div className="bio-years" role="tablist" aria-label={t.bio.heading}>
          {timeline.map((item, idx) => (
            <button
              key={item.year}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              className={idx === activeIndex ? 'has-nuqta' : ''}
              onClick={() => setActiveIndex(idx)}
            >
              {localizeDigits(item.year, lang)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
