import fs from 'node:fs';
import path from 'node:path';
import compression from 'compression';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import { apiRouter } from './src/server/routes/api.ts';
import { getOrSetCache } from './src/server/cache.ts';
import { getPublicAnnouncements } from './src/server/db/queries.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    compression({
      level: 6,
      threshold: 1024,
    })
  );

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    })
  );

  // Cache headers for static school images/assets in both dev & prod
  app.use('/assets', (_req, res, next) => {
    res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
    next();
  });
  app.use('/src/assets', (_req, res, next) => {
    res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
    next();
  });

  app.use(express.json({ limit: '2mb' }));

  app.use('/api', apiRouter);

  // Dynamic SEO robots.txt & sitemap.xml
  app.get('/robots.txt', (req, res) => {
    const baseUrl =
      process.env.APP_URL || `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
    const body = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /api/',
      `Sitemap: ${baseUrl.replace(/\/$/, '')}/sitemap.xml`,
    ].join('\n');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.type('text/plain').send(body);
  });

  app.get('/sitemap.xml', async (req, res) => {
    const baseUrl = (
      process.env.APP_URL || `${req.protocol}://${req.get('host') || 'localhost:3000'}`
    ).replace(/\/$/, '');

    const xml = await getOrSetCache(`sitemap_xml:${baseUrl}`, 300_000, async () => {
      const staticPaths = ['/', '/sobre-cursos', '/comunicados', '/contactos'];
      let announcementUrls: string[] = [];
      try {
        const items = await getPublicAnnouncements({ limit: 50 });
        announcementUrls = items.map(
          (item) =>
            `  <url>\n    <loc>${baseUrl}/comunicados?artigo=${encodeURIComponent(item.slug)}</loc>\n    <lastmod>${new Date(item.publishedAt).toISOString().split('T')[0]}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`
        );
      } catch {
        announcementUrls = [];
      }

      const staticUrls = staticPaths.map(
        (p) =>
          `  <url>\n    <loc>${baseUrl}${p}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${p === '/' ? '1.0' : '0.8'}</priority>\n  </url>`
      );

      return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
        ...staticUrls,
        ...announcementUrls,
      ].join('\n')}\n</urlset>`;
    });

    res.setHeader('Cache-Control', 'public, max-age=300');
    res.type('application/xml').send(xml);
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '7d',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
