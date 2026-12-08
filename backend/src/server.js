import cors from 'cors';
import express from 'express';
import { loadEnv } from './lib/env.js';
import { closeDb } from './db/connection.js';
import { ensureDatabaseReady } from './db/seed.js';
import { AppError } from './lib/errors.js';
import categoriesRouter from './routes/categories.js';
import listingsRouter from './routes/listings.js';
import requestsRouter from './routes/requests.js';
import searchRouter from './routes/search.js';
import usersRouter from './routes/users.js';

loadEnv();

const PORT = Number(process.env.PORT) || 3001;

const seedCounts = ensureDatabaseReady();

const app = express();

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  })
);
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/users', usersRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/listings', listingsRouter);
app.use('/api/requests', requestsRouter);
app.use('/api/search', searchRouter);

app.use((_req, _res, next) => {
  next(new AppError(404, 'API route not found.'));
});

app.use((err, _req, res, _next) => {
  if (err instanceof AppError) {
    const payload = { error: { message: err.message } };
    if (Array.isArray(err.details) && err.details.length > 0) {
      payload.error.details = err.details;
    }
    return res.status(err.statusCode).json(payload);
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: { message: 'Malformed JSON request body.' },
    });
  }

  return res.status(500).json({
    error: { message: 'Internal server error.' },
  });
});

const server = app.listen(PORT, () => {
  const geminiStatus = process.env.GEMINI_API_KEY?.trim()
    ? 'configured'
    : 'missing (fallback mode)';
  console.log(
    `CampusLoop API listening on http://localhost:${PORT} (users:${seedCounts.users}, categories:${seedCounts.categories}, listings:${seedCounts.listings}, requests:${seedCounts.requests}, gemini:${geminiStatus})`
  );
});

const shutdown = () => {
  server.close(() => {
    closeDb();
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
