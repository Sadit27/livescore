import http from 'node:http';

const API_KEY = process.env.FOOTBALL_DATA_KEY || 'd43951956d8b4eab9e3f6c2ab55807d9';
const BASE_URL = 'https://api.football-data.org/v4';
const PORT = 3000;

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  if (!req.url?.startsWith('/api/')) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
    return;
  }

  const endpoint = req.url.replace(/^\/api/, '');
  const targetUrl = `${BASE_URL}${endpoint}`;

  try {
    const upstream = await fetch(targetUrl, { headers: { 'X-Auth-Token': API_KEY } });
    const body = await upstream.text();

    for (const h of ['retry-after', 'x-requests-available-remaining', 'x-request-counter-reset', 'x-ratelimit-remaining', 'x-ratelimit-reset']) {
      const val = upstream.headers.get(h);
      if (val) res.setHeader(h, val);
    }

    res.writeHead(upstream.status, { 'Content-Type': upstream.headers.get('content-type') || 'application/json' });
    res.end(body);
  } catch (err) {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Upstream fetch failed', detail: err.message }));
  }
});

server.listen(PORT, () => console.log(`Proxy aktif di http://localhost:${PORT}`));
