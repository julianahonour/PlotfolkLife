import * as THREE from 'three';
import { avatar } from './scene.mjs';

// The same authored character parts used by the live city renderer.
export function createAvatarPreview(canvas, appearance) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: true });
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
  let rotation = 0;
  let animation = 0;
  let width = 0;
  let height = 0;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function update(next) {
    if (character) scene.remove(character);
    materials.forEach(material => material.dispose());
    materials = [];
    character = new THREE.Group();
    character.rotation.y = rotation;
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
    const nextWidth = Math.max(1, canvas.clientWidth);
    const nextHeight = Math.max(1, canvas.clientHeight);
    if (nextWidth !== width || nextHeight !== height) {
      width = nextWidth;
      height = nextHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
  }
  update(appearance);
  const observer = new ResizeObserver(draw);
  observer.observe(canvas);
  function turn() {
    cancelAnimationFrame(animation);
    const from = rotation;
    const to = from + Math.PI / 2;
    const began = performance.now();
    const tick = now => {
      const progress = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, (now - began) / 240));
      rotation = from + (to - from) * (1 - (1 - progress) ** 3);
      character.rotation.y = rotation;
      draw();
      if (progress < 1) animation = requestAnimationFrame(tick);
    };
    tick(began);
  }
  return { update, turn, dispose() {
    cancelAnimationFrame(animation);
    observer.disconnect();
    materials.forEach(material => material.dispose());
    Object.values(geometry).forEach(part => part.dispose());
    renderer.dispose();
  } };
}
