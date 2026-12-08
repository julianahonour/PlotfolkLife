import * as THREE from 'three';
import { avatar } from './scene.mjs';

// The same authored character parts used by the live city renderer.
export function createAvatarPreview(canvas, appearance) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#e9d8b4');
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 20);
  camera.position.set(2.15, 2.3, 3.2);
  camera.lookAt(0, 1.1, 0);
  scene.add(new THREE.HemisphereLight('#fff3dd', '#84947d', 2.5));
  const light = new THREE.DirectionalLight('#fff2ca', 2.2);
  light.position.set(-3, 7, 4);
  scene.add(light);
  const geometry = {
    box: new THREE.BoxGeometry(1, 1, 1),
    cylinder: new THREE.CylinderGeometry(.5, .5, 1, 16),
    crown: new THREE.IcosahedronGeometry(.65, 1),
  };
  let character;
  let materials = [];
  function update(next) {
    if (character) scene.remove(character);
    materials.forEach(material => material.dispose());
    materials = [];
    character = new THREE.Group();
    for (const [, part] of avatar(next)) {
      const material = new THREE.MeshStandardMaterial({ color: part.color, roughness: .83, flatShading: true });
      materials.push(material);
      const mesh = new THREE.Mesh(geometry[part.shape], material);
      mesh.position.set(part.x, part.y, part.z);
      mesh.scale.set(part.w, part.h, part.d);
      character.add(mesh);
    }
    scene.add(character);
    draw();
  }
  function draw() {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  update(appearance);
  return { update, draw, dispose() {
    materials.forEach(material => material.dispose());
    Object.values(geometry).forEach(part => part.dispose());
    renderer.dispose();
  } };
}
