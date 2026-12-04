import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { serve } from '@hono/node-server';
import { context, createServer, getServerPort, reddit, redis } from '@devvit/web/server';
import { apply, erase, GameError, snapshot, rollCity } from './game.mjs';
import { decodeWorld } from './persistence.mjs';

const app = new Hono();
const key = 'switchyard:world';
const user = () => /^t2_[a-z0-9]+$/i.test(context.userId ?? '') ? context.userId : null;

async function update(mutate) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const txn = await redis.watch(key);
    let queued = false;
    let executed = false;
    try {
      const world = decodeWorld(await txn.get(key));
      const response = mutate(world);
      await txn.multi();
      queued = true;
      await txn.set(key, JSON.stringify(world));
      const result = await txn.exec();
      executed = true;
      if (result !== null) return response;
    } finally {
      if (!executed) {
        if (queued) await txn.discard();
        else await txn.unwatch();
      }
    }
  }
  throw new GameError('The city was busy. Please try again.');
}

app.use('/api/*', async (request, next) => {
  request.header('Cache-Control', 'no-store');
  await next();
});
app.get('/api/health', async request => {
  decodeWorld(await redis.get(key));
  return request.json({ ok: true });
});
app.get('/api/init', async request => request.json(snapshot(decodeWorld(await redis.get(key)), user(), Date.now())));
app.post('/api/action', bodyLimit({ maxSize: 4096, onError: request => request.json({ error: 'Action is too large.' }, 413) }), async request => {
  const id = user();
  if (!id) return request.json({ error: 'Sign in to Reddit to play.' }, 401);
  if (!request.req.header('content-type')?.startsWith('application/json')) return request.json({ error: 'Expected JSON.' }, 415);
  let action;
  try { action = await request.req.json(); }
  catch { return request.json({ error: 'Invalid action.' }, 400); }
  const result = await update(world => apply(world, id, action, Date.now()));
  return request.json(result);
});
app.delete('/api/player', async request => {
  const id = user();
  if (!id) return request.json({ error: 'Sign in to Reddit to delete your save.' }, 401);
  await update(world => erase(world, id));
  return request.json({ ok: true });
});
app.post('/internal/cron/daily-city', async request => {
  await update(world => rollCity(world, Date.now()));
  return request.json({ status: 'ok' });
});
app.post('/internal/menu/post-create', async request => {
  const subreddit = await reddit.getCurrentSubreddit();
  const post = await reddit.submitCustomPost({
    subredditName: subreddit.name,
    title: 'Switchyard Stories — Everyone has a story. Live yours.',
    entry: 'default',
  });
  return request.json({ showToast: 'Switchyard Stories is open.', navigateTo: post.url });
});
app.onError((error, request) => {
  if (error instanceof GameError) return request.json({ error: error.message }, 409);
  console.error('Switchyard request failed:', error.name);
  return request.json({ error: 'The city is temporarily unavailable.' }, 503);
});

serve({ fetch: app.fetch, createServer, port: getServerPort() });
