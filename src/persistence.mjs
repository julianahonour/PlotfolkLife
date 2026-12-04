import { createWorld } from './game.mjs';

export function decodeWorld(raw) {
  if (!raw) return createWorld();
  const world = JSON.parse(raw);
  // Before the version field existed, the development layout used these same two maps.
  if (world.version === undefined && world.players && world.days) world.version = 1;
  if (world.version !== 1 || !world.players || !world.days) throw new Error('Unsupported save version');
  return world;
}
