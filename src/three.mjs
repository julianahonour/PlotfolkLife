import * as THREE from 'three';
import { avatar } from './scene.mjs';
import { qualityPresets } from './quality.mjs';

export function createRenderer(canvas, sceneData, player) {
  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'low-power' });
  const scene = new THREE.Scene();
  const sky = new THREE.Color();
  const afternoon = new THREE.Color('#c0d7c2');
  const evening = new THREE.Color('#35485f');
  scene.background = sky;
  scene.fog = new THREE.Fog(sky, 27, 65);
  const camera = new THREE.PerspectiveCamera(48, 1, .1, 70);
  const ambient = new THREE.HemisphereLight('#fff0d2', '#8f9f97', 2.1);
  const sun = new THREE.DirectionalLight('#fff0ce', 2.7);
  sun.position.set(-12, 24, 10);
  scene.add(ambient, sun);
  const geometries = {
    box: new THREE.BoxGeometry(1, 1, 1),
    cylinder: new THREE.CylinderGeometry(.5, .5, 1, 16),
    crown: new THREE.IcosahedronGeometry(.65, 1),
    roof: new THREE.CylinderGeometry(0, .7, 1, 4, 1, false, Math.PI / 4),
  };
  const materials = new Map();
  const remote = new Map();
  const matrix = new THREE.Matrix4();
  const batchedMeshes = [];
  const shadowPaint = new THREE.MeshBasicMaterial({ color: '#28372e', transparent: true, opacity: .23 });
  function material(color) {
    if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: .86, flatShading: true }));
    return materials.get(color);
  }

  const batches = new Map();
  for (const prop of sceneData.objects) {
    // Spatial buckets keep visibility culling useful even when props share a material.
    const key = [Math.floor(prop.x / 10), Math.floor(prop.z / 10), prop.shape, prop.color].join('/');
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(prop);
  }
  for (const batch of batches.values()) {
    const first = batch[0];
    const mesh = new THREE.InstancedMesh(geometries[first.shape], material(first.color), batch.length);
    batch.forEach(({ x, y, z, w, h, d }, index) => {
      matrix.makeScale(w, h, d);
      matrix.setPosition(x, y, z);
      mesh.setMatrixAt(index, matrix);
    });
    mesh.computeBoundingSphere();
    batchedMeshes.push(mesh);
    scene.add(mesh);
  }

  function makeCharacter(appearance) {
    const group = new THREE.Group();
    const limbs = new Map();
    for (const [name, prop] of avatar(appearance)) {
      const mesh = new THREE.Mesh(geometries[prop.shape], material(prop.color));
      if (name.endsWith('Leg') || name.endsWith('Arm')) {
        const pivot = name.endsWith('Leg') ? .7 : 1.28;
        if (!limbs.has(name)) {
          const joint = new THREE.Group();
          joint.position.y = pivot;
          limbs.set(name, joint);
          group.add(joint);
        }
        mesh.position.set(prop.x, prop.y - pivot, prop.z);
        limbs.get(name).add(mesh);
      } else {
        mesh.position.set(prop.x, prop.y, prop.z);
        group.add(mesh);
      }
      mesh.scale.set(prop.w, prop.h, prop.d);
    }
    const shadow = new THREE.Mesh(geometries.cylinder, shadowPaint);
    shadow.scale.set(1.1, .012, .8);
    scene.add(group, shadow);
    return { group, limbs, shadow };
  }

  function animate(character, state, walk) {
    character.group.position.set(state.x, 0, state.z);
    character.shadow.position.set(state.x, .065, state.z);
    character.group.rotation.y = state.angle;
    character.limbs.get('leftLeg').rotation.x = walk;
    character.limbs.get('rightLeg').rotation.x = -walk;
    character.limbs.get('leftArm').rotation.x = -walk;
    character.limbs.get('rightArm').rotation.x = walk;
  }

  const character = makeCharacter(player);
  const focus = new THREE.Vector3();
  const target = new THREE.Vector3();
  const point = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0));
  const pointer = new THREE.Vector2();
  let started = false;
  let currentQuality;
  let lastWidth;
  let lastHeight;
  return {
    draw(state, elapsed) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return [];
      const quality = state.quality ?? qualityPresets.medium;
      if (quality !== currentQuality || width !== lastWidth || height !== lastHeight) {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.ratio));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.far = quality.far + 10;
        camera.updateProjectionMatrix();
        scene.fog.near = quality.fog;
        scene.fog.far = quality.far;
        currentQuality = quality;
        lastWidth = width;
        lastHeight = height;
      }
      for (const mesh of batchedMeshes) {
        const { center, radius } = mesh.boundingSphere;
        mesh.visible = Math.hypot(center.x - state.x, center.z - state.z) < quality.far + radius;
      }
      const stride = state.reducedMotion ? 0 : Math.sin(elapsed * 11) * .55;
      animate(character, state, state.moving ? stride : 0);
      const labels = [...sceneData.labels];
      const actors = [...(state.players ?? []), ...(state.npcs ?? [])];
      const visible = new Set();
      for (const other of actors) {
        const distance = Math.hypot(other.x - state.x, other.z - state.z);
        if (distance > quality.far) continue;
        visible.add(other.id);
        const appearance = other.appearance;
        const style = [appearance.skin, appearance.hair, appearance.outfit, appearance.face, appearance.accessory, appearance.showpiece].join('/');
        let model = remote.get(other.id);
        if (!model || model.style !== style) {
          if (model) scene.remove(model.group, model.shadow);
          model = { ...makeCharacter(appearance), style };
          remote.set(other.id, model);
        }
        animate(model, other, other.moving && distance < quality.animationDistance ? stride : 0);
        labels.push({ x: other.x, z: other.z, y: 2, label: appearance.name + (other.npcId ? ' (NPC)' : ' (player)'), remote: !other.npcId });
      }
      for (const [id, model] of remote) {
        if (visible.has(id)) continue;
        scene.remove(model.group, model.shadow);
        remote.delete(id);
      }
      const lift = player.inside ? 8.8 : 10.7;
      const ease = started && !state.reducedMotion ? .15 : 1;
      const portraitZoom = width / height < .72 ? 1.15 : 1;
      const zoom = state.zoom * portraitZoom;
      target.set(state.x, .9, state.z - 1.8);
      focus.lerp(target, ease);
      camera.position.set(focus.x + Math.sin(state.orbit) * 8.4 * zoom, lift * zoom,
        focus.z + Math.cos(state.orbit) * 8.4 * zoom);
      camera.lookAt(focus);
      started = true;
      const night = state.reducedMotion ? 0 : (1 - Math.cos(elapsed / 100)) * .5;
      sky.copy(afternoon).lerp(evening, night);
      sun.intensity = 2.6 - 1.65 * night;
      renderer.render(scene, camera);
      return labels.map(label => {
        point.set(label.x, label.y, label.z).project(camera);
        return { ...label, x: (point.x + 1) * width / 2, y: (1 - point.y) * height / 2, hidden: point.z > 1 || point.z < -1 };
      });
    },
    pickGround(x, y) {
      if (!started || !canvas.clientWidth || !canvas.clientHeight) return null;
      pointer.set(x / canvas.clientWidth * 2 - 1, 1 - y / canvas.clientHeight * 2);
      raycaster.setFromCamera(pointer, camera);
      if (!raycaster.ray.intersectPlane(ground, point)) return null;
      return { x: point.x, z: point.z };
    },
    stats() {
      return { drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures };
    },
    dispose(releaseContext = true) {
      batchedMeshes.forEach(mesh => mesh.dispose());
      Object.values(geometries).forEach(geometry => geometry.dispose());
      materials.forEach(item => item.dispose());
      shadowPaint.dispose();
      renderer.dispose();
      if (releaseContext) renderer.forceContextLoss();
    },
  };
}
