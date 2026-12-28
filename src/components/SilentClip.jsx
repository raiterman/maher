import { useEffect, useRef, useState } from 'react';

const PLAYER_ORIGIN = 'https://www.youtube-nocookie.com';
const PLAYING = 1;
const CONTROLS_FADE_MS = 3200; // YouTube keeps its title and buttons up this long after playback starts
const END_CREDITS_S = 14;

// A muted, looping picture from an official YouTube clip. It only gets `is-clean` (and so becomes
// visible) once the player's own buttons are gone; until then the still underneath shows.
export default function SilentClip({ id, title, className, start = 40, playing = true }) {
  const frameRef = useRef(null);
  const wantsPlay = useRef(playing);
  const [clean, setClean] = useState(false);

  const send = (message) =>
    frameRef.current?.contentWindow?.postMessage(JSON.stringify({ id, ...message }), PLAYER_ORIGIN);
  const command = (func, args = []) => send({ event: 'command', func, args });

  useEffect(() => {
    let timer = null;
    let length = 0;
    const onMessage = (e) => {
      if (e.origin !== PLAYER_ORIGIN || e.source !== frameRef.current?.contentWindow) return;
      let info;
      try {
        info = JSON.parse(e.data)?.info;
      } catch {
        return;
      }
      if (!info) return;
      length = info.duration || length;
      if (length && info.currentTime > length - END_CREDITS_S) command('seekTo', [start, true]);
      if (info.playerState === undefined) return;
      if (info.playerState === PLAYING && !wantsPlay.current) command('pauseVideo');
      else if (info.playerState === PLAYING && !timer) {
        timer = setTimeout(() => setClean(true), CONTROLS_FADE_MS);
      } else if (info.playerState === 2) {
        clearTimeout(timer);
        timer = null;
        setClean(false);
      }
    };
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, start]);

  useEffect(() => {
    if (wantsPlay.current === playing) return;
    wantsPlay.current = playing;
    command(playing ? 'playVideo' : 'pauseVideo');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  return (
    <iframe
      ref={frameRef}
      className={`${className}${clean ? ' is-clean' : ''}`}
      src={`${PLAYER_ORIGIN}/embed/${id}?autoplay=1&mute=1&controls=0&start=${start}&playsinline=1&rel=0&disablekb=1&fs=0&cc_load_policy=0&iv_load_policy=3&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
      title={title}
      tabIndex={-1}
      aria-hidden="true"
      allow="autoplay; encrypted-media"
      onLoad={() => send({ event: 'listening' })}
    />
  );
}
