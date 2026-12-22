// Dad's van, the household objects, the keys and the shrinking effect.
import { THREE, V, mat, basic, mesh, group, box, rbox, cyl, sph, cap, torus, strut, glow, canvasTex, rng, clamp, ease, lerp } from './kit';

function wheel(parent, pos, R, spokes = 5) {
  const g = group(parent, pos);
  const spin = group(g);
  const side = Math.sign(pos[2]) || 1;
  mesh(cyl(R, R, R * 0.62, 40), mat('#1d1b1c', { roughness: 0.9 }), spin, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
  mesh(torus(R * 0.86, R * 0.13), mat('#262324', { roughness: 0.95 }), spin, [0, 0, side * R * 0.27]);
  mesh(cyl(R * 0.62, R * 0.62, R * 0.66, 32), mat('#c9ccd2', { metalness: 0.75, roughness: 0.3 }), spin, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    mesh(sph(R * 0.14, 14), mat('#3a3b40', { metalness: 0.5 }), spin, [Math.cos(a) * R * 0.4, Math.sin(a) * R * 0.4, side * R * 0.32], { scale: [1, 1, 0.3] });
    mesh(box(R * 0.09, R * 0.46, R * 0.05), mat('#8d9097', { metalness: 0.7, roughness: 0.35 }), spin, [-Math.sin(a + 0.63) * R * 0.33, Math.cos(a + 0.63) * R * 0.33, side * R * 0.34], { rot: [0, 0, a + 0.63] });
  }
  mesh(sph(R * 0.17, 20), mat('#e8eaee', { metalness: 0.8, roughness: 0.2 }), spin, [0, 0, side * R * 0.33], { scale: [1, 1, 0.55] });
  return spin;
}

const shape = (pts) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));

// Faces +X (front). Side with the dent faces +Z. About 4.3 m long, ground at y = 0.
export function makeVan(parent) {
  const g = group(parent);
  const paint = mat('#2f8c8a', { roughness: 0.32, metalness: 0.15 });
  const cream = mat('#f1e6cc', { roughness: 0.35 });
  const chrome = mat('#d7dade', { metalness: 0.85, roughness: 0.22 });
  const rubber = mat('#232022', { roughness: 0.9 });
  const glass = mat('#20343f', { roughness: 0.08, metalness: 0.55 });
  const extrude = (pts, depth, m, bevel = 0.08) => {
    const geo = new THREE.ExtrudeGeometry(shape(pts), { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 5 });
    geo.translate(0, 0, -(depth - bevel * 2) / 2);
    return mesh(geo, m, g);
  };
  // lower body and upper cab
  extrude([[-2.15, 0.42], [2.12, 0.42], [2.2, 0.62], [2.17, 1.12], [1.62, 1.28], [-2.15, 1.28]], 1.86, paint, 0.1);
  extrude([[-2.13, 1.22], [1.68, 1.22], [1.02, 2.12], [0.72, 2.22], [-1.98, 2.22], [-2.13, 2.05]], 1.82, cream, 0.12);
  // windows both sides
  for (const s of [-1, 1]) {
    const win = (pts) => {
      const geo = new THREE.ShapeGeometry(shape(pts));
      const m = mesh(geo, glass, g, [0, 0, s * 0.916]);
      if (s < 0) m.material = mat('#20343f', { roughness: 0.08, metalness: 0.55, side: THREE.BackSide });
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        strut([p[0], p[1], s * 0.918], [q[0], q[1], s * 0.918], 0.022, rubber, g);
      });
    };
    win([[0.5, 1.4], [1.45, 1.4], [0.96, 2.06], [0.5, 2.06]]);
    win([[-0.55, 1.4], [0.36, 1.4], [0.36, 2.06], [-0.55, 2.06]]);
    win([[-1.9, 1.4], [-0.72, 1.4], [-0.72, 2.06], [-1.9, 2.06]]);
    // reflections
    for (const [x, w] of [[0.72, 0.09], [-0.3, 0.14], [-1.55, 0.14]]) {
      mesh(box(w, 0.66, 0.004), basic('#cfeaf2', { transparent: true, opacity: 0.16 }), g, [x, 1.73, s * 0.922], { rot: [0, 0, -0.45], cast: false });
    }
    // seats seen through the empty cab
    mesh(rbox(0.26, 0.36, 0.01, 0.005), mat('#4a3a34'), g, [0.66, 1.62, s * 0.919], { cast: false });
    mesh(rbox(0.16, 0.14, 0.012, 0.005), mat('#4a3a34'), g, [0.66, 1.87, s * 0.919], { cast: false });
    // belt line, door seams, handles, mirror
    mesh(rbox(4.2, 0.06, 0.03, 0.012), chrome, g, [-0.02, 1.27, s * 0.93]);
    for (const x of [-0.64, 0.44, 1.55]) mesh(box(0.014, 0.74, 0.008), rubber, g, [x, 0.9, s * 0.933], { cast: false });
    for (const x of [0.6, -0.46]) mesh(rbox(0.17, 0.045, 0.045, 0.02), chrome, g, [x, 1.14, s * 0.945]);
    strut([1.5, 1.38, s * 0.9], [1.66, 1.45, s * 1.1], 0.025, rubber, g);
    mesh(rbox(0.1, 0.26, 0.17, 0.045), paint, g, [1.68, 1.52, s * 1.14]);
    mesh(box(0.008, 0.2, 0.13), glass, g, [1.625, 1.52, s * 1.14]);
    // wheel arches and wheels
    for (const x of [-1.35, 1.38]) {
      mesh(new THREE.CircleGeometry(0.5, 32, 0, Math.PI), basic('#141213', { side: THREE.DoubleSide }), g, [x, 0.42, s * 0.934], { cast: false });
      mesh(torus(0.5, 0.05, Math.PI, 40), rubber, g, [x, 0.42, s * 0.935]);
    }
  }
  const wheels = [];
  for (const x of [-1.35, 1.38]) for (const s of [-1, 1]) wheels.push(wheel(g, [x, 0.41, s * 0.9], 0.41));
  // windshield and rear window
  const slope = Math.atan2(1.68 - 1.02, 0.9);
  mesh(rbox(0.02, 0.86, 1.56, 0.008), glass, g, [1.362, 1.71, 0], { rot: [0, 0, slope] });
  for (const z of [-0.35, 0.35]) strut([1.66, 1.3, z - 0.28], [1.45, 1.6, z + 0.2], 0.012, rubber, g);
  mesh(rbox(0.02, 0.55, 1.4, 0.008), glass, g, [-2.14, 1.72, 0]);
  // bumpers, lights, grille, plate
  for (const [x, s] of [[2.2, 1], [-2.19, -1]]) {
    mesh(rbox(0.17, 0.19, 1.9, 0.07), chrome, g, [x, 0.5, 0]);
    mesh(box(0.012, 0.13, 0.42), cream, g, [x + s * 0.088, 0.5, 0], { cast: false });
  }
  for (const s of [-1, 1]) {
    mesh(sph(0.13, 24), chrome, g, [2.16, 0.86, s * 0.66], { scale: [0.35, 1, 1] });
    mesh(sph(0.1, 24), mat('#fff6d8', { roughness: 0.05, metalness: 0.2, emissive: '#665522' }), g, [2.19, 0.86, s * 0.66], { scale: [0.4, 1, 1] });
    mesh(rbox(0.06, 0.09, 0.14, 0.02), mat('#f0a030'), g, [2.19, 0.66, s * 0.72]);
    mesh(rbox(0.05, 0.26, 0.12, 0.02), mat('#c22a24', { emissive: '#3a0500' }), g, [-2.16, 0.95, s * 0.76]);
  }
  for (let i = 0; i < 5; i++) mesh(rbox(0.03, 0.028, 0.72, 0.012), chrome, g, [2.19, 0.74 + i * 0.066, 0]);
  // roof rack with a ladder, planks and rope
  for (const x of [-1.55, -0.55, 0.45]) {
    mesh(rbox(0.06, 0.05, 1.72, 0.02), rubber, g, [x, 2.37, 0]);
    for (const s of [-1, 1]) mesh(box(0.05, 0.16, 0.05), rubber, g, [x, 2.29, s * 0.8]);
  }
  const wood = mat('#b98350', { roughness: 0.8 });
  for (const [z, len, y] of [[0.5, 2.7, 2.43], [0.3, 2.5, 2.43], [0.4, 2.6, 2.5]]) mesh(rbox(len, 0.065, 0.18, 0.015), wood, g, [-0.45, y, z]);
  for (const z of [-0.55, -0.22]) mesh(rbox(2.9, 0.05, 0.05, 0.015), chrome, g, [-0.5, 2.43, z]);
  for (let i = 0; i < 10; i++) mesh(box(0.04, 0.035, 0.33), chrome, g, [-1.8 + i * 0.29, 2.43, -0.385]);
  for (let i = 0; i < 4; i++) mesh(torus(0.17 - i * 0.012, 0.022), mat('#d8c089'), g, [0.45, 2.42 + i * 0.022, -0.02], { rot: [Math.PI / 2, 0, 0] });

  // the painted trade emblem: a chair, on the rear panel
  const emblem = canvasTex(256, 256, (c) => {
    c.fillStyle = '#f1e6cc'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill();
    c.strokeStyle = '#a8502c'; c.lineWidth = 9; c.beginPath(); c.arc(128, 128, 106, 0, 7); c.stroke();
    c.lineCap = 'round'; c.lineWidth = 18;
    c.beginPath(); c.moveTo(88, 62); c.lineTo(88, 196); c.moveTo(88, 136); c.lineTo(166, 136); c.lineTo(166, 196); c.moveTo(88, 76); c.lineTo(122, 76); c.moveTo(88, 104); c.lineTo(122, 104); c.moveTo(122, 70); c.lineTo(122, 136); c.stroke();
  });
  for (const s of [-1, 1]) {
    const m = mesh(new THREE.CircleGeometry(0.29, 48), mat('#ffffff', { map: emblem, roughness: 0.4 }), g, [-1.35, 1.0, s * 0.937], { cast: false });
    if (s < 0) m.rotation.y = Math.PI;
  }

  // The dent, pressed into the sliding door: a real displaced panel with scratches.
  const dent = group(g, [-0.1, 0.86, 0.931]);
  const geo = new THREE.PlaneGeometry(0.84, 0.66, 72, 56);
  const p = geo.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const d = Math.hypot(x / 0.25 + y * 1.2, y / 0.17);
    const k = Math.max(0, 1 - d * d / 2.2);
    const crease = Math.exp(-Math.pow((y + x * 0.28) / 0.018, 2)) * k;
    p.setZ(i, 0.006 - 0.02 * k * 0.3 + crease * 0.018);
    const lip = Math.exp(-Math.pow((d - 1.05) / 0.16, 2)) * clamp(-y * 9);
    const shade = 1 - 0.82 * Math.min(1, k * 1.5) * clamp(0.55 + y * 4) + 0.9 * k * clamp(-y * 7) + crease * 1.6 + lip * 0.9;
    const c = new THREE.Color('#2f8c8a').multiplyScalar(shade);
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  mesh(geo, mat('#ffffff', { vertexColors: true, roughness: 0.32, metalness: 0.15 }), dent, [0, 0, 0.004], { cast: false });
  for (const [a, b] of [[[-0.15, 0.03], [0.03, -0.012]], [[-0.07, 0.065], [0.09, 0.022]], [[0.0, -0.07], [0.12, -0.085]]]) strut([...a, 0.032], [...b, 0.032], 0.005, mat('#e9efe9', { metalness: 0.6 }), dent);

  return { g, wheels, dentAt: V(-0.1, 0.86, 0.95) };
}

export function makeFridge(parent) {
  const g = group(parent);
  const body = mat('#a9dcc9', { roughness: 0.3 });
  const chrome = mat('#dfe2e6', { metalness: 0.85, roughness: 0.2 });
  const inside = mat('#f4f6f2', { roughness: 0.5 });
  // hollow cabinet
  mesh(rbox(0.9, 1.92, 0.08, 0.035), body, g, [0, 1.0, -0.34]);
  for (const s of [-1, 1]) mesh(rbox(0.08, 1.92, 0.7, 0.035), body, g, [s * 0.41, 1.0, -0.02]);
  mesh(rbox(0.9, 0.12, 0.72, 0.05), body, g, [0, 1.92, -0.02]);
  mesh(rbox(0.9, 0.14, 0.72, 0.05), body, g, [0, 0.11, -0.02]);
  mesh(box(0.76, 1.72, 0.02), inside, g, [0, 1.02, -0.29], { cast: false });
  for (const s of [-1, 1]) mesh(cyl(0.04, 0.03, 0.06, 12), chrome, g, [s * 0.36, 0.03, 0.26]);
  for (const y of [0.55, 0.98, 1.4]) mesh(box(0.74, 0.018, 0.56), mat('#bfe6f2', { transparent: true, opacity: 0.7, roughness: 0.1 }), g, [0, y, -0.02]);
  // food
  const food = (geo, c, x, y, z = -0.05) => mesh(geo, mat(c, { roughness: 0.45, emissive: c, emissiveIntensity: 0.18 }), g, [x, y, z]);
  food(cyl(0.065, 0.065, 0.3), '#f7f7f2', -0.22, 1.56); food(cyl(0.035, 0.035, 0.05), '#2a6fd0', -0.22, 1.73);
  food(cyl(0.05, 0.05, 0.24), '#f29a22', -0.04, 1.53); food(cyl(0.05, 0.05, 0.2), '#7bb83c', 0.1, 1.51);
  for (let i = 0; i < 5; i++) food(sph(0.062, 16), i % 2 ? '#d8392c' : '#86b63a', -0.24 + i * 0.12, 1.05, -0.04 + (i % 2) * 0.08);
  food(rbox(0.26, 0.13, 0.2, 0.03), '#f2c64a', 0.15, 1.475, -0.02);
  food(cyl(0.14, 0.14, 0.1, 32), '#f2d9c8', -0.1, 0.62); food(sph(0.035, 12), '#c8202c', -0.1, 0.69);
  food(rbox(0.22, 0.2, 0.2, 0.05), '#8a58b0', 0.2, 0.665);
  const lamp = glow('#fff2c0', 1.1, 0.0, g, [0, 1.45, 0.05]);
  // hinged door (hinge on the left)
  const door = group(g, [-0.45, 0, 0.34]);
  mesh(rbox(0.9, 1.3, 0.11, 0.05), body, door, [0.45, 0.705, 0.055]);
  mesh(rbox(0.9, 0.6, 0.11, 0.05), body, door, [0.45, 1.68, 0.055]);
  for (const [y, h] of [[1.02, 0.42], [1.6, 0.3]]) {
    mesh(rbox(0.04, h, 0.04, 0.018), chrome, door, [0.78, y, 0.155]);
    for (const k of [-1, 1]) mesh(box(0.03, 0.03, 0.05), chrome, door, [0.78, y + (k * h) / 2.4, 0.12]);
  }
  for (const [y, h] of [[0.72, 1.2], [1.68, 0.5]]) mesh(box(0.8, h, 0.01), inside, door, [0.45, y, -0.004], { cast: false });
  for (const y of [0.4, 0.82]) mesh(box(0.72, 0.12, 0.1), inside, door, [0.45, y, -0.06]);
  // magnets and a child's drawing
  const drawing = canvasTex(200, 240, (c) => {
    c.fillStyle = '#fffdf5'; c.fillRect(0, 0, 200, 240);
    c.fillStyle = '#2f8c8a'; c.fillRect(30, 120, 140, 55); c.fillStyle = '#f1e6cc'; c.fillRect(40, 85, 100, 40);
    c.fillStyle = '#222'; for (const x of [62, 138]) { c.beginPath(); c.arc(x, 178, 17, 0, 7); c.fill(); }
    c.fillStyle = '#f6b52a'; c.beginPath(); c.arc(165, 40, 22, 0, 7); c.fill();
    c.fillStyle = '#6aa84f'; c.fillRect(0, 205, 200, 35);
  });
  mesh(new THREE.PlaneGeometry(0.22, 0.26), mat('#ffffff', { map: drawing }), door, [0.3, 1.02, 0.113], { rot: [0, 0, 0.06], cast: false });
  for (const [x, y, c] of [[0.3, 1.15, '#e0452f'], [0.52, 0.72, '#f4b731'], [0.18, 0.6, '#3b7ddd'], [0.55, 1.75, '#e0452f']]) mesh(cyl(0.03, 0.03, 0.02, 20), mat(c), door, [x, y, 0.125], { rot: [Math.PI / 2, 0, 0] });
  return { g, door, lamp };
}

export function makeSofa(parent) {
  const g = group(parent);
  const f = mat('#d9822b', { roughness: 0.95 }), f2 = mat('#e59638', { roughness: 0.95 }), wood = mat('#5a3620');
  mesh(rbox(2.2, 0.34, 0.92, 0.09), f, g, [0, 0.32, 0]);
  mesh(rbox(2.2, 0.72, 0.24, 0.11), f, g, [0, 0.72, -0.36]);
  for (const s of [-1, 1]) {
    mesh(rbox(0.26, 0.52, 0.92, 0.11), f, g, [s * 1.1, 0.49, 0]);
    mesh(cyl(0.05, 0.03, 0.17, 14), wood, g, [s * 1.05, 0.08, 0.34]);
    mesh(cyl(0.05, 0.03, 0.17, 14), wood, g, [s * 1.05, 0.08, -0.34]);
  }
  const cushions = [-1, 0, 1].map((i) => {
    mesh(rbox(0.6, 0.5, 0.2, 0.09), f2, g, [i * 0.63, 0.79, -0.19], { rot: [-0.14, 0, 0] });
    return mesh(rbox(0.62, 0.18, 0.66, 0.08), f2, g, [i * 0.63, 0.55, 0.09]);
  });
  mesh(rbox(0.38, 0.36, 0.13, 0.06), mat('#2f8c8a', { roughness: 1 }), g, [-0.76, 0.83, -0.01], { rot: [-0.3, 0.3, 0.16] });
  mesh(rbox(0.36, 0.34, 0.13, 0.06), mat('#f1e6cc', { roughness: 1 }), g, [0.78, 0.82, -0.01], { rot: [-0.3, -0.3, -0.12] });
  for (let i = 0; i < 9; i++) mesh(sph(0.016, 8), wood, g, [-0.9 + i * 0.225, 0.93, -0.235]);
  return { g, cushions };
}

export function makeBike(parent) {
  const g = group(parent);
  const red = mat('#d63a2f', { roughness: 0.3, metalness: 0.3 }), steel = mat('#c9ccd2', { metalness: 0.85, roughness: 0.25 }), black = mat('#1f1c1d', { roughness: 0.85 });
  const R = 0.34;
  const wheels = [-0.55, 0.55].map((x) => {
    const w = group(g, [x, R + 0.035, 0]);
    mesh(torus(R, 0.035, Math.PI * 2, 56), black, w);
    mesh(torus(R - 0.042, 0.012, Math.PI * 2, 56), steel, w);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      strut([0, 0, 0], [Math.cos(a) * (R - 0.04), Math.sin(a) * (R - 0.04), 0], 0.004, steel, w);
    }
    mesh(cyl(0.03, 0.03, 0.09, 14), steel, w, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
    mesh(sph(0.018, 8), mat('#f4a02a', { emissive: '#553000' }), w, [0, R - 0.11, 0.012]);
    mesh(torus(R + 0.065, 0.018, Math.PI * 0.62, 30), red, g, [x, R + 0.035, 0], { rot: [0, 0, Math.PI * (x < 0 ? 0.3 : 0.12)] });
    return w;
  });
  const t = 0.022;
  const A = [-0.55, 0.375, 0], B = [-0.08, 0.34, 0], C = [-0.22, 0.84, 0], D = [0.36, 0.82, 0], E = [0.55, 0.375, 0];
  for (const [a, b] of [[A, B], [B, C], [C, A], [C, D], [B, D]]) strut(a, b, t, red, g);
  strut(D, E, t, red, g);
  strut(D, [0.33, 0.98, 0], 0.018, steel, g);
  strut([0.33, 0.98, -0.24], [0.33, 0.98, 0.24], 0.017, steel, g);
  for (const s of [-1, 1]) strut([0.33, 0.98, s * 0.16], [0.33, 0.98, s * 0.26], 0.03, black, g);
  strut(C, [-0.25, 0.94, 0], 0.016, steel, g);
  mesh(rbox(0.24, 0.06, 0.11, 0.028), black, g, [-0.27, 0.96, 0]);
  mesh(sph(0.042, 16), steel, g, [0.33, 1.03, 0.11], { scale: [1, 0.7, 1] });
  mesh(torus(0.1, 0.014), steel, g, [B[0], B[1], 0.05]);
  strut([-0.08, 0.34, 0.07], [0.03, 0.22, 0.07], 0.012, steel, g);
  mesh(rbox(0.1, 0.03, 0.07, 0.012), black, g, [0.04, 0.215, 0.1]);
  // wicker basket with bread
  mesh(cyl(0.17, 0.13, 0.2, 24, true), mat('#b9894f', { side: THREE.DoubleSide, roughness: 1 }), g, [0.58, 0.88, 0]);
  for (let i = 0; i < 3; i++) mesh(torus(0.135 + i * 0.016, 0.012), mat('#8d6233'), g, [0.58, 0.8 + i * 0.08, 0], { rot: [Math.PI / 2, 0, 0] });
  mesh(cap(0.035, 0.24), mat('#dca55a'), g, [0.6, 0.98, 0.02], { rot: [0.3, 0, -0.35] });
  strut([0.36, 0.8, 0], [0.55, 0.82, 0], 0.012, steel, g);
  return { g, wheels };
}

export function makeTrailer(parent) {
  const g = group(parent);
  const wood = mat('#a9713f', { roughness: 0.85 }), wood2 = mat('#c08a52', { roughness: 0.85 }), steel = mat('#4b4e55', { metalness: 0.6, roughness: 0.45 });
  mesh(rbox(2.3, 0.1, 1.4, 0.02), steel, g, [0, 0.58, 0]);
  for (let i = 0; i < 9; i++) mesh(rbox(0.24, 0.035, 1.34, 0.008), i % 2 ? wood : wood2, g, [-1.0 + i * 0.25, 0.645, 0]);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) mesh(rbox(2.3, 0.11, 0.05, 0.012), k % 2 ? wood : wood2, g, [0, 0.72 + k * 0.135, s * 0.7]);
    for (const x of [-1.14, -0.38, 0.38, 1.14]) mesh(rbox(0.06, 0.48, 0.065, 0.012), steel, g, [x, 0.84, s * 0.72]);
    mesh(torus(0.39, 0.045, Math.PI, 32), mat('#b4452f', { roughness: 0.4 }), g, [-0.2, 0.34, s * 0.82]);
    mesh(rbox(0.05, 0.1, 0.09, 0.015), mat('#c22a24', { emissive: '#330400' }), g, [-1.19, 0.6, s * 0.6]);
  }
  for (let k = 0; k < 3; k++) mesh(rbox(0.05, 0.11, 1.4, 0.012), wood, g, [-1.16, 0.72 + k * 0.135, 0]);
  for (const s of [-1, 1]) wheel(g, [-0.2, 0.34, s * 0.8], 0.34, 4);
  strut([1.1, 0.56, -0.45], [1.85, 0.56, 0], 0.045, steel, g);
  strut([1.1, 0.56, 0.45], [1.85, 0.56, 0], 0.045, steel, g);
  mesh(sph(0.07, 16), steel, g, [1.87, 0.57, 0]);
  strut([1.6, 0.55, 0], [1.6, 0.06, 0], 0.035, steel, g);
  mesh(cyl(0.09, 0.09, 0.04, 20), steel, g, [1.6, 0.03, 0]);
  return { g };
}

// a ring of keys, hanging from its origin
export function makeKeys(parent) {
  const g = group(parent);
  const brass = mat('#e0b451', { metalness: 0.85, roughness: 0.28 }), steel = mat('#cfd3d8', { metalness: 0.9, roughness: 0.22 });
  mesh(torus(0.031, 0.0044, Math.PI * 2, 40), steel, g, [0, -0.028, 0]);
  const blades = [-1, 0, 1].map((i) => {
    const k = group(g, [i * 0.012, -0.056, i * 0.006]);
    const m = i ? brass : steel;
    mesh(torus(0.017, 0.0065, Math.PI * 2, 24), m, k, [0, -0.012, 0]);
    mesh(rbox(0.011, 0.074, 0.006, 0.002), m, k, [0, -0.066, 0]);
    for (const [y, w] of [[-0.082, 0.012], [-0.096, 0.017]]) mesh(box(w, 0.008, 0.005), m, k, [w / 2, y, 0]);
    return k;
  });
  const fob = group(g, [0.028, -0.044, 0]);
  mesh(cyl(0.002, 0.002, 0.04, 6), steel, fob, [0, -0.02, 0]);
  mesh(rbox(0.036, 0.055, 0.012, 0.006), mat('#b4452f'), fob, [0, -0.063, 0]);
  const swing = (a, b = 0) => {
    g.rotation.z = a;
    g.rotation.x = b;
    blades.forEach((k, i) => (k.rotation.z = (i - 1) * 0.22 + a * 0.6 * (1 + i * 0.3)));
    fob.rotation.z = 0.35 + a * 1.4;
  };
  swing(0);
  return { g, swing };
}

// Sparkles that spiral into the shrinking object, plus a ground ring and a flash.
export function makeShrinkFx(parent, seed = 3) {
  const g = group(parent);
  const r = rng(seed);
  const sparks = Array.from({ length: 90 }, (_, i) => ({
    s: glow(i % 3 ? '#8ff6e4' : '#ffe39a', 0.1, 0, g),
    a: r() * Math.PI * 2, h: r(), rad: 0.55 + r() * 0.65, d: r() * 0.35, size: 0.035 + r() * 0.085,
  }));
  const ringM = basic('#9ffbe9', { transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
  const rings = [0, 1].map(() => mesh(new THREE.RingGeometry(0.972, 1, 96), ringM.clone(), g, [0, 0, 0], { cast: false, receive: false, rot: [-Math.PI / 2, 0, 0] }));
  const flash = glow('#d8fff6', 1, 0, g);
  // k runs 0..1 over the whole effect; from/to are world positions, size is the object's radius
  function set(k, from, to, size, height) {
    g.visible = k > 0 && k < 1;
    if (!g.visible) return;
    const centre = from.clone().lerp(to, ease(clamp((k - 0.15) / 0.6)));
    for (const p of sparks) {
      const u = clamp((k - p.d) / 0.62);
      const a = p.a + u * 6.5, rad = size * p.rad * (1 - ease(u) * 0.92);
      p.s.position.set(centre.x + Math.cos(a) * rad, centre.y + p.h * height * (1 - u * 0.85), centre.z + Math.sin(a) * rad);
      p.s.scale.setScalar(p.size * 0.75 * Math.min(1.4, size) * (1 + Math.sin(u * 18 + p.a) * 0.35));
      p.s.material.opacity = Math.sin(Math.PI * u) * 0.8;
    }
    rings.forEach((ring, i) => {
      const u = clamp(k * 1.35 - i * 0.22);
      ring.position.set(to.x, to.y + 0.012 + i * 0.004, to.z);
      ring.scale.setScalar(Math.max(0.001, size * (1.55 - ease(u) * 1.4)));
      ring.material.opacity = Math.sin(Math.PI * u) * 0.42;
    });
    flash.position.copy(to).y += height * 0.06;
    flash.scale.setScalar(size * 0.9);
    flash.material.opacity = Math.max(0, 1 - Math.abs(k - 0.72) / 0.14) * 0.6;
  }
  set(0, V(), V(), 1, 1);
  return { set };
}

// scale an object down (with a little anticipation swell and a settling bounce)
export function shrinkScale(t, start, dur, final) {
  const u = clamp((t - start) / dur);
  const swell = 1 + Math.sin(clamp(u / 0.18) * Math.PI) * 0.06;
  const k = ease(clamp((u - 0.16) / 0.72));
  const bounce = u > 0.86 ? 1 + Math.sin(((u - 0.86) / 0.14) * Math.PI * 2) * 0.18 * (1 - u) / 0.14 : 1;
  return { s: Math.exp(lerp(0, Math.log(final), k)) * swell * bounce, k, u };
}
