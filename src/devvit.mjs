import { randomUUID } from 'node:crypto';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { serve } from '@hono/node-server';
import { context, createServer, getServerPort, realtime, reddit, redis } from '@devvit/web/server';
import { apply, erase, GameError, snapshot, rollCity } from './game.mjs';
import { decodeWorld } from './persistence.mjs';
import { brand } from './brand.mjs';
import { isMovementRequest, PRESENCE_KEY_TTL_SECONDS, readPresence, updatePresence } from './presence-server.mjs';
import { channelFor, isPresenceId } from './presence-protocol.mjs';

const app = new Hono();
const key = 'switchyard:world';
const presenceKey = 'switchyard:presence:v1';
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

async function changePresence(mutate, checkPlayer = false) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const txn = await redis.watch(...(checkPlayer ? [presenceKey, key] : [presenceKey]));
    let queued = false;
    let executed = false;
    try {
      const state = readPresence(await txn.get(presenceKey));
      const world = checkPlayer ? decodeWorld(await txn.get(key)) : null;
      const result = mutate(state, world);
      if (result.status !== 200) return result;
      await txn.multi();
      queued = true;
      await txn.set(presenceKey, JSON.stringify(state));
      await txn.expire(presenceKey, PRESENCE_KEY_TTL_SECONDS);
      const committed = await txn.exec();
      executed = true;
      if (committed !== null) return result;
    } finally {
      if (!executed) {
        if (queued) await txn.discard();
        else await txn.unwatch();
      }
    }
  }
  return { status: 429, next: 500 };
}

function removePresence(id, session) {
  return changePresence(state => {
    const active = state.active[id];
    if (!active || (session && active.session !== session)) return { status: 204 };
    delete state.active[id];
    return { status: 200 };
  });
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
const presenceBodyLimit = bodyLimit({ maxSize: 1024, onError: request => request.json({ error: 'Presence update is too large.' }, 413) });
app.post('/api/presence', presenceBodyLimit, async request => {
  const id = user();
  if (!id) return request.json({ error: 'Sign in to join live play.' }, 401);
  if (!request.req.header('content-type')?.startsWith('application/json')) return request.json({ error: 'Expected JSON.' }, 415);
  const message = await request.req.json().catch(() => null);
  if (!isMovementRequest(message)) return request.json({ error: 'Invalid movement update.' }, 400);

  const result = await changePresence((state, world) => updatePresence(
    state, world.players[id], id, message, Date.now(), randomUUID
  ), true);
  if (result.status !== 200) return request.json({ next: result.next ?? 2_000 }, result.status);
  const { position, next, players } = result;
  if (Date.now() - position.at < 750) {
    try {
      await realtime.send(channelFor(message.zone), { type: 'move', zone: message.zone, player: position });
    } catch {
      // Periodic snapshots recover positions when a Realtime relay is unavailable.
    }
  }
  return request.json({ id: position.id, next, now: Date.now(), players });
});
app.delete('/api/presence', presenceBodyLimit, async request => {
  const id = user();
  if (!id) return request.json({ error: 'Sign in to join live play.' }, 401);
  const message = await request.req.json().catch(() => null);
  if (!isPresenceId(message?.session)) return request.json({ error: 'Invalid presence session.' }, 400);
  const result = await removePresence(id, message.session);
  return request.json({ ok: result.status !== 429 }, result.status === 429 ? 429 : 200);
});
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
  await removePresence(id).catch(() => {});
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
    title: `${brand.appDisplayName} — ${brand.tagline}`,
    entry: 'default',
  });
  return request.json({ showToast: `${brand.appDisplayName} is open.`, navigateTo: post.url });
});
app.onError((error, request) => {
  if (error instanceof GameError) return request.json({ error: error.message }, 409);
  console.error(`${brand.appDisplayName} request failed:`, error?.stack ?? error);
  return request.json({ error: 'The city is temporarily unavailable.' }, 503);
});

serve({ fetch: app.fetch, createServer, port: getServerPort() });
