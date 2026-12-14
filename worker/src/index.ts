import { Hono } from 'hono';
import type { Env } from './types';
export { ClinicHub } from './realtime/ClinicHub';

const app = new Hono<{ Bindings: Env }>();

app.use('*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('Referrer-Policy', 'same-origin');
});

app.get('/api/health', (c) => c.json({ ok: true, app: 'ROOT DENT', env: c.env.APP_ENV }));

// Phase 2+: mount routes here (auth, patients, appointments, queue, ...)

app.notFound((c) => c.json({ error: 'not_found' }, 404));
app.onError((err, c) => {
  console.error(err);
  return c.json({ error: 'internal_error' }, 500);
});

export default app;
