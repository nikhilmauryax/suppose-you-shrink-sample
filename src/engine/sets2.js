// The sets for the later chapters: workshop interior, the river with both banks, the customers' places and the city.
import { THREE, V, mat, basic, mesh, group, box, rbox, cyl, sph, cap, torus, strut, glow, canvasTex, speckle, rng, lights, lerp } from './kit';
import { skyDome, tree, bush, frameArt, room, wallClock } from './world';
import { plane, chairMark, initialsDraw, makeBirdhouse, makePhoto, carved } from './props2';

const M = (c, o) => mat(c, o);
const floorPlane = (scene, w, d, material, pos) => mesh(new THREE.PlaneGeometry(w, d), material, scene, pos, { rot: [-Math.PI / 2, 0, 0], cast: false });

const boards = (seed, cols) => canvasTex(512, 512, (c) => {
  const r = rng(seed);
  for (let i = 0; i < 8; i++) {
    c.fillStyle = cols[i % cols.length]; c.fillRect(i * 64, 0, 64, 512);
    c.strokeStyle = 'rgba(60,30,10,0.25)';
    for (let k = 0; k < 14; k++) { c.beginPath(); const x = i * 64 + r() * 60; c.moveTo(x, r() * 512); c.lineTo(x + r() * 6 - 3, r() * 512); c.stroke(); }
    c.fillStyle = 'rgba(40,20,8,0.5)'; c.fillRect(i * 64, 0, 3, 512); c.fillRect(i * 64, r() * 500, 64, 3);
  }
}, [3, 2]);

export function buildShopIn() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#4a2c18');
  const sun = lights(scene, { sky: '#ffe8c8', ground: '#6a4628', hemi: 1.0, sun: '#ffd29a', sunI: 2.2, sunPos: [-3, 4.5, 3.5], fill: '#a8c4ff', fillI: 0.4, area: 4 });
  floorPlane(scene, 12, 9, M('#ffffff', { map: boards(11, ['#9a6a3e', '#8c5c34', '#a87648']), roughness: 0.8 }), [0, 0, 1]);
  const wall = M('#ffffff', { map: boards(12, ['#b98a58', '#a97a4a', '#c29663']), roughness: 0.9 });
  mesh(box(7.2, 3.4, 0.1), wall, scene, [0, 1.7, -1.75], { cast: false });
  for (const s of [-1, 1]) mesh(box(0.1, 3.4, 6), wall, scene, [s * 3.65, 1.7, 1.2], { cast: false });
  const beam = M('#5a3620', { roughness: 0.95 });
  for (const x of [-3.5, -1.2, 1.2, 3.5]) mesh(rbox(0.2, 3.4, 0.16, 0.03), beam, scene, [x, 1.7, -1.64]);
  mesh(rbox(7.2, 0.24, 0.26, 0.04), beam, scene, [0, 2.75, -1.6]);
  // the built-in bench: legs run into the floor through collars
  const top = M('#c49058', { roughness: 0.55 });
  mesh(rbox(3.6, 0.13, 0.8, 0.02), top, scene, [0, 0.9, -1.25]);
  mesh(box(3.5, 0.14, 0.06), beam, scene, [0, 0.78, -0.89]);
  for (const x of [-1.7, -0.55, 0.6, 1.7]) {
    mesh(box(0.15, 0.86, 0.15), beam, scene, [x, 0.43, -0.95]);
    mesh(box(0.26, 0.04, 0.26), beam, scene, [x, 0.02, -0.95]);
    for (const y of [0.78, 0.9]) mesh(sph(0.018, 10), M('#3a2416'), scene, [x, y, -0.845]);
  }
  mesh(box(3.3, 0.06, 0.5), beam, scene, [0, 0.3, -1.25]);
  const initials = plane(0.42, 0.11, initialsDraw(1), scene, [-0.9, 0.9, -0.845]);
  const vice = group(scene, [1.55, 0.99, -0.95]);
  mesh(rbox(0.22, 0.1, 0.14, 0.02), M('#4b4e55', { metalness: 0.7, roughness: 0.35 }), vice);
  strut([-0.2, 0, 0.1], [0.2, 0, 0.1], 0.013, M('#c9ccd2', { metalness: 0.8 }), vice);
  // wall: birdhouse shelf, photograph, pegboard of tools, window to the river, calendar
  mesh(rbox(0.5, 0.04, 0.26, 0.01), beam, scene, [0.8, 1.58, -1.56]);
  const bird = makeBirdhouse(scene);
  bird.g.position.set(0.8, 1.6, -1.56);
  const photo = makePhoto(scene);
  photo.g.position.set(1.42, 1.78, -1.66); photo.g.scale.setScalar(1.5);
  const tools = group(scene);
  mesh(rbox(1.5, 0.9, 0.04, 0.012), M('#d8b98a'), tools, [-1.95, 1.75, -1.68]);
  const steel = M('#9aa0a8', { metalness: 0.8, roughness: 0.3 }), grip = M('#c9412f');
  for (let i = 0; i < 7; i++) {
    const x = -2.55 + i * 0.2;
    strut([x, 1.95 - (i % 3) * 0.06, -1.62], [x, 1.55, -1.62], 0.016, i % 2 ? steel : grip, tools);
    if (i % 3 === 0) mesh(rbox(0.13, 0.05, 0.05, 0.012), steel, tools, [x, 1.97 - (i % 3) * 0.06, -1.62]);
    else mesh(torus(0.035, 0.01), steel, tools, [x, 2.02 - (i % 3) * 0.06, -1.62]);
  }
  mesh(new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0], [0.6, 0.07], [0.6, 0.15], [0, 0.2]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.01, bevelEnabled: false }), steel, tools, [-2.3, 1.3, -1.65]);
  const view = (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#86bbe8'); g.addColorStop(0.55, '#ffd9a8'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#5d8a40'; c.fillRect(0, h * 0.52, w, h * 0.12); c.fillStyle = '#4f93b0'; c.fillRect(0, h * 0.62, w, h * 0.3); c.fillStyle = '#d8f0f6'; for (let i = 0; i < 30; i++) c.fillRect((i * 97) % w, h * 0.64 + ((i * 31) % 100) / 100 * h * 0.26, 26, 3);
    c.fillStyle = '#6f9c3e'; c.fillRect(0, h * 0.9, w, h * 0.1); for (let i = 0; i < 8; i++) { c.fillStyle = '#4f8a35'; c.beginPath(); c.arc(i * w / 7, h * 0.52, h * 0.07, 0, 7); c.fill(); }
  };
  const winG = group(scene, [2.45, 1.85, -1.68]);
  plane(1.1, 0.9, view, winG, [0, 0, 0], { lit: false });
  for (const [w, h, x, y] of [[1.22, 0.08, 0, 0.47], [1.22, 0.1, 0, -0.47], [0.08, 0.95, -0.58, 0], [0.08, 0.95, 0.58, 0], [0.04, 0.95, 0, 0], [1.1, 0.04, 0, 0]]) mesh(box(w, h, 0.08), M('#f6efe0'), winG, [x, y, 0.03]);
  const calendar = plane(0.42, 0.5, (c, w, h) => {
    c.fillStyle = '#fbf5e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9412f'; c.fillRect(0, 0, w, h * 0.2);
    c.fillStyle = '#6a5a4c'; for (let i = 0; i < 28; i++) c.fillRect(w * 0.08 + (i % 7) * w * 0.128, h * 0.3 + Math.floor(i / 7) * h * 0.16, w * 0.07, h * 0.06);
    c.strokeStyle = '#d8231c'; c.lineWidth = w * 0.03; c.beginPath(); c.ellipse(w * 0.115 + w * 0.128, h * 0.33 + h * 0.48, w * 0.085, h * 0.065, 0, 0, 7); c.stroke();
  }, scene, [-0.55, 1.75, -1.68]);
  // lamp, offcuts, shavings, sawhorse
  const lamp = group(scene, [0, 2.55, -0.8]);
  strut([0, 0.6, 0], [0, 0, 0], 0.008, M('#2b2524'), lamp);
  mesh(cyl(0.06, 0.2, 0.14, 32, true), M('#2f6f6c', { side: THREE.DoubleSide, metalness: 0.4 }), lamp);
  const bulb = mesh(sph(0.05, 16), basic('#fff0c0'), lamp, [0, -0.06, 0], { cast: false });
  const halo = glow('#ffcc7a', 1.5, 0.45, lamp, [0, -0.1, 0]);
  const point = new THREE.PointLight('#ffc070', 2.2, 5, 1.6);
  point.position.set(0, 2.4, -0.6);
  scene.add(point);
  const r = rng(8);
  for (let i = 0; i < 90; i++) mesh(torus(0.02 + r() * 0.025, 0.004, 3 + r() * 3, 12), M(r() > 0.5 ? '#e0b47a' : '#cf9b62'), scene, [-2.6 + r() * 5.2, 0.015, -0.9 + r() * 2.2], { rot: [r() * 3, r() * 3, r() * 3], cast: false });
  for (let i = 0; i < 9; i++) mesh(rbox(0.09, 0.09 + (i % 3) * 0.04, 1.1 + (i % 4) * 0.2, 0.012), M(i % 2 ? '#b98350' : '#cf9b62'), scene, [-3.2 + (i % 3) * 0.11, 0.06 + Math.floor(i / 3) * 0.11, -0.3]);
  const spares = group(scene);
  for (const [x, z, a] of [[2.9, -0.9, -0.5], [3.05, 0.3, -1.3]]) {
    const g = group(spares, [x, 0, z]); g.rotation.y = a;
    mesh(rbox(0.5, 0.07, 0.48, 0.02), M('#8a5a34'), g, [0, 0.48, 0]);
    for (const sx of [-0.2, 0.2]) for (const sz of [-0.19, 0.19]) strut([sx, 0.47, sz], [sx * 1.1, 0, sz * 1.1], 0.028, beam, g);
    for (const sx of [-0.2, 0, 0.2]) strut([sx, 0.5, -0.2], [sx, 1.0, -0.25], 0.022, beam, g);
    mesh(rbox(0.5, 0.1, 0.04, 0.012), M('#8a5a34'), g, [0, 1.02, -0.25]);
  }
  // state: emptied = loose things moved out; dark = power off
  const state = (o = {}) => {
    tools.visible = !o.emptied; spares.visible = !o.emptied; vice.visible = !o.emptied;
    bird.g.visible = o.bird !== false; photo.g.visible = o.photo !== false;
    const on = o.dark ? 0 : 1;
    halo.material.opacity = 0.45 * on; point.intensity = 2.2 * on; bulb.visible = !!on;
    sun.intensity = o.sunI ?? 2.2;
    sun.color.set(o.sunColor || '#ffd29a');
  };
  return { scene, state, bird, animate: () => {} };
}

export function buildRiver() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#e9c49a', 30, 90);
  skyDome(scene);
  lights(scene, { sky: '#c4dcff', ground: '#8a6a3c', hemi: 1.1, sun: '#ffd4a0', sunI: 2.4, sunPos: [-6, 8, 6], fill: '#ffb27a', fillI: 0.45, area: 12 });
  const grass = M('#ffffff', { map: speckle('#6f9c3e', ['#83b048', '#5d8a34', '#93bd52', '#547c30'], 9000, 6, [14, 8], 4), roughness: 1 });
  // banks: near (old lot) from z = -3 forward, far (new yard) behind z = -15
  mesh(box(70, 1.0, 30), grass, scene, [0, -0.51, 12], { cast: false });
  mesh(box(70, 1.0, 26), grass, scene, [0, -0.51, -28], { cast: false });
  const stone = M('#a99c88', { roughness: 1 });
  const r = rng(29);
  for (const z of [-3, -15]) for (let i = 0; i < 90; i++) {
    const x = -22 + i * 0.5 + r() * 0.3;
    if (Math.abs(x) < 1.3 || Math.abs(x - 3.45) < 1.2) continue;
    mesh(new THREE.DodecahedronGeometry(0.16 + r() * 0.22), stone, scene, [x, -0.05, z + (r() - 0.5) * 0.3]);
  }
  const bed = M('#2f6676', { roughness: 0.6 });
  floorPlane(scene, 80, 13, bed, [0, -0.9, -9]);
  const water = canvasTex(512, 512, (c) => {
    c.fillStyle = '#4f93ad'; c.fillRect(0, 0, 512, 512);
    const k = rng(41);
    for (let i = 0; i < 420; i++) { c.strokeStyle = k() > 0.5 ? 'rgba(215,240,248,0.5)' : 'rgba(30,80,110,0.35)'; c.lineWidth = 1 + k() * 3; const x = k() * 512, y = k() * 512, w = 12 + k() * 46; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 3 - k() * 4, x + w, y); c.stroke(); }
  }, [12, 2.4]);
  floorPlane(scene, 80, 12.2, M('#ffffff', { map: water, roughness: 0.16, metalness: 0.25 }), [0, -0.2, -9]);
  // path to the water, docks
  const sand = M('#ffffff', { map: speckle('#cdb186', ['#bfa278', '#dcc49a', '#a98e66'], 5000, 9, [1, 3]), roughness: 1 });
  floorPlane(scene, 1.25, 5.4, sand, [0, 0.004, -0.4]);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { bush(scene, [s * (1.15 + (i % 2) * 0.15), 0, -2.6 + i * 0.55], 0.55, 200 + i + s, i % 3 ? null : '#e98ac0'); }
  const dockM = M('#a9713f', { roughness: 0.9 });
  for (const [z0, dir] of [[-3, -1], [-15, 1]]) {
    for (let i = 0; i < 9; i++) mesh(rbox(1.35, 0.07, 0.2, 0.012), dockM, scene, [3.45, 0.02, z0 + dir * (i * 0.23 - 0.15)]);
    for (const x of [2.8, 4.1]) for (const k of [0.2, 1.7]) mesh(cyl(0.07, 0.07, 0.9, 12), M('#6b4429'), scene, [x, -0.25, z0 + dir * k]);
  }
  // old lot: fence with a narrow gate on the road side, the lane beyond
  const paint = M('#f6efe0', { roughness: 0.7 });
  const fence = (x0, x1, z) => {
    for (let x = x0; x <= x1; x += 0.2) mesh(rbox(0.09, 0.85, 0.035, 0.008), paint, scene, [x, 0.43, z]);
    for (const y of [0.28, 0.66]) mesh(box(x1 - x0, 0.06, 0.03), paint, scene, [(x0 + x1) / 2, y, z - 0.03]);
  };
  fence(-12, -1.3, 10.5); fence(1.3, 12, 10.5);
  for (const s of [-1, 1]) { mesh(rbox(0.2, 1.5, 0.2, 0.03), M('#6b4429'), scene, [s * 1.22, 0.75, 10.5]); mesh(sph(0.11, 16), paint, scene, [s * 1.22, 1.56, 10.5]); }
  floorPlane(scene, 2.2, 8, sand, [0, 0.005, 9.5]);
  floorPlane(scene, 70, 4, M('#6a6660', { roughness: 0.95 }), [0, 0.006, 15.5]);
  for (let i = -16; i < 16; i++) floorPlane(scene, 1.0, 0.1, basic('#e8ddc0'), [i * 2.2, 0.01, 15.5]);
  // new yard: concrete pad, boundary fence on the right
  const concrete = M('#ffffff', { map: speckle('#c9bba6', ['#bcae98', '#d6c9b4', '#a99c88'], 7000, 18, [3, 3]), roughness: 0.95 });
  floorPlane(scene, 5.4, 4.4, concrete, [0, 0.01, -20.5]);
  floorPlane(scene, 2.0, 4.4, concrete, [3.9, 0.01, -20.5]);
  floorPlane(scene, 1.9, 3.4, sand, [3.1, 0.006, -16.9]);
  for (let z = -23.5; z < -17; z += 0.2) mesh(rbox(0.035, 1.1, 0.09, 0.008), M('#8a6a42'), scene, [5.0, 0.55, z]);
  for (const y of [0.35, 0.85]) mesh(box(0.04, 0.07, 6.6), M('#6b4429'), scene, [5.05, y, -20.2]);
  // greenery, houses, hills
  const crowns = [];
  for (const [x, z, s, k] of [[-7, 2, 1.3, 1], [8, 3, 1.2, 2], [-9.5, -2, 1.1, 3], [10.5, -1, 1.0, 4], [-6.5, 9, 0.9, 5], [7.5, 8.8, 1.0, 6], [-7, -19, 1.2, 7], [-10, -23, 1.5, 8], [8, -22, 1.3, 9], [-4, -25, 1.1, 10], [3, -27, 1.4, 11], [13, -18, 1.2, 12], [-14, -17, 1.2, 13]]) crowns.push(tree(scene, [x, 0, z], s, k));
  for (let i = 0; i < 60; i++) { const x = -18 + r() * 36, z = r() > 0.5 ? -17 - r() * 9 : -2 + r() * 11; if (Math.abs(x) < 5.8) continue; bush(scene, [x, 0, z], 0.5 + r() * 0.7, 300 + i, r() > 0.6 ? '#f4c430' : null); }
  const blades = new THREE.InstancedMesh(new THREE.ConeGeometry(0.016, 0.18, 4), M('#86b548', { roughness: 1 }), 6000);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let n = 0; n < 6000;) {
    const x = -13 + r() * 26, z = r() > 0.45 ? -2.8 + r() * 13 : -27 + r() * 11.8;
    if (Math.abs(x) < 2.6 || (z < -17 && z > -23.4 && x > -3 && x < 5.2)) continue;
    const s = 0.5 + r();
    m4.compose(V(x, 0.07 * s, z), q.setFromEuler(e.set((r() - 0.5) * 0.7, r() * 3, (r() - 0.5) * 0.7)), V(s, s, s));
    blades.setMatrixAt(n++, m4);
  }
  scene.add(blades);
  for (let i = 0; i < 11; i++) {
    const x = -30 + i * 6 + r() * 2, h = 1.8 + r() * 1.4, z = i % 2 ? -31 - r() * 4 : 21 + r() * 3;
    mesh(box(3.2, h, 2), M(['#d9a58a', '#a9c4c2', '#e6cfa0', '#c7a6b8'][i % 4]), scene, [x, h / 2, z], { cast: false });
    mesh(cyl(0.01, 2.3, 1.3, 4), M(['#8e4634', '#54606e', '#7a5a3a'][i % 3]), scene, [x, h + 0.62, z], { rot: [0, Math.PI / 4, 0], scale: [1.15, 1, 0.75], cast: false });
    for (const k of [-0.8, 0.8]) mesh(box(0.55, 0.6, 0.03), M('#46627a', { metalness: 0.4, roughness: 0.2 }), scene, [x + k, h * 0.55, z + (i % 2 ? 1.02 : -1.02)], { cast: false });
  }
  for (let i = 0; i < 12; i++) mesh(sph(9 + r() * 5, 24), M(i % 2 ? '#7f9a6a' : '#8fa878', { roughness: 1 }), scene, [-60 + i * 11, -5.5, i % 2 ? -48 - r() * 8 : 42 + r() * 8], { scale: [1.3, 0.62, 0.7], cast: false });
  const clouds = Array.from({ length: 10 }, (_, i) => {
    const g = group(scene, [-45 + i * 10, 11 + r() * 8, i % 2 ? -55 : 55]);
    for (let k = 0; k < 8; k++) mesh(sph(1.0 + r() * 1.2, 14), basic(k % 3 ? '#ffeede' : '#ffdcc4', { fog: false }), g, [(k - 3.5) * 1.0, r() * 0.8 - (k % 2) * 0.3, r()], { scale: [1.2, 0.62, 0.7], cast: false, receive: false });
    return g;
  });
  function animate(t) {
    water.offset.set((t * 0.018) % 1, Math.sin(t * 0.6) * 0.008);
    clouds.forEach((c, i) => (c.position.x = -45 + i * 10 + Math.sin(t * 0.02 + i) * 3));
    crowns.forEach((c, i) => c.rotation.set(Math.sin(t * 1.1 + i) * 0.015, 0, Math.sin(t * 0.9 + i * 2) * 0.025));
  }
  return { scene, animate };
}

// Upstairs customer: the street door and stairwell (x < 6) and her apartment (around x = 20)
export function buildFlat() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#b9d4e8');
  lights(scene, { sky: '#e8f2ff', ground: '#8a6a50', hemi: 1.15, sun: '#ffe0b0', sunI: 2.1, sunPos: [3, 6, 5], fill: '#bcd2ff', fillI: 0.45, area: 6 });
  floorPlane(scene, 14, 10, M('#ffffff', { map: speckle('#b9aa98', ['#a99c88', '#c9bba6'], 6000, 21, [5, 4]) }), [-1, 0, 2]);
  const brick = canvasTex(256, 256, (c) => { c.fillStyle = '#e2cbb4'; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { c.fillStyle = ['#b05c42', '#a8533b', '#bb6a4c'][(x + y * 3 + 9) % 3]; c.fillRect(x * 32 + (y % 2) * 16 + 2, y * 16 + 2, 28, 12); } }, [4, 3]);
  const wall = M('#ffffff', { map: brick });
  mesh(box(6, 5.4, 0.2), wall, scene, [-1.6, 2.7, -1.2]);
  mesh(box(0.2, 5.4, 3), wall, scene, [1.5, 2.7, -2.6]);
  // stairs climbing to the right, with a narrow handrail
  const step = M('#c9b79c'), rail = M('#2b2524', { metalness: 0.6 });
  for (let i = 0; i < 14; i++) {
    mesh(rbox(0.3, 0.19, 1.1, 0.015), step, scene, [-0.9 + i * 0.28, 0.095 + i * 0.19, -0.45]);
    mesh(box(0.3, 0.19 * i + 0.01, 1.0), M('#a9957a'), scene, [-0.9 + i * 0.28, (0.19 * i) / 2, -0.45]);
    if (i % 2 === 0) strut([-0.9 + i * 0.28, 0.19 * i + 0.19, 0.1], [-0.9 + i * 0.28, 0.19 * i + 1.05, 0.1], 0.02, rail, scene);
  }
  strut([-0.9, 1.05, 0.1], [2.75, 3.52, 0.1], 0.035, rail, scene);
  mesh(rbox(1.5, 0.16, 1.3, 0.02), step, scene, [3.6, 2.66, -0.45]);
  mesh(box(2.4, 5.4, 0.2), wall, scene, [3.9, 2.7, -1.2]);
  mesh(box(1.0, 1.9, 0.06), M('#2f6f6c'), scene, [3.7, 3.72, -1.08]);
  for (const [x, y] of [[-3.6, 3.6], [-1.9, 3.8], [-0.2, 4.2], [-3.6, 1.6]]) {
    mesh(box(0.85, 1.0, 0.05), M('#8fb6cc', { metalness: 0.4, roughness: 0.15 }), scene, [x, y, -1.08]);
    for (const [w, h, a, b] of [[0.97, 0.08, 0, 0.52], [0.97, 0.1, 0, -0.52], [0.08, 1.05, -0.45, 0], [0.08, 1.05, 0.45, 0], [0.04, 1.0, 0, 0]]) mesh(box(w, h, 0.09), M('#f6efe0'), scene, [x + a, y + b, -1.06]);
  }
  bush(scene, [-4.2, 0, -0.4], 1, 71, '#e8563f');
  // apartment
  const X = 20;
  floorPlane(scene, 9, 7, M('#ffffff', { map: boards(31, ['#a9713f', '#b57d49', '#9a6436']) }), [X, 0.002, 0.5]);
  const rose = M('#d99a8a', { roughness: 0.95 });
  mesh(box(8, 3.4, 0.1), rose, scene, [X, 1.7, -2.05]);
  for (const s of [-1, 1]) mesh(box(0.1, 3.4, 6), M('#c98a7c'), scene, [X + s * 4.05, 1.7, 0.95]);
  frameArt(scene, [X - 1.6, 2.1, -1.97], 0.7, 0.9, (c, w, h) => { c.fillStyle = '#e8d9b8'; c.fillRect(0, 0, w, h); c.fillStyle = '#3f7480'; c.beginPath(); c.arc(w * 0.5, h * 0.4, w * 0.26, 0, 7); c.fill(); c.fillStyle = '#c9713f'; c.fillRect(w * 0.2, h * 0.68, w * 0.6, h * 0.12); });
  plane(1.5, 1.3, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#86bbe8'); g.addColorStop(1, '#ffdcb0'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#b05c42'; for (let i = 0; i < 6; i++) c.fillRect(i * w / 6, h * (0.55 + (i % 3) * 0.1), w / 7, h); }, scene, [X + 1.7, 1.75, -1.98], { lit: false });
  for (const [w, h, x, y] of [[1.6, 0.08, 0, 0.68], [1.6, 0.1, 0, -0.68], [0.08, 1.35, -0.78, 0], [0.08, 1.35, 0.78, 0], [0.04, 1.35, 0, 0]]) mesh(box(w, h, 0.08), M('#f6efe0'), scene, [X + 1.7 + x, 1.75 + y, -1.94]);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) mesh(cap(0.05, 1.7), M(i % 2 ? '#7a3f8f' : '#8a4c9f'), scene, [X + 1.7 + s * (0.86 + i * 0.07), 1.55, -1.9]);
  mesh(cyl(1.5, 1.5, 0.012, 48), M('#2f6f6c', { roughness: 1 }), scene, [X, 0.008, -0.2], { scale: [1.2, 1, 0.8], cast: false });
  mesh(cyl(0.2, 0.15, 0.36, 24), M('#c2693f'), scene, [X - 3, 0.18, -1.4]);
  bush(scene, [X - 3, 0.3, -1.4], 0.8, 72, null);
  return { scene, animate: () => {} };
}

export function buildTheatre() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1d1420');
  lights(scene, { sky: '#ffe8d0', ground: '#4a3040', hemi: 0.95, sun: '#ffd9a8', sunI: 2.3, sunPos: [3, 7, 6], fill: '#9ab0ff', fillI: 0.55, area: 7 });
  // facade with a narrow entrance, centred on x = -20
  const X = -20;
  floorPlane(scene, 16, 10, M('#8d8478'), [X, 0, 2]);
  const facade = M('#e6cfa0'), trim = M('#a5452f'), gold = M('#e0b451', { metalness: 0.7, roughness: 0.3 });
  for (const s of [-1, 1]) mesh(box(5, 6, 0.3), facade, scene, [X + s * 3.0, 3, -1.2]);
  mesh(box(1.0, 3.6, 0.3), facade, scene, [X, 4.2, -1.2]);
  mesh(box(0.9, 2.3, 0.05), M('#2b1a14'), scene, [X, 1.15, -1.3]);
  for (const s of [-1, 1]) mesh(rbox(0.12, 2.45, 0.14, 0.02), trim, scene, [X + s * 0.52, 1.22, -1.02]);
  mesh(rbox(1.2, 0.14, 0.14, 0.02), trim, scene, [X, 2.45, -1.02]);
  mesh(rbox(3.6, 0.75, 0.7, 0.08), trim, scene, [X, 3.15, -0.8]);
  for (let i = 0; i < 17; i++) for (const y of [2.83, 3.47]) mesh(sph(0.045, 10), basic('#fff0b0'), scene, [X - 1.7 + i * 0.212, y, -0.43], { cast: false });
  plane(3.2, 0.48, (c, w, h) => { c.fillStyle = '#f6e8c8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a5452f'; c.lineWidth = h * 0.09; for (const [x, rr] of [[0.42, 0.3], [0.58, 0.3]]) { c.beginPath(); c.arc(w * x, h * 0.45, h * rr, 0, Math.PI); c.stroke(); } for (const x of [0.2, 0.8]) { c.fillStyle = '#d9a02b'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * 0.6283, q = k % 2 ? h * 0.14 : h * 0.32; c.lineTo(w * x + Math.sin(a) * q, h / 2 - Math.cos(a) * q); } c.fill(); } }, scene, [X, 3.15, -0.44], { lit: false });
  for (const s of [-1, 1]) { mesh(box(1.0, 1.5, 0.05), M('#f6efe0'), scene, [X + s * 1.8, 1.45, -1.02]); plane(0.86, 1.36, (c, w, h) => { c.fillStyle = s > 0 ? '#2f6f6c' : '#7a3f8f'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4c430'; c.beginPath(); c.moveTo(w * 0.15, h * 0.75); c.quadraticCurveTo(w * 0.3, h * 0.2, w * 0.75, h * 0.25); c.lineTo(w * 0.85, h * 0.42); c.lineTo(w * 0.55, h * 0.45); c.lineTo(w * 0.6, h * 0.75); c.fill(); }, scene, [X + s * 1.8, 1.45, -0.98]); }
  // the stage, centred on x = 0
  floorPlane(scene, 14, 10, M('#ffffff', { map: boards(44, ['#8c5c34', '#7a4f2c', '#96643a']) }), [0, 0.001, 0]);
  mesh(box(14, 8, 0.1), M('#2c2350'), scene, [0, 4, -4.2], { cast: false });
  for (let i = 0; i < 60; i++) mesh(sph(0.02 + (i % 3) * 0.008, 8), basic('#fff4c8'), scene, [-6 + ((i * 53) % 120) / 10, 2 + ((i * 29) % 55) / 10, -4.1], { cast: false });
  const red = M('#a3222c', { roughness: 0.9 }), red2 = M('#8a1b24', { roughness: 0.9 });
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) mesh(cap(0.17, 6.4), i % 2 ? red : red2, scene, [s * (3.9 + i * 0.22), 3.3, -1.2 - (i % 2) * 0.1]);
  const valance = group(scene, [0, 4.35, -0.9]);
  for (let i = 0; i < 40; i++) mesh(cap(0.14, 0.55 + Math.abs(Math.sin(i * 0.8)) * 0.3), i % 2 ? red : red2, valance, [-4.3 + i * 0.22, 0, (i % 2) * 0.08]);
  mesh(box(9.4, 0.14, 0.14), gold, valance, [0, 0.55, 0.1]);
  for (const x of [-2.2, 0, 2.2]) { const l = glow('#fff0c0', 2.4, 0.3, scene, [x, 0.15, 2.3]); l.scale.y = 1.2; mesh(sph(0.12, 16), M('#2b2524'), scene, [x, 0.06, 2.4]); }
  return { scene, valance, animate: () => {} };
}

export function buildGarage() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#8fa0a4');
  lights(scene, { sky: '#e8f0f4', ground: '#5a5048', hemi: 1.15, sun: '#ffe8c8', sunI: 1.9, sunPos: [3, 5, 4], fill: '#bcd2ff', fillI: 0.45, area: 5 });
  floorPlane(scene, 12, 9, M('#ffffff', { map: speckle('#8d8a84', ['#7a766f', '#9c9890', '#6a665f'], 7000, 51, [4, 3]) }), [0, 0, 1]);
  mesh(box(8, 3.6, 0.1), M('#c7b9a2'), scene, [0, 1.8, -1.55]);
  for (const s of [-1, 1]) mesh(box(0.1, 3.6, 6), M('#b8a990'), scene, [s * 4.05, 1.8, 1.4]);
  mesh(box(8, 0.5, 0.02), M('#c9412f'), scene, [0, 1.05, -1.49], { cast: false });
  const steel = M('#9aa0a8', { metalness: 0.8, roughness: 0.3 });
  for (let i = 0; i < 12; i++) { const x = -3.4 + i * 0.17; strut([x, 2.4, -1.46], [x, 1.95 - (i % 3) * 0.08, -1.46], 0.022, steel, scene); mesh(torus(0.038, 0.014), steel, scene, [x, 2.44, -1.46]); }
  const tyre = M('#232022', { roughness: 0.95 });
  for (let i = 0; i < 4; i++) mesh(torus(0.3, 0.11), tyre, scene, [3.2, 0.12 + i * 0.22, -0.9], { rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 3; i++) mesh(torus(0.25, 0.09), tyre, scene, [-3.4 + i * 0.02, 0.35, -1.0 + i * 0.2], { rot: [0, Math.PI / 2, 0] });
  mesh(rbox(1.3, 0.9, 0.5, 0.04), M('#c9412f', { metalness: 0.4, roughness: 0.35 }), scene, [2.0, 0.45, -1.2]);
  for (let i = 0; i < 4; i++) mesh(box(1.1, 0.02, 0.02), steel, scene, [2.0, 0.2 + i * 0.18, -0.94]);
  // a car on the lift edge and oil stains
  mesh(rbox(1.9, 0.6, 1.0, 0.22), M('#3f7fc0', { metalness: 0.4, roughness: 0.25 }), scene, [-2.3, 0.66, -0.8]);
  mesh(rbox(1.0, 0.45, 0.92, 0.2), M('#3f7fc0', { metalness: 0.4, roughness: 0.25 }), scene, [-2.4, 1.1, -0.8]);
  for (const x of [-2.95, -1.65]) mesh(cyl(0.26, 0.26, 1.05, 24), tyre, scene, [x, 0.3, -0.8], { rot: [Math.PI / 2, 0, 0] });
  for (const [x, z, s] of [[-0.8, 0.9, 1], [1.2, 0.4, 0.7]]) mesh(new THREE.CircleGeometry(0.3 * s, 32), basic('#2a241e', { transparent: true, opacity: 0.35, depthWrite: false }), scene, [x, 0.006, z], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const clock = wallClock(scene, [0.9, 2.7, -1.46]);
  return { scene, animate: clock };
}

export function buildStreet() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#e9c9a4', 24, 70);
  skyDome(scene);
  lights(scene, { sky: '#c8dcff', ground: '#7a6450', hemi: 1.1, sun: '#ffdcae', sunI: 2.3, sunPos: [-5, 9, 6], fill: '#ffb27a', fillI: 0.4, area: 9 });
  floorPlane(scene, 90, 60, M('#ffffff', { map: speckle('#bcae98', ['#a99c88', '#d0c3ae', '#9c907c'], 9000, 61, [20, 14]) }), [0, -0.005, 0]);
  floorPlane(scene, 90, 4.6, M('#5c5854', { roughness: 0.95 }), [0, 0.004, 5.2]);
  for (let i = -18; i < 18; i++) floorPlane(scene, 1.1, 0.12, basic('#e8ddc0'), [i * 2.3, 0.008, 5.2]);
  for (const z of [2.85, 7.55]) mesh(box(90, 0.12, 0.2), M('#d9cfbd'), scene, [0, 0.05, z], { cast: false });
  const r = rng(73);
  const cols = ['#d9a58a', '#a9c4c2', '#e6cfa0', '#c7a6b8', '#c8785a', '#8fae8a'];
  for (let i = 0; i < 12; i++) {
    const x = -22 + i * 4.1, h = 3.6 + r() * 2.4;
    mesh(box(3.9, h, 2.2), M(cols[i % 6]), scene, [x, h / 2, -3.9]);
    mesh(box(4.05, 0.2, 2.35), M('#f6efe0'), scene, [x, h + 0.08, -3.9]);
    for (let fy = 1.75; fy < h - 0.4; fy += 1.3) for (const k of [-1.15, 0, 1.15]) {
      mesh(box(0.62, 0.78, 0.04), M(r() > 0.7 ? '#ffd38a' : '#46627a', { metalness: 0.4, roughness: 0.2 }), scene, [x + k, fy, -2.78]);
      mesh(box(0.74, 0.07, 0.14), M('#f6efe0'), scene, [x + k, fy - 0.43, -2.74]);
    }
    mesh(box(0.85, 1.5, 0.05), M(['#2f6f6c', '#7a3f2a', '#35506b'][i % 3]), scene, [x + 0.9, 0.75, -2.78]);
    mesh(rbox(1.6, 0.1, 0.7, 0.03), M(['#c9412f', '#2f8c8a', '#d9a02b'][i % 3]), scene, [x - 0.8, 1.35, -2.5], { rot: [0.3, 0, 0] });
    mesh(box(1.4, 0.85, 0.04), M('#2a3c48', { metalness: 0.5, roughness: 0.15 }), scene, [x - 0.8, 0.62, -2.78]);
  }
  for (const x of [-9, -3, 3.8, 10]) {
    strut([x, 0, 2.6], [x, 2.9, 2.6], 0.05, M('#2b2524', { metalness: 0.7 }), scene);
    mesh(sph(0.13, 16), M('#ffe2a8', { emissive: '#a86a20' }), scene, [x, 3.0, 2.6]);
  }
  for (const [x, z] of [[-6.5, 2.3], [6.8, 2.3], [-13, 2.3], [13, 2.3]]) tree(scene, [x, 0, z], 0.8, Math.round(x + 50));
  return { scene, animate: () => {} };
}
