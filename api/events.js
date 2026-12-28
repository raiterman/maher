// Vercel Serverless Function: upcoming Maher Zain concerts from the Ticketmaster Discovery API.
// Needs TICKETMASTER_API_KEY. Without it, or with nothing on sale, it returns an empty list, never placeholders.

const INACTIVE = new Set(['cancelled', 'canceled', 'postponed']);

const isMaherZain = (ev) =>
  (ev?._embedded?.attractions || []).some((a) => a?.name?.trim().toLowerCase() === 'maher zain');

async function fetchTicketmasterEvents() {
  const apiKey = process.env.TICKETMASTER_API_KEY;
  if (!apiKey) return [];

  const url = `https://app.ticketmaster.com/discovery/v2/events.json?keyword=Maher+Zain&sort=date,asc&size=20&apikey=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`Ticketmaster ${res.status}`);
  const data = await res.json();
  const raw = data?._embedded?.events;
  if (!Array.isArray(raw)) return [];

  return raw
    .filter((ev) => isMaherZain(ev) && !INACTIVE.has(ev?.dates?.status?.code))
    .map((ev) => {
    const venueObj = ev?._embedded?.venues?.[0];
    return {
      id: ev.id,
      isoDate: ev?.dates?.start?.localDate || null,
      venue: venueObj?.name || ev.name,
      city: venueObj?.city?.name || '',
      country: venueObj?.country?.name || '',
      url: ev.url || '',
      available: ev?.dates?.status?.code === 'onsale',
    };
  });
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
  res.setHeader('Access-Control-Allow-Origin', '*');

  try {
    return res.status(200).json({ events: await fetchTicketmasterEvents() });
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'Event source unavailable' });
  }
}
