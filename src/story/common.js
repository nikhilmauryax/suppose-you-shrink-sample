// Shared imports and casting shortcuts for the chapter files.
import { THREE, V, clamp, lerp, ease, span, keys, mix3 } from '../engine/kit';
import { act, A, talk, walkTo, sitting, kneeling, put, held, fx, shrink, cam, shake, rel } from '../engine/stage';
import { YOU, DAD } from '../engine/person';
import * as LOOK from '../engine/looks';
import * as P from '../engine/props2';
import { makeVan, makeFridge, makeSofa, makeBike, makeTrailer, makeKeys } from '../engine/props';
import { makeDog } from '../engine/dog';

export { THREE, V, clamp, lerp, ease, span, keys, mix3, act, A, talk, walkTo, sitting, kneeling, put, held, fx, shrink, cam, shake, rel, YOU, DAD, LOOK, P, makeVan, makeFridge, makeSofa, makeBike, makeTrailer, makeKeys, makeDog };

export const sin = Math.sin, cos = Math.cos, PI = Math.PI;
export const you = (S, o) => act(S, 'you', YOU, o);
export const youJ = (S, o) => act(S, 'youJ', LOOK.YOU_J, o);
export const dad = (S, o) => act(S, 'dad', DAD, o);
export const who = (S, name, look, o) => act(S, name, look, o);
export const van = (S, pos, ry = 0, s = 1) => put(S, 'van', makeVan, pos, ry, s);
export const prop = (S, name, make, pos, ry, s) => put(S, name, make, pos, ry, s);
export const cabin = (S, pos, ry = 0, s = 1) => put(S, 'cabin', P.makeCabin, pos, ry, s);
export const boat = (S, pos, ry = 0, s = 1) => put(S, 'boat', P.makeBoat, pos, ry, s);
export const container = (S, pos, ry = 0, s = 1) => put(S, 'container', P.makeContainer, pos, ry, s);
// standing quietly, with a little breathing so nobody freezes
export const idle = (t, k = 0) => sin(t * 2.1 + k) * 0.012;

// a measuring bar with end ticks, always drawn on top: shows how wide something is
export const dim = (S, name, pos, w, color) => put(S, name, (scene) => {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true });
  for (const [bw, bh, x] of [[w, 0.07, 0], [0.08, 0.42, -w / 2], [0.08, 0.42, w / 2]]) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.03), m);
    o.position.x = x; o.renderOrder = 10; g.add(o);
  }
  scene.add(g);
  return { g };
}, pos);
// a plain wooden table or stool
export const table = (S, name, pos, w, d, h) => put(S, name, (scene) => {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: '#a9713f', roughness: 0.8 });
  const part = (a, b, c, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); };
  part(w, 0.06, d, 0, h - 0.03, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) part(0.06, h - 0.06, 0.06, x * (w / 2 - 0.06), (h - 0.06) / 2, z * (d / 2 - 0.06));
  scene.add(g);
  return { g };
}, pos);
