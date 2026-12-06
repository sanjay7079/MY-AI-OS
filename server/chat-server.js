import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import aiRouter from './routes/ai.js';

const app = express();
const port = Number(process.env.PORT) || 5000;
const allowedOrigins = new Set(
  (process.env.WEB_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
);

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(cors({ origin: (origin, callback) => {
  if (!origin || allowedOrigins.has(origin)) return callback(null, true);
  return callback(new Error('Origin is not allowed by the chat API.'));
} }));
app.use(express.json({ limit: '16kb' }));

const requestBuckets = new Map();
const windowMs = 10 * 60 * 1000;
const requestLimit = 20;
app.use('/api/ai/chat', (req, res, next) => {
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  const bucket = requestBuckets.get(key);
  const active = bucket && now - bucket.startedAt < windowMs ? bucket : { startedAt: now, count: 0 };
  active.count += 1;
  requestBuckets.set(key, active);
  if (requestBuckets.size > 1000) {
    for (const [ip, value] of requestBuckets) if (now - value.startedAt >= windowMs) requestBuckets.delete(ip);
  }
  if (active.count > requestLimit) return res.status(429).json({ error: 'Chat limit reached. Please wait a few minutes and try again.' });
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ service: 'my-ai-os-chat', status: 'ok', aiConfigured: Boolean(process.env.GEMINI_API_KEY), workspaceStorage: 'browser-localStorage', database: 'not-used-for-chat' });
});
app.use('/api/ai', aiRouter);
app.use((error, _req, res, _next) => {
  const status = error.status === 413 ? 413 : error instanceof SyntaxError ? 400 : 500;
  const message = status === 413 ? 'Request is too large.' : status === 400 ? 'Invalid JSON request.' : 'Chat service is unavailable.';
  res.status(status).json({ error: message });
});

app.listen(port, () => console.log(`MY AI-OS chat API listening on port ${port}`));

