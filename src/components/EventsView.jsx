import { useEffect, useState } from 'react';
import { Kashida } from './Calligraphy';
import { PAST_CONCERTS, TOUR_STATUS } from '../data/maherZainData';

const LOCALES = { ar: 'ar-EG', tr: 'tr-TR', en: 'en-GB', de: 'de-DE' };

function formatDate(isoDate, lang) {
  return new Intl.DateTimeFormat(LOCALES[lang], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${isoDate}T12:00:00Z`));
}

const today = () => new Date().toISOString().slice(0, 10);

export default function EventsView({ t, isRtl, lang }) {
  const [upcoming, setUpcoming] = useState([]);

  // Only dates that are on sale right now are ever listed as upcoming.
  useEffect(() => {
    let active = true;
    fetch('/api/events')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data?.events)) return;
        setUpcoming(data.events.filter((ev) => ev.isoDate && ev.isoDate >= today()));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page page--events" role="region" aria-label={t.events.heading} dir={isRtl ? 'rtl' : 'ltr'}>
      <Kashida name="events" />

      <div className="events-columns">
        <div className="events-now">
          <h1 className="page-title">{t.events.heading}</h1>

          {upcoming.length > 0 ? (
            <ul className="dates">
              {upcoming.map((ev) => (
                <li key={ev.id}>
                  <time dateTime={ev.isoDate}>{formatDate(ev.isoDate, lang)}</time>
                  <bdi>{[ev.venue, ev.city].filter(Boolean).join(', ')}</bdi>
                  {ev.available && ev.url && (
                    <a href={ev.url} target="_blank" rel="noopener noreferrer">
                      {t.events.ticketBtn}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="events-status">{t.events.none}</p>
          )}

          <p>
            {t.events.postponed}{' '}
            <a href={TOUR_STATUS.postponementUrl} target="_blank" rel="noopener noreferrer">
              {t.events.postponedLink}
            </a>
          </p>
          <p>
            <a href={TOUR_STATUS.sourceUrl} target="_blank" rel="noopener noreferrer">
              {t.events.follow}
            </a>
          </p>
          <p className="events-checked">
            {t.events.checked} {formatDate(TOUR_STATUS.checkedOn, lang)}
          </p>
        </div>

        <div>
          <h2 className="page-title">{t.events.past}</h2>
          <ul className="dates">
            {PAST_CONCERTS.map((ev) => (
              <li key={ev.isoDate}>
                <time dateTime={ev.isoDate}>{formatDate(ev.isoDate, lang)}</time>
                <bdi>{ev.city}</bdi>
                <small>
                  <bdi>{ev.venue}</bdi>
                </small>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
