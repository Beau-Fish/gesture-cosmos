const SPREAD = 3.2;

export function generateSolidSphere(n, radius) {
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const theta = Math.acos(1 - 2 * Math.random());
    const phi = 2 * Math.PI * Math.random();
    const r = radius * Math.cbrt(Math.random());
    arr[i * 3] = r * Math.sin(theta) * Math.cos(phi);
    arr[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
    arr[i * 3 + 2] = r * Math.cos(theta);
  }
  return arr;
}

export function generateSphere(n) {
  const arr = new Float32Array(n * 3);
  const r = SPREAD * 0.85;
  for (let i = 0; i < n; i++) {
    const theta = Math.acos(1 - 2 * (i + 0.5) / n);
    const phi = Math.PI * (1 + Math.sqrt(5)) * i;
    arr[i * 3] = r * Math.sin(theta) * Math.cos(phi);
    arr[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
    arr[i * 3 + 2] = r * Math.cos(theta);
  }
  return arr;
}

export function generateCube(n) {
  const arr = new Float32Array(n * 3);
  const s = SPREAD * 0.86;
  let seed = 42;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 0xFFFFFFFF; };
  for (let i = 0; i < n; i++) {
    const face = Math.floor(rand() * 6);
    const u = (rand() - 0.5) * 2 * s;
    const v = (rand() - 0.5) * 2 * s;
    const h = s * (rand() < 0.5 ? 1 : -1);
    if (face < 2) { arr[i * 3] = h; arr[i * 3 + 1] = u; arr[i * 3 + 2] = v; }
    else if (face < 4) { arr[i * 3] = u; arr[i * 3 + 1] = h; arr[i * 3 + 2] = v; }
    else { arr[i * 3] = u; arr[i * 3 + 1] = v; arr[i * 3 + 2] = h; }
  }
  return arr;
}

export function generateWave(n, t = 0) {
  const arr = new Float32Array(n * 3);
  const cols = Math.ceil(Math.sqrt(n * 1.6));
  const rows = Math.ceil(n / cols);
  const sx = (SPREAD * 2.1) / cols;
  const sz = (SPREAD * 2.1) / rows;
  for (let i = 0; i < n; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const x = (c - cols * 0.5) * sx;
    const z = (r - rows * 0.5) * sz;
    const d = Math.sqrt(x * x + z * z);
    arr[i * 3] = x;
    arr[i * 3 + 1] = Math.sin(x * 1.1 + t) * Math.cos(z * 0.85 + t * 0.7) * 0.9
      + Math.sin(d * 1.4 - t * 1.2) * 0.4;
    arr[i * 3 + 2] = z;
  }
  return arr;
}

export function generateTorus(n) {
  const arr = new Float32Array(n * 3);
  const R = SPREAD * 0.75;
  const r = SPREAD * 0.38;
  for (let i = 0; i < n; i++) {
    const u = (i / n) * Math.PI * 2;
    const v = Math.PI * (1 + Math.sqrt(5)) * i;
    arr[i * 3] = (R + r * Math.cos(v)) * Math.cos(u);
    arr[i * 3 + 1] = r * Math.sin(v);
    arr[i * 3 + 2] = (R + r * Math.cos(v)) * Math.sin(u);
  }
  return arr;
}

export function generateSpiral(n) {
  const arr = new Float32Array(n * 3);
  const arms = 3;
  const maxR = SPREAD * 1.08;
  let seed = 137;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 0xFFFFFFFF; };
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const arm = i % arms;
    const angle = arm * (Math.PI * 2 / arms) + t * Math.PI * 4.5;
    const r = t * maxR;
    const spread = 0.04 + t * 0.35;
    arr[i * 3] = Math.cos(angle) * r + (rand() - 0.5) * spread * 2;
    arr[i * 3 + 1] = (rand() - 0.5) * spread * 0.5;
    arr[i * 3 + 2] = Math.sin(angle) * r + (rand() - 0.5) * spread * 2;
  }
  return arr;
}

export function generateNebula(n) {
  const arr = new Float32Array(n * 3);
  const r = SPREAD * 0.9;
  let seed = 999;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 0xFFFFFFFF; };
  for (let i = 0; i < n; i++) {
    let x, y, z, d;
    do {
      x = (rand() - 0.5) * 2 * r;
      y = (rand() - 0.5) * 2 * r;
      z = (rand() - 0.5) * 2 * r;
      d = Math.sqrt(x * x + y * y + z * z);
    } while (d > r);
    const f = Math.pow(d / r, 0.55);
    const s = r * f;
    const nd = d || 0.001;
    arr[i * 3] = (x / nd) * s;
    arr[i * 3 + 1] = (y / nd) * s;
    arr[i * 3 + 2] = (z / nd) * s;
  }
  return arr;
}
