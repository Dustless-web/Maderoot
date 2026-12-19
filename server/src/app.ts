import fs from 'node:fs';
import path from 'node:path';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { attachUser } from './auth';
import { getDataDir, getDb } from './db';
import { seedIfEmpty } from './seed';
import { HttpError } from './services';
import { accountRouter, ordersRouter } from './routes/account';
import { adminRouter } from './routes/admin';
import { artisanRouter } from './routes/artisan';
import { authRouter } from './routes/auth';
import { cartRouter } from './routes/cart';
import { catalogRouter } from './routes/catalog';
import { miscRouter } from './routes/misc';
import { uploadsRouter } from './routes/uploads';

export interface CreateAppOptions {
  autoSeed?: boolean;
  serveClient?: boolean;
}

export function createApp(options: CreateAppOptions = {}) {
  const { autoSeed = true, serveClient = process.env.NODE_ENV === 'production' } = options;
  if (autoSeed) seedIfEmpty();
  // Ensure the database is open and migrated before the first request.
  getDb();

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(attachUser);

  // User-uploaded images (product shots, portraits, story covers)
  const uploadsDir = path.join(getDataDir(), 'uploads');
  fs.mkdirSync(uploadsDir, { recursive: true });
  app.use('/uploads', express.static(uploadsDir, { maxAge: '7d', fallthrough: true }));

  // API
  app.use('/api', miscRouter);
  app.use('/api/auth', authRouter);
  app.use('/api', catalogRouter);
  app.use('/api/cart', cartRouter);
  app.use('/api/orders', ordersRouter);
  app.use('/api/account', accountRouter);
  app.use('/api/artisan', artisanRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/uploads', uploadsRouter);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: { message: 'That API route does not exist.' } });
  });

  // Production single-process mode: serve the built SPA and fall back to index.html
  if (serveClient) {
    const clientDir = path.resolve(process.cwd(), 'dist', 'client');
    const indexFile = path.join(clientDir, 'index.html');
    if (fs.existsSync(indexFile)) {
      app.use(
        express.static(clientDir, {
          index: false,
          maxAge: '7d',
          setHeaders: (res, filePath) => {
            if (filePath.endsWith('index.html')) res.setHeader('Cache-Control', 'no-cache');
          },
        }),
      );
      app.get(/^\/(?!api(?:\/|$)|uploads(?:\/|$)).*/, (req, res, next) => {
        if (req.method !== 'GET') {
          next();
          return;
        }
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(indexFile);
      });
    } else {
      app.get('/', (_req, res) => {
        res
          .status(200)
          .type('text/plain')
          .send('MadeRoot API is running. Build the client with "npm run build" to serve the storefront from this process.');
      });
    }
  }

  // Central error handler
  app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    if (err instanceof HttpError) {
      res.status(err.status).json({ error: { message: err.message, ...(err.fields ? { fields: err.fields } : {}) } });
      return;
    }
    if (err?.type === 'entity.parse.failed') {
      res.status(400).json({ error: { message: 'The request body was not valid JSON.' } });
      return;
    }
    if (err?.code === 'LIMIT_FILE_SIZE') {
      res.status(413).json({ error: { message: 'That image is too large. Please upload a file under 8 MB.' } });
      return;
    }
    if (err?.name === 'MulterError') {
      res.status(400).json({ error: { message: `Upload problem: ${err.message}` } });
      return;
    }
    console.error('[maderoot] Unhandled error:', err);
    res.status(500).json({ error: { message: 'Something went wrong on our side. Please try again in a moment.' } });
  });

  return app;
}
