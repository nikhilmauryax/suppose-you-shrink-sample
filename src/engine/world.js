// The sets: dad's front yard on a golden morning, the kitchen and the living room.
import { THREE, V, mat, basic, mesh, group, box, rbox, cyl, sph, cap, torus, strut, glow, canvasTex, speckle, rng, lights } from './kit';

export function skyDome(scene) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 p; void main(){
      vec3 d = normalize(p); float h = clamp(d.y, 0.0, 1.0);
      vec3 c = mix(vec3(1.0, 0.70, 0.43), vec3(0.55, 0.72, 0.86), smoothstep(0.0, 0.16, h));
      c = mix(c, vec3(0.13, 0.33, 0.66), smoothstep(0.14, 0.75, h));
      float s = max(dot(d, normalize(vec3(-0.55, 0.2, -0.8))), 0.0);
      c += vec3(1.0, 0.72, 0.38) * (pow(s, 300.0) * 0.9 + pow(s, 12.0) * 0.22);
      gl_FragColor = vec4(c, 1.0); }`,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(80, 32, 24), m));
}

export function tree(parent, pos, s, seed) {
  const r = rng(seed);
  const g = group(parent, pos);
  g.scale.setScalar(s);
  const bark = mat('#6b4429', { roughness: 1 });
  mesh(cyl(0.13, 0.2, 1.5, 12), bark, g, [0, 0.75, 0]);
  strut([0, 1.1, 0], [0.45, 1.7, 0.1], 0.06, bark, g);
  strut([0, 1.2, 0], [-0.4, 1.85, -0.1], 0.055, bark, g);
  const greens = ['#4f8a35', '#68a341', '#3f7531', '#7db44a'];
  const crown = group(g, [0, 2.15, 0]);
  const clumps = [];
  for (let i = 0; i < 16; i++) {
    const a = r() * 6.28, b = r() * 2 - 1, rad = 0.75 * Math.sqrt(r());
    clumps.push(mesh(new THREE.IcosahedronGeometry(0.3 + r() * 0.24, 1), mat(greens[i % 4], { roughness: 0.95, flatShading: true }), crown, [Math.cos(a) * rad, b * 0.45, Math.sin(a) * rad * 0.8]));
  }
  return crown;
}

export function bush(parent, pos, s, seed, flowers) {
  const r = rng(seed);
  const g = group(parent, pos);
  g.scale.setScalar(s);
  for (let i = 0; i < 9; i++) mesh(new THREE.IcosahedronGeometry(0.17 + r() * 0.12, 1), mat(i % 2 ? '#4c8234' : '#5f9a3c', { flatShading: true }), g, [(r() - 0.5) * 0.7, 0.14 + r() * 0.2, (r() - 0.5) * 0.4]);
  if (flowers) for (let i = 0; i < 22; i++) mesh(sph(0.032, 8), mat(flowers, { emissive: flowers, emissiveIntensity: 0.12 }), g, [(r() - 0.5) * 0.85, 0.2 + r() * 0.32, 0.12 + r() * 0.2]);
}

function windowUnit(parent, pos, w, h, lit) {
  const g = group(parent, pos);
  const frame = mat('#f6efe0'), glassM = mat(lit ? '#ffd38a' : '#3b5b70', { roughness: 0.1, metalness: 0.4, emissive: lit ? '#a86a20' : '#000000' });
  mesh(box(w, h, 0.04), glassM, g);
  for (const [bw, bh, x, y] of [[w + 0.14, 0.08, 0, h / 2], [w + 0.14, 0.08, 0, -h / 2], [0.08, h, -w / 2, 0], [0.08, h, w / 2, 0], [0.04, h, 0, 0], [w, 0.04, 0, 0]]) mesh(box(bw, bh, 0.08), frame, g, [x, y, 0.02]);
  mesh(rbox(w + 0.24, 0.07, 0.18, 0.02), frame, g, [0, -h / 2 - 0.07, 0.08]);
  for (const s of [-1, 1]) {
    mesh(rbox(w * 0.32, h + 0.1, 0.04, 0.012), mat('#2f6f6c'), g, [s * (w / 2 + w * 0.22), 0, 0.02]);
    for (let i = 0; i < 6; i++) mesh(box(w * 0.26, 0.028, 0.02), mat('#3d8581'), g, [s * (w / 2 + w * 0.22), -h / 2 + 0.12 + (i * (h - 0.2)) / 5, 0.05]);
  }
  // flower box
  mesh(rbox(w + 0.1, 0.16, 0.2, 0.03), mat('#8a5a34'), g, [0, -h / 2 - 0.19, 0.11]);
  const r = rng(Math.round(Math.abs(pos[0] * 100 + pos[1] * 10)) + 5);
  for (let i = 0; i < 18; i++) {
    const x = -w / 2 + (i / 17) * w;
    mesh(sph(0.05, 8), mat('#57903a'), g, [x, -h / 2 - 0.09, 0.14]);
    if (i % 2) mesh(sph(0.033, 8), mat(r() > 0.5 ? '#e8563f' : '#f4c430'), g, [x, -h / 2 - 0.04 + r() * 0.04, 0.18]);
  }
}

function house(scene) {
  const g = group(scene, [-3.6, 0, -6.6]);
  const siding = mat('#f0c98c', { roughness: 0.9 }), trim = mat('#f6efe0'), roofM = mat('#a5452f', { roughness: 0.85 }), dark = mat('#5a3320');
  mesh(box(6.4, 3.3, 3.2), siding, g, [0, 1.65, -1.6]);
  for (let i = 1; i < 15; i++) mesh(box(6.42, 0.022, 0.015), mat('#d7ab6e'), g, [0, i * 0.22, 0.006], { cast: false });
  mesh(box(6.5, 0.14, 3.3), trim, g, [0, 3.33, -1.6]);
  // gable roof with rows of tiles
  const gable = new THREE.Shape([new THREE.Vector2(-3.2, 0), new THREE.Vector2(3.2, 0), new THREE.Vector2(0, 1.5)]);
  mesh(new THREE.ExtrudeGeometry(gable, { depth: 3.0, bevelEnabled: false }), siding, g, [0, 3.38, -3.05]);
  const ang = Math.atan2(1.5, 3.2), len = Math.hypot(3.2, 1.5) + 0.3;
  for (const s of [-1, 1]) {
    const slope = group(g, [s * 1.65, 4.22, -1.55]);
    slope.rotation.z = -s * ang;
    mesh(box(len, 0.1, 3.55), roofM, slope);
    for (let i = 0; i < 12; i++) mesh(box(0.06, 0.05, 3.56), mat(i % 2 ? '#8e3826' : '#bb5a3c'), slope, [-len / 2 + 0.15 + i * (len / 12), 0.06, 0]);
    strut([s * 3.32, 3.36, 0.2], [0, 4.93, 0.2], 0.055, trim, g);
  }
  mesh(cyl(0.24, 0.24, 0.06, 32), trim, g, [0, 4.0, 0.0], { rot: [Math.PI / 2, 0, 0] });
  mesh(cyl(0.18, 0.18, 0.08, 32), mat('#3b5b70', { metalness: 0.4, roughness: 0.15 }), g, [0, 4.0, 0.01], { rot: [Math.PI / 2, 0, 0] });
  mesh(box(0.42, 1.0, 0.42), mat('#b86046'), g, [1.9, 4.55, -1.8]);
  mesh(box(0.54, 0.1, 0.54), trim, g, [1.9, 5.08, -1.8]);
  windowUnit(g, [-2.0, 1.75, 0.03], 0.9, 1.05);
  windowUnit(g, [2.05, 1.75, 0.03], 0.9, 1.05, true);
  // doorway (dark hall) and hinged door
  mesh(box(1.06, 2.26, 0.03), mat('#2b1a14'), g, [0, 1.43, 0.0], { cast: false });
  glow('#ffb860', 1.1, 0.25, g, [0.1, 1.5, 0.04]);
  for (const [w, h, x, y] of [[0.1, 2.36, -0.58, 1.46], [0.1, 2.36, 0.58, 1.46], [1.28, 0.12, 0, 2.66]]) mesh(box(w, h, 0.1), trim, g, [x, y, 0.05]);
  const door = group(g, [-0.52, 0.31, 0.08]);
  mesh(rbox(1.04, 2.24, 0.07, 0.012), mat('#2f6f6c', { roughness: 0.45 }), door, [0.52, 1.12, 0]);
  for (const [x, y, h] of [[0.29, 0.55, 0.7], [0.75, 0.55, 0.7], [0.29, 1.4, 0.7], [0.75, 1.4, 0.7]]) mesh(rbox(0.32, h, 0.02, 0.01), mat('#3d8581'), door, [x, y, 0.042]);
  mesh(sph(0.045, 16), mat('#e0b451', { metalness: 0.8, roughness: 0.25 }), door, [0.93, 1.05, 0.08]);
  mesh(box(0.34, 0.22, 0.02), mat('#ffd38a', { emissive: '#a86a20' }), door, [0.52, 1.96, 0.04]);
  // porch, steps, posts, awning, lanterns
  const stone = mat('#b9aa98', { roughness: 1 });
  mesh(rbox(3.0, 0.32, 1.3, 0.03), mat('#a9713f'), g, [0, 0.16, 0.65]);
  for (let i = 0; i < 12; i++) mesh(box(0.008, 0.002, 1.3), dark, g, [-1.4 + i * 0.25, 0.322, 0.65], { cast: false });
  mesh(rbox(1.3, 0.2, 0.35, 0.03), stone, g, [0, 0.1, 1.45]);
  mesh(rbox(1.5, 0.1, 0.35, 0.03), stone, g, [0, 0.05, 1.75]);
  for (const s of [-1, 1]) {
    mesh(rbox(0.11, 2.45, 0.11, 0.02), trim, g, [s * 1.38, 1.55, 1.2]);
    for (let i = 0; i < 4; i++) mesh(box(0.05, 0.6, 0.05), trim, g, [s * (0.78 + i * 0.16), 0.62, 1.22]);
    mesh(box(0.66, 0.07, 0.09), trim, g, [s * 1.05, 0.93, 1.22]);
    const lx = s * 0.85;
    mesh(rbox(0.13, 0.2, 0.11, 0.03), mat('#2b2524', { metalness: 0.5 }), g, [lx, 2.05, 0.09]);
    mesh(box(0.08, 0.12, 0.02), mat('#ffd38a', { emissive: '#e09030' }), g, [lx, 2.04, 0.15]);
  }
  mesh(rbox(3.1, 0.12, 1.55, 0.02), roofM, g, [0, 2.86, 0.68], { rot: [0.13, 0, 0] });
  mesh(rbox(3.1, 0.1, 0.1, 0.02), trim, g, [0, 2.73, 1.38]);
  mesh(rbox(0.8, 0.02, 0.45, 0.008), mat('#8a6a42', { roughness: 1 }), g, [0, 0.335, 0.5]);
  for (const s of [-1, 1]) {
    mesh(cyl(0.16, 0.11, 0.3, 20), mat('#c2693f'), g, [s * 1.0, 0.47, 0.75]);
    bush(g, [s * 1.0, 0.55, 0.75], 0.55, 40 + s, '#e8563f');
  }
  // garage wing
  const gar = group(g, [5.1, 0, -0.4]);
  mesh(box(3.6, 2.6, 2.4), siding, gar, [0, 1.3, -1.2]);
  mesh(rbox(3.9, 0.18, 2.75, 0.04), roofM, gar, [0, 2.68, -1.15]);
  mesh(box(2.8, 2.05, 0.06), trim, gar, [0, 1.03, 0.02]);
  for (let i = 0; i < 6; i++) mesh(box(2.78, 0.03, 0.03), mat('#cfc4ae'), gar, [0, 0.3 + i * 0.3, 0.06]);
  mesh(rbox(0.3, 0.05, 0.06, 0.02), mat('#4b4e55', { metalness: 0.7 }), gar, [0, 0.45, 0.09]);
  return { door };
}

export function buildYard() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#f0bd8c', 17, 62);
  skyDome(scene);
  lights(scene, { sky: '#bcd6ff', ground: '#8a6a3c', hemi: 1.05, sun: '#ffd4a0', sunI: 2.5, sunPos: [-6, 8, 6], fill: '#ffb27a', fillI: 0.45, area: 9 });
  const r = rng(19);

  const grass = speckle('#6f9c3e', ['#83b048', '#5d8a34', '#93bd52', '#547c30'], 9000, 4, [26, 26], 4);
  mesh(new THREE.PlaneGeometry(90, 90), mat('#ffffff', { map: grass, roughness: 1 }), scene, [0, -0.012, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const concrete = speckle('#c9bba6', ['#bcae98', '#d6c9b4', '#a99c88', '#cfc2ae'], 7000, 8, [4, 4]);
  mesh(new THREE.PlaneGeometry(9.4, 9.2), mat('#ffffff', { map: concrete, roughness: 0.95 }), scene, [0.6, 0.0, -1.2], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const crack = mat('#8c7f6d', { roughness: 1 });
  for (const x of [-2.5, 0.7, 3.9]) mesh(box(0.025, 0.004, 9.2), crack, scene, [x, 0.002, -1.2], { cast: false });
  for (const z of [-3.6, -0.9, 1.9]) mesh(box(9.4, 0.004, 0.025), crack, scene, [0.6, 0.002, z], { cast: false });
  let p = V(-1.6, 0.004, 2.2);
  for (let i = 0; i < 16; i++) { const q = p.clone().add(V(0.12 + r() * 0.1, 0, (r() - 0.5) * 0.24)); strut(p.toArray(), q.toArray(), 0.005, crack, scene); p = q; }
  mesh(new THREE.CircleGeometry(0.3, 40), basic('#4a3f34', { transparent: true, opacity: 0.25, depthWrite: false }), scene, [1.5, 0.006, 0.7], { rot: [-Math.PI / 2, 0, 0], scale: [1.4, 0.8, 1], cast: false });
  for (let i = 0; i < 90; i++) mesh(new THREE.DodecahedronGeometry(0.012 + r() * 0.02), mat(r() > 0.5 ? '#a99c88' : '#d8ccb8'), scene, [-4 + r() * 9, 0.012, -5 + r() * 8.2]);

  // grass blades around the drive and foreground
  const blades = new THREE.InstancedMesh(new THREE.ConeGeometry(0.014, 0.16, 4), mat('#86b548', { roughness: 1 }), 7000);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = V(1, 1, 1);
  let n = 0;
  while (n < 7000) {
    const x = -13 + r() * 26, z = -7 + r() * 15;
    if (x > -4.2 && x < 5.4 && z < 3.45) continue;
    const s = 0.55 + r() * 0.9;
    m4.compose(V(x, 0.06 * s, z), q.setFromEuler(e.set((r() - 0.5) * 0.7, r() * 3, (r() - 0.5) * 0.7)), one.set(s, s, s).clone());
    blades.setMatrixAt(n, m4);
    blades.setColorAt(n, new THREE.Color(['#7fae44', '#97c455', '#6a9a39'][n % 3]));
    n++;
  }
  blades.receiveShadow = true;
  scene.add(blades);
  for (let i = 0; i < 260; i++) {
    const x = -10 + r() * 20, z = 3.6 + r() * 3.6;
    mesh(sph(0.018 + r() * 0.012, 6), mat(['#fff4d6', '#f4c430', '#e98ac0'][i % 3]), scene, [x, 0.07 + r() * 0.06, z], { cast: false });
  }

  const { door } = house(scene);

  // picket fence, mailbox, hose, toolbox, planks
  const paint = mat('#f6efe0', { roughness: 0.7 });
  const picket = (x, z, ry = 0) => {
    const g = group(scene, [x, 0, z]);
    g.rotation.y = ry;
    mesh(rbox(0.09, 0.82, 0.03, 0.008), paint, g, [0, 0.45, 0]);
    mesh(cyl(0.001, 0.063, 0.1, 4), paint, g, [0, 0.91, 0], { rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.35] });
  };
  for (let x = 5.7; x < 13; x += 0.19) picket(x, -5);
  for (let x = -13; x < -7.3; x += 0.19) picket(x, -5);
  for (let z = -4.8; z < 3; z += 0.19) picket(7.6, z, Math.PI / 2);
  for (const y of [0.3, 0.68]) {
    mesh(box(7.4, 0.06, 0.03), paint, scene, [9.35, y, -5.02]);
    mesh(box(5.7, 0.06, 0.03), paint, scene, [-10.15, y, -5.02]);
    mesh(box(0.03, 0.06, 7.8), paint, scene, [7.58, y, -0.9]);
  }
  mesh(box(0.09, 1.0, 0.09), mat('#6b4429'), scene, [-4.9, 0.5, 0.2]);
  mesh(rbox(0.26, 0.22, 0.46, 0.1), mat('#b4452f', { roughness: 0.35, metalness: 0.3 }), scene, [-4.9, 1.1, 0.2]);
  mesh(box(0.02, 0.18, 0.1), mat('#f4c430'), scene, [-4.76, 1.2, 0.1]);
  for (let i = 0; i < 4; i++) mesh(torus(0.24 - i * 0.025, 0.022), mat('#3f7a44', { roughness: 0.4 }), scene, [4.55, 0.025 + i * 0.03, -4.2], { rot: [Math.PI / 2, 0, 0] });
  mesh(rbox(0.55, 0.24, 0.26, 0.05), mat('#c9412f', { roughness: 0.35, metalness: 0.35 }), scene, [-3.55, 0.12, -2.4], { rot: [0, 0.4, 0] });
  mesh(torus(0.11, 0.018, Math.PI), mat('#2b2524', { metalness: 0.6 }), scene, [-3.55, 0.25, -2.4], { rot: [0, 0.4, 0] });
  for (let i = 0; i < 4; i++) mesh(rbox(1.7, 0.06, 0.2, 0.012), mat(i % 2 ? '#b98350' : '#cf9b62'), scene, [4.7, 0.04 + i * 0.065, -3.3 - (i % 2) * 0.06], { rot: [0, 0.12 * (i % 3), 0] });

  // planting, trees, neighbours, hills, power line
  const crowns = [tree(scene, [-8.6, 0, -4.2], 1.35, 3), tree(scene, [6.4, 0, -6.4], 1.15, 6), tree(scene, [9.4, 0, -2.5], 0.95, 9), tree(scene, [-10.5, 0, -10], 1.5, 12), tree(scene, [12, 0, -10], 1.4, 15), tree(scene, [2.4, 0, -13], 1.3, 18)];
  for (const [x, z, s, f] of [[-6.3, -4.6, 1.1, '#f4c430'], [-1.0, -5.9, 0.8, '#e98ac0'], [-0.2, -6.0, 0.6, null], [5.8, -4.4, 1, '#e8563f'], [7.0, -4.5, 0.8, null], [-7.6, -3.4, 0.9, '#fff4d6'], [6.9, 0.8, 1, '#e98ac0'], [-5.8, -1.6, 0.7, null]]) bush(scene, [x, 0, z], s, Math.round(x * 10 + 100), f);
  for (let i = 0; i < 9; i++) {
    const x = -24 + i * 6 + r() * 2, h = 1.8 + r() * 1.2, z = -19 - r() * 6;
    mesh(box(3.2, h, 2), mat(['#d9a58a', '#a9c4c2', '#e6cfa0', '#c7a6b8'][i % 4]), scene, [x, h / 2, z], { cast: false });
    mesh(cyl(0.01, 2.3, 1.3, 4), mat(['#8e4634', '#54606e', '#7a5a3a'][i % 3]), scene, [x, h + 0.62, z], { rot: [0, Math.PI / 4, 0], scale: [1.15, 1, 0.75], cast: false });
    for (const k of [-0.8, 0.8]) mesh(box(0.55, 0.6, 0.03), mat('#46627a', { metalness: 0.4, roughness: 0.2 }), scene, [x + k, h * 0.55, z + 1.02], { cast: false });
  }
  for (let i = 0; i < 9; i++) mesh(sph(9 + r() * 5, 24), mat(i % 2 ? '#7f9a6a' : '#8fa878', { roughness: 1 }), scene, [-44 + i * 11, -5.5, -36 - r() * 8], { scale: [1.3, 0.62, 0.7], cast: false });
  for (const x of [-12.5, 10.8]) {
    mesh(cyl(0.09, 0.12, 6.4, 10), mat('#5b4232'), scene, [x, 3.2, -11]);
    mesh(box(1.1, 0.09, 0.09), mat('#5b4232'), scene, [x, 6.0, -11]);
  }
  for (const k of [-0.45, 0.45]) {
    const curve = new THREE.QuadraticBezierCurve3(V(-12.5 + k, 6.05, -11), V(-0.8 + k, 5.2, -11), V(10.8 + k, 6.05, -11));
    mesh(new THREE.TubeGeometry(curve, 40, 0.012, 5), mat('#2b2524'), scene, [0, 0, 0], { cast: false });
  }
  // drifting clouds, floating pollen, birds
  const clouds = Array.from({ length: 8 }, (_, i) => {
    const g = group(scene, [-38 + i * 11 + r() * 4, 9 + r() * 8, -42 - r() * 8]);
    for (let k = 0; k < 8; k++) mesh(sph(0.9 + r() * 1.1, 14), basic(k % 3 ? '#ffeede' : '#ffdcc4', { fog: false }), g, [(k - 3.5) * 0.95, r() * 0.8 - (k % 2) * 0.3, r()], { scale: [1.2, 0.62, 0.7], cast: false, receive: false });
    return g;
  });
  const motes = Array.from({ length: 80 }, () => ({ s: glow('#ffe6a8', 0.015 + r() * 0.025, 0.15 + r() * 0.35, scene), x: -6 + r() * 12, y: 0.2 + r() * 2.6, z: -2 + r() * 6, a: r() * 6.28, v: 0.03 + r() * 0.08 }));
  const birds = [0, 1, 2].map((i) => {
    const g = group(scene, [0, 0, -20]);
    const wings = [-1, 1].map((s) => { const w = group(g); mesh(box(0.32, 0.015, 0.09), basic('#3a2c2a'), w, [s * 0.16, 0, 0], { cast: false }); return w; });
    return { g, wings, i };
  });
  function animate(t) {
    clouds.forEach((c, i) => (c.position.x = -38 + i * 11 + t * 0.22));
    crowns.forEach((c, i) => c.rotation.set(Math.sin(t * 1.1 + i) * 0.015, 0, Math.sin(t * 0.9 + i * 2) * 0.025));
    for (const m of motes) m.s.position.set(m.x + Math.sin(t * 0.5 + m.a) * 0.2 + t * m.v * 0.3, m.y + Math.sin(t * 0.8 + m.a) * 0.09, m.z);
    for (const b of birds) {
      b.g.position.set(-9 + b.i * 0.9 + t * 0.65, 6.6 + Math.sin(t + b.i * 2) * 0.25 - (b.i % 2) * 0.5, -20 - b.i);
      b.wings.forEach((w, k) => (w.rotation.z = (k ? 1 : -1) * Math.sin(t * 9 + b.i) * 0.55));
    }
  }
  return { scene, door, animate };
}

export function room(scene, { wall, wall2, floorTex, width = 8, back = -1.9 }) {
  mesh(new THREE.PlaneGeometry(14, 10), mat('#ffffff', { map: floorTex, roughness: 0.6 }), scene, [0, 0, 1], { rot: [-Math.PI / 2, 0, 0], cast: false });
  mesh(box(width, 3.4, 0.1), mat(wall, { roughness: 0.95 }), scene, [0, 1.7, back - 0.05], { cast: false });
  for (const s of [-1, 1]) mesh(box(0.1, 3.4, 7), mat(wall2, { roughness: 0.95 }), scene, [s * (width / 2 + 0.05), 1.7, back + 3.5], { cast: false });
  mesh(box(width, 0.12, 0.04), mat('#f6efe0'), scene, [0, 0.06, back + 0.01]);
}

export function frameArt(parent, pos, w, h, draw) {
  mesh(rbox(w + 0.08, h + 0.08, 0.05, 0.012), mat('#6b4429'), parent, pos);
  mesh(new THREE.PlaneGeometry(w, h), mat('#ffffff', { map: canvasTex(256, Math.round((256 * h) / w), draw) }), parent, [pos[0], pos[1], pos[2] + 0.028], { cast: false });
}

export function wallClock(parent, pos) {
  const g = group(parent, pos);
  mesh(cyl(0.2, 0.2, 0.05, 40), mat('#2f6f6c'), g, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
  mesh(new THREE.CircleGeometry(0.17, 40), mat('#fbf5e6'), g, [0, 0, 0.028], { cast: false });
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; mesh(box(0.008, 0.025, 0.004), basic('#2b2524'), g, [Math.sin(a) * 0.14, Math.cos(a) * 0.14, 0.031], { rot: [0, 0, -a], cast: false }); }
  const hand = (l, w, c) => { const h = group(g, [0, 0, 0.036]); mesh(box(w, l, 0.004), basic(c), h, [0, l / 2 - 0.012, 0], { cast: false }); return h; };
  const hands = [hand(0.085, 0.015, '#2b2524'), hand(0.125, 0.01, '#2b2524'), hand(0.14, 0.005, '#c22a24')];
  return (t) => { hands[0].rotation.z = -(8.2 / 12) * 6.283; hands[1].rotation.z = -(10 / 60) * 6.283 - t * 0.002; hands[2].rotation.z = -Math.floor(t * 1) * 0.1047; };
}

export function buildKitchen() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#e8c9a0');
  lights(scene, { sky: '#fff0da', ground: '#8a6a50', hemi: 1.15, sun: '#ffd9a8', sunI: 1.9, sunPos: [3, 4.5, 3.5], fill: '#bcd2ff', fillI: 0.5, area: 4 });
  const tiles = canvasTex(256, 256, (c) => {
    for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) { c.fillStyle = (x + y) % 2 ? '#b8674a' : '#eadbc0'; c.fillRect(x * 128, y * 128, 128, 128); }
    c.strokeStyle = 'rgba(60,40,30,0.35)'; c.lineWidth = 3; for (let i = 0; i <= 2; i++) { c.strokeRect(i * 128, 0, 0.1, 256); c.strokeRect(0, i * 128, 256, 0.1); }
  }, [11, 8]);
  room(scene, { wall: '#f0d7a6', wall2: '#e6c894', floorTex: tiles });
  const cab = mat('#3f7f7a', { roughness: 0.5 }), top = mat('#c9955f', { roughness: 0.35 }), knob = mat('#e0b451', { metalness: 0.8, roughness: 0.25 });
  // tiled splashback and counters
  for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) mesh(rbox(0.19, 0.14, 0.02, 0.008), mat((i + j) % 5 === 0 ? '#d98a5f' : '#fbf1da', { roughness: 0.2 }), scene, [-3.55 + i * 0.2 + (i > 9 ? 1.6 : 0), 1.04 + j * 0.15, -1.89], { cast: false });
  for (const [x0, n] of [[-3.55, 5], [0.95, 6]]) {
    for (let i = 0; i < n; i++) {
      const x = x0 + i * 0.5 + 0.1;
      mesh(rbox(0.48, 0.82, 0.56, 0.02), cab, scene, [x, 0.45, -1.6]);
      mesh(rbox(0.38, 0.46, 0.02, 0.008), mat('#4c918b'), scene, [x, 0.36, -1.31]);
      mesh(rbox(0.38, 0.15, 0.02, 0.008), mat('#4c918b'), scene, [x, 0.75, -1.31]);
      mesh(sph(0.022, 12), knob, scene, [x + 0.13, 0.5, -1.285]);
      mesh(cyl(0.012, 0.012, 0.12, 8), knob, scene, [x, 0.75, -1.29], { rot: [0, 0, Math.PI / 2] });
    }
    mesh(rbox(n * 0.5 + 0.06, 0.06, 0.64, 0.02), top, scene, [x0 + (n * 0.5) / 2 - 0.15, 0.9, -1.58]);
  }
  // window with a view, curtains
  const view = canvasTex(256, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#7fb4e6'); g.addColorStop(0.65, '#ffd9a8'); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#6f9c3e'; c.fillRect(0, 190, 256, 66); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#4f8a35' : '#68a341'; c.beginPath(); c.arc(i * 32, 188, 30, 0, 7); c.fill(); }
    c.fillStyle = '#a9713f'; for (let i = 0; i < 16; i++) c.fillRect(i * 17, 205, 8, 30);
  });
  mesh(new THREE.PlaneGeometry(1.1, 0.95), basic('#ffffff', { map: view }), scene, [1.9, 2.05, -1.89], { cast: false });
  for (const [w, h, x, y] of [[1.2, 0.07, 0, 0.5], [1.2, 0.09, 0, -0.5], [0.07, 1, -0.57, 0], [0.07, 1, 0.57, 0], [0.04, 1, 0, 0]]) mesh(box(w, h, 0.07), mat('#f6efe0'), scene, [1.9 + x, 2.05 + y, -1.86]);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) mesh(cap(0.04, 0.95), mat(i % 2 ? '#d9563f' : '#e9704f', { roughness: 1 }), scene, [1.9 + s * (0.62 + i * 0.06), 2.04, -1.82]);
  glow('#fff0c8', 2.2, 0.28, scene, [1.9, 2.1, -1.7]);
  // shelf, jars, kettle, pots, fruit, plant, hanging pans
  mesh(box(1.5, 0.05, 0.24), top, scene, [-2.3, 1.95, -1.76]);
  ['#e8a03a', '#c94f3a', '#efe3c4', '#7ea060', '#b9743a'].forEach((c, i) => { const h = 0.2 + (i % 3) * 0.05; mesh(cyl(0.085, 0.085, h, 20), mat(c, { roughness: 0.25 }), scene, [-2.9 + i * 0.28, 1.98 + h / 2, -1.76]); mesh(cyl(0.06, 0.06, 0.04, 16), mat('#6b4429'), scene, [-2.9 + i * 0.28, 2.0 + h, -1.76]); });
  mesh(sph(0.14, 28), mat('#d63a2f', { roughness: 0.2, metalness: 0.35 }), scene, [-1.55, 1.04, -1.55], { scale: [1, 0.85, 1] });
  mesh(torus(0.11, 0.014, Math.PI), mat('#2b2524'), scene, [-1.55, 1.11, -1.55]);
  strut([-1.45, 1.05, -1.55], [-1.3, 1.16, -1.55], 0.022, mat('#d63a2f', { roughness: 0.2 }), scene);
  mesh(cyl(0.22, 0.12, 0.12, 28, true), mat('#efe3c4', { side: THREE.DoubleSide }), scene, [1.45, 0.99, -1.5]);
  for (const [x, y, c] of [[1.37, 1.03, '#e8a03a'], [1.53, 1.03, '#d63a2f'], [1.45, 1.1, '#f0c030'], [1.46, 1.02, '#86b63a']]) mesh(sph(0.075, 18), mat(c, { roughness: 0.4 }), scene, [x, y, -1.5]);
  mesh(cyl(0.1, 0.07, 0.17, 18), mat('#c2693f'), scene, [2.85, 1.02, -1.55]);
  bush(scene, [2.85, 1.06, -1.55], 0.4, 61);
  strut([-3.3, 2.55, -1.78], [-1.4, 2.55, -1.78], 0.015, mat('#2b2524', { metalness: 0.7 }), scene);
  for (const [x, rad] of [[-3.0, 0.16], [-2.5, 0.13], [-2.05, 0.11]]) {
    strut([x, 2.55, -1.76], [x, 2.44, -1.76], 0.012, mat('#2b2524'), scene);
    mesh(cyl(rad, rad * 0.9, 0.05, 28), mat('#c07a4a', { metalness: 0.75, roughness: 0.3 }), scene, [x, 2.44 - rad, -1.76], { rot: [Math.PI / 2, 0, 0] });
  }
  mesh(cyl(0.95, 0.95, 0.012, 48), mat('#d9563f', { roughness: 1 }), scene, [0, 0.008, 0.2], { scale: [1.3, 1, 0.65], cast: false });
  mesh(torus(0.8, 0.03), mat('#f1e6cc'), scene, [0, 0.016, 0.2], { rot: [Math.PI / 2, 0, 0], scale: [1.3, 0.65, 1], cast: false });
  const clock = wallClock(scene, [-0.95, 2.45, -1.86]);
  return { scene, animate: clock };
}

export function buildLiving() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#c98f6a');
  lights(scene, { sky: '#ffe9d0', ground: '#6a4a3a', hemi: 1.05, sun: '#ffcf95', sunI: 2.0, sunPos: [-3, 4, 3], fill: '#a8c4ff', fillI: 0.45, area: 4 });
  const boards = canvasTex(512, 512, (c) => {
    const r = rng(31);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = ['#a9713f', '#9a6436', '#b57d49', '#a26c3b'][i % 4]; c.fillRect(i * 64, 0, 64, 512);
      c.strokeStyle = 'rgba(60,30,10,0.25)'; for (let k = 0; k < 14; k++) { c.beginPath(); const x = i * 64 + r() * 60; c.moveTo(x, r() * 512); c.lineTo(x + r() * 6 - 3, r() * 512); c.stroke(); }
      c.fillStyle = 'rgba(40,20,8,0.55)'; c.fillRect(i * 64, 0, 3, 512); c.fillRect(i * 64, r() * 500, 64, 3);
    }
  }, [6, 4]);
  room(scene, { wall: '#3f7480', wall2: '#356570', floorTex: boards });
  for (let i = 0; i < 27; i++) mesh(box(0.02, 3.4, 0.008), mat('#4a828e'), scene, [-3.9 + i * 0.3, 1.7, -1.896], { cast: false });
  // window, curtains, floor lamp, shelves with books, plant, rug, art, clock
  mesh(box(1.3, 1.25, 0.04), mat('#ffe2ae', { emissive: '#d99a50' }), scene, [-2.35, 1.75, -1.9], { cast: false });
  for (const [w, h, x, y] of [[1.4, 0.07, 0, 0.64], [1.4, 0.09, 0, -0.64], [0.07, 1.3, -0.67, 0], [0.07, 1.3, 0.67, 0], [0.04, 1.3, 0, 0], [1.3, 0.04, 0, 0]]) mesh(box(w, h, 0.07), mat('#f6efe0'), scene, [-2.35 + x, 1.75 + y, -1.86]);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) mesh(cap(0.045, 1.6), mat(i % 2 ? '#d9a02b' : '#e9b23f', { roughness: 1 }), scene, [-2.35 + s * (0.74 + i * 0.065), 1.45, -1.8]);
  glow('#ffd590', 2.6, 0.22, scene, [-2.35, 1.8, -1.7]);
  frameArt(scene, [-0.35, 2.05, -1.87], 0.8, 0.55, (c, w, h) => { c.fillStyle = '#ffd9a8'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a86a0'; c.fillRect(0, h * 0.6, w, h); c.fillStyle = '#8a5a34'; c.fillRect(w * 0.55, h * 0.36, w * 0.25, h * 0.26); c.fillStyle = '#a5452f'; c.beginPath(); c.moveTo(w * 0.5, h * 0.37); c.lineTo(w * 0.675, h * 0.22); c.lineTo(w * 0.85, h * 0.37); c.fill(); c.fillStyle = '#4f8a35'; c.beginPath(); c.arc(w * 0.2, h * 0.55, h * 0.18, 0, 7); c.fill(); });
  frameArt(scene, [0.55, 2.15, -1.87], 0.3, 0.38, (c, w, h) => { c.fillStyle = '#d9c3a0'; c.fillRect(0, 0, w, h); c.fillStyle = '#6a4a34'; for (const [x, y, rr] of [[0.38, 0.38, 0.13], [0.65, 0.5, 0.1]]) { c.beginPath(); c.arc(w * x, h * y, w * rr, 0, 7); c.fill(); c.fillRect(w * (x - rr), h * y + w * rr, w * rr * 2, h); } });
  for (const y of [1.3, 1.85]) {
    mesh(box(1.3, 0.05, 0.26), mat('#8a5a34'), scene, [2.35, y, -1.76]);
    const r = rng(Math.round(y * 100));
    let x = 1.78;
    while (x < 2.65) { const w = 0.04 + r() * 0.035, h = 0.22 + r() * 0.14; mesh(rbox(w, h, 0.18, 0.006), mat(['#c9412f', '#2f6f6c', '#e8a03a', '#efe3c4', '#5a4a80'][Math.floor(r() * 5)]), scene, [x, y + 0.025 + h / 2, -1.76]); x += w + 0.008; }
    mesh(cyl(0.07, 0.05, 0.11, 16), mat('#efe3c4'), scene, [2.85, y + 0.08, -1.74]);
  }
  mesh(cyl(0.015, 0.015, 1.55, 10), mat('#2b2524', { metalness: 0.7 }), scene, [1.55, 0.77, -1.55]);
  mesh(cyl(0.17, 0.26, 0.28, 28, true), mat('#f4dcae', { side: THREE.DoubleSide, emissive: '#b98030', emissiveIntensity: 0.5 }), scene, [1.55, 1.65, -1.55]);
  glow('#ffc870', 1.3, 0.35, scene, [1.55, 1.6, -1.45]);
  mesh(cyl(0.2, 0.15, 0.36, 24), mat('#c2693f'), scene, [2.75, 0.18, -1.3]);
  for (let i = 0; i < 16; i++) { const a = i * 2.4, l = group(scene, [2.75, 0.35, -1.3]); l.rotation.set(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55); mesh(cap(0.008, 0.45 + (i % 4) * 0.1), mat('#4c8234'), l, [0, 0.25, 0]); mesh(sph(0.09, 14), mat(i % 2 ? '#5f9a3c' : '#4c8234'), l, [0, 0.52 + (i % 4) * 0.1, 0], { scale: [0.65, 1.4, 0.15] }); }
  [[1.5, '#b4452f'], [1.3, '#f1e6cc'], [1.14, '#2f6f6c'], [0.8, '#e8a03a']].forEach(([rad, c], i) => mesh(new THREE.CircleGeometry(rad, 64), mat(c, { roughness: 1 }), scene, [0, 0.006 + i * 0.002, -0.3], { rot: [-Math.PI / 2, 0, 0], scale: [1.15, 0.62, 1], cast: false }));
  const clock = wallClock(scene, [1.25, 2.5, -1.87]);
  return { scene, animate: clock };
}
