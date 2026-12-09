import { avatar } from './scene.mjs';

export function createCompatibilityRenderer(canvas, scene, player) {
  const context = canvas.getContext('2d');
  const character = avatar(player).map(([, part]) => part);
  let view;
  return {
    draw(state) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return [];
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      context.fillStyle = '#bdcfb8';
      context.fillRect(0, 0, width, height);
      const scale = Math.min(width, height) / (17 * state.zoom);
      view = { width, height, scale, x: state.x, z: state.z };
      const project = (x, y, z) => [
        width / 2 + (x - state.x) * scale,
        height / 2 + ((z - state.z) * .66 - y) * scale,
      ];
      const rectangular = (x, y, w, h, color) => {
        context.fillStyle = color;
        context.fillRect(x, y, w, h);
      };
      const objects = scene.objects.concat(character.map(part => ({ ...part, x: part.x + state.x, z: part.z + state.z })));
      objects.sort((a, b) => Number(a.y <= .1) === Number(b.y <= .1) ? a.z + a.d / 2 - (b.z + b.d / 2) || a.y - b.y : a.y <= .1 ? -1 : 1);
      for (const object of objects) {
        const { x, y, z, w, h, d, color } = object;
        const [left, top] = project(x - w / 2, y + h / 2, z - d / 2);
        const depth = d * .66 * scale;
        rectangular(left, top, w * scale, depth + h * scale, color);
        rectangular(left, top + depth, w * scale, h * scale, '#0002');
      }
      const actors = [...(state.players ?? []), ...(state.npcs ?? [])];
      for (const other of actors) {
        const [x, y] = project(other.x, 1.24, other.z);
        rectangular(x - scale * .27, y, scale * .54, scale * 1.2, other.appearance.outfit);
        rectangular(x - scale * .22, y - scale * .38, scale * .44, scale * .4, other.appearance.skin);
      }
      const labels = scene.labels.concat(actors.map(other => ({
        x: other.x, z: other.z, y: 2, label: other.appearance.name + (other.npcId ? ' (NPC)' : ' (player)'), remote: !other.npcId,
      })));
      return labels.map(label => {
        const [x, y] = project(label.x, label.y, label.z);
        return { ...label, x, y };
      });
    },
    pickGround(x, y) {
      if (!view) return null;
      return { x: view.x + (x - view.width / 2) / view.scale,
        z: view.z + (y - view.height / 2) / (.66 * view.scale) };
    },
    dispose() {},
  };
}
