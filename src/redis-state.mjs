import { GameError } from './game.mjs';
import { decodeWorld } from './persistence.mjs';
import { readPresence, PRESENCE_KEY_TTL_SECONDS } from './presence-server.mjs';

// Reads must use RedisClient after WATCH. Devvit 0.15.4's TxClient.get()
// queues a transaction command and resolves to the transaction builder.
export function createRedisState(redis, key, presenceKey) {
  async function update(mutate) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const txn = await redis.watch(key);
      let queued = false;
      let executed = false;
      try {
        const world = decodeWorld(await redis.get(key));
        const response = mutate(world);
        await txn.multi();
        queued = true;
        await txn.set(key, JSON.stringify(world));
        const result = await txn.exec();
        executed = true;
        if (Array.isArray(result) && result.length === 1) return response;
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
        const state = readPresence(await redis.get(presenceKey));
        const world = checkPlayer ? decodeWorld(await redis.get(key)) : null;
        const result = mutate(state, world);
        if (result.status !== 200) return result;
        await txn.multi();
        queued = true;
        await txn.set(presenceKey, JSON.stringify(state));
        await txn.expire(presenceKey, PRESENCE_KEY_TTL_SECONDS);
        const committed = await txn.exec();
        executed = true;
        if (Array.isArray(committed) && committed.length === 2) return result;
      } finally {
        if (!executed) {
          if (queued) await txn.discard();
          else await txn.unwatch();
        }
      }
    }
    return { status: 429, next: 500 };
  }

  return { update, changePresence };
}
