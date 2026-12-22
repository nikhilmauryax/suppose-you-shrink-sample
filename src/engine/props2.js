// Props for the later chapters. Each returns { g, ... } and, if it has moving parts, reset().
import { THREE, V, mat, basic, mesh, group, box, rbox, cyl, sph, cap, torus, strut, glow, canvasTex, rng, clamp, lerp } from './kit';

const M = (c, o) => mat(c, o);
const wood = () => M('#b07a45', { roughness: 0.8 });
const wood2 = () => M('#c49058', { roughness: 0.8 });
const darkWood = () => M('#6b4429', { roughness: 0.9 });
const steel = () => M('#c9ccd2', { metalness: 0.8, roughness: 0.3 });
const gold = () => M('#e0b451', { metalness: 0.8, roughness: 0.3 });

export const plane = (w, h, draw, parent, pos, o = {}) => {
  const k = 512 / Math.max(w, h);
  const tex = canvasTex(Math.round(w * k), Math.round(h * k), draw);
  const material = o.lit === false ? basic('#ffffff', { map: tex, transparent: !!o.alpha, side: THREE.DoubleSide }) : M('#ffffff', { map: tex, roughness: 0.7, transparent: !!o.alpha, side: THREE.DoubleSide });
  return mesh(new THREE.PlaneGeometry(w, h), material, parent, pos, { cast: false, ...o });
};

// the chair emblem used on the van and the workshop sign
export function chairMark(c, x, y, s, color = '#a8502c') {
  c.strokeStyle = color; c.lineCap = 'round'; c.lineWidth = 16 * s;
  c.beginPath();
  c.moveTo(x - 40 * s, y - 66 * s); c.lineTo(x - 40 * s, y + 68 * s);
  c.moveTo(x - 40 * s, y + 8 * s); c.lineTo(x + 38 * s, y + 8 * s); c.lineTo(x + 38 * s, y + 68 * s);
  c.moveTo(x - 40 * s, y - 52 * s); c.lineTo(x - 6 * s, y - 52 * s);
  c.moveTo(x - 40 * s, y - 24 * s); c.lineTo(x - 6 * s, y - 24 * s);
  c.moveTo(x - 6 * s, y - 58 * s); c.lineTo(x - 6 * s, y + 8 * s);
  c.stroke();
}

export function carved(c, w, h) {
  c.fillStyle = '#c49058'; c.fillRect(0, 0, w, h);
  const r = rng(77);
  c.strokeStyle = 'rgba(80,45,18,0.3)'; c.lineWidth = 2;
  for (let i = 0; i < 40; i++) { const y = r() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + r() * 16 - 8, w * 0.7, y + r() * 16 - 8, w, y); c.stroke(); }
}
// initials, drawn as cut strokes: a little heart-less "Y · 6" mark, scratched by a child
export function initialsDraw(progress) {
  return (c, w, h) => {
    carved(c, w, h);
    const pts = [[[0.2, 0.22], [0.31, 0.5]], [[0.42, 0.2], [0.31, 0.5]], [[0.31, 0.5], [0.3, 0.8]], [[0.55, 0.24], [0.55, 0.78]], [[0.55, 0.24], [0.74, 0.5]], [[0.74, 0.5], [0.57, 0.54]], [[0.57, 0.54], [0.78, 0.8]]];
    c.lineCap = 'round';
    pts.slice(0, Math.ceil(pts.length * progress)).forEach(([a, b]) => {
      c.strokeStyle = '#4a2a10'; c.lineWidth = h * 0.065; c.beginPath(); c.moveTo(a[0] * w, a[1] * h); c.lineTo(b[0] * w, b[1] * h); c.stroke();
      c.strokeStyle = 'rgba(255,220,170,0.5)'; c.lineWidth = h * 0.016; c.beginPath(); c.moveTo(a[0] * w + 6, a[1] * h + 5); c.lineTo(b[0] * w + 6, b[1] * h + 5); c.stroke();
    });
  };
}

// the old photograph: grandpa in the doorway holding dad as a baby
export function photoDraw(c, w, h) {
  c.fillStyle = '#f3ead6'; c.fillRect(0, 0, w, h);
  const m = w * 0.06, W = w - m * 2, H = h - m * 2.6;
  c.save(); c.beginPath(); c.rect(m, m, W, H); c.clip(); c.translate(m, m);
  c.fillStyle = '#b79a72'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(70,45,22,0.55)'; c.lineWidth = 3;
  for (let x = 0; x < W; x += W / 14) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  c.fillStyle = '#3b2817'; c.fillRect(W * 0.24, H * 0.1, W * 0.52, H * 0.9);
  c.fillStyle = '#e4d3ae'; c.fillRect(W * 0.37, H * 0.46, W * 0.28, H * 0.34);
  c.fillStyle = '#6a4c2f'; c.fillRect(W * 0.39, H * 0.79, W * 0.09, H * 0.2); c.fillRect(W * 0.53, H * 0.79, W * 0.09, H * 0.2);
  c.fillStyle = '#9a7350'; c.beginPath(); c.arc(W * 0.51, H * 0.34, W * 0.1, 0, 7); c.fill();
  c.fillStyle = '#5a3f26'; c.fillRect(W * 0.36, H * 0.24, W * 0.3, H * 0.045); c.fillRect(W * 0.43, H * 0.17, W * 0.16, H * 0.09);
  c.fillStyle = '#e6e0d2'; c.fillRect(W * 0.46, H * 0.385, W * 0.1, H * 0.022);
  c.fillStyle = '#fff7e4'; c.beginPath(); c.ellipse(W * 0.57, H * 0.6, W * 0.11, H * 0.075, -0.5, 0, 7); c.fill();
  c.fillStyle = '#a87d58'; c.beginPath(); c.arc(W * 0.63, H * 0.54, W * 0.055, 0, 7); c.fill();
  c.fillStyle = '#9a7350'; c.beginPath(); c.ellipse(W * 0.55, H * 0.66, W * 0.13, H * 0.028, -0.3, 0, 7); c.fill();
  c.restore();
}
export function makePhoto(parent) {
  const g = group(parent);
  mesh(rbox(0.17, 0.21, 0.006, 0.002), M('#f3ead6'), g);
  plane(0.165, 0.205, photoDraw, g, [0, 0, 0.004]);
  return { g };
}

export function makeBirdhouse(parent) {
  const g = group(parent);
  const a = wood2(), b = darkWood();
  mesh(box(0.3, 0.02, 0.2), a, g, [0, 0.01, 0]);
  mesh(box(0.3, 0.24, 0.015), a, g, [0, 0.13, -0.092]);
  for (const s of [-1, 1]) mesh(box(0.015, 0.24, 0.2), a, g, [s * 0.142, 0.13, 0]);
  mesh(box(0.27, 0.24, 0.015), a, g, [0, 0.13, 0.092]);
  for (const s of [-1, 1]) { // two doors
    mesh(rbox(0.07, 0.11, 0.008, 0.003), M('#3a2416'), g, [s * 0.065, 0.085, 0.102]);
    mesh(sph(0.007, 8), gold(), g, [s * 0.065 - s * 0.022, 0.085, 0.108]);
    mesh(cyl(0.004, 0.004, 0.05, 8), b, g, [s * 0.065, 0.026, 0.12], { rot: [Math.PI / 2, 0, 0] });
  }
  for (const [x, y] of [[-0.125, 0.23], [0.125, 0.23], [-0.125, 0.03], [0.125, 0.03]]) mesh(sph(0.006, 8), steel(), g, [x, y, 0.101]);
  const roof = group(g, [0, 0.25, 0]);
  for (const s of [-1, 1]) mesh(rbox(0.21, 0.018, 0.25, 0.004), M('#a5452f'), roof, [s * 0.082, 0.052, 0], { rot: [0, 0, -s * 0.6] });
  for (const z of [-0.092, 0.092]) mesh(new THREE.ExtrudeGeometry(new THREE.Shape([V(-0.14, 0), V(0.14, 0), V(0, 0.095)].map((v) => new THREE.Vector2(v.x, v.y))), { depth: 0.012, bevelEnabled: false }), a, roof, [0, 0, z - 0.006]);
  roof.visible = false;
  return { g, roof, reset: () => { roof.visible = false; roof.position.set(0, 0.25, 0); } };
}

// The workshop. Front faces +z; 4.2 wide, 3.2 deep, sitting on big beams. The bench is built in.
export function makeCabin(parent) {
  const g = group(parent);
  const plank = canvasTex(512, 256, (c) => {
    const r = rng(5);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = ['#a9703e', '#b87f49', '#9d6636', '#b07744'][i % 4]; c.fillRect(0, i * 32, 512, 32);
      c.fillStyle = 'rgba(50,25,8,0.55)'; c.fillRect(0, i * 32, 512, 2);
      c.fillRect(r() * 500, i * 32, 2, 32);
      c.strokeStyle = 'rgba(70,35,10,0.25)'; for (let k = 0; k < 6; k++) { c.beginPath(); const y = i * 32 + r() * 30; c.moveTo(0, y); c.lineTo(512, y + r() * 6 - 3); c.stroke(); }
    }
  }, [1, 1]);
  const wall = M('#ffffff', { map: plank, roughness: 0.85 });
  const trim = M('#f1e6cc'), roofM = M('#8e3f2c', { roughness: 0.9 }), beam = darkWood();
  for (const z of [-1.35, 0, 1.35]) mesh(rbox(4.75, 0.24, 0.26, 0.03), beam, g, [0, 0.12, z]);
  mesh(box(4.2, 0.1, 3.2), M('#8a5a34'), g, [0, 0.29, 0]);
  const W = (w, h, d, x, y, z) => mesh(box(w, h, d), wall, g, [x, y, z]);
  W(4.2, 2.1, 0.1, 0, 1.39, -1.55);
  for (const s of [-1, 1]) W(0.1, 2.1, 3.0, s * 2.05, 1.39, 0);
  W(1.55, 2.1, 0.1, -1.325, 1.39, 1.55); W(1.55, 2.1, 0.1, 1.325, 1.39, 1.55); W(1.1, 0.35, 0.1, 0, 2.265, 1.55);
  for (const x of [-2.08, 2.08]) for (const z of [-1.58, 1.58]) mesh(rbox(0.12, 2.15, 0.12, 0.02), trim, g, [x, 1.4, z]);
  const gable = new THREE.Shape([new THREE.Vector2(-2.1, 0), new THREE.Vector2(2.1, 0), new THREE.Vector2(0, 0.9)]);
  for (const z of [-1.6, 1.5]) mesh(new THREE.ExtrudeGeometry(gable, { depth: 0.1, bevelEnabled: false }), wall, g, [0, 2.44, z]);
  const roof = group(g);
  const ang = Math.atan2(0.9, 2.1), len = Math.hypot(2.1, 0.9) + 0.3;
  for (const s of [-1, 1]) {
    const slope = group(roof, [s * 1.1, 2.93, 0]);
    slope.rotation.z = -s * ang;
    mesh(box(len, 0.09, 3.55), roofM, slope);
    for (let i = 0; i < 9; i++) mesh(box(0.05, 0.05, 3.56), M(i % 2 ? '#7a3424' : '#a9533a'), slope, [-len / 2 + 0.14 + i * (len / 9), 0.055, 0]);
  }
  mesh(cyl(0.11, 0.11, 0.6, 16), M('#4b4e55', { metalness: 0.6 }), roof, [1.2, 3.1, -0.7]);
  // windows: front two, side one each
  const win = (x, y, z, ry) => {
    const f = group(g, [x, y, z]); f.rotation.y = ry;
    mesh(box(0.72, 0.7, 0.03), M('#ffd38a', { emissive: '#b97526', roughness: 0.2 }), f);
    for (const [w, h, a, b] of [[0.84, 0.08, 0, 0.36], [0.84, 0.09, 0, -0.36], [0.08, 0.72, -0.38, 0], [0.08, 0.72, 0.38, 0], [0.04, 0.72, 0, 0], [0.72, 0.04, 0, 0]]) mesh(box(w, h, 0.07), trim, f, [a, b, 0.02]);
  };
  win(-1.33, 1.5, 1.61, 0); win(1.33, 1.5, 1.61, 0); win(-2.11, 1.5, 0, -Math.PI / 2); win(2.11, 1.5, 0, Math.PI / 2);
  // door (hinge on the left) and the old sign above it
  const door = group(g, [-0.53, 0.34, 1.6]);
  mesh(rbox(1.06, 1.74, 0.07, 0.012), M('#2f6f6c'), door, [0.53, 0.87, 0]);
  for (const x of [0.3, 0.76]) for (const y of [0.45, 1.25]) mesh(rbox(0.3, 0.62, 0.02, 0.008), M('#3d8581'), door, [x, y, 0.042]);
  mesh(sph(0.045, 16), gold(), door, [0.93, 0.85, 0.08]);
  const signG = group(g, [0, 2.3, 1.66]);
  mesh(rbox(1.5, 0.44, 0.06, 0.02), darkWood(), signG);
  plane(1.38, 0.34, (c, w, h) => { c.fillStyle = '#f1e6cc'; c.fillRect(0, 0, w, h); chairMark(c, w / 2, h / 2, h / 165); c.strokeStyle = '#a8502c'; c.lineWidth = 8; for (const x of [0.2, 0.8]) { c.beginPath(); c.arc(w * x, h / 2, h * 0.16, 0, 7); c.stroke(); } }, signG, [0, 0, 0.034]);
  mesh(rbox(1.3, 0.14, 0.5, 0.02), M('#9a9086'), g, [0, 0.07, 1.95]);
  // inside: the built-in bench, birdhouse, photograph, tools
  const inside = group(g);
  mesh(box(3.6, 0.1, 0.7), wood2(), inside, [0, 1.12, -1.15]);
  for (const x of [-1.65, -0.55, 0.55, 1.65]) mesh(box(0.14, 0.8, 0.14), beam, inside, [x, 0.72, -0.9]);
  plane(0.36, 0.2, initialsDraw(1), inside, [-0.85, 1.12, -0.797]);
  const bird = makeBirdhouse(inside);
  bird.g.position.set(0.95, 1.6, -1.38);
  mesh(box(0.5, 0.03, 0.22), beam, inside, [0.95, 1.585, -1.39]);
  const photo = makePhoto(inside);
  photo.g.position.set(-0.7, 1.78, -1.48); photo.g.scale.setScalar(1.6);
  for (let i = 0; i < 5; i++) mesh(box(0.05, 0.34, 0.04), i % 2 ? steel() : M('#c9412f'), inside, [-0.2 + i * 0.13, 1.8, -1.47]);
  const lamp = glow('#ffcf80', 2.0, 0.4, inside, [0, 1.9, -0.5]);
  const reset = () => { door.rotation.y = 0; photo.g.visible = true; bird.g.visible = true; roof.visible = true; roof.position.set(0, 0, 0); lamp.material.opacity = 0.4; };
  return { g, door, inside, bird, photo, roof, lamp, reset };
}

export function makeBoat(parent) {
  const g = group(parent);
  const hull = M('#2f6f8c', { roughness: 0.4, side: THREE.DoubleSide }), rim = M('#f1e6cc'), inner = wood2();
  const geo = new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    p.setXYZ(i, x * 2.0, y * 0.62, z * 0.95 * (x > 0 ? 1 - Math.pow(x, 4) * 0.75 : 1 - Math.pow(-x, 8) * 0.35));
  }
  geo.computeVertexNormals();
  mesh(geo, hull, g, [0, 0.55, 0]);
  const edge = [];
  for (let i = 0; i <= 64; i++) { const a = (i / 64) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a); edge.push(V(x * 2.0, 0.55, z * 0.95 * (x > 0 ? 1 - Math.pow(x, 4) * 0.75 : 1 - Math.pow(-x, 8) * 0.35))); }
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge, true), 96, 0.055, 8, true), rim, g);
  mesh(box(2.7, 0.04, 0.9), inner, g, [-0.15, 0.12, 0]);
  for (const x of [-1.15, -0.1, 0.9]) mesh(rbox(0.3, 0.07, x > 0.5 ? 1.35 : 1.7, 0.02), inner, g, [x, 0.42, 0]);
  const motor = group(g, [-2.05, 0.5, 0]);
  mesh(rbox(0.3, 0.34, 0.28, 0.09), M('#c9412f', { roughness: 0.3, metalness: 0.3 }), motor, [-0.06, 0.2, 0]);
  strut([0, 0.05, 0], [-0.14, -0.55, 0], 0.04, steel(), motor);
  for (let i = 0; i < 3; i++) mesh(rbox(0.02, 0.16, 0.06, 0.008), steel(), motor, [-0.15, -0.55 + Math.cos(i * 2.1) * 0.08, Math.sin(i * 2.1) * 0.08], { rot: [i * 2.1, 0, 0] });
  strut([0.02, 0.33, 0], [0.5, 0.42, 0.14], 0.022, M('#232022'), motor);
  for (const s of [-1, 1]) mesh(torus(0.16, 0.05), M('#e8563f'), g, [0.3, 0.36, s * 0.97]);
  return { g, motor, reset: () => motor.position.set(-2.05, motor.position.y, motor.position.z) };
}

export function makeContainer(parent) {
  const g = group(parent);
  const paint = M('#b4632f', { roughness: 0.55, metalness: 0.35 }), edge = M('#8a4a22', { metalness: 0.4 });
  mesh(box(3.6, 2.1, 1.5), paint, g, [0, 1.11, 0]);
  for (let i = 0; i < 19; i++) for (const s of [-1, 1]) mesh(box(0.08, 1.95, 0.04), edge, g, [-1.71 + i * 0.19, 1.11, s * 0.765]);
  for (const y of [0.06, 2.18]) for (const z of [-0.76, 0.76]) mesh(box(3.68, 0.12, 0.08), edge, g, [0, y, z]);
  for (const x of [-1.8, 1.8]) for (const z of [-0.76, 0.76]) mesh(box(0.12, 2.2, 0.12), edge, g, [x, 1.11, z]);
  const doors = [-1, 1].map((s) => {
    const d = group(g, [1.82, 0.1, s * 0.74]);
    mesh(box(0.06, 2.02, 0.72), M('#c4733c', { metalness: 0.35, roughness: 0.55 }), d, [0, 1.01, -s * 0.37]);
    for (const z of [0.18, 0.56]) strut([0.05, 0.08, -s * z], [0.05, 1.94, -s * z], 0.022, steel(), d);
    d.userData.s = s;
    return d;
  });
  return { g, doors, reset: () => doors.forEach((d) => (d.rotation.y = 0)) };
}

export function makePiano(parent) {
  const g = group(parent);
  const black = M('#17141a', { roughness: 0.18, metalness: 0.3 });
  const s = new THREE.Shape();
  s.moveTo(-0.75, 0); s.lineTo(0.75, 0); s.lineTo(0.75, -0.55); s.bezierCurveTo(0.72, -1.05, 0.2, -0.9, 0.05, -1.35); s.bezierCurveTo(-0.15, -1.95, -0.75, -1.75, -0.75, -1.2); s.closePath();
  const body = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 });
  mesh(body, black, g, [0, 0.74, 0], { rot: [Math.PI / 2, 0, 0] });
  const lidG = group(g, [-0.77, 1.08, 0]);
  mesh(new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false }), black, lidG, [0.77, 0, 0], { rot: [Math.PI / 2, 0, 0] });
  lidG.rotation.z = 0.55;
  strut([0.55, 1.05, -0.5], [0.3, 1.78, -0.5], 0.014, gold(), g);
  mesh(box(1.5, 0.08, 0.3), black, g, [0, 0.7, 0.14]);
  const keys = [];
  for (let i = 0; i < 30; i++) keys.push(mesh(box(0.044, 0.03, 0.2), M('#f7f3e8', { roughness: 0.25 }), g, [-0.69 + i * 0.0475, 0.755, 0.17]));
  for (let i = 0; i < 29; i++) if (![2, 6].includes(i % 7)) mesh(box(0.026, 0.03, 0.12), black, g, [-0.666 + i * 0.0475, 0.78, 0.13]);
  for (const [x, z] of [[-0.66, -0.12], [0.66, -0.12], [-0.3, -1.45]]) { mesh(cyl(0.065, 0.04, 0.62, 16), black, g, [x, 0.34, z]); mesh(sph(0.045, 12), gold(), g, [x, 0.04, z]); }
  strut([0, 0.5, -0.12], [0, 0.08, -0.12], 0.035, black, g);
  for (let i = -1; i <= 1; i++) mesh(rbox(0.035, 0.02, 0.1, 0.008), gold(), g, [i * 0.06, 0.08, -0.08]);
  return { g, keys, reset: () => keys.forEach((k) => (k.position.y = 0.755)) };
}

export function makeDino(parent) {
  const g = group(parent);
  const skin = M('#5f8f4a', { roughness: 0.75 }), belly = M('#d9c98a'), dark = M('#3f6a34'), tooth = M('#fbf6e6', { roughness: 0.3 }), mouth = M('#8f2f35');
  const limb = (pts, radii, m = skin) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = V(...pts[i]), b = V(...pts[i + 1]), d = b.clone().sub(a);
      const c = mesh(cyl(radii[i + 1], radii[i], d.length(), 24, true), m, g);
      c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    }
    pts.forEach((p, i) => mesh(sph(radii[i], 24), m, g, p));
  };
  limb([[-3.2, 1.2, 0], [-2.2, 1.6, 0], [-1.2, 2.0, 0], [0, 2.4, 0], [0.7, 3.0, 0], [1.1, 3.8, 0]], [0.04, 0.2, 0.45, 0.8, 0.55, 0.36]);
  mesh(sph(0.62, 32), belly, g, [0.28, 2.18, 0], { scale: [1, 1.05, 0.95] });
  for (const s of [-1, 1]) {
    limb([[-0.15, 2.2, s * 0.55], [0.3, 1.25, s * 0.72], [-0.15, 0.55, s * 0.7], [0.15, 0.12, s * 0.7]], [0.45, 0.26, 0.15, 0.13]);
    mesh(rbox(0.65, 0.2, 0.34, 0.09), skin, g, [0.35, 0.1, s * 0.7]);
    for (let i = -1; i <= 1; i++) mesh(cyl(0.001, 0.05, 0.16, 10), tooth, g, [0.72, 0.06, s * 0.7 + i * 0.1], { rot: [0, 0, -1.7] });
    limb([[0.6, 2.75, s * 0.5], [1.05, 2.4, s * 0.62], [1.45, 2.55, s * 0.6]], [0.17, 0.1, 0.07]);
  }
  // head
  mesh(rbox(1.25, 0.6, 0.72, 0.24), skin, g, [1.55, 4.1, 0]);
  mesh(sph(0.42, 32), skin, g, [1.1, 4.05, 0]);
  const jaw = group(g, [1.15, 3.82, 0]);
  mesh(rbox(1.0, 0.22, 0.58, 0.1), skin, jaw, [0.48, -0.12, 0]);
  mesh(box(0.9, 0.04, 0.5), mouth, jaw, [0.5, 0.0, 0]);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) {
    mesh(cyl(0.001, 0.045, 0.17 + (i % 2) * 0.05, 10), tooth, g, [1.35 + i * 0.11, 3.74, s * 0.28], { rot: [Math.PI, 0, 0] });
    mesh(cyl(0.001, 0.038, 0.13, 10), tooth, jaw, [0.22 + i * 0.1, 0.07, s * 0.24]);
  }
  for (const s of [-1, 1]) {
    mesh(sph(0.1, 20), M('#f4c430', { emissive: '#553300' }), g, [1.6, 4.32, s * 0.33]);
    mesh(sph(0.045, 12), basic('#140c08'), g, [1.65, 4.33, s * 0.42]);
    mesh(cap(0.06, 0.2), dark, g, [1.55, 4.46, s * 0.34], { rot: [0, 0, 1.4] });
    mesh(sph(0.045, 10), basic('#1f2a16'), g, [2.14, 4.22, s * 0.16]);
  }
  for (let i = 0; i < 16; i++) { const x = -2.4 + i * 0.22, y = i < 11 ? 1.72 + i * 0.13 + (i > 7 ? (i - 7) * 0.08 : 0) : 3.3 + (i - 11) * 0.22; mesh(cyl(0.001, 0.1, 0.22, 10), M('#c9712f'), g, [i < 11 ? x : -0.1 + (i - 11) * 0.18, y + (i < 11 ? i * 0.02 : 0.05), 0]); }
  mesh(rbox(1.6, 0.09, 1.9, 0.04), darkWood(), g, [0.2, -0.02, 0]);
  return { g, jaw, reset: () => (jaw.rotation.z = -0.25) };
}

export function makeCabinet(parent) {
  const g = group(parent);
  const paint = M('#6f8890', { roughness: 0.4, metalness: 0.5 });
  mesh(rbox(1.2, 2.0, 0.62, 0.03), paint, g, [0, 1.04, 0]);
  for (const s of [-1, 1]) {
    mesh(rbox(0.57, 1.86, 0.03, 0.012), M('#7e98a0', { metalness: 0.5, roughness: 0.4 }), g, [s * 0.295, 1.05, 0.32]);
    mesh(rbox(0.035, 0.22, 0.04, 0.012), steel(), g, [s * 0.07, 1.1, 0.35]);
    for (let i = 0; i < 4; i++) mesh(box(0.3, 0.022, 0.01), M('#4c6068'), g, [s * 0.3, 1.75 - i * 0.07, 0.34]);
    mesh(box(0.1, 0.08, 0.1), M('#2b2524'), g, [s * 0.5, 0.02, 0.2]);
  }
  mesh(box(0.2, 0.12, 0.01), M('#f4c430'), g, [0.3, 0.6, 0.34]);
  return { g };
}
export function makeWrench(parent) {
  const g = group(parent);
  const m = steel();
  mesh(rbox(0.3, 0.012, 0.045, 0.005), m, g);
  for (const s of [-1, 1]) mesh(torus(0.038, 0.014, Math.PI * (s > 0 ? 1.5 : 2), 24), m, g, [s * 0.175, 0, 0], { rot: [Math.PI / 2, 0, s > 0 ? Math.PI / 4 : 0] });
  return { g };
}
export function makeWasher(parent) {
  const g = group(parent);
  mesh(rbox(0.8, 0.95, 0.7, 0.05), M('#eef1ee', { roughness: 0.25 }), g, [0, 0.5, 0]);
  mesh(rbox(0.76, 0.15, 0.04, 0.02), M('#c9d4d8'), g, [0, 0.89, 0.35]);
  mesh(cyl(0.05, 0.05, 0.05, 24), steel(), g, [-0.22, 0.89, 0.38], { rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 3; i++) mesh(sph(0.02, 10), M(['#3bbf6a', '#f4b731', '#c9412f'][i], { emissive: '#222' }), g, [0.1 + i * 0.09, 0.89, 0.375]);
  mesh(torus(0.23, 0.045), steel(), g, [0, 0.46, 0.355]);
  const drum = mesh(new THREE.CircleGeometry(0.21, 48), M('#20343f', { roughness: 0.08, metalness: 0.5 }), g, [0, 0.46, 0.356], { cast: false });
  return { g, drum };
}
export function makeMirror(parent) {
  const g = group(parent);
  mesh(rbox(1.0, 1.55, 0.07, 0.03), gold(), g, [0, 0.8, 0]);
  mesh(box(0.84, 1.39, 0.02), M('#bcd8e4', { metalness: 0.9, roughness: 0.08 }), g, [0, 0.8, 0.03]);
  for (const [x, w] of [[-0.18, 0.08], [0.05, 0.14]]) mesh(box(w, 1.2, 0.004), basic('#ffffff', { transparent: true, opacity: 0.22 }), g, [x, 0.8, 0.043], { rot: [0, 0, -0.35], cast: false });
  for (const x of [-0.5, 0.5]) for (const y of [0.03, 1.57]) mesh(sph(0.055, 16), gold(), g, [x, y, 0.02]);
  const cracks = group(g, [0.05, 0.85, 0.052]);
  const r = rng(33);
  for (let i = 0; i < 11; i++) {
    let a = (i / 11) * 6.283 + r() * 0.3, p = [0, 0, 0];
    for (let k = 0; k < 3; k++) { a += (r() - 0.5) * 0.7; const q = [clamp(p[0] + Math.cos(a) * 0.17, -0.45, 0.35), clamp(p[1] + Math.sin(a) * 0.2, -0.66, 0.66), 0]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.02) strut(p, q, 0.004, basic('#f7fbff'), cracks); p = q; }
  }
  cracks.visible = false;
  return { g, cracks, reset: () => (cracks.visible = false) };
}
export function makeMoto(parent) {
  const g = group(parent);
  const red = M('#c9412f', { roughness: 0.25, metalness: 0.4 }), black = M('#1d1b1c', { roughness: 0.85 });
  const wheels = [-0.68, 0.68].map((x) => {
    const w = group(g, [x, 0.33, 0]);
    mesh(torus(0.26, 0.08, Math.PI * 2, 48), black, w);
    mesh(cyl(0.18, 0.18, 0.06, 32), steel(), w, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 6; i++) mesh(box(0.035, 0.34, 0.075), black, w, [0, 0, 0], { rot: [0, 0, (i / 6) * Math.PI] });
    mesh(sph(0.06, 16), steel(), w, [0, 0, 0]);
    mesh(torus(0.38, 0.035, Math.PI * 0.6, 24), red, g, [x, 0.33, 0], { rot: [0, 0, Math.PI * 0.2] });
    return w;
  });
  mesh(rbox(0.62, 0.34, 0.3, 0.14), red, g, [0.14, 0.82, 0]);
  mesh(rbox(0.6, 0.11, 0.26, 0.05), black, g, [-0.35, 0.8, 0]);
  mesh(rbox(0.34, 0.2, 0.2, 0.08), red, g, [-0.66, 0.78, 0]);
  mesh(rbox(0.44, 0.3, 0.28, 0.05), M('#8d9097', { metalness: 0.8, roughness: 0.35 }), g, [0.02, 0.5, 0]);
  for (let i = 0; i < 5; i++) mesh(box(0.34, 0.018, 0.32), steel(), g, [0.04, 0.4 + i * 0.05, 0]);
  for (const s of [-1, 1]) { strut([0.68, 0.33, s * 0.1], [0.45, 0.98, s * 0.09], 0.028, steel(), g); strut([-0.68, 0.33, s * 0.1], [-0.1, 0.5, s * 0.1], 0.03, black, g); strut([0.43, 1.03, s * 0.08], [0.33, 1.07, s * 0.3], 0.018, steel(), g); strut([0.33, 1.07, s * 0.24], [0.31, 1.08, s * 0.34], 0.032, black, g); }
  strut([-0.05, 0.34, 0.2], [-0.85, 0.4, 0.2], 0.05, steel(), g);
  mesh(sph(0.11, 24), steel(), g, [0.55, 0.95, 0], { scale: [0.8, 1, 1] });
  mesh(sph(0.08, 20), M('#fff6d8', { emissive: '#776622' }), g, [0.62, 0.95, 0], { scale: [0.6, 1, 1] });
  return { g, wheels, reset: () => wheels.forEach((w) => (w.rotation.z = 0)) };
}
export function makeCake(parent) {
  const g = group(parent);
  const tiers = [];
  let y = 0.06;
  mesh(cyl(0.56, 0.56, 0.05, 48), gold(), g, [0, 0.03, 0]);
  [[0.5, 0.26], [0.4, 0.24], [0.31, 0.22], [0.23, 0.2], [0.15, 0.18]].forEach(([r, h], i) => {
    const t = group(g, [0, y, 0]);
    mesh(cyl(r, r, h, 48), M('#fbeedb', { roughness: 0.6 }), t, [0, h / 2, 0]);
    mesh(torus(r - 0.012, 0.03), M('#f4a6c0'), t, [0, h, 0], { rot: [Math.PI / 2, 0, 0] });
    for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283; mesh(sph(0.026, 12), M(i % 2 ? '#f4a6c0' : '#fff8ee'), t, [Math.cos(a) * r, 0.04, Math.sin(a) * r]); mesh(cap(0.014, 0.05 + (k % 3) * 0.025, 8), M('#f4a6c0'), t, [Math.cos(a + 0.2) * r, h - 0.05, Math.sin(a + 0.2) * r]); }
    tiers.push(t); y += h;
  });
  const top = group(g, [0, y, 0]);
  for (const s of [-1, 1]) mesh(sph(0.045, 16), M('#d8392c', { roughness: 0.3 }), top, [s * 0.03, 0.06, 0]);
  mesh(cyl(0.001, 0.07, 0.1, 16), M('#d8392c', { roughness: 0.3 }), top, [0, 0.02, 0], { rot: [Math.PI, 0, 0] });
  tiers.push(top);
  return { g, tiers };
}
export function makeSplat(parent) {
  const g = group(parent);
  const r = rng(91);
  const cream = M('#fbeedb', { roughness: 0.5 }), pink = M('#f4a6c0', { roughness: 0.5 });
  for (let i = 0; i < 70; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 1.2; mesh(sph(0.09 + r() * 0.2 * (1 - d / 1.5), 20), i % 4 ? cream : pink, g, [Math.cos(a) * d, 0.02 + (1.2 - d) * r() * 0.3, Math.sin(a) * d * 0.8], { scale: [1.2, 0.55, 1.2] }); }
  for (let i = 0; i < 8; i++) mesh(sph(0.045, 16), M('#d8392c'), g, [(r() - 0.5) * 1.4, 0.2 + r() * 0.2, (r() - 0.5)]);
  return { g };
}
export function makeTote(parent) {
  const g = group(parent);
  const canvas = M('#d8c29a', { roughness: 1, side: THREE.DoubleSide });
  const body = group(g);
  mesh(cyl(0.2, 0.16, 0.34, 32, true), canvas, body, [0, 0.17, 0], { scale: [1, 1, 0.55] });
  mesh(cyl(0.16, 0.16, 0.012, 32), canvas, body, [0, 0.006, 0], { scale: [1, 1, 0.55] });
  for (const z of [-0.1, 0.1]) mesh(torus(0.11, 0.012, Math.PI, 24), M('#8a5a34'), body, [0, 0.33, z]);
  plane(0.18, 0.18, (c, w, h) => { c.clearRect(0, 0, w, h); chairMark(c, w / 2, h / 2, h / 190); }, body, [0, 0.16, 0.103], { alpha: true });
  return { g, body, reset: () => { body.scale.set(1, 1, 1); body.rotation.set(0, 0, 0); } };
}
export function makeBox(parent) {
  const g = group(parent);
  const card = M('#c39a66', { roughness: 0.95 });
  mesh(box(0.24, 0.012, 0.18), card, g, [0, 0.006, 0]);
  for (const s of [-1, 1]) { mesh(box(0.012, 0.12, 0.18), card, g, [s * 0.114, 0.066, 0]); mesh(box(0.24, 0.12, 0.012), card, g, [0, 0.066, s * 0.084]); }
  const lid = group(g, [0, 0.128, -0.09]);
  mesh(box(0.25, 0.012, 0.19), M('#d3ab76'), lid, [0, 0, 0.095]);
  mesh(box(0.05, 0.004, 0.192), M('#e8d9a8'), lid, [0, 0.008, 0.095]);
  return { g, lid, reset: () => (lid.rotation.x = 0) };
}
export function makePhone(parent, draw) {
  const g = group(parent);
  mesh(rbox(0.09, 0.17, 0.012, 0.006), M('#17141a', { roughness: 0.25 }), g);
  const screen = plane(0.078, 0.148, draw || ((c, w, h) => { c.fillStyle = '#163a44'; c.fillRect(0, 0, w, h); c.fillStyle = '#3bbf6a'; c.beginPath(); c.arc(w / 2, h * 0.75, w * 0.14, 0, 7); c.fill(); c.fillStyle = '#e9f3f0'; c.beginPath(); c.arc(w / 2, h * 0.3, w * 0.2, 0, 7); c.fill(); c.fillRect(w * 0.22, h * 0.45, w * 0.56, h * 0.1); }), g, [0, 0, 0.0075], { lit: false });
  return { g, screen };
}
export function makePad(parent) {
  const g = group(parent);
  mesh(rbox(0.16, 0.016, 0.22, 0.004), M('#fbf5e6'), g, [0, 0.008, 0]);
  for (let i = 0; i < 6; i++) mesh(box(0.12, 0.001, 0.004), basic('#7a94b0'), g, [0, 0.0172, -0.07 + i * 0.03]);
  mesh(box(0.165, 0.02, 0.025), M('#c9412f'), g, [0, 0.01, -0.1]);
  mesh(cyl(0.008, 0.008, 0.19, 10), M('#f4c430'), g, [0.11, 0.012, 0], { rot: [Math.PI / 2, 0, 0.1] });
  return { g };
}
export function makeWatch(parent) {
  const g = group(parent);
  mesh(cyl(0.055, 0.055, 0.02, 48), gold(), g, [0, 0.012, 0]);
  mesh(new THREE.CircleGeometry(0.047, 48), M('#fbf5e6'), g, [0, 0.023, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; mesh(box(0.003, 0.001, 0.009), basic('#2b2524'), g, [Math.sin(a) * 0.039, 0.024, Math.cos(a) * 0.039], { rot: [0, a, 0] }); }
  const hand = group(g, [0, 0.026, 0]);
  mesh(box(0.0035, 0.001, 0.036), basic('#c22a24'), hand, [0, 0, -0.016]);
  mesh(box(0.004, 0.001, 0.026), basic('#2b2524'), g, [0.011, 0.025, 0], { rot: [0, Math.PI / 2, 0] });
  for (const s of [-1, 1]) mesh(rbox(0.05, 0.008, 0.09, 0.003), M('#2b2120'), g, [0, 0.006, s * 0.09]);
  return { g, hand, reset: () => (hand.rotation.y = 0) };
}
export function makeChair(parent) {
  const g = group(parent);
  const a = wood(), b = darkWood();
  mesh(rbox(0.46, 0.06, 0.44, 0.02), a, g, [0, 0.47, 0]);
  for (const x of [-0.19, 0.19]) { strut([x, 0.46, 0.17], [x * 1.08, 0, 0.2], 0.026, b, g); strut([x, 0.46, -0.18], [x * 1.08, 0, -0.22], 0.026, b, g); strut([x, 0.47, -0.18], [x, 1.02, -0.24], 0.026, b, g); }
  for (const y of [0.74, 0.96]) mesh(rbox(0.4, 0.09, 0.03, 0.01), a, g, [0, y, -0.215 - (y - 0.74) * 0.09]);
  return { g };
}
export function makeHammer(parent) {
  const g = group(parent);
  strut([0, -0.02, 0], [0, 0.24, 0], 0.016, wood2(), g);
  mesh(rbox(0.13, 0.05, 0.05, 0.012), M('#54585f', { metalness: 0.7, roughness: 0.35 }), g, [0, 0.25, 0]);
  return { g };
}
export function makeCrate(parent) {
  const g = group(parent);
  const a = wood(), b = darkWood();
  mesh(box(0.6, 0.03, 0.4), a, g, [0, 0.02, 0]);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { mesh(box(0.6, 0.07, 0.025), a, g, [0, 0.08 + i * 0.09, s * 0.19]); mesh(box(0.025, 0.07, 0.4), a, g, [s * 0.29, 0.08 + i * 0.09, 0]); }
  for (let i = 0; i < 6; i++) strut([-0.22 + i * 0.09, 0.15, -0.06 + (i % 3) * 0.06], [-0.18 + i * 0.09, 0.45, -0.02 + (i % 2) * 0.05], 0.014, i % 2 ? steel() : b, g);
  return { g };
}
export function makeCoins(parent) {
  const g = group(parent);
  const r = rng(14);
  const coins = Array.from({ length: 26 }, () => ({ m: mesh(cyl(0.035, 0.035, 0.008, 24), gold(), g), x: (r() - 0.5) * 0.7, z: (r() - 0.5) * 0.3, d: r(), s: r() * 6 }));
  return { g, coins };
}
export function makeNotes(parent) {
  const g = group(parent);
  const r = rng(63);
  const items = [];
  for (let i = 0; i < 46; i++) {
    const n = group(g);
    mesh(box(0.2, 0.2, 0.006), M(['#ffe07a', '#8ff6c4', '#ffb3c7', '#a9d8ff', '#fbf5e6'][i % 5]), n);
    for (let k = 0; k < 3; k++) mesh(box(0.13 - k * 0.025, 0.012, 0.002), basic('#54463c'), n, [-0.005, 0.04 - k * 0.042, 0.005]);
    mesh(sph(0.012, 8), M('#c9412f'), n, [0, 0.083, 0.008]);
    items.push({ n, x: -1.15 + (i % 9) * 0.29 + (r() - 0.5) * 0.08, y: 2.2 - Math.floor(i / 9) * 0.26 + (r() - 0.5) * 0.08, a: (r() - 0.5) * 0.35, d: r() });
  }
  return { g, items };
}
export function makeTruck(parent, color = '#d9a02b') {
  const g = group(parent);
  const paint = M(color, { roughness: 0.4 }), black = M('#1d1b1c');
  mesh(rbox(3.0, 1.9, 1.95, 0.08), M('#e9e2d0'), g, [-0.7, 1.65, 0]);
  mesh(rbox(1.35, 1.35, 1.9, 0.25), paint, g, [1.55, 1.3, 0]);
  mesh(rbox(0.05, 0.6, 1.6, 0.02), M('#20343f', { roughness: 0.1, metalness: 0.5 }), g, [2.22, 1.6, 0]);
  mesh(box(4.4, 0.18, 1.5), black, g, [0, 0.55, 0]);
  for (const x of [-1.6, 1.55]) for (const s of [-1, 1]) { mesh(cyl(0.45, 0.45, 0.3, 32), black, g, [x, 0.45, s * 0.9], { rot: [Math.PI / 2, 0, 0] }); mesh(cyl(0.2, 0.2, 0.32, 24), steel(), g, [x, 0.45, s * 0.9], { rot: [Math.PI / 2, 0, 0] }); }
  for (const s of [-1, 1]) mesh(sph(0.09, 16), M('#fff6d8', { emissive: '#665522' }), g, [2.25, 0.95, s * 0.65]);
  return { g };
}
export function makeCrane(parent) {
  const g = group(parent);
  const y = M('#f4b731', { roughness: 0.45 }), black = M('#1d1b1c');
  mesh(rbox(2.6, 0.6, 1.4, 0.1), y, g, [0, 0.7, 0]);
  mesh(rbox(0.9, 0.9, 1.0, 0.15), y, g, [-0.5, 1.4, 0]);
  for (const x of [-0.9, 0.9]) for (const s of [-1, 1]) mesh(cyl(0.4, 0.4, 0.28, 24), black, g, [x, 0.4, s * 0.72], { rot: [Math.PI / 2, 0, 0] });
  strut([0.2, 1.1, 0], [2.6, 4.2, 0], 0.13, y, g);
  strut([2.6, 4.2, 0], [2.6, 2.6, 0], 0.012, black, g);
  mesh(torus(0.13, 0.035, Math.PI * 1.5), black, g, [2.6, 2.45, 0]);
  return { g };
}
export function makeSign(parent, draw, w = 1.0, h = 0.7) {
  const g = group(parent);
  for (const s of [-1, 1]) mesh(box(0.08, 1.3, 0.08), darkWood(), g, [s * (w / 2 - 0.12), 0.65, -0.05]);
  mesh(rbox(w, h, 0.07, 0.02), darkWood(), g, [0, 1.25, 0]);
  plane(w - 0.08, h - 0.08, draw, g, [0, 1.25, 0.04]);
  return { g };
}
export function makeMark(parent, w = 0.8, d = 0.6, color = '#f4c430') {
  const g = group(parent);
  const m = M(color, { emissive: color, emissiveIntensity: 0.25 });
  for (const s of [-1, 1]) for (const k of [-1, 1]) {
    mesh(box(Math.min(0.5, w * 0.3), 0.008, 0.06), m, g, [s * (w / 2 - Math.min(0.5, w * 0.3) / 2), 0.012, k * d / 2], { cast: false });
    mesh(box(0.06, 0.008, Math.min(0.5, d * 0.3)), m, g, [s * w / 2, 0.013, k * (d / 2 - Math.min(0.5, d * 0.3) / 2)], { cast: false });
  }
  return { g };
}
