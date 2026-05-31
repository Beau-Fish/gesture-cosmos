export class GestureParser {
  constructor() {
    this.lm = null;
    this.prevWrist = null;
    this.prevWristTime = 0;
    this.wristVelocity = { x: 0, y: 0, z: 0 };
    this.wristHistory = [];
    this._cache = {};
  }

  update(landmarks) {
    this.lm = landmarks;
    const wrist = landmarks[0];
    const now = performance.now();

    if (this.prevWrist && this.prevWristTime > 0) {
      const dt = (now - this.prevWristTime) / 1000;
      if (dt > 0.001) {
        this.wristVelocity.x = (wrist.x - this.prevWrist.x) / dt;
        this.wristVelocity.y = (wrist.y - this.prevWrist.y) / dt;
        this.wristVelocity.z = (wrist.z - this.prevWrist.z) / dt;
      }
    }

    this.wristHistory.push({ x: wrist.x, y: wrist.y, time: now });
    if (this.wristHistory.length > 15) this.wristHistory.shift();

    this.prevWrist = { x: wrist.x, y: wrist.y, z: wrist.z };
    this.prevWristTime = now;
    this._cache = {};
  }

  _dist(a, b) {
    const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  _isFingerExtended(wristIdx, tipIdx, pipIdx) {
    const wrist = this.lm[wristIdx];
    const tip = this.lm[tipIdx];
    const pip = this.lm[pipIdx];
    const tipDist = this._dist(wrist, tip);
    const pipDist = this._dist(wrist, pip);
    return tipDist > pipDist * 0.92;
  }

  _isThumbExtended() {
    const wrist = this.lm[0];
    const tip = this.lm[4];
    const ip = this.lm[3];
    const mcp = this.lm[2];
    const tipDist = this._dist(wrist, tip);
    const ipDist = this._dist(wrist, ip);
    const lateral = Math.abs(tip.x - mcp.x);
    return tipDist > ipDist * 0.88 || lateral > 0.06;
  }

  get fingerStates() {
    if (this._cache.fingerStates) return this._cache.fingerStates;
    this._cache.fingerStates = {
      thumb: this._isThumbExtended(),
      index: this._isFingerExtended(0, 8, 6),
      middle: this._isFingerExtended(0, 12, 10),
      ring: this._isFingerExtended(0, 16, 14),
      pinky: this._isFingerExtended(0, 20, 18),
    };
    return this._cache.fingerStates;
  }

  get fingerCount() {
    if (this._cache.fingerCount !== undefined) return this._cache.fingerCount;
    this._cache.fingerCount = Object.values(this.fingerStates).filter(Boolean).length;
    return this._cache.fingerCount;
  }

  get gestureName() {
    const c = this.fingerCount;
    const f = this.fingerStates;
    if (c === 0) return 'FIST';
    if (c === 5) return 'OPEN HAND';
    if (f.index && !f.middle && !f.ring && !f.pinky && !f.thumb) return 'POINT';
    if (f.index && f.middle && !f.ring && !f.pinky) return 'PEACE';
    if (c === 3) return 'THREE';
    if (c === 4) return 'FOUR';
    return '...';
  }

  get pinchDistance() {
    return this._dist(this.lm[4], this.lm[8]);
  }

  get pinchNormalized() {
    const raw = this.pinchDistance;
    return Math.max(0, Math.min(1, (0.18 - raw) / 0.15));
  }

  get palmCenter() {
    const w = this.lm[0];
    const m = this.lm[9];
    return {
      x: (w.x + m.x) / 2,
      y: (w.y + m.y) / 2,
      z: (w.z + m.z) / 2,
    };
  }

  get isWaving() {
    const speed = Math.abs(this.wristVelocity.x);
    return speed > 0.012;
  }

  get waveIntensity() {
    const speed = Math.abs(this.wristVelocity.x);
    return Math.min(1, (speed - 0.012) / 0.05);
  }

  get openness() {
    return Math.min(1, this.fingerCount / 5);
  }
}
