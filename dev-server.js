import 'dotenv/config';
import http from 'node:http';
import { URL } from 'node:url';

const PORT = process.env.API_PORT || 3001;

const routes = {
  '/api/health': () => import('./api/health.js'),
  '/api/generate-study': () => import('./api/generate-study.js'),
  '/api/exam-rescue': () => import('./api/exam-rescue.js'),
  '/api/audio-tutor': () => import('./api/audio-tutor.js'),
};

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    const MAX_BYTES = 6 * 1024 * 1024; // 6 MB local cap
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BYTES) {
        reject(new Error('Request payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const loader = routes[url.pathname];

  // Add Vercel-compatible helpers on res
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data) => {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
    }
    res.end(JSON.stringify(data));
    return res;
  };

  if (!loader) {
    return res.status(404).json({ error: 'Not found' });
  }

  try {
    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
      req.body = await readBody(req);
    } else {
      req.body = {};
    }
    const mod = await loader();
    await mod.default(req, res);
  } catch (err) {
    console.error(`[API Error] ${url.pathname}:`, err?.message || err);
    if (!res.headersSent) {
      res.status(err?.message === 'Request payload too large' ? 413 : 500).json({
        error: err?.message || 'Internal server error',
      });
    }
  }
});

server.listen(PORT, () => {
  console.log(`RecallX local API server listening on http://localhost:${PORT}`);
});
