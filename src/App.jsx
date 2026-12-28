import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import PenSplash from './components/PenSplash';
import Navigation from './components/Navigation';
import LanguagePicker from './components/LanguagePicker';
import MusicShowcase from './components/MusicShowcase';
import FloatingAudioControls from './components/FloatingAudioControls';
import BiographyView from './components/BiographyView';
import EventsView from './components/EventsView';
import MediaView from './components/MediaView';
import ContactView from './components/ContactView';
import { Kashida } from './components/Calligraphy';
import PenCursor from './components/PenCursor';
import SilentClip from './components/SilentClip';
import { changeScene, coverRadius, nuqtaHole } from './transition';
import { PHRASES } from './data/calligraphy';
import { LOCAL_PHOTOS, VIDEO_PLACEHOLDERS, videoPageStills, warmImages } from './images';
import { FALLBACK_TRACKS, MAHER_ZAIN_ITUNES_ID, THEME } from './data/maherZainData';
import { TRANSLATIONS } from './data/translations';

const HASH_TO_VIEW = {
  '': 'home',
  '#': 'home',
  '#bio': 'bio',
  '#events': 'events',
  '#media': 'media',
  '#contact': 'contact',
};

const VIEW_TO_HASH = {
  home: '#',
  bio: '#bio',
  events: '#events',
  media: '#media',
  contact: '#contact',
};

const LOGO_WIDTH = { desktop: 122, mobile: 104 };
const LANG_KEY = 'mz-lang';

function getInitialLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    return TRANSLATIONS[saved] ? saved : 'ar';
  } catch {
    return 'ar';
  }
}

const isTheme = (track) => track?.id === THEME.trackId;
const THEME_TRACK = FALLBACK_TRACKS.find(isTheme);

function getInitialView() {
  return HASH_TO_VIEW[window.location.hash] || 'home';
}

function fetchMaherZainTracksJsonp() {
  return new Promise((resolve, reject) => {
    const callbackName = `appleMusicTracks_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement('script');
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error('iTunes JSONP timeout'));
    }, 8000);

    function cleanup() {
      clearTimeout(timeout);
      delete window[callbackName];
      if (script.parentNode) script.parentNode.removeChild(script);
    }

    window[callbackName] = (data) => {
      cleanup();
      const tracks = (data?.results || [])
        .filter((item) => item.wrapperType === 'track' && item.trackName && item.previewUrl)
        .map((item) => ({
          id: item.trackId,
          title: item.trackName,
          album: item.collectionName || '',
          artwork: item.artworkUrl100
            ? item.artworkUrl100.replace('100x100bb.jpg', '400x400bb.webp')
            : '',
          tinyArtwork: item.artworkUrl100 || '',
          backdropArtwork: item.artworkUrl100
            ? item.artworkUrl100.replace('100x100bb.jpg', '1000x1000bb.webp')
            : '',
          previewUrl: item.previewUrl || '',
        }));
      resolve(tracks);
    };

    script.src = `https://itunes.apple.com/lookup?id=${MAHER_ZAIN_ITUNES_ID}&country=TR&entity=song&limit=200&callback=${callbackName}`;
    script.async = true;
    script.onerror = () => {
      cleanup();
      reject(new Error('iTunes JSONP failed'));
    };
    document.head.appendChild(script);
  });
}

export default function App() {
  const [lang, setLang] = useState(getInitialLang);
  const [activeView, setActiveView] = useState(getInitialView);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [splashAssembled, setSplashAssembled] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  const [tracks, setTracks] = useState(FALLBACK_TRACKS);
  const [currentTrack, setCurrentTrack] = useState(THEME_TRACK);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.ar;
  const isRtl = lang === 'ar';

  const audioRef = useRef(null);
  const preloaderRef = useRef(null);
  const logoContainerRef = useRef(null);
  const logoRef = useRef(null);
  const heroFilmRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.title = t.pageTitle;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Private mode: the choice just isn't remembered
    }
  }, [lang, isRtl, t.pageTitle]);

  const viewRef = useRef(activeView);
  const introReadyRef = useRef(introReady);
  useEffect(() => {
    viewRef.current = activeView;
    introReadyRef.current = introReady;
  }, [activeView, introReady]);

  // Inner pages open out of the nuqta under their menu link; going home folds the page back into it.
  const showView = useCallback((viewId, origin) => {
    const update = () => {
      setActiveView(viewId);
      setMobileOpen(false);
    };
    if (!introReadyRef.current) update();
    else changeScene(viewId === 'home' ? 'close' : 'open', update, { origin });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const viewId = HASH_TO_VIEW[window.location.hash] || 'home';
      if (viewId === viewRef.current) return;
      showView(viewId, menuRef.current?.querySelector(`a[href="${VIEW_TO_HASH[viewId]}"]`));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [showView]);

  const handleToggleMenu = useCallback(
    (origin) => {
      changeScene(mobileOpen ? 'close' : 'open', () => setMobileOpen(!mobileOpen), { origin });
    },
    [mobileOpen]
  );

  const handleNavigate = useCallback(
    (viewId, origin) => {
      if (viewId === viewRef.current) {
        if (mobileOpen) handleToggleMenu(origin);
        return;
      }
      showView(viewId, origin);
      const nextHash = VIEW_TO_HASH[viewId] || '#';
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
    },
    [showView, handleToggleMenu, mobileOpen]
  );

  useEffect(() => {
    let active = true;
    fetchMaherZainTracksJsonp()
      .then((fetched) => {
        if (active && fetched.length > 0) {
          setTracks([THEME_TRACK, ...fetched.filter((track) => !isTheme(track))]);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // The splash is idle time: photos load behind it, video stills right after
  useEffect(() => {
    warmImages(['/mz-logo-ink.svg', ...LOCAL_PHOTOS], 'high');
  }, []);

  useEffect(() => {
    if (!introReady) return;
    warmImages(VIDEO_PLACEHOLDERS);
    warmImages(videoPageStills(0));
  }, [introReady]);

  // Browsers only allow sound after a gesture: if the theme can't start by itself, the first click starts it
  useEffect(() => {
    if (!introReady) return undefined;
    const audio = audioRef.current;
    const start = () => audio.play().then(() => setIsPlaying(true));
    const onGesture = (e) => {
      stopWaiting();
      const usesPlayer = e.target instanceof Element && e.target.closest('.floating-audio-controls, .tracks, .media-tile');
      if (!usesPlayer && audio.paused) start().catch(() => {});
    };
    const stopWaiting = () => {
      window.removeEventListener('click', onGesture, true);
      window.removeEventListener('keydown', onGesture, true);
    };
    start().catch(() => {
      window.addEventListener('click', onGesture, true);
      window.addEventListener('keydown', onGesture, true);
    });
    return stopWaiting;
  }, [introReady]);

  const handleSplashAssembled = useCallback(() => {
    setSplashAssembled(true);
  }, []);

function getSafeAreaTopPx() {
  if (typeof window === 'undefined' || !document.body) return 0;
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top, 0px);';
  document.body.appendChild(probe);
  const px = parseFloat(window.getComputedStyle(probe).paddingTop) || 0;
  document.body.removeChild(probe);
  return px;
}

  // Dock MZ monogram smoothly after SVG ink-mask write completes
  useEffect(() => {
    if (!splashAssembled) return;

    const isMobile = window.innerWidth <= 768;
    const safeTop = getSafeAreaTopPx();
    const navAxisY = (isMobile ? 42 : 46) + safeTop;
    const dockedLogoWidth = isMobile ? LOGO_WIDTH.mobile : LOGO_WIDTH.desktop;

    // The splash opens from the logo as a nuqta: black ground first, gold rim behind it
    const openSplash = () => {
      const x = window.innerWidth / 2;
      const y = window.innerHeight / 2;
      const frames = [{ clipPath: nuqtaHole(x, y, 0) }, { clipPath: nuqtaHole(x, y, coverRadius(x, y)) }];
      const timing = { duration: 1000, easing: 'cubic-bezier(0.7, 0, 0.2, 1)', fill: 'both' };
      const rim = preloaderRef.current;
      rim?.firstElementChild.animate(frames, timing);
      rim?.animate(frames, { ...timing, delay: 150 });
    };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          if (logoContainerRef.current) {
            logoContainerRef.current.style.top = 'var(--nav-axis-y)';
          }
          setPreloaderDone(true);
          setIntroReady(true);
        },
      });

      tl.set(logoRef.current, { opacity: 1, scale: 1 })
        .to('.splash-bismillah', { opacity: 0, duration: 0.35, ease: 'power1.out' })
        .call(openSplash)
        .to(
          logoContainerRef.current,
          {
            top: `${navAxisY}px`,
            duration: 1.05,
            ease: 'expo.inOut',
          },
          '+=0.1'
        )
        .to(
          logoRef.current,
          {
            width: `${dockedLogoWidth}px`,
            duration: 1.05,
            ease: 'expo.inOut',
          },
          '<'
        )
        .to(
          heroFilmRef.current,
          {
            opacity: 0.86,
            scale: 1,
            duration: 0.85,
            ease: 'power3.out',
          },
          '-=0.55'
        )
        .to(
          menuRef.current?.querySelectorAll('a') || [],
          {
            opacity: 1,
            stagger: 0.04,
            duration: 0.45,
            ease: 'power3.out',
          },
          '-=0.55'
        );
    });

    return () => ctx.revert();
  }, [splashAssembled]);

  useEffect(() => {
    if (!preloaderDone) return;
    const onResize = () => {
      const isMobile = window.innerWidth <= 768;
      if (logoContainerRef.current) {
        logoContainerRef.current.style.top = 'var(--nav-axis-y)';
      }
      if (logoRef.current) {
        logoRef.current.style.width = `${isMobile ? LOGO_WIDTH.mobile : LOGO_WIDTH.desktop}px`;
      }
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [preloaderDone]);

  const handleSelectTrack = useCallback(
    (track) => {
      const audio = audioRef.current;
      if (!audio) return;

      if (currentTrack?.id === track.id) {
        if (isPlaying) {
          audio.pause();
          setIsPlaying(false);
        } else if (track.previewUrl) {
          audio.play().then(() => setIsPlaying(true)).catch(() => {});
        }
        return;
      }

      setCurrentTrack(track);
      setCurrentTime(0);
      setDuration(30);
      if (track.previewUrl) {
        audio.src = track.previewUrl;
        audio.muted = isMuted;
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      } else {
        audio.pause();
        setIsPlaying(false);
      }
    },
    [currentTrack, isPlaying, isMuted]
  );

  const handleTogglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else if (currentTrack.previewUrl) {
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, [currentTrack, isPlaying]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) audioRef.current.muted = next;
      return next;
    });
  }, []);

  const handleSeek = useCallback((ratio) => {
    const audio = audioRef.current;
    if (!audio) return;
    const total = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 30;
    const nextTime = Math.max(0, Math.min(total, ratio * total));
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  }, []);

  const handleStepTrack = useCallback(
    (delta) => {
      if (!tracks.length) return;
      const idx = currentTrack ? tracks.findIndex((item) => item.id === currentTrack.id) : -1;
      const nextIdx = idx === -1 ? 0 : (idx + delta + tracks.length) % tracks.length;
      handleSelectTrack(tracks[nextIdx]);
    },
    [tracks, currentTrack, handleSelectTrack]
  );

  const handleClosePlayer = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentTime(0);
    setCurrentTrack(null);
  }, []);

  const tone = activeView === 'events' && !mobileOpen ? 'light' : 'dark';
  // The theme's backdrop is its own film
  const showMusicBackdrop = Boolean(currentTrack && isPlaying && !isTheme(currentTrack));

  return (
    <section className="hero" dir="ltr" data-tone={tone}>
      <audio
        ref={audioRef}
        src={THEME_TRACK.previewUrl}
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
      />

      {/* Banner: the official Qalbi Fil Madinah clip, silent, over a still from it */}
      <div ref={heroFilmRef} className="hero-film" aria-hidden="true">
        <img src={THEME.still} alt="" className="hero-film-glow" draggable="false" />
        <div className="hero-film-frame">
          <img src={THEME.still} alt="" draggable="false" />
          <SilentClip
            id={THEME.videoId}
            title="Qalbi Fil Madinah"
            start={THEME.videoStart}
            playing={activeView === 'home' && !showMusicBackdrop}
            className="hero-film-clip"
          />
        </div>
      </div>

      {/* Smooth Full-Bleed Track Cover Backdrop When Playing */}
      <div className={`video-backdrop${showMusicBackdrop ? ' is-active' : ''}`} aria-hidden="true">
        {currentTrack?.artwork && (
          <img
            key={currentTrack.id}
            src={currentTrack.backdropArtwork || currentTrack.artwork}
            alt=""
            draggable="false"
            className="hero-cover-img"
          />
        )}
      </div>

      {/* Matte Edge Darkening Overlay */}
      <div
        className={`overlay${showMusicBackdrop ? ' music-active' : ''}`}
        aria-hidden="true"
      />

      {/* Seamless SVG Ink-Mask Splash Screen */}
      {!preloaderDone && (
        <div className="cinematic-preloader" ref={preloaderRef} aria-hidden="true">
          <div className="splash-ground">
            <span className="splash-bismillah" lang="ar" dir="rtl">
              ﷽
            </span>
          </div>
          {!splashAssembled && <PenSplash onWritten={handleSplashAssembled} />}
        </div>
      )}

      {/* Centered -> Docked Monogram Logo */}
      <div ref={logoContainerRef} className={`logo-container${mobileOpen ? ' is-above-menu' : ''}`}>
        <img
          ref={logoRef}
          src={tone === 'light' ? '/mz-logo-ink.svg' : '/mz-logo.svg'}
          alt="Maher Zain"
          className={`logo${preloaderDone ? ' docked' : ''}`}
          onClick={() => {
            if (!preloaderDone) return;
            handleNavigate('home', logoRef.current);
          }}
          draggable="false"
        />
      </div>

      {/* Language Picker (Top-Right) */}
      <LanguagePicker
        lang={lang}
        onChangeLang={setLang}
        title={t.language}
        visible={introReady && !mobileOpen}
      />

      {/* Main Content Canvas */}
      <div className="content-container">
        <Navigation
          activeView={activeView}
          onNavigate={handleNavigate}
          mobileOpen={mobileOpen}
          onToggleMenu={handleToggleMenu}
          menuRef={menuRef}
          introReady={introReady}
          t={t}
        />

        {/* Pages; changeScene() animates between them */}
          {activeView === 'home' ? (
            <div key="home" className="view-stage">
              {introReady && (
                <div className="home" dir={isRtl ? 'rtl' : 'ltr'}>
                  <Kashida name="home" />
                  {currentTrack && <h1 className="visually-hidden">{lang === 'ar' ? 'ماهر زين' : 'Maher Zain'}</h1>}
                  <div className="home-row">
                    {currentTrack ? (
                      <FloatingAudioControls
                        track={currentTrack}
                        isPlaying={isPlaying}
                        isMuted={isMuted}
                        currentTime={currentTime}
                        duration={duration}
                        onTogglePlay={handleTogglePlay}
                        onToggleMute={handleToggleMute}
                        onPrev={() => handleStepTrack(-1)}
                        onNext={() => handleStepTrack(1)}
                        onSeek={handleSeek}
                        onClose={handleClosePlayer}
                        t={t}
                      />
                    ) : (
                      <>
                        <h1 className={lang === 'ar' ? 'visually-hidden' : ''}>{lang === 'ar' ? 'ماهر زين' : 'Maher Zain'}</h1>
                        <p>{PHRASES.home.note[lang]}</p>
                      </>
                    )}
                  </div>
                  <MusicShowcase
                    tracks={tracks}
                    currentTrack={currentTrack}
                    isPlaying={isPlaying}
                    onSelectTrack={handleSelectTrack}
                  />
                </div>
              )}
            </div>
          ) : (
            <div key={activeView} className="view-stage">
              {activeView === 'bio' && <BiographyView t={t} isRtl={isRtl} lang={lang} />}
              {activeView === 'events' && <EventsView t={t} isRtl={isRtl} lang={lang} />}
              {activeView === 'media' && <MediaView t={t} isRtl={isRtl} />}
              {activeView === 'contact' && <ContactView t={t} isRtl={isRtl} />}
            </div>
          )}
      </div>

      <PenCursor />
    </section>
  );
}
