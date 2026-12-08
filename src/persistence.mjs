import { createWorld } from './game.mjs';

export function decodeWorld(raw) {
  if (raw == null) return createWorld();
  let world;
  try {
    world = JSON.parse(raw);
  } catch (error) {
    console.error('Plotfolk Life Redis world decode failed', {
      type: typeof raw,
      length: typeof raw === 'string' ? raw.length : null,
      firstCodePoint: typeof raw === 'string' ? raw.codePointAt(0) : null,
      error: error.message,
    });
    throw error;
  }
  // Before the version field existed, the development layout used these same two maps.
  if (world.version === undefined && world.players && world.days) world.version = 1;
  if (world.version !== 1 || !world.players || !world.days) throw new Error('Unsupported save version');
  return world;
}
