// 206 - 287 s: too many clocks.
import { V, clamp, lerp, ease, span, keys, mix3, A, talk, walkTo, sitting, kneeling, put, held, fx, shrink, cam, shake, rel, you, dad, who, van, prop, idle, sin, cos, PI, P, LOOK, table } from './common';
import { ringClock } from './ch1';

const GOODS = [
  ['washer', P.makeWasher, 0.13, 1.0, 0.7],
  ['mirror', P.makeMirror, 0.09, 1.6, 0.75],
  ['moto', P.makeMoto, 0.1, 1.1, 1.0],
  ['cake', P.makeCake, 0.13, 1.3, 0.65],
];
const goods = (S, i, pos, ry = 0, s = 1) => prop(S, GOODS[i][0], GOODS[i][1], pos, ry, s);
const boxes = (S, n, x0, y, z) => { for (let i = 0; i < n; i++) prop(S, 'bx' + i, P.makeBox, [x0 + i * 0.36, y, z], 0.1 * (i - 1)); };
const toteOn = (S, y, side = 1) => {
  const b = prop(S, 'tote', P.makeTote);
  const p = y.hand(side, [0, 0.07, 0.02]);
  b.g.position.set(p.x, p.y - 0.42, p.z);
  return b;
};
const shoulderTote = { at: [0.34, 0.86, 0.06], dir: [0, -1, 0.1], palm: [-1, 0, 0], curl: 0.95 };

// one shot per item: you touch it and it folds down into a box
const pick = (i, start, extraX = 0) => [start, 'street', (S, t, u) => {
  const [name, make, small, h, w] = GOODS[i];
  const o = goods(S, i, [0.55, 0, 1.5], -0.25);
  const at = start + 0.6;
  if (t >= at) shrink(S, o, t, at, 0.8, small, { from: [0.55, 0, 1.5], to: [-0.1, 0.5, 1.7], size: w, height: h });
  o.g.rotation.y = -0.25;
  const r = span(t, start + 0.1, at);
  you(S, { x: -0.55, z: 1.45, yaw: 1.5, lean: 0.14 + 0.1 * r, head: [0, 0.2, 0], mouth: t > at + 0.7 ? 'grin' : 'smile', R: { at: mix3([0.2, 0.9, 0.2], [0.12, 0.92, 0.55], r), palm: [0, -1, 0], curl: 0.1 }, L: A.carry(-1, 0.85, 0.3, 0.16) });
  prop(S, 'bx0', P.makeBox, [-0.42, 0.74, 1.72], PI / 2);
  return cam([[0.1, 1.45, 5.0], [0.05, 0.85, 1.5]], [[0.05, 1.35, 4.4], [0, 0.8, 1.55]], u, 33, { dof: ['you', name, 'bx0'], blur: 4 });
}];

export default [
  // "On Saturday, you collect four orders from the same block."
  [206.15, 'street', (S, t, u) => {
    GOODS.forEach((g, i) => goods(S, i, [-4.6 + i * 3.1, 0, 0.6], -0.2));
    const w = walkTo(t, 206.2, 210.2, [-6.2, 2.0], [1.0, 2.0]);
    const y = you(S, { ...w, head: [sin(t * 1.3) * 0.3, 0.05, 0], mouth: 'smile', R: { at: [0.3, 0.9, 0.2] } });
    return cam([[-4.5, 3.0, 9.5], [-2.8, 0.9, 0.5]], [[2.0, 2.6, 9.0], [0.6, 0.9, 0.6]], u, 38);
  }],
  pick(0, 210.55), // "A washing machine."
  pick(1, 212.3),  // "A huge mirror."
  pick(2, 214.25), // "A motorcycle."
  pick(3, 216.0),  // "And a giant wedding cake."
  // "You put them in four little boxes."
  [218.6, 'street', (S, t, u) => {
    const bx = [-0.54, -0.18, 0.18, 0.54];
    bx.forEach((x, i) => {
      const b = prop(S, 'bx' + i, P.makeBox, [x, 0.86, 1.9], 0);
      b.lid.rotation.x = -1.9 * (1 - span(t, 219.6 + i * 0.28, 219.95 + i * 0.28));
      const d = span(t, 218.65 + i * 0.22, 219.3 + i * 0.22);
      goods(S, i, [x, lerp(1.35, 0.875, d), 1.9], -0.25, GOODS[i][2] * 0.55);
    });
    table(S, 'table', [0, 0, 1.9], 1.5, 0.5, 0.86);
    you(S, { x: 0, z: 1.3, yaw: 0, lean: 0.2, head: [0, 0.34, 0], mouth: 'smile', gaze: [0, -0.7], L: { at: [-0.42, 1.0, 0.5], palm: [0, -1, 0], curl: 0.2 }, R: { at: [0.42, 1.0, 0.5], palm: [0, -1, 0], curl: 0.2 } });
    return cam([[0.3, 1.9, 4.2], [0, 1.05, 1.8]], [[0, 1.75, 3.5], [0, 0.95, 1.85]], u, 32, { dof: ['you', 'bx0', 'bx1', 'bx2', 'bx3', 'washer', 'mirror', 'moto', 'cake', 'table'], blur: 6 });
  }],
  // "You used to need a truck."
  [221.45, 'street', (S, t, u) => {
    prop(S, 'truck', P.makeTruck, [lerp(-1.0, 0.4, u), 0, 4.6], 0);
    you(S, { x: -3.0, z: 2.0, yaw: 0.9, head: [0, -0.1, 0], mouth: 'smile', brow: 0.3 });
    return cam([[0, 2.8, 15], [-0.5, 1.3, 3.5]], [[0.2, 2.5, 13.5], [-0.3, 1.3, 3.5]], u, 36, { grade: 'memory' });
  }],
  // "Today, you only need a tote bag."
  [223.5, 'street', (S, t, u) => {
    const up = span(t, 223.7, 224.5);
    const y = you(S, { x: 0, z: 1.7, yaw: 0.25, head: [0, -0.05, 0.08], mouth: 'grin', brow: 0.8, R: { at: mix3([0.34, 0.86, 0.06], [0.34, 1.35, 0.35], up), dir: [0, -1, 0.1], palm: [-1, 0, 0], curl: 0.95 }, L: A.hip(-1) });
    const tb = toteOn(S, y);
    tb.g.rotation.z = sin(t * 6) * 0.05;
    return cam([[0.3, 1.5, 4.8], [0.15, 1.05, 1.8]], [[0.25, 1.4, 3.9], [0.2, 1.08, 1.85]], u, 33, { dof: ['you', 'tote'], blur: 6 });
  }],
  // "Your first customer is late."
  [226.3, 'street', (S, t, u) => {
    const y = you(S, { x: -0.6, z: 0.4, yaw: 0.2, head: [keys(t, [[227.0, 0], [227.4, 0.3], [228.0, 0.0]]), 0.2, 0], mouth: 'flat', frown: 0.5, footR: [0.11, 0.065 + Math.max(0, sin(t * 11)) * 0.04, 0.12], R: shoulderTote, L: { at: [0.02, 1.12, 0.3], dir: [1, 0.1, 0], palm: [0, -0.2, -1], curl: 0.5 } });
    toteOn(S, y);
    ringClock(S, 'clkL', [0.15, 2.05, 0.4], clamp(0.3 + (t - 226.3) * 0.12), 1);
    return cam([[0.4, 1.6, 4.6], [-0.3, 1.3, 0.4]], [[0.1, 1.55, 3.8], [-0.35, 1.35, 0.4]], u, 33, { dof: ['you', 'tote', 'clkL'], blur: 4 });
  }],
  // "Your second customer changes the delivery address."
  [228.65, 'street', (S, t, u) => {
    const w = walkTo(t, 229.9, 231.9, [0.2, 1.8], [-3.0, 1.8]);
    const moving = t > 229.9;
    const y = you(S, { x: moving ? w.x : 0.2, z: 1.8, yaw: moving ? w.yaw : 0.2, walk: moving ? w.walk : undefined, head: [0, 0.05, 0.1], mouth: talk(t), frown: 0.6, L: A.phone(-1), R: shoulderTote });
    toteOn(S, y);
    const ph = prop(S, 'phone', P.makePhone);
    held(y, -1, ph, 0.03, [0, 0.05, 0.02]);
    return cam([[1.0, 1.6, 6.0], [-0.3, 1.2, 1.6]], [[-0.6, 1.6, 6.2], [-1.4, 1.2, 1.6]], u, 34, { dof: ['you', 'tote'], blur: 3 });
  }],
  // "You're busy accepting another job when something moves inside your bag."
  [231.95, 'street', (S, t, u) => {
    const look = span(t, 234.9, 235.3);
    const y = you(S, { x: -1.0, z: 1.8, yaw: 0.3, head: [0, lerp(0.05, 0.45, look), lerp(0.1, -0.1, look)], mouth: look > 0.5 ? 'o' : talk(t), brow: look, gaze: [0.5 * look, -0.8 * look], L: A.phone(-1), R: shoulderTote });
    const b = toteOn(S, y);
    const jolt = t > 234.3 ? Math.max(0, sin(t * 19)) * span(t, 234.3, 234.8) : 0;
    b.body.scale.set(1 + jolt * 0.22, 1 - jolt * 0.06, 1 + jolt * 0.4);
    b.g.rotation.z = jolt * 0.2 * sin(t * 31);
    const ph = prop(S, 'phone', P.makePhone);
    held(y, -1, ph, 0.03, [0, 0.05, 0.02]);
    const c = b.g.position;
    return cam([[c.x + 0.4, 1.6, c.z + 3.8], [-0.9, 1.2, 1.8]], [[c.x + 0.2, c.y + 0.55, c.z + 1.25], [c.x - 0.1, c.y + 0.2, c.z]], span(t, 233.8, 235.2), 32, { dof: ['you', 'tote'], blur: 6 });
  }],
  // "The motorcycle's wheel pushes through the bottom."
  [237.75, 'street', (S, t, u) => {
    const y = you(S, { x: -1.0, z: 1.8, yaw: 0.3, mouth: 'o', brow: 1, R: shoulderTote });
    const b = toteOn(S, y);
    b.g.rotation.z = sin(t * 27) * 0.05;
    const c = b.g.position;
    const k = span(t, 238.3, 239.8);
    const m = goods(S, 2, [c.x + 0.07, c.y + 0.0 - k * 0.11, c.z], 0, 0.1 + k * 0.12);
    m.wheels.forEach((w) => (w.rotation.z = -t * 6));
    fx(S, 'rip', t, 238.0, 1.5, [c.x, c.y, c.z], [c.x, c.y, c.z], 0.2, 0.15);
    return shake(cam([[c.x + 0.25, c.y + 0.0, c.z + 1.2], [c.x, c.y + 0.02, c.z]], [[c.x + 0.15, c.y - 0.08, c.z + 0.9], [c.x, c.y - 0.04, c.z]], u, 33, { dof: ['tote', 'moto'], blur: 10 }), t, 238.1, 0.008);
  }],
  // "You stumble into an empty loading area and drop the bag."
  [240.85, 'street', (S, t, u) => {
    loading(S);
    const w = walkTo(t, 240.9, 243.0, [-3.4, 1.9], [-0.7, 1.7], 11);
    const fall = span(t, 242.6, 243.3);
    const y = you(S, { ...w, lean: 0.25 + fall * 0.45, drop: fall * 0.2, sway: sin(t * 9) * 0.1, head: [0, 0.1, 0], mouth: 'o', brow: 1, R: fall < 0.4 ? { at: [0.3, 0.9, 0.35], curl: 0.9 } : { at: [0.35, 1.0, 0.5], curl: 0.05 }, L: A.up(-1) });
    const b = prop(S, 'tote', P.makeTote);
    if (t < 242.8) { const p = y.hand(1, [0, 0.07, 0.02]); b.g.position.set(p.x, p.y - 0.4, p.z); }
    else { const k = clamp((t - 242.8) / 0.75); b.g.position.set(lerp(-0.4, 0.55, k), lerp(0.55, 0.05, k * k), 1.75); b.g.rotation.z = -k * 1.6; }
    return cam([[-1.0, 1.7, 6.6], [-1.0, 0.9, 1.6]], [[0.2, 1.5, 5.6], [-0.2, 0.75, 1.7]], u, 37);
  }],
  // "The motorcycle clatters onto the concrete."
  [244.45, 'street', (S, t, u) => {
    loading(S);
    mess(S, t, { moto: true });
    you(S, { x: -1.7, z: 1.3, yaw: 1.2, lean: -0.1, mouth: 'o', brow: 1, L: A.head(-1), R: A.head(1) });
    return shake(cam([[0.6, 1.3, 5.6], [0, 0.6, 1.6]], [[0.4, 1.2, 5.0], [0.1, 0.55, 1.6]], u, 36), t, 246.8, 0.05);
  }],
  // "The washing machine grows."
  [247.55, 'street', (S, t, u) => {
    loading(S);
    mess(S, t, { moto: true, washer: true });
    you(S, { x: -2.4, z: 1.3, yaw: 1.3, mouth: 'o', brow: 1, L: A.up(-1), R: A.up(1) });
    return shake(cam([[-0.2, 1.5, 6.6], [-0.3, 0.7, 1.4]], [[-0.3, 1.4, 6.0], [-0.4, 0.7, 1.4]], u, 36), t, 249.0, 0.05);
  }],
  // "The mirror falls over and cracks."
  [249.7, 'street', (S, t, u) => {
    loading(S);
    mess(S, t, { moto: true, washer: true, mirror: true });
    you(S, { x: -2.4, z: 1.3, yaw: 1.3, lean: 0.1, mouth: 'o', frown: 0.7, brow: 0.9, L: A.face(-1), R: A.face(1) });
    return shake(cam([[1.0, 1.9, 5.8], [1.0, 0.5, 1.7]], [[1.2, 1.7, 4.8], [1.35, 0.3, 1.9]], u, 35), t, 251.65, 0.035);
  }],
  // "Then a five-tier cake appears beside them."
  [252.95, 'street', (S, t, u) => {
    loading(S);
    mess(S, t, { moto: true, washer: true, mirror: true, cake: true });
    you(S, { x: -2.4, z: 1.3, yaw: 1.3, mouth: 'o', brow: 1, gaze: [0.4, 0] });
    return shake(cam([[-0.2, 1.7, 7.0], [-0.2, 0.9, 1.3]], [[-0.3, 1.6, 6.2], [-0.4, 0.95, 1.2]], u, 36), t, 253.35, 0.04);
  }],
  // "The bag has turned upside down."
  [256.3, 'street', (S, t, u) => {
    loading(S);
    const roll = span(t, 256.5, 257.4);
    const b = prop(S, 'tote', P.makeTote, [0.2, lerp(0.05, 0.36, roll), 2.4], 0.2, 1.1);
    b.g.rotation.z = lerp(-1.6, -PI, roll);
    return cam([[0.7, 0.9, 3.8], [0.2, 0.2, 2.4]], [[0.5, 0.75, 3.4], [0.2, 0.2, 2.4]], u, 34);
  }],
  // "So has the cake."
  [258.55, 'street', (S, t, u) => {
    loading(S);
    mess(S, 262, { moto: true, washer: true, mirror: true });
    const tip = span(t, 258.6, 259.55);
    const c = goods(S, 3, [-1.2, 0, 1.4]);
    c.g.rotation.z = tip * PI;
    c.g.position.set(-1.2 + tip * 0.2, lerp(0, 1.28, sin(PI / 2 * tip)) - span(t, 259.3, 259.65) * 0.18, 1.4);
    prop(S, 'splat', P.makeSplat, [-1.0, 0, 1.4], 0, span(t, 259.45, 259.9) + 0.001);
    you(S, { x: -2.9, z: 1.5, yaw: 1.4, lean: -0.1, mouth: 'o', brow: 1, L: A.head(-1), R: A.head(1) });
    return shake(cam([[-1.0, 1.6, 5.8], [-1.3, 0.8, 1.4]], [[-1.0, 1.4, 5.0], [-1.25, 0.6, 1.4]], u, 36), t, 259.55, 0.04);
  }],
  // "You stare at a pile of deliveries and a mountain of frosting."
  [260.1, 'street', (S, t, u) => {
    loading(S);
    wreck(S);
    const y = you(S, { x: -0.3, z: 3.0, yaw: PI + 0.15, lean: 0.12, head: [0, 0.3, 0.12], mouth: 'flat', frown: 0.5 });
    return cam([[-1.0, 2.4, 6.6], [0, 0.6, 1.4]], [[0.6, 4.4, 6.4], [0, 0.2, 1.4]], u, 36);
  }],
  // "You call every customer and refund their money."
  [264.95, 'street', (S, t, u) => {
    loading(S);
    wreck(S);
    table(S, 'seat', [-2.5, 0, 2.93], 0.55, 0.45, 0.36);
    const y = you(S, { x: -2.5, z: 3.0, yaw: 0.25, ...sitting(0.36), lean: 0.3, head: [0, 0.2 + sin(t * 4) * 0.08, 0.12], mouth: talk(t), frown: 0.9, brow: 0.5, L: { ...A.phone(-1), at: [-0.21, 1.08, 0.2] }, R: { at: [0.1, 0.68, 0.42], curl: 0.6 } });
    const ph = prop(S, 'phone', P.makePhone);
    held(y, -1, ph, 0.03, [0, 0.05, 0.02]);
    coins(S, t, 266.1, [-1.5, 1.6, 3.3], -1);
    return cam([[-1.8, 1.5, 6.6], [-2.1, 0.95, 3.0]], [[-2.0, 1.4, 5.8], [-2.25, 0.95, 3.0]], u, 34, { dof: ['you', 'seat', 'coins'], blur: 4 });
  }],
  // "The baker has to make another wedding cake."
  [268.65, 'street', (S, t, u) => {
    wreck(S);
    loading(S);
    who(S, 'baker', LOOK.BAKER, { x: -0.6, z: 3.4, yaw: 0.15, lean: -0.02, head: [keys(t, [[269.6, 0.3], [270.3, 0]]), sin(t * 5) * 0.12, 0], mouth: t > 270 ? 'flat' : 'o', frown: 0.9, L: A.head(-1), R: A.head(1) });
    return cam([[-0.4, 1.7, 7.0], [-0.55, 1.15, 2.8]], [[-0.5, 1.65, 6.0], [-0.6, 1.2, 3.0]], u, 34, { dof: ['baker'], blur: 4 });
  }],
  // "You spend a week's earnings on the cake and a new mirror."
  [271.7, 'street', (S, t, u) => {
    const m = goods(S, 1, [1.15, 0, 1.6], -0.3);
    goods(S, 3, [-1.25, 0, 1.6], 0);
    const y = you(S, { x: 0, z: 1.7, yaw: 0.1, head: [0, keys(t, [[273, 0.25], [274, 0.35]]), 0.06], mouth: 'flat', frown: 0.8, gaze: [0, -0.6], L: A.offer(-1, 1.02, 0.38), R: A.offer(1, 1.02, 0.38) });
    coins(S, t, 272.0, y.hand(-1, [0, 0.06, 0.03]).toArray(), 1);
    return cam([[0.3, 1.8, 6.0], [0, 0.95, 1.6]], [[0.1, 1.55, 4.8], [0, 1.0, 1.7]], u, 34);
  }],
  // "When your dad picks you up, you can't look at him."
  [276.2, 'street', (S, t, u) => {
    const x = keys(t, [[276.2, -7], [277.6, -0.6]]);
    van(S, [x, 0, -0.1], 0);
    dad(S, { x: 0.55, z: 2.2, yaw: -1.3, head: [0, 0.14, 0], mouth: 'flat', brow: 0.4, frown: 0.5 }).root.visible = t > 277.6;
    you(S, { x: -0.45, z: 2.2, yaw: -0.2, lean: 0.12, head: [-0.2, 0.42, 0], mouth: 'flat', frown: 0.9, gaze: [-0.5, -0.8] });
    return cam([[-0.2, 2.0, 9.5], [-0.8, 1.0, 3]], [[0.0, 1.6, 6.0], [0, 1.2, 2.3]], span(t, 277.4, 279.2), 36);
  }],
  // Dad: "You could have been under that motorcycle."
  [279.3, 'street', (S, t, u) => {
    van(S, [-0.6, 0, -0.3], 0);
    dad(S, { x: 0.45, z: 2.2, yaw: -1.25, lean: 0.14, drop: 0.06, head: [0, 0.18, 0], mouth: t < 281.0 ? talk(t) : 'flat', frown: 1, brow: 0.6, L: { at: [-0.25, 1.0, 0.4], palm: [1, 0.4, 0], curl: 0.2 } });
    you(S, { x: -0.4, z: 2.2, yaw: 0.35, lean: 0.14, head: [-0.1, 0.4, 0], mouth: 'flat', frown: 0.9, gaze: [-0.3, -0.8] });
    return cam([[-0.25, 1.65, 5.0], [0.05, 1.35, 2.2]], [[-0.2, 1.6, 4.2], [0.05, 1.4, 2.2]], u, 33, { dof: ['you', 'dad'], blur: 7 });
  }],
  // "You thought the worst thing was losing money."
  [281.75, 'street', (S, t, u) => {
    const y = you(S, { x: -0.3, z: 2.2, yaw: 0.3, head: [0, 0.32, 0], mouth: 'flat', frown: 0.7, gaze: [0, -0.7], R: A.offer(1, 1.02, 0.36) });
    const h = y.hand(1, [0, 0.06, 0.03]);
    coins(S, t, 281.9, h.toArray(), 1);
    return cam([[h.x + 0.3, h.y + 0.45, h.z + 1.5], [h.x, h.y, h.z]], [[h.x + 0.15, h.y + 0.35, h.z + 1.05], [h.x, h.y - 0.02, h.z]], u, 32, { dof: ['you', 'coins'], blur: 9 });
  }],
  // "Your dad was worried about losing you."
  [284.4, 'street', (S, t, u) => {
    const k = span(t, 284.7, 285.7);
    const y = you(S, { x: -0.25, z: 2.2, yaw: 0.45, lean: 0.08, head: [0.25 * k, lerp(0.35, -0.02, k), 0], mouth: k > 0.8 ? 'smile' : 'flat', brow: k * 0.6, gaze: [0.4 * k, 0] });
    dad(S, { x: 0.38, z: 2.15, yaw: -0.65, lean: 0.08, head: [-0.1, 0.15, 0.08], mouth: 'smile', brow: 0.5, frown: 0.3, L: { to: y.torso.localToWorld(V(0.17, 0.47, 0)).toArray(), dir: [-1, -0.2, 0], palm: [0, -1, 0], curl: 0.35 } });
    return cam([[0.1, 1.68, 4.4], [0.05, 1.4, 2.2]], [[0.05, 1.62, 3.5], [0.05, 1.42, 2.2]], u, 33, { dof: ['you', 'dad'], blur: 9 });
  }],
];

function loading(S) {
  prop(S, 'bay', (s) => P.makeMark(s, 6.4, 3.0, '#f4c430'), [-0.2, 0, 1.6]);
  for (const [i, x] of [-4.2, 3.9].entries()) prop(S, 'stack' + i, P.makeCrate, [x, 0, 0.3], i, 1.6);
}
// the deliveries reappearing, each on its own clock
function mess(S, t, show) {
  if (show.moto) {
    const k = clamp((t - 244.9) / 0.6);
    const m = goods(S, 2, [0.1, 0, 1.6], 0.3);
    if (t < 247.55) {
      shrink(S, m, t, 244.9, 0.6, 0.12, { from: [0.55, 0.05, 1.75], to: [0.1, 0, 1.6], size: 1.0, height: 1.0, grow: true, name: 'fm' });
      const fallen = span(t, 246.3, 246.82);
      m.g.rotation.set(fallen * 1.35, 0.3, 0);
      m.g.position.y += fallen * 0.18 + Math.max(0, sin((t - 245.5) * 9)) * 0.14 * (1 - fallen) * (t > 245.5 ? 1 : 0);
    } else { m.g.rotation.set(1.35, 0.3, 0); m.g.position.y = 0.18; }
  }
  if (show.washer) {
    const w = goods(S, 0, [-1.3, 0, 1.0], 0.3);
    if (t < 249.7) { shrink(S, w, t, 248.25, 0.75, 0.1, { from: [-0.7, 0, 1.6], to: [-1.3, 0, 1.0], size: 0.7, height: 1.0, grow: t >= 248.25, name: 'fw' }); if (t < 248.25) { w.g.scale.setScalar(0.1 + Math.abs(sin(t * 24)) * 0.015); w.g.position.set(-0.7, 0, 1.6); } }
    w.g.rotation.y = 0.3;
  }
  if (show.mirror) {
    const m = goods(S, 1, [1.7, 0, 1.0], -0.25);
    if (t < 252.9) shrink(S, m, t, 249.85, 0.55, 0.09, { from: [1.2, 0, 1.6], to: [1.7, 0, 1.2], size: 0.7, height: 1.5, grow: true, name: 'fr' });
    else m.g.position.set(1.7, 0, 1.2);
    const fall = span(t, 251.0, 251.65);
    m.g.rotation.set(-fall * fall * 1.5, -0.25, 0);
    m.g.position.y = fall * 0.04;
    m.cracks.visible = t > 251.65;
  }
  if (show.cake) {
    const c = goods(S, 3, [-0.6, 0, 0.55], 0);
    shrink(S, c, t, 253.3, 0.75, 0.1, { from: [-0.6, 0, 0.55], size: 0.7, height: 1.4, grow: true, name: 'fc' });
  }
}
function wreck(S) {
  goods(S, 2, [0.1, 0.18, 1.6], 0.3).g.rotation.set(1.35, 0.3, 0);
  goods(S, 0, [-1.3, 0, 1.0], 0.3);
  const m = goods(S, 1, [1.7, 0.04, 1.2], -0.25);
  m.g.rotation.set(-1.5, -0.25, 0);
  m.cracks.visible = true;
  const c = goods(S, 3, [-0.1, 1.05, 1.9], 0);
  c.g.rotation.z = PI * 0.95;
  prop(S, 'splat', P.makeSplat, [0, 0, 1.9], 0, 1.15);
  const b = prop(S, 'tote', P.makeTote, [1.0, 0.36, 2.7], 0.2, 1.1);
  b.g.rotation.z = -PI;
}
function coins(S, t, start, at, dir) {
  const o = S.get('coins', P.makeCoins);
  o.g.visible = true;
  o.g.position.set(at[0], at[1], at[2]);
  o.coins.forEach((c, i) => {
    const k = clamp((t - start - i * 0.07) / 0.9);
    c.m.visible = dir > 0 ? t > start - 1 : k > 0 && k < 1;
    c.m.position.set(c.x * (0.1 + k * 0.8), dir > 0 ? (k > 0 ? -k * k * 1.1 : c.d * 0.03) : -k * 0.3 + sin(PI * k) * 0.3, c.z * (0.15 + k * 0.6));
    c.m.rotation.set(k * c.s * 3, 0, k * c.s * 2);
  });
}
