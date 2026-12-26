import * as THREE from 'three';
import { createFlowerSpriteTexture } from './flowerTexture.js';

const PARTICLE_COUNT = 10000;
const VALLEY_CURVATURE = 0.02;
const NIGHT_BG_HEX = 0x05050a;

const PALETTE = [
  new THREE.Color('#f7f4ff'),
  new THREE.Color('#d2c0ff'),
  new THREE.Color('#9ab4ff'),
  new THREE.Color('#f6c8e8'),
  new THREE.Color('#b8e6ff'),
  new THREE.Color('#ffe5c8')
];

function computeValleyY(x) {
  return x * x * VALLEY_CURVATURE;
}

export function createFlowerField(canvas, options = {}) {
  const { flowerAssetUrl = null } = options;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(NIGHT_BG_HEX, 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(NIGHT_BG_HEX);
  scene.fog = new THREE.FogExp2(NIGHT_BG_HEX, 0.0076);

  const camera = new THREE.PerspectiveCamera(
    56,
    window.innerWidth / window.innerHeight,
    0.1,
    300
  );

  const startZ = 16;
  const endZ = -196;
  camera.position.set(0, 4.4, startZ);

  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);

  const valleyHalfWidth = 34;
  const minZ = -245;
  const maxZ = 24;
  const colorSample = new THREE.Color();

  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    const i3 = i * 3;
    const spreadSign = Math.random() < 0.5 ? -1 : 1;
    const rawU = Math.pow(Math.random(), 0.78);
    const x = spreadSign * (0.4 + rawU * valleyHalfWidth);
    const z = minZ + Math.random() * (maxZ - minZ);
    const jitterY = (Math.random() - 0.5) * 0.58;
    const y = computeValleyY(x) + jitterY;

    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;

    const paletteIndex = Math.floor(Math.random() * PALETTE.length);
    colorSample.copy(PALETTE[paletteIndex]);
    const slopeFactor = Math.min(1, Math.abs(x) / valleyHalfWidth);
    const brightness = 0.58 + Math.random() * 0.42 + slopeFactor * 0.14;
    colorSample.multiplyScalar(Math.min(1.15, brightness));

    colors[i3] = colorSample.r;
    colors[i3 + 1] = colorSample.g;
    colors[i3 + 2] = colorSample.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 1.55,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true
  });

  const initialTexture = createFlowerSpriteTexture(flowerAssetUrl, (loadedTexture) => {
    material.map = loadedTexture;
    material.needsUpdate = true;
  });
  material.map = initialTexture;

  const flowerPoints = new THREE.Points(geometry, material);
  scene.add(flowerPoints);

  const state = {
    scrollProgress: 0,
    targetScrollProgress: 0,
    pointerX: 0,
    pointerY: 0,
    smoothPointerX: 0,
    smoothPointerY: 0,
    startTime: performance.now()
  };

  function setScrollProgress(progress) {
    state.targetScrollProgress = Math.max(0, Math.min(1, progress));
  }

  function setPointerNormalized(nx, ny) {
    state.pointerX = Math.max(-1, Math.min(1, nx));
    state.pointerY = Math.max(-1, Math.min(1, ny));
  }

  function resize(width, height) {
    const safeWidth = Math.max(1, width);
    const safeHeight = Math.max(1, height);
    camera.aspect = safeWidth / safeHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(safeWidth, safeHeight, false);
  }

  function render(now = performance.now()) {
    const elapsed = (now - state.startTime) * 0.001;

    state.scrollProgress += (state.targetScrollProgress - state.scrollProgress) * 0.085;
    state.smoothPointerX += (state.pointerX - state.smoothPointerX) * 0.05;
    state.smoothPointerY += (state.pointerY - state.smoothPointerY) * 0.05;

    const zPos = startZ + (endZ - startZ) * state.scrollProgress;
    const hoverY = 4.4 - state.scrollProgress * 0.65 + Math.sin(elapsed * 0.5) * 0.14;
    const parallaxX = state.smoothPointerX * 1.65;
    const parallaxY = -state.smoothPointerY * 0.55;

    camera.position.x = parallaxX;
    camera.position.y = hoverY + parallaxY;
    camera.position.z = zPos;

    const lookAheadZ = zPos - 32;
    const lookY = 3.2 + Math.sin(elapsed * 0.35) * 0.12 - state.smoothPointerY * 0.8;
    camera.lookAt(parallaxX * 0.35, lookY, lookAheadZ);

    flowerPoints.position.y = Math.sin(elapsed * 0.42) * 0.11;

    const finaleDim = state.scrollProgress > 0.82 ? (state.scrollProgress - 0.82) / 0.18 : 0;
    material.opacity = 0.94 - finaleDim * 0.24;

    renderer.render(scene, camera);
  }

  function dispose() {
    geometry.dispose();
    if (material.map) {
      material.map.dispose();
    }
    material.dispose();
    renderer.dispose();
  }

  return {
    scene,
    camera,
    renderer,
    flowerPoints,
    particleCount: PARTICLE_COUNT,
    valleyCurvature: VALLEY_CURVATURE,
    setScrollProgress,
    setPointerNormalized,
    resize,
    render,
    dispose
  };
}
