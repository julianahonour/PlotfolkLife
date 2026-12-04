import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createQualityController } from '../src/quality.mjs';

test('automatic mobile quality reacts to frame time with slow recovery', () => {
  const quality = createQualityController({ touch: true });
  let time = 0;
  const frames = (count, duration) => {
    for (let index = 0; index < count; index++) quality.record(time += duration);
  };
  assert.equal(quality.level, 'medium');
  frames(65, 40);
  assert.equal(quality.level, 'low');
  assert.equal(quality.fps, 25);
  frames(200, 16);
  assert.equal(quality.level, 'low');
  frames(445, 16);
  assert.equal(quality.level, 'medium');
  quality.resetSample();
  frames(4, 9000);
  assert.equal(quality.level, 'medium');
});

test('manual quality is stable regardless of recorded frame time', () => {
  const quality = createQualityController({ initial: 'high' });
  for (let index = 0; index < 200; index++) quality.record(index * 50);
  assert.equal(quality.preset.ratio, 1.75);
  quality.setMode('low');
  assert.equal(quality.level, 'low');
});
