import * as THREE from 'three';
import { GestureParser } from './gestures.js';
import { initHandTracking } from './handTracking.js';
import { ParticleSystem } from './particles.js';

console.log('[GestureParticles] Initializing...');

const PARTICLE_COUNT = 30000;
const SPREAD = 3.2;

const canvas = document.getElementById('three-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x040410);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x040410, 0.00015);

const camera = new THREE.PerspectiveCamera(
  60, window.innerWidth / window.innerHeight, 0.1, 100
);
camera.position.set(0, 0, 5.5);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const mainGroup = new THREE.Group();
scene.add(mainGroup);

const particles = new ParticleSystem(scene, PARTICLE_COUNT, SPREAD);
particles.init();
scene.remove(particles.points);
mainGroup.add(particles.points);
console.log('[GestureParticles] Particle system ready');

function createStarfield() {
  const count = 2000;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const c = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const theta = Math.acos(1 - 2 * Math.random());
    const phi = 2 * Math.PI * Math.random();
    const r = 14 + Math.random() * 22;
    pos[i * 3] = r * Math.sin(theta) * Math.cos(phi);
    pos[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
    pos[i * 3 + 2] = r * Math.cos(theta);

    const bright = 0.25 + Math.random() * 0.75;
    c.setHSL(Math.random() * 0.15, 0.05, bright);
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.05,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const stars = new THREE.Points(geo, mat);
  scene.add(stars);
  return stars;
}

function createRing() {
  const count = 8000;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const c = new THREE.Color();

  const ringR = SPREAD * 0.48;
  const ringW = SPREAD * 0.18;

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 * 5 + Math.random() * 0.8;
    const r = ringR + (Math.random() - 0.5) * ringW * 2;
    pos[i * 3] = Math.cos(angle) * r;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 0.08;
    pos[i * 3 + 2] = Math.sin(angle) * r;

    const hue = 0.54 + Math.random() * 0.12;
    c.setHSL(hue, 0.7, 0.35 + Math.random() * 0.35);
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.025,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const ring = new THREE.Points(geo, mat);
  ring.rotation.x = Math.PI * 0.42;
  mainGroup.add(ring);
  return ring;
}

const starfield = createStarfield();
const ring = createRing();
console.log('[GestureParticles] Starfield + ring ready');

const gesture = new GestureParser();

let handVisible = false;
let isFist = false;
const handPos = { x: 0, y: 0 };
const smoothHandPos = { x: 0, y: 0 };
let ringOpacity = 0;

const video = document.getElementById('webcam');
const lmCanvas = document.getElementById('landmark-canvas');
const lmCtx = lmCanvas.getContext('2d');
const statusLabel = document.getElementById('status-label');
const statusDot = document.getElementById('status-dot');
const gestureLabel = document.getElementById('gesture-label');

const LANDMARK_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

function drawLandmarks(lm) {
  const w = 192, h = 144;
  lmCanvas.width = w;
  lmCanvas.height = h;
  lmCtx.clearRect(0, 0, w, h);

  lmCtx.strokeStyle = 'rgba(100,180,255,0.25)';
  lmCtx.lineWidth = 1;
  LANDMARK_CONNECTIONS.forEach(([a, b]) => {
    lmCtx.beginPath();
    lmCtx.moveTo(lm[a].x * w, lm[a].y * h);
    lmCtx.lineTo(lm[b].x * w, lm[b].y * h);
    lmCtx.stroke();
  });

  lm.forEach((p, i) => {
    const isTip = [4, 8, 12, 16, 20].includes(i);
    lmCtx.beginPath();
    lmCtx.arc(p.x * w, p.y * h, isTip ? 4 : 2.5, 0, Math.PI * 2);
    lmCtx.fillStyle = isTip ? 'rgba(100,200,255,0.9)' : 'rgba(255,255,255,0.4)';
    lmCtx.fill();
  });
}

function onHandResult(landmarks, visible) {
  handVisible = visible;

  if (visible && landmarks) {
    statusLabel.textContent = 'HAND DETECTED';
    statusDot.classList.add('active');

    gesture.update(landmarks);

    isFist = gesture.fingerCount === 0;
    handPos.x = (gesture.palmCenter.x - 0.5) * 2;
    handPos.y = (gesture.palmCenter.y - 0.5) * 2;

    const openness = gesture.fingerCount / 5;
    particles.setContract(1 - openness);

    drawLandmarks(landmarks);

    const label = isFist ? 'PLANET FORMED'
      : `NEBULA — ${gesture.fingerCount}/5`;
    gestureLabel.innerHTML = `${label}<small>Move your hand to rotate the view</small>`;
  } else {
    statusLabel.textContent = 'Waiting for hand...';
    statusDot.classList.remove('active');
    lmCtx.clearRect(0, 0, lmCanvas.width, lmCanvas.height);

    particles.setContract(0);

    gestureLabel.innerHTML =
      'SHOW YOUR HAND<small>Fist = Planet &nbsp;|&nbsp; Open = Nebula &nbsp;|&nbsp; Move = Rotate</small>';
  }
}

async function initWebcam() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: 'user' },
      audio: false,
    });
    video.srcObject = stream;
    await video.play();
    console.log('[GestureParticles] Webcam started');
    startHandTracking();
  } catch (e) {
    statusLabel.textContent = 'Camera blocked';
    console.error('[GestureParticles] Webcam error:', e);
  }
}

function startHandTracking() {
  statusLabel.textContent = 'Loading model...';
  const mpCamera = initHandTracking(video, onHandResult);
  mpCamera.start().then(() => {
    console.log('[GestureParticles] MediaPipe ready');
    statusLabel.textContent = 'Show your hand';
  });
}

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.1);
  const time = performance.now() * 0.001;

  smoothHandPos.x += (handPos.x - smoothHandPos.x) * 0.07;
  smoothHandPos.y += (handPos.y - smoothHandPos.y) * 0.07;

  if (handVisible) {
    mainGroup.rotation.y = smoothHandPos.x * Math.PI * 0.9;
    mainGroup.rotation.x = smoothHandPos.y * Math.PI * 0.55;
    camera.position.z += (4 + smoothHandPos.y * 1.5 - camera.position.z) * 0.04;
  } else {
    mainGroup.rotation.y += 0.0015;
    mainGroup.rotation.x = Math.sin(mainGroup.rotation.y * 0.3) * 0.12;
    camera.position.z += (5.5 - camera.position.z) * 0.03;
  }

  particles.points.rotation.set(0, 0, 0);
  particles.update();
  particles.updateColors(time);

  const cf = particles.contractFactor;
  ringOpacity += ((cf > 0.3 ? Math.min(1, (cf - 0.3) / 0.7) : 0) - ringOpacity) * 0.06;
  ring.material.opacity = ringOpacity * 0.65;
  ring.scale.setScalar(cf);
  ring.rotation.y += 0.003;

  starfield.rotation.y += 0.0002;

  renderer.render(scene, camera);
}

console.log('[GestureParticles] Starting animation loop...');
initWebcam();
animate();
