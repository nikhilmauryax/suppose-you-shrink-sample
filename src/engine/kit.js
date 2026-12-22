// Shared helpers. Nothing here may use clocks or Math.random: frames must be reproducible.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export { THREE };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = (x) => x * x * (3 - 2 * x);
export const span = (t, a, b) => ease(clamp((t - a) / (b - a)));
export const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
export const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// keyframes: [[time, value], ...] where value is a number or an array
export function keys(t, list) {
  if (t <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) {
    const [t1, v1] = list[i];
    if (t <= t1) {
      const [t0, v0] = list[i - 1];
      const k = ease(clamp((t - t0) / (t1 - t0)));
      return Array.isArray(v0) ? mix3(v0, v1, k) : lerp(v0, v1, k);
    }
  }
  return list[list.length - 1][1];
}

const cache = new Map();
export function mat(color, o = {}) {
  const id = color + JSON.stringify(o);
  if (!o.map && cache.has(id)) return cache.get(id);
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0, ...o });
  if (!o.map) cache.set(id, m);
  return m;
}
export const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });

export function mesh(geo, material, parent, pos = [0, 0, 0], o = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  m.castShadow = o.cast ?? true;
  m.receiveShadow = o.receive ?? true;
  if (o.rot) m.rotation.set(...o.rot);
  if (o.scale) m.scale.set(...o.scale);
  parent?.add(m);
  return m;
}
export const group = (parent, pos = [0, 0, 0]) => {
  const g = new THREE.Group();
  g.position.set(...pos);
  parent?.add(g);
  return g;
};
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const rbox = (w, h, d, r = 0.03, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (a, b, h, s = 24, open = false) => new THREE.CylinderGeometry(a, b, h, s, 1, open);
export const sph = (r, s = 24) => new THREE.SphereGeometry(r, s, Math.round(s * 0.75));
export const cap = (r, l, s = 14) => new THREE.CapsuleGeometry(r, l, 5, s);
export const torus = (r, t, arc = Math.PI * 2, s = 40) => new THREE.TorusGeometry(r, t, 10, s, arc);

const UP = V(0, 1, 0);
// a tube between two points (beams, spokes, limbs of furniture)
export function strut(a, b, r, material, parent) {
  const A = V(...a), B = V(...b), d = B.clone().sub(A);
  const m = mesh(cyl(r, r, d.length(), 10), material, parent);
  m.position.copy(A).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(UP, d.normalize());
  return m;
}
// stretch a unit-length limb mesh from a to b
export function between(m, a, b) {
  const d = b.clone().sub(a);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.scale.y = d.length();
  m.quaternion.setFromUnitVectors(UP, d.normalize());
}
// tapered limb with unit length
export const limbGeo = (r0, r1) => new THREE.CylinderGeometry(r1, r0, 1, 20, 1, true);

export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}
export function speckle(base, dots, n, seed, repeat, size = 3) {
  return canvasTex(512, 512, (g) => {
    const r = rng(seed);
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < n; i++) {
      g.fillStyle = dots[Math.floor(r() * dots.length)];
      g.fillRect(r() * 512, r() * 512, 1 + r() * size, 1 + r() * size);
    }
  }, repeat);
}

let glowT;
export function glow(color, size, opacity, parent, pos) {
  glowT ||= canvasTex(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.4, 'rgba(255,255,255,0.45)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  s.scale.setScalar(size);
  if (pos) s.position.set(...pos);
  parent?.add(s);
  return s;
}

// standard three-point outdoor / indoor lighting with soft shadows
export function lights(scene, { sky, ground, hemi, sun, sunI, sunPos, fill, fillI, area = 8 }) {
  scene.add(new THREE.HemisphereLight(sky, ground, hemi));
  const d = new THREE.DirectionalLight(sun, sunI);
  d.position.set(...sunPos);
  d.castShadow = true;
  d.shadow.mapSize.set(2048, 2048);
  d.shadow.bias = -0.0002;
  d.shadow.normalBias = 0.012;
  d.shadow.radius = 4;
  Object.assign(d.shadow.camera, { left: -area, right: area, top: area, bottom: -area, far: 60 });
  scene.add(d, d.target);
  const f = new THREE.DirectionalLight(fill, fillI);
  f.position.set(-sunPos[0], sunPos[1] * 0.6, sunPos[2]);
  scene.add(f);
  return d;
}
