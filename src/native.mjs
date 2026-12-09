import { avatar } from './scene.mjs';

const vertexSource = `
attribute vec3 position;
attribute vec3 paint;
uniform vec3 eye, right, up, forward, translation;
uniform vec2 projection;
uniform float facing, night;
varying vec3 color;
void main() {
  float c = cos(facing), s = sin(facing);
  vec3 world = vec3(c*position.x+s*position.z, position.y, c*position.z-s*position.x) + translation;
  vec3 rel = world - eye;
  float depth = dot(forward, rel);
  gl_Position = vec4(dot(right, rel) * projection.x, dot(up, rel) * projection.y, depth * 1.004 - .2, depth);
  color = paint * (1.0 - .45 * night);
}
`;
const fragmentSource = `
precision mediump float;
varying vec3 color;
void main() { gl_FragColor = vec4(color, 1.0); }
`;

const faces = [
  [[0, 1, 3, 2], .77], [[4, 6, 7, 5], .93],
  [[0, 4, 5, 1], .7], [[2, 3, 7, 6], 1.1],
  [[0, 2, 6, 4], .84], [[1, 5, 7, 3], .9],
];
const cube = [
  [-.5,-.5,-.5], [.5,-.5,-.5], [-.5,.5,-.5], [.5,.5,-.5],
  [-.5,-.5,.5], [.5,-.5,.5], [-.5,.5,.5], [.5,.5,.5],
];
const cross = ([ax, ay, az], [bx, by, bz]) => [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const subtract = (a, b) => a.map((value, index) => value - b[index]);
const unit = vector => {
  const length = Math.hypot(...vector);
  return vector.map(value => value / length);
};
const rgb = hex => [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16) / 255);

function geometry(props) {
  const vertices = [];
  function triangle(points, color, light) {
    const paint = color.map(value => Math.min(value * light, 1));
    for (const point of points) vertices.push(...point, ...paint);
  }
  for (const prop of props) {
    const color = rgb(prop.color);
    const transform = ([x, y, z]) => [prop.x + x * prop.w, prop.y + y * prop.h, prop.z + z * prop.d];
    if (prop.shape === 'box') {
      const points = cube.map(transform);
      for (const [[a, b, c, d], light] of faces) {
        triangle([points[a], points[b], points[c]], color, light);
        triangle([points[a], points[c], points[d]], color, light);
      }
    } else {
      const segments = prop.shape === 'roof' ? 4 : prop.shape === 'cylinder' ? 12 : 8;
      const radius = prop.shape === 'roof' ? Math.SQRT1_2 : .5;
      const peak = transform([0, .5, 0]);
      const bottom = transform([0, -.5, 0]);
      const round = prop.shape === 'crown';
      for (let i = 0; i < segments; i++) {
        const angle = index => index / segments * Math.PI * 2 + Math.PI / 4;
        const point = (index, height) => transform([Math.cos(angle(index)) * radius, height, Math.sin(angle(index)) * radius]);
        const light = .85 + Math.cos(angle(i) -.6) * .13;
        const low = point(i, round ? 0 : -.5);
        const nextLow = point(i + 1, round ? 0 : -.5);
        if (prop.shape === 'cylinder') {
          const high = point(i, .5);
          const nextHigh = point(i + 1, .5);
          triangle([low, nextLow, high], color, light);
          triangle([nextLow, nextHigh, high], color, light);
          triangle([high, nextHigh, peak], color, 1.08);
        } else triangle([low, nextLow, peak], color, light + .09);
        triangle([nextLow, low, bottom], color, light - .09);
      }
    }
  }
  return new Float32Array(vertices);
}

function shader(gl, type, source) {
  const result = gl.createShader(type);
  gl.shaderSource(result, source);
  gl.compileShader(result);
  if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(result));
  return result;
}

export function createNativeRenderer(canvas, scene, player) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
  if (!gl) throw new Error('WebGL is unavailable.');
  const program = gl.createProgram();
  const vertex = shader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = shader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const attributes = ['position', 'paint'].map(name => gl.getAttribLocation(program, name));
  attributes.forEach(index => gl.enableVertexAttribArray(index));
  const uniform = Object.fromEntries(['eye', 'right', 'up', 'forward', 'projection', 'translation', 'facing', 'night'].map(name => [name, gl.getUniformLocation(program, name)]));
  const parts = avatar(player);
  function buffer(props) {
    const mesh = geometry(props);
    const handle = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, handle);
    gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
    return { handle, count: mesh.length / 6 };
  }
  const terrain = buffer(scene.objects);
  const body = buffer(parts.filter(([name]) => !name.endsWith('Arm') && !name.endsWith('Leg')).map(([, box]) => box));
  const limbs = ['leftArm', 'rightArm', 'leftLeg', 'rightLeg'].map(limb => buffer(parts.filter(([name]) => name === limb).map(([, box]) => box)));
  function draw(mesh, translation, facing) {
    gl.uniform3fv(uniform.translation, translation);
    gl.uniform1f(uniform.facing, facing);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.handle);
    gl.vertexAttribPointer(attributes[0], 3, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(attributes[1], 3, gl.FLOAT, false, 24, 12);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
  }
  const neighbors = new Map();
  let focus;
  let view;
  return {
    draw(state, elapsed) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return [];
      const ratio = Math.min(window.devicePixelRatio || 1, state.quality?.ratio ?? 1.5);
      const pixelWidth = Math.floor(width * ratio);
      const pixelHeight = Math.floor(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      gl.viewport(0, 0, pixelWidth, pixelHeight);
      const destination = [state.x, .9, state.z - 1.8];
      focus = !focus || state.reducedMotion ? destination : focus.map((value, i) => value + (destination[i] - value) * .17);
      const eye = [focus[0] + Math.sin(state.orbit) * 8.4 * state.zoom,
        (player.inside ? 8.8 : 10.7) * state.zoom, focus[2] + Math.cos(state.orbit) * 8.4 * state.zoom];
      const forward = unit(subtract(focus, eye));
      const right = unit(cross(forward, [0, 1, 0]));
      const up = cross(right, forward);
      const projection = [2.25 * height / width, 2.25];
      view = { eye, forward, right, up, projection, width, height };
      const night = state.reducedMotion ? 0 : (1 - Math.cos(elapsed / 100)) * .5;
      gl.clearColor(.75 - night * .45, .84 - night * .48, .76 - night * .31, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (const [name, vector] of Object.entries({ eye, right, up, forward })) gl.uniform3fv(uniform[name], vector);
      gl.uniform2fv(uniform.projection, projection);
      gl.uniform1f(uniform.night, night);
      draw(terrain, [0, 0, 0], 0);
      const stride = state.moving && !state.reducedMotion ? Math.sin(elapsed * 11) * .15 : 0;
      draw(body, [state.x, Math.abs(stride) * .3, state.z], state.angle);
      limbs.forEach((limb, index) => {
        const offset = stride * (index % 2 === 0 ? 1 : -1);
        draw(limb, [state.x + Math.sin(state.angle) * offset, 0, state.z + Math.cos(state.angle) * offset], state.angle);
      });
      const actors = [...(state.players ?? []), ...(state.npcs ?? [])];
      const visible = new Set();
      for (const other of actors) {
        visible.add(other.id);
        const style = [other.appearance.skin, other.appearance.hair, other.appearance.outfit, other.appearance.face, other.appearance.accessory, other.appearance.showpiece].join('/');
        let model = neighbors.get(other.id);
        if (!model || model.style !== style) {
          if (model) gl.deleteBuffer(model.handle);
          model = { ...buffer(avatar(other.appearance).map(([, part]) => part)), style };
          neighbors.set(other.id, model);
        }
        draw(model, [other.x, 0, other.z], other.angle);
      }
      for (const [id, model] of neighbors) {
        if (visible.has(id)) continue;
        gl.deleteBuffer(model.handle);
        neighbors.delete(id);
      }
      const labels = scene.labels.concat(actors.map(other => ({
        x: other.x, z: other.z, y: 2, label: other.appearance.name + (other.npcId ? ' (NPC)' : ' (player)'), remote: !other.npcId,
      })));
      return labels.map(label => {
        const rel = subtract([label.x, label.y, label.z], eye);
        const depth = dot(forward, rel);
        return { ...label, x: (1 + dot(right, rel) * projection[0] / depth) * width / 2,
          y: (1 - dot(up, rel) * projection[1] / depth) * height / 2, hidden: depth <= .1 || depth >= 50 };
      });
    },
    pickGround(x, y) {
      if (!view) return null;
      const { eye, forward, right, up, projection, width, height } = view;
      const horizontal = (2 * x / width - 1) / projection[0];
      const vertical = (1 - 2 * y / height) / projection[1];
      const ray = forward.map((value, axis) => value + horizontal * right[axis] + vertical * up[axis]);
      if (ray[1] >= 0) return null;
      const distance = -eye[1] / ray[1];
      return { x: eye[0] + ray[0] * distance, z: eye[2] + ray[2] * distance };
    },
    dispose(releaseContext = true) {
      for (const mesh of [terrain, body, ...limbs, ...neighbors.values()]) gl.deleteBuffer(mesh.handle);
      gl.deleteProgram(program);
      if (releaseContext) gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
