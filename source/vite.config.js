import { createReadStream, statSync } from 'node:fs';
import { defineConfig } from 'vite';

const archivePath = '/tmp/santas-wild-cards-preview-hw2hfdpp/SantasWildCards.zip';
const downloadPath = '/__preview/download-project';

function sendProjectArchive(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    next();
    return;
  }

  try {
    const archive = statSync(archivePath);
    if (!archive.isFile()) {
      res.statusCode = 404;
      res.end();
      return;
    }

    const range = req.headers.range;
    let start = 0;
    let end = archive.size - 1;
    res.statusCode = 200;
    res.setHeader('Accept-Ranges', 'bytes');

    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match || (!match[1] && !match[2])) {
        res.statusCode = 416;
        res.setHeader('Content-Range', `bytes */${archive.size}`);
        res.end();
        return;
      }

      if (match[1]) start = Number(match[1]);
      else start = Math.max(archive.size - Number(match[2]), 0);
      if (match[2] && match[1]) end = Math.min(Number(match[2]), archive.size - 1);
      if (start >= archive.size || end < start) {
        res.statusCode = 416;
        res.setHeader('Content-Range', `bytes */${archive.size}`);
        res.end();
        return;
      }
      res.statusCode = 206;
      res.setHeader('Content-Range', `bytes ${start}-${end}/${archive.size}`);
    }

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="SantasWildCards.zip"');
    res.setHeader('Content-Length', end - start + 1);
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    const stream = createReadStream(archivePath, { start, end });
    stream.on('error', error => {
      if (res.headersSent) res.destroy(error);
      else {
        res.statusCode = 404;
        res.end();
      }
    });
    stream.pipe(res);
  } catch {
    res.statusCode = 404;
    res.end();
  }
}

const previewArchivePlugin = {
  name: 'private-preview-project-download',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use(downloadPath, sendProjectArchive);
  },
};

export default defineConfig({ plugins: [previewArchivePlugin] });
