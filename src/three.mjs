import * as THREE from 'three';
import { avatar } from './scene.mjs';

export function createRenderer(canvas, sceneData, player) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const scene = new THREE.Scene();
  const sky = new THREE.Color();
  scene.background = sky;
  scene.fog = new THREE.Fog(sky, 27, 65);
  const camera = new THREE.PerspectiveCamera(48, 1, .1, 110);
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
  const matrix = new THREE.Matrix4();
  function material(color) {
    if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: .86, flatShading: true }));
    return materials.get(color);
  }

  const batches = new Map();
  for (const prop of sceneData.objects) {
    const key = prop.shape + prop.color;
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
    scene.add(mesh);
  }

  const character = new THREE.Group();
  const limbs = new Map();
  for (const [name, prop] of avatar(player)) {
    const mesh = new THREE.Mesh(geometries[prop.shape], material(prop.color));
    if (name.endsWith('Leg') || name.endsWith('Arm')) {
      const pivot = name.endsWith('Leg') ? .7 : 1.28;
      if (!limbs.has(name)) {
        const joint = new THREE.Group();
        joint.position.y = pivot;
        limbs.set(name, joint);
        character.add(joint);
      }
      mesh.position.set(prop.x, prop.y - pivot, prop.z);
      limbs.get(name).add(mesh);
    } else {
      mesh.position.set(prop.x, prop.y, prop.z);
      character.add(mesh);
    }
    mesh.scale.set(prop.w, prop.h, prop.d);
  }
  const shadow = new THREE.Mesh(geometries.cylinder, new THREE.MeshBasicMaterial({ color: '#28372e', transparent: true, opacity: .23 }));
  shadow.scale.set(1.1, .012, .8);
  scene.add(character, shadow);
  const focus = new THREE.Vector3();
  let started = false;
  return {
    draw(state, elapsed) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return [];
      if (renderer.domElement.width !== Math.floor(width * renderer.getPixelRatio()) ||
          renderer.domElement.height !== Math.floor(height * renderer.getPixelRatio())) {
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
      character.position.set(state.x, 0, state.z);
      shadow.position.set(state.x, .065, state.z);
      character.rotation.y = state.angle;
      const walk = state.moving && !state.reducedMotion ? Math.sin(elapsed * 11) * .55 : 0;
      limbs.get('leftLeg').rotation.x = walk;
      limbs.get('rightLeg').rotation.x = -walk;
      limbs.get('leftArm').rotation.x = -walk;
      limbs.get('rightArm').rotation.x = walk;
      const zoom = state.zoom;
      const lift = player.inside ? 8.8 : 10.7;
      const ease = started && !state.reducedMotion ? .15 : 1;
      focus.lerp(new THREE.Vector3(state.x, .9, state.z - 1.8), ease);
      camera.position.set(focus.x + Math.sin(state.orbit) * 8.4 * zoom, lift * zoom,
        focus.z + Math.cos(state.orbit) * 8.4 * zoom);
      camera.lookAt(focus);
      started = true;
      const night = state.reducedMotion ? 0 : (1 - Math.cos(elapsed / 100)) * .5;
      sky.set('#c0d7c2').lerp(new THREE.Color('#35485f'), night);
      sun.intensity = 2.6 - 1.65 * night;
      renderer.render(scene, camera);
      return sceneData.labels.map(label => {
        const point = new THREE.Vector3(label.x, label.y, label.z).project(camera);
        return { ...label, x: (point.x + 1) * width / 2, y: (1 - point.y) * height / 2, hidden: point.z > 1 || point.z < -1 };
      });
    },
    dispose() {
      Object.values(geometries).forEach(geometry => geometry.dispose());
      materials.forEach(item => item.dispose());
      shadow.material.dispose();
      renderer.dispose();
    },
  };
}
