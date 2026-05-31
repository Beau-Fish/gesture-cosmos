import * as THREE from 'three';
import { generateSolidSphere } from './shapes.js';

export class ParticleSystem {
  constructor(scene, count, spread = 3.2) {
    this.count = count;
    this.spread = spread;
    this.scene = scene;

    this.contractFactor = 0;
    this.targetContract = 0;
    this.expanded = null;
    this.contracted = null;

    this._createGeometry();
    this._createMaterial();
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    scene.add(this.points);
  }

  _createGeometry() {
    this.geometry = new THREE.BufferGeometry();
  }

  _createMaterial() {
    const vertexShader = `
      attribute float size;
      attribute vec3 color;
      varying vec3 vColor;

      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * (360.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
        vColor = color;
      }
    `;

    const fragmentShader = `
      varying vec3 vColor;

      void main() {
        vec2 coord = gl_PointCoord - vec2(0.5);
        float d = length(coord) * 2.0;

        float alpha = 1.0 - smoothstep(0.0, 1.0, d);
        alpha = pow(alpha, 1.6);

        float glow = exp(-d * 2.8) * 0.55;

        gl_FragColor = vec4(vColor, alpha + glow);
      }
    `;

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }

  init() {
    this.contracted = generateSolidSphere(this.count, this.spread * 0.3);
    this.expanded = new Float32Array(this.count * 3);

    for (let i = 0; i < this.count; i++) {
      const cx = this.contracted[i * 3];
      const cy = this.contracted[i * 3 + 1];
      const cz = this.contracted[i * 3 + 2];
      const cd = Math.sqrt(cx * cx + cy * cy + cz * cz) || 0.001;

      const r = this.spread * (0.5 + Math.random() * 0.5);
      this.expanded[i * 3] = (cx / cd) * r;
      this.expanded[i * 3 + 1] = (cy / cd) * r;
      this.expanded[i * 3 + 2] = (cz / cd) * r;
    }

    const posAttr = new THREE.BufferAttribute(
      new Float32Array(this.expanded), 3
    );
    posAttr.setUsage(THREE.DynamicDrawUsage);

    const colorAttr = new THREE.BufferAttribute(
      new Float32Array(this.count * 3), 3
    );
    colorAttr.setUsage(THREE.DynamicDrawUsage);

    const sizeAttr = new THREE.BufferAttribute(
      new Float32Array(this.count), 1
    );
    sizeAttr.setUsage(THREE.DynamicDrawUsage);

    this.geometry.setAttribute('position', posAttr);
    this.geometry.setAttribute('color', colorAttr);
    this.geometry.setAttribute('size', sizeAttr);

    for (let i = 0; i < this.count; i++) {
      sizeAttr.array[i] = 0.028 + Math.random() * 0.025;
    }
    sizeAttr.needsUpdate = true;
  }

  setContract(target) {
    this.targetContract = Math.max(0, Math.min(1, target));
  }

  update() {
    const speed = 0.06;
    this.contractFactor += (this.targetContract - this.contractFactor) * speed;

    if (Math.abs(this.targetContract - this.contractFactor) < 0.001) {
      this.contractFactor = this.targetContract;
    }

    const t = this.contractFactor;
    const pos = this.geometry.attributes.position.array;

    for (let i = 0; i < this.count * 3; i++) {
      pos[i] = this.expanded[i]
        + (this.contracted[i] - this.expanded[i]) * t;
    }
    this.geometry.attributes.position.needsUpdate = true;
  }

  updateColors(time) {
    const colors = this.geometry.attributes.color.array;
    const positions = this.geometry.attributes.position.array;
    const c = new THREE.Color();

    for (let i = 0; i < this.count; i++) {
      const px = positions[i * 3];
      const py = positions[i * 3 + 1];
      const pz = positions[i * 3 + 2];
      const d = Math.sqrt(px * px + py * py + pz * pz) / (this.spread * 1.2);

      const depth = (pz + this.spread) / (this.spread * 2);
      const hue = ((time * 0.02 + d * 0.35 + py * 0.06) % 1 + 1) % 1;
      const sat = 0.9 - depth * 0.28;
      const lit = 0.3 + depth * 0.5;

      c.setHSL(hue, sat, lit);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    this.geometry.attributes.color.needsUpdate = true;
  }
}
