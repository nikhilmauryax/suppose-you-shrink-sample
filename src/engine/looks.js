// Everyone else in the story, built from the same character rig with their own clothes and accessories.
import { THREE, V, mat, mesh, group, box, rbox, cyl, sph, cap, torus, strut } from './kit';
import { YOU, DAD } from './person';

const cloth = (c) => mat(c, { roughness: 0.85 });

const hat = (color, kind) => (p) => {
  const m = cloth(color);
  const h = group(p.head, [0, 0.11, 0]);
  if (kind === 'cap') {
    mesh(new THREE.SphereGeometry(0.19, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.45), m, h, [0, -0.015, -0.005], { rot: [-0.15, 0, 0] });
    mesh(cyl(0.11, 0.11, 0.016, 32), m, h, [0, 0.022, 0.16], { rot: [0.12, 0, 0], scale: [1, 1, 0.8] });
  } else if (kind === 'chef') {
    mesh(cyl(0.135, 0.15, 0.12, 32), m, h, [0, 0.08, -0.01]);
    mesh(sph(0.17, 32), m, h, [0, 0.19, -0.01], { scale: [1, 0.6, 1] });
  } else if (kind === 'beret') {
    mesh(sph(0.19, 32), m, h, [0.03, 0.065, -0.02], { scale: [1.1, 0.38, 1.05], rot: [0, 0, -0.2] });
    mesh(sph(0.018, 12), m, h, [0.03, 0.145, -0.02]);
  } else {
    mesh(cyl(0.3, 0.3, 0.014, 40), m, h, [0, 0.03, 0]);
    mesh(cyl(0.155, 0.175, 0.12, 40), m, h, [0, 0.09, 0]);
  }
};
const longHair = (color, bun) => (p) => {
  const m = mat(color, { roughness: 0.55 });
  mesh(sph(0.17, 48), m, p.head, [0, -0.05, -0.065], { scale: [1.12, 1.25, 0.75], receive: false });
  if (bun) mesh(sph(0.085, 32), m, p.head, [0, 0.13, -0.13], { receive: false });
  for (const s of [-1, 1]) mesh(sph(0.03, 16), mat('#e0b451', { metalness: 0.8, roughness: 0.3 }), p.head, [s * 0.172, -0.075, 0], { scale: [0.6, 0.6, 0.6] });
};
const apron = (color) => (p) => {
  const m = cloth(color);
  mesh(rbox(0.25, 0.5, 0.02, 0.01), m, p.torso, [0, 0.03, 0.14]);
  mesh(rbox(0.17, 0.16, 0.02, 0.01), m, p.torso, [0, 0.34, 0.13]);
  for (const s of [-1, 1]) strut([s * 0.07, 0.41, 0.13], [s * 0.06, 0.5, 0.02], 0.01, m, p.torso);
  mesh(rbox(0.13, 0.09, 0.02, 0.008), cloth('#e8dcc0'), p.torso, [0, -0.02, 0.155]);
};
const scarf = (color) => (p) => {
  const m = cloth(color);
  mesh(torus(0.08, 0.03), m, p.torso, [0, 0.47, 0.01], { rot: [Math.PI / 2, 0, 0] });
  mesh(rbox(0.06, 0.28, 0.025, 0.012), m, p.torso, [0.05, 0.3, 0.14], { rot: [0, 0, 0.08] });
};
const jacket = (p) => {
  const m = mat('#56633f', { roughness: 0.9, side: THREE.DoubleSide });
  const profile = [[0.2, -0.04], [0.19, 0.08], [0.185, 0.2], [0.196, 0.32], [0.198, 0.41], [0.15, 0.475], [0.075, 0.5]].map(([x, y]) => new THREE.Vector2(x, y));
  mesh(new THREE.LatheGeometry(profile, 48, 0.42, Math.PI * 2 - 0.84), m, p.torso, [0, 0, 0], { scale: [1, 1, 0.82] });
  for (const s of [-1, 1]) {
    mesh(rbox(0.1, 0.1, 0.02, 0.008), m, p.torso, [s * 0.11, 0.24, 0.147], { rot: [0, s * 0.5, 0] });
    mesh(rbox(0.105, 0.022, 0.026, 0.006), mat('#3f4a2e'), p.torso, [s * 0.11, 0.292, 0.15], { rot: [0, s * 0.5, 0] });
  }
};
const all = (...fs) => (p) => fs.forEach((f) => f(p));

const base = { skin: '#b9825c', hair: '#1c1512', top: '#4a6d8c', pants: '#3d3a42', shoe: '#2f2420', tufts: 0 };
export const YOU_J = { ...YOU, dress: jacket };
export const KID6 = { ...YOU, scale: 0.62, watch: false, dress: (p) => p.head.scale.setScalar(1.22) };
export const KID9 = { ...YOU, scale: 0.72, watch: false, dress: (p) => p.head.scale.setScalar(1.16) };
export const GRANDPA = { ...DAD, hair: '#c9c4bc', top: '#e6dcc4', check: false, glasses: false, pants: '#6a543c', seed: 41, dress: hat('#8a6a42', 'brim') };
export const DAD_Y = { ...DAD, scale: 0.3, seed: 42, moustache: false, glasses: false, receding: true, dress: (p) => p.head.scale.setScalar(1.55) };
export const WOMAN = { ...base, skin: '#c78f6a', top: '#7a3f8f', pants: '#2f2a40', seed: 51, dress: all(longHair('#2a1712', true), scarf('#e8a03a')) };
export const MOVERS = ['#c8582e', '#c8582e', '#c8582e', '#c8582e'].map((top, i) => ({
  ...base, top, rolled: true, width: 1.14 + (i % 2) * 0.06, scale: 1.0 + i * 0.025, skin: ['#9c6440', '#c99a74', '#7a4a30', '#b9825c'][i], moustache: i === 1, seed: 60 + i, dress: hat('#35506b', 'cap'),
}));
export const DIRECTOR = { ...base, skin: '#d2a07c', top: '#26222c', pants: '#2a262e', glasses: true, moustache: true, seed: 71, dress: all(hat('#8f2f35', 'beret'), scarf('#d9a02b')) };
export const MECHANIC = { ...base, skin: '#8f5b3c', top: '#2f5a7a', pants: '#2f5a7a', shoe: '#3a2a1c', width: 1.18, rolled: true, seed: 81, dress: all(hat('#c9412f', 'cap'), apron('#35506b')) };
export const BAKER = { ...base, skin: '#c99a74', top: '#f4efe4', pants: '#44464c', width: 1.1, rolled: true, seed: 91, dress: all(hat('#f7f4ee', 'chef'), apron('#f7f4ee')) };
export const CALLER = { ...base, skin: '#a56c48', top: '#3f7a63', pants: '#5a4a38', glasses: true, seed: 95 };
export const OWNER = { ...base, skin: '#c0906c', top: '#54606e', pants: '#2d2f36', receding: true, width: 1.08, seed: 97 };
export const FOLK = [
  { ...base, top: '#d9a02b', seed: 101 },
  { ...base, skin: '#8f5b3c', top: '#2f8c8a', seed: 102, dress: longHair('#1c1512') },
  { ...base, skin: '#d2a07c', top: '#a5452f', hair: '#7a4a20', seed: 103 },
  { ...base, skin: '#c78f6a', top: '#5a4a80', seed: 104, dress: longHair('#3a2012', true) },
];
export const ROWERS = [0, 1, 2, 3].map((i) => ({ ...base, top: '#d63a2f', pants: '#23304a', rolled: true, skin: ['#b9825c', '#d2a07c', '#8f5b3c', '#c99a74'][i], seed: 110 + i }));
