export const qualityPresets = Object.freeze({
  low: Object.freeze({ ratio: .8, far: 27, fog: 16, animationDistance: 8 }),
  medium: Object.freeze({ ratio: 1.2, far: 45, fog: 26, animationDistance: 15 }),
  high: Object.freeze({ ratio: 1.75, far: 65, fog: 32, animationDistance: 26 }),
});

export function createQualityController({ touch = false, initial = 'auto' } = {}) {
  const levels = Object.keys(qualityPresets);
  let mode;
  let level;
  let frameCount;
  let elapsed;
  let previous;
  let stableWindows;
  let averageFps = 0;
  function setMode(next) {
    mode = levels.includes(next) ? next : 'auto';
    level = mode === 'auto' ? (touch ? 1 : 2) : levels.indexOf(mode);
    resetSample();
    stableWindows = 0;
  }

  function resetSample() {
    frameCount = 0;
    elapsed = 0;
    previous = null;
  }

  function record(time) {
    const duration = previous === null ? 0 : time - previous;
    previous = time;
    if (duration <= 0 || duration > 250) return;
    frameCount++;
    elapsed += duration;
    if (elapsed < 2500) return;
    averageFps = frameCount * 1000 / elapsed;
    if (mode === 'auto') {
      const lower = touch ? 27 : 44;
      const upper = touch ? 38 : 56;
      if (averageFps < lower && level > 0) {
        level--;
        stableWindows = 0;
      } else if (averageFps > upper) {
        if (++stableWindows >= 4 && level < 2) {
          level++;
          stableWindows = 0;
        }
      } else stableWindows = 0;
    }
    frameCount = 0;
    elapsed = 0;
  }

  setMode(initial);
  return {
    setMode, record, resetSample,
    get mode() { return mode; },
    get level() { return levels[level]; },
    get fps() { return Math.round(averageFps); },
    get preset() { return qualityPresets[levels[level]]; },
  };
}
