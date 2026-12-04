import test from 'node:test';
import assert from 'node:assert/strict';
import { canWalk, walkingRoute } from '../src/controls.mjs';

test('tap navigation rejects walls and keeps directly reachable targets', () => {
  const colliders = [{ x: 0, z: 0, w: 4, d: 3 }];
  const start = { x: -4, z: 0 };
  const reachable = { x: -4, z: 4 };
  assert.deepEqual(walkingRoute(start, reachable, true, colliders), [reachable]);
  assert.deepEqual(walkingRoute(start, { x: 0, z: 0 }, true, colliders), []);
  assert.deepEqual(walkingRoute(start, { x: 0, z: 7 }, true, colliders), []);
});

test('tap navigation steers around an obstacle with avatar collision clearance', () => {
  const colliders = [{ x: 0, z: 0, w: 3, d: 4 }];
  const start = { x: -4, z: 0 };
  const target = { x: 4, z: 0 };
  const route = walkingRoute(start, target, true, colliders);
  assert.equal(route.length, 3);
  assert.deepEqual(route.at(-1), target);
  for (const [i, end] of route.entries()) {
    const from = [start, ...route][i];
    for (let t = 0; t <= 1; t += .05) {
      assert(canWalk(from.x + (end.x - from.x) * t, from.z + (end.z - from.z) * t, true, colliders));
    }
  }
});

test('tap navigation gives up when a wall bisects the map', () => {
  const walls = [{ x: 0, z: 0, w: 3, d: 13 }];
  assert.deepEqual(walkingRoute({ x: -4, z: 0 }, { x: 4, z: 0 }, true, walls), []);
});
