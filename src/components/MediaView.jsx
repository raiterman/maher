import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MEDIA_PHOTOS, MEDIA_VIDEOS } from '../data/maherZainData';
import LazyGhostImage from './LazyGhostImage';
import { changeScene } from '../transition';
import { MEDIA_PAGE_SIZE, VIDEO_PLACEHOLDERS, videoPageStills, videoStill, warmImages } from '../images';
import SilentClip from './SilentClip';
import { Kashida } from './Calligraphy';

const EASE = [0.22, 1, 0.36, 1];

const HOVER_DELAY = 450;
const canHover = () => window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches;

function MediaSlide({ item, isVideo, onOpen }) {
  const [previewing, setPreviewing] = useState(false);
  const timer = useRef(null);

  const startPreview = () => {
    if (!isVideo || !canHover()) return;
    timer.current = setTimeout(() => setPreviewing(true), HOVER_DELAY);
  };
  const stopPreview = () => {
    clearTimeout(timer.current);
    setPreviewing(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div
      className={`media-tile${isVideo ? ' media-tile--video' : ''}`}
      role="button"
      tabIndex={0}
      onClick={(e) => {
        stopPreview();
        onOpen({ x: e.clientX, y: e.clientY });
      }}
      onMouseEnter={startPreview}
      onMouseLeave={stopPreview}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(e.currentTarget);
        }
      }}
      aria-label={item.title}
      data-cursor={isVideo ? 'play' : 'view'}
    >
      <div className="media-frame">
        <LazyGhostImage
          {...(isVideo ? videoStill(item.id) : { src: item.src })}
          alt={item.title}
        />
        {previewing && <SilentClip id={item.id} title={item.title} className="media-preview" />}
      </div>

      {isVideo && <span className="media-caption">{item.title}</span>}
    </div>
  );
}

export default function MediaView({ t, isRtl }) {
  const [activeTab, setActiveTab] = useState('photo');
  const [page, setPage] = useState(0);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const items = activeTab === 'photo' ? MEDIA_PHOTOS : MEDIA_VIDEOS;
  const isVideo = activeTab === 'video';
  const lightboxItem = lightboxIdx !== null ? items[lightboxIdx] : null;

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setPage(0);
    setLightboxIdx(null);
  }, [activeTab]);

  const lightboxOrigin = useRef(null);
  const openLightbox = (idx, origin) => {
    lightboxOrigin.current = origin;
    changeScene('open', () => setLightboxIdx(idx), { origin });
  };
  const closeLightbox = useCallback(() => {
    changeScene('close', () => setLightboxIdx(null), { origin: lightboxOrigin.current });
  }, []);

  const stepLightbox = useCallback(
    (delta) => {
      setLightboxIdx((prev) =>
        prev === null ? null : (prev + delta + items.length) % items.length
      );
    },
    [items.length]
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, stepLightbox, closeLightbox]);

  // Fetch this page of stills, then the next, before anyone asks for them
  useEffect(() => {
    warmImages(VIDEO_PLACEHOLDERS);
    warmImages([...videoPageStills(isVideo ? page : 0), ...videoPageStills(isVideo ? page + 1 : 1)]);
  }, [isVideo, page]);

  const totalPages = Math.max(1, Math.ceil(items.length / MEDIA_PAGE_SIZE));
  const visibleItems = isMobile
    ? items
    : items.slice(page * MEDIA_PAGE_SIZE, page * MEDIA_PAGE_SIZE + MEDIA_PAGE_SIZE);

  return (
    <div
      className="page page--media"
      role="region"
      aria-label={t.media.heading}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="media-body">
        <Kashida name="media" />
        <div className="media-bar">
          <div className="media-bar-start">
            <h1 className="page-title">{t.media.heading}</h1>
            <div className="media-tabs" role="tablist" aria-label={t.media.heading}>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'photo'}
                className={activeTab === 'photo' ? 'has-nuqta' : ''}
                onClick={() => setActiveTab('photo')}
              >
                {t.media.photoTab}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'video'}
                className={activeTab === 'video' ? 'has-nuqta' : ''}
                onClick={() => setActiveTab('video')}
              >
                {t.media.videoTab}
              </button>
            </div>
          </div>

          {!isMobile && totalPages > 1 && (
            <div className="media-pager" dir="ltr" aria-label="Gallery pages">
              <button
                type="button"
                className="media-pager-btn"
                onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
                aria-label="Previous"
              >
                <ChevronLeft size={16} strokeWidth={1.6} />
              </button>
              <span className="media-pager-count">
                {String(page + 1).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="media-pager-btn"
                onClick={() => setPage((p) => (p + 1) % totalPages)}
                aria-label="Next"
              >
                <ChevronRight size={16} strokeWidth={1.6} />
              </button>
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeTab}-${page}`}
            className="media-grid"
            dir="ltr"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: EASE }}
          >
            {visibleItems.map((item) => {
              const globalIdx = items.findIndex((x) => x.id === item.id);
              return (
                <MediaSlide
                  key={`${activeTab}-${item.id}`}
                  item={item}
                  isVideo={isVideo}
                  onOpen={(origin) => openLightbox(Math.max(globalIdx, 0), origin)}
                />
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Minimalist Monochrome Cinema Lightbox & Video Player */}
        {lightboxItem && (
          <div
            className="lightbox-overlay"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title}
            dir="ltr"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
          >
            <div className="lightbox-shell">
              <div className="lightbox-header">
                <div className="lightbox-meta">
                  <span className="lightbox-index">
                    {String(lightboxIdx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                  </span>
                  <span className="lightbox-title">{lightboxItem.title}</span>
                </div>

                <div className="lightbox-actions">
                  <button
                    type="button"
                    className="lightbox-icon-btn"
                    onClick={() => stepLightbox(-1)}
                    aria-label="Previous"
                  >
                    <ChevronLeft size={15} strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    className="lightbox-icon-btn"
                    onClick={() => stepLightbox(1)}
                    aria-label="Next"
                  >
                    <ChevronRight size={15} strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    className="lightbox-icon-btn lightbox-icon-btn--close"
                    onClick={closeLightbox}
                    aria-label="Close"
                  >
                    <X size={15} strokeWidth={1.6} />
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={lightboxItem.id}
                  className="lightbox-stage"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: EASE }}
                >
                  {isVideo ? (
                    <div className="lightbox-video-frame">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${lightboxItem.id}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3&color=white&playsinline=1`}
                        title={lightboxItem.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className="lightbox-image-box">
                      <LazyGhostImage
                        src={lightboxItem.src}
                        alt={lightboxItem.title}
                        eager
                        imgClassName="lightbox-image"
                      />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
    </div>
  );
}
