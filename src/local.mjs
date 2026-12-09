import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { apply, erase, GameError, snapshot } from './game.mjs';
import { decodeWorld } from './persistence.mjs';

const files = new Map([
  ['/', 'index.html'], ['/index.html', 'index.html'], ['/game.html', 'game.html'],
  ...['icon.svg', 'cover.svg', 'icon.png'].map(name => ['/' + name, 'public/' + name]),
  ...['style.css', 'splash.mjs', 'brand.mjs', 'controls.mjs', 'quality.mjs', 'presence-client.mjs', 'presence-protocol.mjs', 'play.mjs', 'map.mjs', 'stories.mjs', 'scene.mjs', 'compat.mjs', 'native.mjs', 'fake-stories.mjs', 'fake-life.mjs', 'loans.mjs', 'neighbors.mjs', 'story-manifest.mjs', 'role-activities.mjs', 'community-catalog.mjs'].map(name => ['/src/' + name, 'src/' + name]),
]);
const mime = { html: 'text/html', mjs: 'text/javascript', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png' };

export async function createLocalHandler({ path = '.threadville-save.json', clock = Date.now, built = false } = {}) {
  const file = resolve(path);
  let world = decodeWorld(await readFile(file, 'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }));
  let queue = Promise.resolve();
  function write(mutate) {
    const work = queue.then(async () => {
      const next = structuredClone(world);
      const data = mutate(next);
      await writeFile(file + '.tmp', JSON.stringify(next), { mode: 0o600 });
      await rename(file + '.tmp', file);
      world = next;
      return data;
    });
    queue = work.catch(() => {});
    return work;
  }

  return async request => {
    const pathname = new URL(request.url).pathname;
    const headers = new Headers({ 'cache-control': 'no-store' });
    const send = (status, body) => Response.json(body, { status, headers });
    try {
      if (!pathname.startsWith('/api/')) {
        const entry = pathname === '/' ? '/index.html' : pathname;
        const publicAsset = /^\/(?:assets\/)?[a-zA-Z0-9_.-]+\.(?:html|css|js|svg|png)$/.test(entry);
        const filename = built ? (publicAsset ? 'dist/client' + entry : null) : files.get(pathname);
        if (!filename || !['GET', 'HEAD'].includes(request.method)) return send(404, { error: 'Page not found.' });
        const bytes = await readFile(new URL('../' + filename, import.meta.url));
        headers.set('content-type', mime[filename.split('.').at(-1)]);
        return new Response(request.method === 'HEAD' ? null : bytes, { headers });
      }
      let id = /(?:^|;\s*)switchyard_local=([a-z0-9-]{36})(?:;|$)/.exec(request.headers.get('cookie') ?? '')?.[1];
      if (!id) {
        id = randomUUID();
        headers.set('set-cookie', 'switchyard_local=' + id + '; Path=/; HttpOnly; SameSite=Strict');
      }
      if (request.method === 'GET' && pathname === '/api/health') return send(200, { ok: true, mode: 'local' });
      if (request.method === 'GET' && pathname === '/api/init') return send(200, snapshot(world, id, clock()));
      if (request.method === 'POST' && pathname === '/api/action') {
        if (!request.headers.get('content-type')?.startsWith('application/json')) return send(415, { error: 'Expected JSON.' });
        const text = await request.text();
        if (text.length > 4096) return send(413, { error: 'Action is too large.' });
        let action;
        try { action = JSON.parse(text); }
        catch { return send(400, { error: 'Invalid action.' }); }
        return send(200, await write(next => apply(next, id, action, clock())));
      }
      if (request.method === 'DELETE' && pathname === '/api/player') {
        await write(next => erase(next, id, clock()));
        return send(200, { ok: true });
      }
      return send(404, { error: 'Page not found.' });
    } catch (error) {
      if (!(error instanceof GameError)) console.error(error);
      return send(error instanceof GameError ? 409 : 500, { error: error instanceof GameError ? error.message : 'Local save could not be loaded.' });
    }
  };
}

if (process.argv[1] && resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const handle = await createLocalHandler({
    path: process.env.PLOTFOLK_LOCAL_SAVE,
    built: process.env.PLOTFOLK_BROWSER_BUILD === '1',
  });
  const server = createServer(async (request, response) => {
    try {
      const options = { method: request.method, headers: request.headers };
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        options.body = request;
        options.duplex = 'half';
      }
      const input = new Request(new URL(request.url, 'http://127.0.0.1'), options);
      const output = await handle(input);
      response.writeHead(output.status, Object.fromEntries(output.headers));
      response.end(Buffer.from(await output.arrayBuffer()));
    } catch {
      response.writeHead(400).end();
    }
  });
  server.listen(Number(process.env.THREADVILLE_PORT ?? 4173), '127.0.0.1', () => console.log('Local preview at http://127.0.0.1:' + server.address().port));
}
