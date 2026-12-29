'use strict';
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');
const router = require('express').Router();
const config = require('../lib/config');
const { asyncHandler } = require('../lib/http');

// Allow-listed so this can never be used as an open proxy / SSRF gadget.
const ALLOWED_TYPES = /^(image\/(jpeg|png|gif|webp|avif)|application\/pdf|video\/mp4)(;|$)/i;

// GET /api/proxy-file?url=<file-server url>   (alias: /api/proxy-image)
// Only needed if the browser can't load the file server directly (CORP/CORS, mixed content).
router.get(['/proxy-file', '/proxy-image'], asyncHandler(async (req, res) => {
  if (!config.fileServerUrl) return res.status(503).json({ error: 'File server is not configured' });

  let target;
  try { target = new URL(String(req.query.url || '')); } catch { return res.status(400).json({ error: 'Invalid url' }); }

  const allowed = new URL(config.fileServerUrl);
  if (!['http:', 'https:'].includes(target.protocol) || target.origin !== allowed.origin || !target.pathname.startsWith('/uploads/')) {
    return res.status(403).json({ error: 'URL is not allowed' });
  }

  let upstream;
  try {
    const headers = { 'User-Agent': 'truetouch-backend' };
    if (req.get('range')) headers.Range = req.get('range');
    upstream = await fetch(target, { redirect: 'error', signal: AbortSignal.timeout(15000), headers });
  } catch (err) {
    console.warn('[files] upstream fetch failed:', err.message);
    return res.status(502).json({ error: 'Failed to fetch file' });
  }
  if (!upstream.ok) return res.status(upstream.status === 404 ? 404 : 502).json({ error: 'Failed to fetch file' });

  const type = upstream.headers.get('content-type') || '';
  if (!ALLOWED_TYPES.test(type)) return res.status(415).json({ error: 'Unsupported file type' });

  res.status(upstream.status);
  res.setHeader('Content-Type', type);
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  for (const header of ['content-length', 'content-range', 'accept-ranges', 'content-disposition']) {
    const value = upstream.headers.get(header);
    if (value) res.setHeader(header, value);
  }

  await pipeline(Readable.fromWeb(upstream.body), res);
}));

module.exports = router;
