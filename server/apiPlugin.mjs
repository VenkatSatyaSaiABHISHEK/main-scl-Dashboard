import { fetchBlockFromApi, listBlocks, updateBlocks } from './db.mjs';

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

export function attachApiMiddleware(server) {
  server.middlewares.use(async (req, res, next) => {
    if (!req.url || !req.url.startsWith('/api/')) {
      return next();
    }

    try {
      const url = new URL(req.url, 'http://localhost');

      if (url.pathname === '/api/blocks' && req.method === 'GET') {
        return sendJson(res, 200, { blocks: listBlocks() });
      }

      if (url.pathname === '/api/blocks' && req.method === 'PUT') {
        const body = await readJsonBody(req);
        const updated = updateBlocks(Array.isArray(body.blocks) ? body.blocks : []);
        return sendJson(res, 200, { blocks: updated });
      }

      const fetchMatch = url.pathname.match(/^\/api\/blocks\/([a-z]+)\/fetch$/);
      if (fetchMatch && req.method === 'POST') {
        const blockId = fetchMatch[1];
        const body = await readJsonBody(req);
        const result = await fetchBlockFromApi(blockId, body.api_url);
        return sendJson(res, 200, result);
      }

      return sendJson(res, 404, { error: 'Not found' });
    } catch (err) {
      return sendJson(res, 500, {
        error: err instanceof Error ? err.message : 'Internal server error',
      });
    }
  });
}

export function ksclSqliteApiPlugin() {
  return {
    name: 'kscl-sqlite-api',
    configureServer(server) {
      attachApiMiddleware(server);
    },
    configurePreviewServer(server) {
      attachApiMiddleware(server);
    },
  };
}
