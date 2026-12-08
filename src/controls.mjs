const radius = .29;
const padding = .05;
const movementKeys = new Map([
  ['a', 'left'], ['arrowleft', 'left'], ['d', 'right'], ['arrowright', 'right'],
  ['w', 'up'], ['arrowup', 'up'], ['s', 'down'], ['arrowdown', 'down'],
]);

const bound = (value, min, max) => Math.max(min, Math.min(max, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function canWalk(x, z, inside, colliders) {
  return Math.abs(x) < (inside ? 6.32 : 25) && Math.abs(z) < (inside ? 6.08 : 27) &&
    !colliders.some(box => Math.abs(x - box.x) < box.w / 2 + radius && Math.abs(z - box.z) < box.d / 2 + radius);
}

function obstacleBetween(start, end, box) {
  let entry = 0;
  let exit = 1;
  for (const [key, half] of [['x', box.w / 2], ['z', box.d / 2]]) {
    const lower = box[key] - half - radius;
    const upper = box[key] + half + radius;
    const delta = end[key] - start[key];
    if (Math.abs(delta) < 1e-8) {
      if (start[key] < lower || start[key] > upper) return false;
      continue;
    }
    const a = (lower - start[key]) / delta;
    const b = (upper - start[key]) / delta;
    entry = Math.max(entry, Math.min(a, b));
    exit = Math.min(exit, Math.max(a, b));
    if (entry > exit) return false;
  }
  return true;
}

export function walkingRoute(start, target, inside, colliders) {
  if (!canWalk(target.x, target.z, inside, colliders)) return [];
  const clear = (a, b) => !colliders.some(box => obstacleBetween(a, b, box));
  if (clear(start, target)) return [target];

  // Paths follow the shortest visible chain of obstacle corners, with clearance for the avatar.
  const corners = colliders.flatMap(box => {
    const w = box.w / 2 + radius + padding;
    const d = box.d / 2 + radius + padding;
    return [-1, 1].flatMap(sx => [-1, 1].map(sz => ({ x: box.x + sx * w, z: box.z + sz * d })));
  }).filter(point => canWalk(point.x, point.z, inside, colliders));
  const nodes = [start, target, ...corners];
  const costs = new Float64Array(nodes.length).fill(Infinity);
  const parents = new Int32Array(nodes.length).fill(-1);
  const visited = new Set();
  costs[0] = 0;
  for (;;) {
    let nearest = -1;
    let estimate = Infinity;
    for (let index = 0; index < nodes.length; index++) {
      const candidate = costs[index] + distance(nodes[index], target);
      if (!visited.has(index) && candidate < estimate) {
        nearest = index;
        estimate = candidate;
      }
    }
    if (nearest < 0) return [];
    if (nearest === 1) {
      const route = [];
      for (let index = 1; index > 0; index = parents[index]) route.push(nodes[index]);
      return route.reverse();
    }
    visited.add(nearest);
    for (let next = 1; next < nodes.length; next++) {
      const cost = costs[nearest] + distance(nodes[nearest], nodes[next]);
      if (visited.has(next) || cost >= costs[next] || !clear(nodes[nearest], nodes[next])) continue;
      costs[next] = cost;
      parents[next] = nearest;
    }
  }
}

export function createControls({ stick, motion, active, onInteract, onInventory, onPhone, onTap }) {
  const keys = new Set();
  const knob = stick.querySelector('span');
  let direction = { x: 0, z: 0 };
  let pointer;
  let route = [];

  function setStick(x, z) {
    direction = { x, z };
    knob.style.transform = 'translate(' + x * 31 + 'px, ' + z * 31 + 'px)';
  }

  function steer(event) {
    const bounds = stick.getBoundingClientRect();
    const x = event.clientX - bounds.x - bounds.width / 2;
    const z = event.clientY - bounds.y - bounds.height / 2;
    const length = Math.hypot(x, z);
    if (length < 7) return setStick(0, 0);
    const denominator = Math.max(length, bounds.width * .31);
    setStick(x / denominator, z / denominator);
  }

  stick.addEventListener('pointerdown', event => {
    if (pointer !== undefined || event.button !== 0 || !active()) return;
    event.preventDefault();
    pointer = event.pointerId;
    route = [];
    stick.setPointerCapture(pointer);
    steer(event);
  });
  stick.addEventListener('pointermove', event => {
    if (event.pointerId === pointer) steer(event);
  });
  function stopStick(event) {
    if (event.pointerId !== pointer) return;
    pointer = undefined;
    setStick(0, 0);
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) stick.addEventListener(type, stopStick);

  function clear() {
    keys.clear();
    pointer = undefined;
    route = [];
    setStick(0, 0);
  }

  window.addEventListener('keydown', event => {
    if (!active() || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest?.('input, select, textarea, [contenteditable=true]')) return;
    const key = event.key.toLowerCase();
    if (movementKeys.has(key)) {
      event.preventDefault();
      route = [];
      keys.add(key);
      return;
    }
    const shortcut = { e: onInteract, i: onInventory, p: onPhone }[key];
    if (shortcut && !event.repeat) shortcut();
  });
  window.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));
  window.addEventListener('blur', clear);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clear();
  });

  return {
    clear,
    walkTo(points) {
      if (!pointer && keys.size === 0) route = points;
    },
    movement(speed) {
      const axes = new Set([...keys].map(key => movementKeys.get(key)));
      const x = Number(axes.has('right')) - Number(axes.has('left')) + direction.x;
      const z = Number(axes.has('down')) - Number(axes.has('up')) + direction.z;
      if (x || z) {
        const magnitude = Math.max(1, Math.hypot(x, z));
        const cos = Math.cos(motion.orbit);
        const sin = Math.sin(motion.orbit);
        return { x: (x * cos + z * sin) * speed / magnitude, z: (z * cos - x * sin) * speed / magnitude };
      }
      while (route.length && distance(motion, route[0]) < .012) route.shift();
      if (!route.length) return { x: 0, z: 0 };
      const next = route[0];
      const scale = Math.min(1, speed / distance(motion, next));
      return { x: (next.x - motion.x) * scale, z: (next.z - motion.z) * scale };
    },
    bindCamera(canvas) {
      const pointers = new Map();
      let gesture;
      const zoom = factor => motion.zoom = bound(motion.zoom * factor, .72, 1.65);
      const pinchDistance = () => {
        const [a, b] = pointers.values();
        return Math.hypot(a.x - b.x, a.y - b.y);
      };
      canvas.addEventListener('pointerdown', event => {
        if (!active() || event.button !== 0 || pointers.size >= 2) return;
        if (pointers.size === 0) gesture = { x: event.clientX, y: event.clientY, at: event.timeStamp, changed: false };
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        canvas.setPointerCapture(event.pointerId);
        if (pointers.size === 2) gesture.changed = true;
      });
      canvas.addEventListener('pointermove', event => {
        const previous = pointers.get(event.pointerId);
        if (!previous) return;
        const before = pointers.size === 2 ? pinchDistance() : 0;
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        const dx = event.clientX - previous.x;
        if (pointers.size === 2) {
          const after = pinchDistance();
          if (before > 8 && after > 8) zoom(before / after);
        } else {
          if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 6) gesture.changed = true;
          if (gesture.changed && canvas.dataset.renderer !== 'compatibility') motion.orbit -= dx * .009;
        }
      });
      function finish(event) {
        if (!pointers.delete(event.pointerId)) return;
        if (event.type === 'pointerup' && active() && pointers.size === 0 && !gesture.changed &&
            (event.pointerType === 'touch' || event.timeStamp - gesture.at < 650)) {
          const bounds = canvas.getBoundingClientRect();
          onTap(event.clientX - bounds.left, event.clientY - bounds.top);
        }
      }
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, finish);
      canvas.addEventListener('wheel', event => {
        if (!active() || event.ctrlKey) return;
        event.preventDefault();
        zoom(Math.sign(event.deltaY) > 0 ? 1.09 : .92);
      }, { passive: false });
    },
  };
}
