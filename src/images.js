import { MEDIA_PHOTOS, MEDIA_VIDEOS } from './data/maherZainData';

export const MEDIA_PAGE_SIZE = 6;

// YouTube's own files: WebP is about half the JPEG, and the 320px still is on screen almost at once
export const videoStill = (id) => ({
  src: `https://i.ytimg.com/vi_webp/${id}/maxresdefault.webp`,
  fallbackSrc: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  placeholder: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
});

const requested = new Map(); // keeps the decoded images alive, so they paint on first frame

export function warmImages(urls, priority = 'low') {
  urls.forEach((url) => {
    if (!url || requested.has(url)) return;
    const img = new Image();
    img.fetchPriority = priority;
    img.decoding = 'async';
    img.src = url;
    requested.set(url, img);
  });
}

export const LOCAL_PHOTOS = MEDIA_PHOTOS.map((photo) => photo.src);

export const videoPageStills = (page) =>
  MEDIA_VIDEOS.slice(page * MEDIA_PAGE_SIZE, (page + 1) * MEDIA_PAGE_SIZE).map((v) => videoStill(v.id).src);

export const VIDEO_PLACEHOLDERS = MEDIA_VIDEOS.map((v) => videoStill(v.id).placeholder);
