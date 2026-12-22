// 69.6 - 126 s: the workshop, the memories, the bad news and the idea.
import { V, clamp, lerp, ease, span, keys, mix3, A, talk, walkTo, sitting, kneeling, put, held, cam, you, dad, who, prop, cabin, boat, idle, sin, cos, PI, P, LOOK, dim } from './common';

// loose things that stand around the old workshop
const lot = (S, o = {}) => {
  const c = cabin(S, [0, 0, 3.6]);
  if (o.boat !== false) boat(S, [0, 0.07, 0.55], 0);
  return c;
};
const BENCH = 0.965; // top of the built-in bench
const chairOnBench = (S, x = 0.1) => prop(S, 'chairW', P.makeChair, [x, BENCH, -1.12], 0.5, 0.62);
const sign = (name, draw, w, h) => (s) => P.makeSign(s, draw, w, h);
const soldDraw = (c, w, h) => {
  c.fillStyle = '#fbf5e6'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#35506b'; c.beginPath(); c.moveTo(w * 0.3, h * 0.45); c.lineTo(w * 0.5, h * 0.14); c.lineTo(w * 0.7, h * 0.45); c.fill(); c.fillRect(w * 0.36, h * 0.44, w * 0.28, h * 0.22);
  c.fillStyle = '#d8231c'; c.fillRect(0, h * 0.7, w, h * 0.3);
  c.fillStyle = '#fff'; c.font = `bold ${h * 0.24}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SOLD', w / 2, h * 0.855);
};

export default [
  // "Your dad repairs furniture in a little wooden workshop beside the river."
  [69.55, 'river', (S, t, u) => {
    const c = lot(S);
    c.door.rotation.y = -1.6;
    dad(S, { x: -0.1, z: 5.9, yaw: 0.1, lean: 0.35, drop: 0.12, head: [0, 0.25, 0], mouth: 'smile', R: { at: [0.1, 0.75 + Math.abs(sin(t * 7)) * 0.16, 0.45], palm: [-1, 0, 0], curl: 0.9 }, L: A.reach(-1, -0.2, 0.66, 0.5) });
    prop(S, 'chairOut', P.makeChair, [-0.35, 0, 6.5], 2.4);
    return cam([[13, 6.4, 17], [-1, 0.2, -2]], [[6.5, 2.9, 12.5], [0, 1.2, 3]], u, 36);
  }],
  [71.85, 'shop', (S, t, u) => {
    S.state();
    chairOnBench(S);
    const hit = Math.abs(sin(t * 6.4));
    const d = dad(S, { x: -0.28, z: -0.42, yaw: 2.85, lean: 0.18, head: [0.05, 0.28, 0], mouth: 'smile', R: { at: [0.02, 1.2 + hit * 0.22, 0.47], dir: [-0.2, 0.1, 1], palm: [-1, 0, 0], curl: 0.9 }, L: { at: [-0.3, 1.16, 0.55], curl: 0.6 } });
    const h = put(S, 'hammer', P.makeHammer);
    held(d, 1, h, -0.04, [0, 0.05, 0.02]);
    h.g.rotation.set(-1.5 + hit * 0.7, 2.85, 0);
    return cam([[2.0, 1.9, 0.6], [-0.15, 1.1, -0.95]], [[1.5, 1.7, 0.0], [-0.15, 1.12, -1.0]], u, 36, { dof: ['dad', 'chairW', 'hammer'], blur: 3 });
  }],
  // "Your grandfather built the place himself."  (memory)
  [74.1, 'river', (S, t, u) => {
    const build = span(t, 74.1, 76.6);
    const c = cabin(S, [0, 0, 3.6]);
    c.roof.visible = build > 0.6;
    if (build > 0.6) c.roof.position.y = (1 - span(t, 75.6, 76.4)) * 0.7;
    c.photo.g.visible = false; c.bird.g.visible = false;
    const hit = Math.abs(sin(t * 7));
    const g = who(S, 'grandpa', LOOK.GRANDPA, { x: -1.6, z: 5.85, yaw: 2.7, lean: 0.2, head: [0.1, 0.1, 0], mouth: 'smile', R: { at: [0.12, 1.25 + hit * 0.25, 0.42], palm: [-1, 0, 0], curl: 0.9 }, L: A.reach(-1, -0.18, 1.2, 0.45) });
    const h = put(S, 'hammer', P.makeHammer);
    held(g, 1, h, -0.04, [0, 0.05, 0.02]);
    h.g.rotation.set(-1.5 + hit * 0.7, 2.7, 0);
    for (let i = 0; i < 4; i++) prop(S, 'plank' + i, P.makeCrate, [-3.4 - (i % 2) * 0.7, 0, 5.4 + i * 0.4], i);
    return cam([[-5.0, 2.2, 10.4], [-0.6, 1.3, 4.5]], [[-3.6, 1.8, 9.2], [-0.9, 1.3, 4.6]], u, 34, { grade: 'memory' });
  }],
  // "It rests on huge wooden beams."
  [76.75, 'river', (S, t, u) => {
    lot(S, { boat: false });
    return cam([[4.6, 0.28, 7.3], [1.9, 0.3, 4.6]], [[3.4, 0.22, 6.5], [0.6, 0.2, 4.2]], u, 34);
  }],
  // "Even the workbench is part of the building."
  [79.6, 'shop', (S, t, u) => {
    S.state();
    return cam([[1.6, 1.55, 1.4], [0.2, 0.75, -1.0]], [[-0.25, 0.55, 0.45], [-0.8, 0.5, -1.05]], span(t, 79.9, 81.9), 40);
  }],
  // "At six, you carved your name into that bench."  (memory)
  [82.2, 'shop', (S, t, u) => {
    S.state({ sunI: 2.6, sunColor: '#ffd08a' });
    const s = sin(t * 9) * 0.02;
    const k = who(S, 'kid6', LOOK.KID6, { x: -0.62, z: -0.42, yaw: 3.6, lean: 0.1, head: [0, 0.25, 0.1], mouth: 'flat', R: { at: [0.18 + s / 0.62, 1.48, 0.55], dir: [-0.3, -0.2, 1], palm: [-1, -0.3, 0], curl: 0.85 }, L: { at: [-0.3, 1.45, 0.55], palm: [0, -1, 0] }, y: 0 });
    carve(S, t, 82.5, 85.4);
    const tool = put(S, 'chisel', P.makeHammer, [0, 0, 0], 0, 0.45);
    held(k, 1, tool, -0.03, [0, 0.04, 0.02]);
    tool.g.rotation.set(-0.8, 0.4, 0);
    return cam([[-2.1, 1.55, 0.35], [-0.75, 0.95, -0.85]], [[-1.75, 1.3, -0.3], [-0.9, 0.92, -0.85]], span(t, 83.4, 85.2), 32, { grade: 'memory', dof: ['kid6', 'carve', 'chisel'], blur: 6 });
  }],
  // "At nine, you built a birdhouse there."  (memory)
  [85.7, 'shop', (S, t, u) => {
    S.state({ bird: false, sunI: 2.6, sunColor: '#ffd08a' });
    const hit = Math.abs(sin(t * 7.5));
    const b = prop(S, 'birdK', P.makeBirdhouse, [0.0, BENCH, -1.1], -0.15);
    const k = who(S, 'kid9', LOOK.KID9, { x: -0.42, z: -0.5, yaw: 2.55, lean: 0.05, head: [0, 0.18, 0], mouth: t > 87.6 ? 'grin' : 'flat', brow: 0.3, R: { at: [0.1, 1.5 + hit * 0.14, 0.6], palm: [-1, 0, 0], curl: 0.9 }, L: { at: [-0.22, 1.5, 0.64], curl: 0.5 } });
    const h = put(S, 'hammer', P.makeHammer, [0, 0, 0], 0, 0.7);
    held(k, 1, h, -0.03, [0, 0.05, 0.02]);
    h.g.rotation.set(-1.4 + hit * 0.6, 2.55, 0);
    return cam([[1.3, 1.55, 0.7], [-0.1, 1.1, -1.0]], [[0.75, 1.4, 0.25], [-0.02, 1.1, -1.05]], u, 33, { grade: 'memory', dof: ['kid9', 'birdK', 'hammer'], blur: 5 });
  }],
  // "It had two doors and no roof."
  [88.65, 'shop', (S, t, u) => {
    S.state({ bird: false, sunI: 2.6, sunColor: '#ffd08a' });
    prop(S, 'birdK', P.makeBirdhouse, [0.0, BENCH, -1.1], -0.35 + span(t, 88.7, 91.6) * 0.7);
    return cam([[0.06, 1.22, -0.45], [0, 1.09, -1.1]], [[0.02, 1.48, -0.55], [0, 1.08, -1.12]], span(t, 89.9, 91.3), 30, { grade: 'memory', dof: ['birdK'], blur: 8 });
  }],
  // "Your dad still keeps it on the wall."
  [91.8, 'shop', (S, t, u) => {
    S.state();
    dad(S, { x: 0.05, z: -0.3, yaw: 2.45, head: [0, -0.1, 0.06], mouth: 'smile', brow: 0.2, lean: 0.02 + idle(t), L: { at: [-0.14, 1.62, 0.42], palm: [0, 0, 1], curl: 0.15 } });
    return cam([[0.6, 1.85, 1.7], [0.4, 1.55, -1.4]], [[1.35, 1.85, 0.9], [0.72, 1.68, -1.55]], span(t, 92.4, 94.0), 33);
  }],
  // "But the owner is selling the land."
  [94.25, 'river', (S, t, u) => {
    lot(S);
    const hit = Math.abs(sin(t * 6));
    prop(S, 'sold', sign('sold', soldDraw, 1.3, 0.9), [3.1, -0.25 * (1 - span(t, 94.3, 95.6)), 7.0], -0.2);
    who(S, 'owner', LOOK.OWNER, { x: 4.05, z: 6.85, yaw: -1.45, lean: 0.08, head: [0, 0.1, 0], mouth: 'flat', R: { at: [0.1, 1.55 + hit * 0.22 * (1 - span(t, 95.6, 96)), 0.45], palm: [-1, 0, 0], curl: 0.9 } });
    dad(S, { x: -1.3, z: 6.6, yaw: 1.4, head: [0, 0.12, 0], mouth: 'flat', frown: 0.7 });
    return cam([[2.6, 1.9, 12.6], [1.2, 1.2, 5.5]], [[3.2, 1.6, 11.0], [2.2, 1.25, 6.5]], u, 34);
  }],
  // "Your dad has to be out by Monday."
  [96.6, 'shop', (S, t, u) => {
    S.state();
    dad(S, { x: -1.2, z: -0.75, yaw: 0.15, lean: 0.06, head: [-0.05, 0.22, 0.08], mouth: 'flat', frown: 0.8, gaze: [0, -0.5], L: A.hip(-1), R: A.hip(1) });
    return cam([[0.1, 1.85, 1.7], [-1.0, 1.55, -1.4]], [[-0.4, 1.8, 1.0], [-0.95, 1.66, -1.5]], u, 30);
  }],
  // "He's rented a new plot across the river."
  [99.05, 'river', (S, t, u) => {
    dad(S, { x: -1.7, z: -1.9, yaw: PI + 0.15, head: [0, 0.05, 0], mouth: 'smile', R: { at: [0.2, 1.5, 0.62], dir: [0, 0.05, 1], palm: [-1, 0, 0], curl: 0.95, index: 0.02 } });
    you(S, { x: -0.8, z: -1.7, yaw: PI - 0.15, head: [0, 0, 0], mouth: 'flat' });
    prop(S, 'padAim', (s) => P.makeMark(s, 4.8, 3.9), [0, 0, -20.5], 0, 1 + sin(t * 5) * 0.02);
    return cam([[-3.6, 2.6, 2.6], [-0.9, 1.2, -5]], [[-2.4, 3.0, 3.8], [0, 0.3, -16]], span(t, 99.6, 101.7), 36, { dof: ['dad', 'you'], blur: 1.5 });
  }],
  // "He can take his tools, but the workshop is too wide for the gate."
  [102.0, 'shop', (S, t, u) => {
    S.state();
    const d = dad(S, { x: -1.55, z: -0.1, yaw: 2.6, lean: 0.25, head: [0, 0.25, 0], mouth: 'flat', R: { at: keys(t, [[102, [0.3, 1.35, 0.55]], [102.7, [0.05, 0.75, 0.5]], [103.6, [0.3, 1.35, 0.55]]]), curl: 0.8 }, L: { at: [-0.2, 0.75, 0.5] } });
    const crate = prop(S, 'crate', P.makeCrate, [-1.0, BENCH, -1.15], 0.2);
    const h = put(S, 'hammer', P.makeHammer);
    held(d, 1, h, -0.03);
    h.g.visible = t < 102.9;
    return cam([[0.4, 1.7, 1.7], [-1.3, 1.05, -0.8]], [[0.0, 1.55, 1.3], [-1.25, 1.05, -0.9]], u, 35, { dof: ['dad', 'crate', 'hammer'], blur: 3 });
  }],
  [103.55, 'river', (S, t, u) => {
    lot(S);
    const stretch = span(t, 103.9, 105.0);
    dad(S, { x: 0, z: 11.3, yaw: PI, head: [0, 0, 0], mouth: 'flat', frown: 0.6, L: { at: [-0.2 - stretch * 0.5, 1.05, 0.3], palm: [1, 0, 0], curl: 0.1 }, R: { at: [0.2 + stretch * 0.5, 1.05, 0.3], palm: [-1, 0, 0], curl: 0.1 } });
    dim(S, 'gateW', [0, 1.75, 10.6], 2.44, '#ffd45a').g.visible = t > 104.3;
    dim(S, 'cabW', [0, 3.75, 5.3], 4.75, '#ff6a4a').g.visible = t > 104.9;
    return cam([[0.6, 3.6, 17.5], [0, 1.5, 7]], [[0, 3.0, 15.8], [0, 1.6, 7]], u, 36);
  }],
  // "A truck can't reach it."
  [106.25, 'river', (S, t, u) => {
    lot(S);
    const x = keys(t, [[106.25, 9], [107.2, 3.55], [107.45, 3.75], [108.2, 3.6]]);
    prop(S, 'truck', P.makeTruck, [x, 0, 13.2], PI);
    dad(S, { x: -1.9, z: 11.4, yaw: 1.1, head: [keys(t, [[107.2, 0], [107.6, 0.3]]), 0, 0], mouth: 'flat', frown: 0.9, L: A.head(-1) });
    return cam([[-5.5, 4.2, 18.5], [0.5, 1.0, 9]], [[-4.2, 3.6, 17.0], [0.2, 1.0, 9]], u, 38);
  }],
  // "He shows you an old photograph."
  [108.25, 'shop', (S, t, u) => {
    S.state({ photo: false });
    const show = span(t, 108.35, 109.2);
    const d = dad(S, { x: -0.45, z: -0.2, yaw: 0.9, lean: 0.08, head: [0, 0.2, 0], mouth: 'smile', R: { at: mix3([0.15, 0.9, 0.2], [0.05, 1.2, 0.46], show), dir: [-0.3, 0.6, 0.7], palm: [-0.3, 0.2, 1], curl: 0.55, index: 0.4, thumb: 0.5 } });
    you(S, { x: 0.45, z: 0.0, yaw: -1.0, lean: 0.14, head: [0, 0.2, -0.08], mouth: show > 0.7 ? 'o' : 'smile', brow: show * 0.6, gaze: [-0.4, -0.4] });
    const p = prop(S, 'photoH', P.makePhoto, [0, 0, 0], 0.6);
    held(d, 1, p, 0.06, [0, 0.07, 0.03]);
    return cam([[0.3, 1.6, 2.1], [-0.05, 1.25, -0.2]], [[0.15, 1.55, 1.6], [-0.05, 1.28, -0.15]], u, 34, { dof: ['dad', 'you', 'photoH'], blur: 7 });
  }],
  // "Grandpa is standing in the doorway, holding your dad as a baby."
  [110.75, 'shop', (S, t, u) => {
    S.state({ photo: false });
    prop(S, 'photoBig', P.makePhoto, [0, 1.35, 0.4], sin(t * 0.8) * 0.05, 1.5);
    const d = dad(S, { x: -0.75, z: 0.1, yaw: 0.55, mouth: 'smile', R: { to: [-0.14, 1.19, 0.41], dir: [1, 0.3, 0], palm: [0, 0, 1], curl: 0.5 } });
    return cam([[0.02, 1.36, 1.3], [0, 1.35, 0.4]], [[0, 1.38, 0.96], [0, 1.37, 0.4]], u, 30, { grade: 'memory', dof: ['dad', 'photoBig'], blur: 10 });
  }],
  // Dad: "We'll build another one."
  [114.85, 'shop', (S, t, u) => {
    S.state({ photo: false });
    const d = dad(S, { x: -0.35, z: -0.15, yaw: 0.55, lean: 0.03, head: [sin(t * 3) * 0.04, 0.08, 0.04], mouth: t < 116.2 ? talk(t) : 'smile', brow: 0.3, frown: 0.35, gaze: [0.3, 0], R: { at: [0.08, 1.08, 0.3], dir: [-0.5, 0.5, 0.6], palm: [0, 0.2, 1], curl: 0.55 }, L: A.hip(-1) });
    const p = prop(S, 'photoH', P.makePhoto, [0, 0, 0], 0.4);
    held(d, 1, p, 0.06, [0, 0.07, 0.03]);
    return cam([[0.3, 1.66, 1.75], [-0.33, 1.45, -0.15]], [[0.2, 1.64, 1.45], [-0.33, 1.48, -0.15]], u, 30, { dof: ['dad', 'photoH'], blur: 8 });
  }],
  // "He slips the photograph into his pocket."
  [116.65, 'shop', (S, t, u) => {
    S.state({ photo: false });
    const k = span(t, 116.75, 117.9);
    const d = dad(S, { x: -0.35, z: -0.15, yaw: 0.25, head: [0, 0.3, 0], mouth: 'flat', frown: 0.4, gaze: [0, -0.7], R: { at: keys(t, [[116.65, [0.08, 1.08, 0.32]], [117.4, [0.1, 1.33, 0.24]], [117.95, [0.1, 1.14, 0.2]], [118.6, [0.24, 0.85, 0.1]]]), dir: [-1, 0.1, 0], palm: [0, 0, -1], curl: 0.5 } });
    const p = prop(S, 'photoH', P.makePhoto, [0, 0, 0], 0.25);
    const q = d.pocketPos();
    held(d, 1, p, 0.05, [0, 0.07, -0.02]);
    if (t > 117.35) p.g.position.lerp(V(q.x, q.y - 0.04, q.z + 0.012), span(t, 117.35, 117.9));
    p.g.visible = t < 118.3;
    return cam([[0.2, 1.55, 1.35], [-0.3, 1.33, -0.1]], [[0.1, 1.5, 1.15], [-0.3, 1.3, -0.1]], u, 30, { dof: ['dad', 'photoH'], blur: 8 });
  }],
  // "You look at the workshop."
  [119.35, 'river', (S, t, u) => {
    lot(S);
    you(S, { x: -1.3, z: 7.6, yaw: PI - 0.15, head: [keys(t, [[119.5, -0.35], [120.9, 0.3]]), -0.08, 0], mouth: 'flat', lean: idle(t) });
    return cam([[-2.6, 2.0, 10.4], [-0.5, 1.6, 4.5]], [[-2.2, 1.85, 9.7], [-0.3, 1.8, 4.5]], u, 36);
  }],
  // "Then you look at your hand."
  [121.3, 'river', (S, t, u) => {
    lot(S);
    const k = span(t, 121.4, 122.2);
    const y = you(S, { x: -1.3, z: 7.6, yaw: 0.15, head: [0, 0.32 * k, 0], gaze: [0, -0.7 * k], mouth: 'flat', brow: 0.5, R: A.offer(1, lerp(0.8, 1.2, k), 0.36) });
    const h = y.hand(1, [0, 0.05, 0.02]);
    return cam([[h.x - 0.35, 1.95, h.z + 1.7], [h.x - 0.06, 1.3, h.z - 0.15]], [[h.x - 0.12, 1.75, h.z + 0.75], [h.x, 1.2, h.z]], span(t, 121.9, 123.3), 32, { dof: ['you'], blur: 9 });
  }],
  // "Could you fit the whole thing in your pocket?"
  [123.45, 'river', (S, t, u) => {
    const y = you(S, { x: -1.3, z: 7.6, yaw: 0.15, head: [0, 0.3, 0], gaze: [0, -0.7], mouth: t > 124.6 ? 'smile' : 'o', brow: span(t, 123.6, 124.3), R: A.offer(1, 1.2, 0.36) });
    const h = y.hand(1, [0, 0.055, 0.025]);
    const c = cabin(S, [h.x, h.y + 0.004, h.z], 0.15 + (t - 123.45) * 0.5, 0.028 * span(t, 123.6, 124.4) + 0.0001);
    return cam([[h.x - 0.3, h.y + 0.32, h.z + 0.95], [h.x - 0.05, h.y + 0.14, h.z]], [[h.x - 0.14, h.y + 0.2, h.z + 0.55], [h.x, h.y + 0.09, h.z]], u, 30, { grade: 'dream', dof: ['you', 'cabin'], blur: 10 });
  }],
];

// the initials appearing stroke by stroke on the bench edge
function carve(S, t, a, b) {
  const o = S.get('carve', (s) => {
    const m = P.makeMark(s, 0.001, 0.001);
    m.g.clear();
    const pl = P.plane(0.44, 0.12, P.initialsDraw(0), m.g, [0, 0, 0]);
    let last = -1;
    m.draw = (k) => {
      const q = Math.ceil(7 * k);
      if (q === last) return;
      last = q;
      const cv = pl.material.map.image;
      P.initialsDraw(k)(cv.getContext('2d'), cv.width, cv.height);
      pl.material.map.needsUpdate = true;
    };
    return m;
  });
  o.g.visible = true;
  o.g.position.set(-0.9, 0.9, -0.843);
  o.draw(clamp((t - a) / (b - a)));
}
