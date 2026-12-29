const site = 'https://tanmayyzade.github.io';
const headers = {
  'Access-Control-Allow-Origin': site,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store'
};
const reply = status => new Response(null, { status, headers });
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
let minute = 0;
let accepted = 0;

export default {
  async fetch(request) {
    if (request.headers.get('origin') !== site) return reply(403);
    if (request.method === 'OPTIONS') return reply(204);
    if (request.method !== 'POST') return reply(405);
    if (request.headers.get('content-type') !== 'application/json') return reply(415);
    const length = Number(request.headers.get('content-length'));
    if (!length || length > 1024) return reply(413);
    const event = await request.json().catch(() => null);
    if (!event || !uuid.test(event.id) || !['visit', 'stamp_download'].includes(event.type)) return reply(400);
    if (event.visitor !== null && !(Number.isSafeInteger(event.visitor) && event.visitor > 0)) return reply(400);
    const name = event.name ?? null;
    if (name !== null && (event.type !== 'stamp_download' || event.shareName !== true ||
        typeof name !== 'string' || !name.trim() || name.length > 32)) return reply(400);

    const bucket = Math.floor(Date.now() / 60000);
    if (minute !== bucket) { minute = bucket; accepted = 0; }
    if (++accepted > 240) return reply(429);

    // Neon SQL over HTTPS. Connection credentials stay in the function environment.
    const connection = process.env.DATABASE_URL;
    const endpoint = new URL(connection).hostname;
    const result = await fetch('https://' + endpoint + '/sql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Neon-Connection-String': connection },
      body: JSON.stringify({
        query: 'INSERT INTO public.visitor_activity (event_id, visitor_number, activity, shared_stamp_name) VALUES ($1,$2,$3,$4) ON CONFLICT (event_id) DO NOTHING',
        params: [event.id, event.visitor, event.type, name]
      })
    });
    return reply(result.ok ? 204 : 503);
  }
};
