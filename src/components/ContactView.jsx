import { useEffect, useRef, useState } from 'react';
import { CONTACT_INFO, MAKER } from '../data/maherZainData';
import { Kashida } from './Calligraphy';
import { sign } from '../signature';

export default function ContactView({ t, isRtl }) {
  const [form, setForm] = useState({
    name: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState(null);
  const signatureRef = useRef(null);

  useEffect(() => sign(signatureRef.current), []);

  // No mail server behind the site: hand the finished message to the visitor's own mail app.
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      setStatus({ type: 'error', text: t.contact.errorText });
      return;
    }
    const subject = encodeURIComponent(form.subject.trim() || `Maher Zain: ${form.name.trim()}`);
    const body = encodeURIComponent(`${form.message.trim()}\n\n${form.name.trim()}`);
    window.location.href = `mailto:${CONTACT_INFO.email}?subject=${subject}&body=${body}`;
    setStatus({ type: 'success', text: t.contact.successText });
  };

  return (
    <div className="page page--contact" role="region" aria-label={t.contact.heading} dir={isRtl ? 'rtl' : 'ltr'}>
      <Kashida name="contact" />

      <div className="contact-columns">
        <div className="contact-info">
          <h1 className="page-title">{t.contact.heading}</h1>

          <address>
            {CONTACT_INFO.addressLines.map((line) => (
              <bdi key={line}>{line}</bdi>
            ))}
          </address>

          <div className="contact-links">
            <a href={`mailto:${CONTACT_INFO.email}`}>
              <bdi>{CONTACT_INFO.email}</bdi>
            </a>
            <a href={`tel:${CONTACT_INFO.phone.replace(/[^+\d]/g, '')}`}>
              <bdi dir="ltr">{CONTACT_INFO.phone}</bdi>
            </a>
          </div>

          <ul className="socials" aria-label="Social Media">
            <li>
              <a
                href={CONTACT_INFO.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href={CONTACT_INFO.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href={CONTACT_INFO.socials.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="m10 15 5-3-5-3z" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href={CONTACT_INFO.socials.x}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href={CONTACT_INFO.socials.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </a>
            </li>
          </ul>

          <div className="vendors">
            <a href="https://www.awakening.org" target="_blank" rel="noopener noreferrer">
              Awakening Music
            </a>
            <a href="https://deventi.com" target="_blank" rel="noopener noreferrer">
              Deventi Group
            </a>
            <a href="https://music.apple.com/artist/maher-zain/335438840" target="_blank" rel="noopener noreferrer">
              Apple Music
            </a>
          </div>
        </div>

        <div className="contact-write">
          <h2>{t.contact.formHeading}</h2>
          <form autoComplete="off" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="cf-name">
                {t.contact.nameLabel} <span aria-hidden="true">*</span>
              </label>
              <input
                id="cf-name"
                type="text"
                required
                maxLength={200}
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>

            <div>
              <label htmlFor="cf-subject">{t.contact.subjectLabel}</label>
              <input
                id="cf-subject"
                type="text"
                maxLength={300}
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              />
            </div>

            <div>
              <label htmlFor="cf-message">
                {t.contact.messageLabel} <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="cf-message"
                rows={3}
                required
                maxLength={5000}
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              />
            </div>

            <button type="submit">{t.contact.submitBtn}</button>

            {status && (
              <p className="form-status" role="status">
                {status.text}
              </p>
            )}
          </form>
        </div>
      </div>
      <footer className="maker">
        <p>{t.contact.giftNote}</p>
        <p dir="ltr">
          <span ref={signatureRef} lang="en" />
          <a href={MAKER.instagram} target="_blank" rel="noopener noreferrer">
            Instagram {MAKER.handle}
          </a>
          <a href={MAKER.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </p>
      </footer>
    </div>
  );
}
