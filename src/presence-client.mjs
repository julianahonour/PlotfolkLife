import {
  channelFor, isPresenceId, isPublicPresence, isPublicZone, MOVEMENT_INTERVAL, PRESENCE_TTL, ZONE_CAPACITY,
} from './presence-protocol.mjs';

const IDLE_INTERVAL = 1_500;
const RECONCILE_INTERVAL = 2_000;
const INTERPOLATION_DELAY = 250;
const MAX_SAMPLES = 4;

const lerp = (start, end, amount) => start + (end - start) * amount;

export function createPresenceBuffer() {
  const tracks = new Map();

  function prune(now) {
    for (const [id, track] of tracks) {
      if (now - track.latestArrival >= PRESENCE_TTL) tracks.delete(id);
    }
  }

  return {
    receive(player, arrival, age = 0) {
      prune(arrival);
      const previous = tracks.get(player.id);
      if (previous && player.seq <= previous.samples.at(-1).player.seq) return;
      if (!previous && tracks.size >= ZONE_CAPACITY) return;
      const first = previous?.samples[0];
      const received = arrival - Math.max(0, Number.isFinite(age) ? age : 0);
      const playAt = first
        ? Math.max(previous.samples.at(-1).playAt + 1, Math.min(received, first.playAt + player.at - first.player.at))
        : received;
      tracks.set(player.id, {
        latestArrival: received,
        samples: [...(previous?.samples ?? []), { player, playAt }].slice(-MAX_SAMPLES),
      });
    },
    sample(now, self) {
      prune(now);
      const time = now - INTERPOLATION_DELAY;
      const players = [];
      for (const [id, track] of tracks) {
        if (id === self) continue;
        const { samples } = track;
        const after = samples.findIndex(sample => sample.playAt >= time);
        if (after <= 0) {
          players.push({ ...(after === -1 ? samples.at(-1) : samples[0]).player, moving: false });
          continue;
        }
        const from = samples[after - 1];
        const to = samples[after];
        const t = (time - from.playAt) / Math.max(1, to.playAt - from.playAt);
        const { x, z, angle } = from.player;
        const turn = Math.atan2(Math.sin(to.player.angle - angle), Math.cos(to.player.angle - angle));
        players.push({
          ...to.player,
          x: lerp(x, to.player.x, t),
          z: lerp(z, to.player.z, t),
          angle: angle + turn * t,
          moving: Math.hypot(to.player.x - x, to.player.z - z) > .025,
        });
      }
      return players;
    },
    clear() { tracks.clear(); },
  };
}

const loadRealtime = () => import('@devvit/web/client');
const requestPresence = (method, body, signal) => fetch('/api/presence', {
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
  signal,
  keepalive: method === 'DELETE',
});

export function createPresenceClient({ getPosition, onError, load = loadRealtime, request = requestPresence }) {
  const buffer = createPresenceBuffer();
  let active;
  let retired = Promise.resolve();

  function submit(state, wait) {
    if (active !== state) return;
    clearTimeout(state.updateTimer);
    state.updateTimer = setTimeout(() => void update(state), wait);
  }

  async function update(state) {
    if (active !== state) return;
    const began = performance.now();
    const point = getPosition();
    if (!point) {
      submit(state, MOVEMENT_INTERVAL);
      return;
    }
    const previous = state.lastPoint;
    const changed = !previous || Math.hypot(point.x - previous.x, point.z - previous.z) > .025 ||
      Math.abs(point.angle - previous.angle) > .04;
    const snapshot = !state.reconciled || began - state.reconciled >= RECONCILE_INTERVAL;
    if (!snapshot && !changed && began - state.lastSentAt < IDLE_INTERVAL) {
      submit(state, MOVEMENT_INTERVAL);
      return;
    }

    let wait = MOVEMENT_INTERVAL;
    try {
      state.pending = request('POST', {
        ...point,
        zone: state.zone,
        session: state.session,
        seq: ++state.seq,
        snapshot,
      }, AbortSignal.timeout(4_000));
      const response = await state.pending;
      if (active !== state) return;
      const result = await response.json();
      if (active !== state) return;
      wait = Number.isFinite(result.next) ? Math.max(MOVEMENT_INTERVAL, Math.min(2000, result.next)) : wait;
      if (response.ok) {
        state.lastPoint = point;
        state.lastSentAt = began;
        if (isPresenceId(result.id)) state.self = result.id;
        if (Array.isArray(result.players)) {
          const received = performance.now();
          state.reconciled = received;
          for (const player of result.players) {
            if (isPublicPresence(state.zone, player)) buffer.receive(player, received, result.now - player.at);
          }
        }
      } else if (response.status === 401 || response.status === 403) {
        wait = 2000;
      }
    } catch (error) {
      if (active === state) onError?.(error);
      wait = 1500;
    }
    submit(state, Math.max(0, wait - (performance.now() - began)));
  }

  async function connect(state) {
    if (active !== state || state.connection || state.connecting) return;
    state.connecting = true;
    const subscription = Symbol();
    state.subscription = subscription;
    const current = () => active === state && state.subscription === subscription;
    try {
      const { connectRealtime } = await load();
      if (!current()) return;
      const connection = await connectRealtime({
        channel: channelFor(state.zone),
        onMessage(message) {
          if (current() && message?.type === 'move' && message.zone === state.zone &&
              isPublicPresence(state.zone, message.player)) {
            buffer.receive(message.player, performance.now());
          }
        },
        onConnect() {
          if (current()) {
            state.reconciled = 0;
            clearTimeout(state.retry);
          }
        },
        onDisconnect() {
          if (current()) {
            const closed = state.connection;
            state.subscription = null;
            state.connection = null;
            void closed?.disconnect().catch(() => {});
            clearTimeout(state.retry);
            state.retry = setTimeout(() => void connect(state), 1500);
          }
        },
      });
      if (!current()) await connection.disconnect();
      else state.connection = connection;
    } catch (error) {
      if (current()) {
        onError?.(error);
        clearTimeout(state.retry);
        state.retry = setTimeout(() => void connect(state), 3000);
      }
    } finally {
      state.connecting = false;
    }
  }

  function stop() {
    if (!active) return;
    const state = active;
    active = null;
    clearTimeout(state.retry);
    clearTimeout(state.updateTimer);
    buffer.clear();
    void state.connection?.disconnect().catch(() => {});
    retired = retired.then(async () => {
      try {
        await state.pending?.catch(() => {});
        if (state.seq) await request('DELETE', { session: state.session }, AbortSignal.timeout(2_000));
      } catch {
        // Expiry clears presence if the tab is closed or the request cannot be delivered.
      }
    });
  }

  return {
    start(zone) {
      if (active?.zone === zone) return;
      stop();
      if (!isPublicZone(zone)) return;
      const state = { zone, session: crypto.randomUUID(), seq: 0, lastSentAt: 0 };
      active = state;
      void retired.then(() => {
        if (active !== state) return;
        submit(state, 0);
        void connect(state);
      });
    },
    stop,
    sample() { return active ? buffer.sample(performance.now(), active.self) : []; },
  };
}
