// 287 - 420 s: the much bigger delivery, and getting the order right.
import { V, clamp, lerp, ease, span, keys, mix3, A, talk, walkTo, sitting, kneeling, put, held, fx, shrink, cam, shake, rel, you, youJ, dad, who, van, prop, cabin, boat, container, idle, sin, cos, PI, P, LOOK, dim } from './common';

const PAD = [0, 0, -20.5];
const oldLot = (S, o = {}) => {
  let c;
  if (o.cabin !== false) { c = cabin(S, [0, 0, 3.6]); }
  if (o.boat !== false) boat(S, [0, 0.07, 0.55], 0);
  return c;
};
const beside = (S) => container(S, [3.9, 0, -20.5], PI / 2);
const onPad = (S) => container(S, [0, 0, -20.5], 0);
const floatBoat = (S, t, x, z, ry) => {
  const b = boat(S, [x, -0.33 + sin(t * 2.2) * 0.022, z], ry);
  b.g.rotation.z = sin(t * 1.7) * 0.018;
  b.g.rotation.x = sin(t * 2.0 + 1) * 0.02;
  return b;
};
const miniInHand = (S, person, side, s = 0.028, ry = 0.3) => {
  const h = person.hand(side, [0, 0.058, 0.03]);
  return cabin(S, [h.x, h.y + 0.004, h.z], ry, s);
};

export default [
  // "The next morning, you're back at the workshop."
  [287.2, 'river', (S, t, u) => {
    const c = oldLot(S);
    c.door.rotation.y = -1.6 * span(t, 288.6, 289.6);
    you(S, { ...walkTo(t, 287.3, 289.8, [-3.2, 9.6], [-0.3, 5.9]), mouth: 'smile', head: [0, 0, 0] });
    return cam([[-7.0, 3.2, 14.0], [-1.0, 1.2, 5.0]], [[-4.0, 2.2, 11.0], [-0.3, 1.3, 4.6]], u, 36, { grade: 'morning' });
  }],
  // "Your dad is taking the birdhouse off the wall."
  [290.05, 'shop', (S, t, u) => {
    S.state({ bird: false, sunColor: '#ffe6c0' });
    const lift = span(t, 291.2, 292.2);
    const bx = lerp(0.8, 0.45, lift), by = lerp(1.6, 1.3, lift), bz = lerp(-1.5, -0.85, lift);
    prop(S, 'birdK', P.makeBirdhouse, [bx, by, bz], 0.2 * lift);
    dad(S, { x: 0.45, z: -0.4, yaw: PI - lift * 0.9, head: [-0.1 * (1 - lift), 0.1, 0], mouth: 'smile', L: { to: [bx + 0.15, by + 0.1, bz], dir: [0, 0.3, -1], palm: [-1, 0, 0], curl: 0.4 }, R: { to: [bx - 0.15, by + 0.1, bz], dir: [0, 0.3, -1], palm: [1, 0, 0], curl: 0.4 } });
    return cam([[1.7, 1.9, 1.5], [0.5, 1.5, -1.1]], [[1.25, 1.75, 1.0], [0.45, 1.45, -0.9]], u, 34, { dof: ['dad', 'birdK'], blur: 3 });
  }],
  // "He's already moved the loose furniture and tools to the new yard."
  [293.55, 'shop', (S, t, u) => {
    S.state({ emptied: t > 295.2, sunColor: '#ffe6c0' });
    const carry = span(t, 293.6, 295.2);
    const d = dad(S, { x: lerp(1.6, 3.3, carry), z: lerp(0.2, 1.6, carry), yaw: 1.0, walk: [t * 6, sin(PI * carry) * 0.8], mouth: 'smile', L: A.carry(-1), R: A.carry(1) });
    const cr = prop(S, 'crate', P.makeCrate);
    const a = d.hand(-1), b = d.hand(1);
    cr.g.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 - 0.1, (a.z + b.z) / 2);
    cr.g.rotation.y = 1.0;
    d.root.visible = cr.g.visible = t < 295.2;
    return cam([[-0.6, 2.0, 3.6], [0.3, 1.2, -1.0]], [[0, 1.85, 3.2], [-0.2, 1.2, -1.2]], u, 40);
  }],
  // "The electricity is disconnected."
  [297.55, 'shop', (S, t, u) => {
    S.state({ emptied: true, dark: t > 298.5, sunI: t > 298.5 ? 1.0 : 2.2, sunColor: '#cfd8ff', bird: false });
    const pull = span(t, 298.2, 298.55);
    dad(S, { x: -1.9, z: -0.9, yaw: -2.35, head: [0, 0.2, 0], mouth: 'flat', R: { at: mix3([0.1, 1.1, 0.55], [0.1, 1.45, 0.45], 1 - pull), palm: [-1, 0, 0], curl: 0.9 } });
    const sw = prop(S, 'switch', P.makeBox, [-2.75, 1.3, -1.66], 0, 1.3);
    sw.g.rotation.x = PI / 2;
    return cam([[0.4, 1.9, 2.8], [-1.2, 1.4, -1.2]], [[0.2, 1.85, 2.4], [-1.2, 1.45, -1.2]], u, 40);
  }],
  // "You walk around the cabin."
  [300.0, 'river', (S, t, u) => {
    oldLot(S, { boat: false });
    const a = lerp(-0.9, 1.9, span(t, 300.0, 302.0));
    const x = sin(a) * 3.9, z = 3.6 + cos(a) * 3.2;
    you(S, { x, z, yaw: a + PI / 2, walk: [t * 6.6, 0.8], head: [0, 0.05, 0], mouth: 'flat', brow: 0.3 });
    return cam([[-2.6, 3.0, 12.5], [0, 1.3, 4]], [[3.0, 2.6, 12.0], [0.4, 1.2, 4]], u, 36, { grade: 'morning' });
  }],
  // "It's one solid wooden structure, sitting free on its beams."
  [301.8, 'river', (S, t, u) => {
    oldLot(S);
    return cam([[-6.2, 0.4, 7.6], [0, 0.9, 3.6]], [[-5.0, 1.7, 8.8], [0, 1.0, 3.6]], u, 34, { grade: 'morning' });
  }],
  // "You touch the wall."
  [306.7, 'river', (S, t, u) => {
    const c = oldLot(S);
    const r = span(t, 306.85, 307.8);
    you(S, { x: 1.35, z: 5.82, yaw: PI, lean: 0.06 + r * 0.06, head: [0, 0.05, 0.08], mouth: 'flat', frown: 0.2, R: { at: mix3([0.2, 0.9, 0.2], [0.16, 1.22, 0.55], r), dir: [0, 1, 0.1], palm: [0, 0, 1], curl: 0.02 } });
    return cam([[3.3, 1.7, 7.6], [1.2, 1.35, 5.2]], [[2.5, 1.55, 6.8], [1.25, 1.35, 5.2]], u, 32, { dof: ['you', 'cabin'], blur: 2 });
  }],
  // "The entire workshop shrinks into a little wooden house in front of you."
  [308.75, 'river', (S, t, u) => {
    boat(S, [0, 0.07, 0.55], 0);
    const c = cabin(S, [0, 0, 3.6]);
    if (t >= 310.65) shrink(S, c, t, 310.65, 1.6, 0.13, { from: [0, 0, 3.6], to: [0.6, 0, 6.2], size: 3.6, height: 3.6 });
    else c.g.position.x = sin(t * 40) * 0.012 * span(t, 309.2, 310.6);
    const low = span(t, 311.8, 312.8);
    const aside = span(t, 310.7, 311.7);
    you(S, { x: lerp(1.35, 2.15, aside), z: lerp(5.85, 6.7, aside), yaw: lerp(-2.9, -1.85, aside), walk: [t * 7, sin(PI * aside) * 0.6], lean: low * 0.45, drop: low * 0.3, head: [0, low * 0.35, 0], mouth: t > 312.4 ? 'grin' : 'o', brow: 0.8, R: t < 310.7 ? { at: [0.12, 1.2, 0.5], dir: [0, 1, 0.2], palm: [0, 0, 1], curl: 0.02 } : undefined });
    return shake(cam([[5.5, 3.2, 12.8], [0, 1.4, 4.0]], [[0.3, 1.5, 9.7], [1.0, 0.45, 6.2]], span(t, 311.0, 313.2), 37), t, 310.7, 0.06);
  }],
  // "Your dad stops packing."
  [313.8, 'river', (S, t, u) => {
    boat(S, [0, 0.07, 0.55], 0);
    cabin(S, [0.6, 0, 6.2], 0, 0.13);
    const k = span(t, 314.1, 314.7);
    const d = dad(S, { x: -2.6, z: 6.6, yaw: 1.55, lean: lerp(0.55, -0.03, k), drop: lerp(0.3, 0, k), head: [0, lerp(0.3, 0.05, k), 0], mouth: k > 0.5 ? 'o' : 'flat', brow: k, L: { at: mix3([-0.2, 0.45, 0.55], [-0.3, 0.85, 0.3], k), curl: 0.3 }, R: { at: mix3([0.2, 0.45, 0.55], [0.3, 0.85, 0.3], k), curl: 0.3 } });
    prop(S, 'crate', P.makeCrate, [-1.95, 0, 6.6], 0.5);
    you(S, { x: 1.35, z: 6.9, yaw: -1.9, lean: 0.2, drop: 0.14, head: [0, -0.1, 0], mouth: 'grin' });
    return cam([[-0.8, 1.7, 11.0], [-1.0, 0.95, 6.5]], [[-1.4, 1.6, 9.8], [-1.6, 1.1, 6.6]], u, 34);
  }],
  // "You open its tiny door."
  [315.65, 'river', (S, t, u) => {
    const c = cabin(S, [0.6, 0, 6.2], 0, 0.13);
    const o = span(t, 316.35, 317.2);
    c.door.rotation.y = -1.9 * o;
    const h = c.g.localToWorld(V(0.4 - o * 0.55, 1.2, 1.65 + o * 0.9));
    c.g.updateMatrixWorld(true);
    you(S, { x: 1.15, z: 6.95, yaw: -2.3, drop: 0.55, lean: 0.55, head: [0, 0.3, 0], mouth: o > 0.5 ? 'o' : 'smile', brow: o * 0.6, footL: [-0.13, 0.07, -0.3], footR: [0.13, 0.065, 0.22], R: { to: [lerp(0.66, 0.58, o), 0.155, lerp(6.43, 6.52, o)], dir: [-0.6, -0.1, -0.6], palm: [0, -0.5, -0.8], curl: 0.9, index: 0.15, thumb: 0.5 } });
    return cam([[0.15, 0.55, 7.55], [0.6, 0.2, 6.25]], [[0.45, 0.4, 7.2], [0.6, 0.18, 6.2]], u, 33, { dof: ['you', 'cabin'], blur: 8 });
  }],
  // "There's the workbench, still attached inside."
  [317.7, 'river', (S, t, u) => {
    const c = cabin(S, [0.6, 0, 6.2], 0, 0.13);
    c.door.rotation.y = -2.2;
    c.lamp.material.opacity = 0.75;
    return cam([[0.6, 0.21, 6.82], [0.6, 0.14, 6.05]], [[0.6, 0.19, 6.58], [0.6, 0.14, 6.05]], u, 40, { near: 0.02 });
  }],
  // "The initials are there, too."
  [321.1, 'river', (S, t, u) => {
    const c = cabin(S, [0.6, 0, 6.2], 0, 0.13);
    c.roof.visible = false;
    c.g.updateMatrixWorld(true);
    const p = c.g.localToWorld(V(-0.85, 1.12, -0.8));
    return cam([[p.x + 0.08, p.y + 0.06, p.z + 0.22], [p.x, p.y, p.z]], [[p.x + 0.02, p.y + 0.025, p.z + 0.11], [p.x, p.y, p.z]], u, 32, { dof: ['cabin'], blur: 7 });
  }],
  // "Your dad takes out the old photograph."
  [323.15, 'river', (S, t, u) => {
    cabin(S, [0.6, 0, 6.2], 0, 0.13).roof.visible = true;
    const out = span(t, 323.3, 324.3);
    const d = dad(S, { x: -0.6, z: 6.9, yaw: 1.0, lean: 0.06, head: [0, 0.25, 0], mouth: 'smile', brow: 0.3, gaze: [0, -0.5], R: { at: mix3([0.1, 1.15, 0.2], [0.02, 1.2, 0.46], out), dir: [-0.3, 0.6, 0.7], palm: [-0.3, 0.2, 1], curl: 0.55, index: 0.4, thumb: 0.5 } });
    const ph = prop(S, 'photoH', P.makePhoto, [0, 0, 0], 0.5);
    held(d, 1, ph, 0.05, [0, 0.07, 0.03]);
    ph.g.visible = t > 323.6;
    return cam([[0.6, 1.75, 9.4], [-0.25, 1.25, 6.8]], [[0.3, 1.7, 8.8], [-0.3, 1.3, 6.9]], u, 34, { dof: ['dad', 'photoH', 'cabin'], blur: 5 });
  }],
  // "For the first time, moving everything intact seems possible."
  [325.8, 'river', (S, t, u) => {
    cabin(S, [0.6, 0, 6.2], 0, 0.13);
    const k = span(t, 327.2, 328.4);
    you(S, { x: 1.5, z: 6.7, yaw: -1.2 + k * 0.4, drop: 0.4 * (1 - k), lean: 0.3 * (1 - k), head: [0.1 * k, -0.25 * k, 0], mouth: 'grin', brow: 0.7 });
    dad(S, { x: -0.5, z: 6.8, yaw: 1.3, lean: 0.14, head: [-0.15 * k, 0.1, 0], mouth: k > 0.5 ? 'grin' : 'o', brow: 0.8 });
    return cam([[0.5, 0.8, 9.6], [0.5, 0.6, 6.4]], [[0.5, 1.7, 10.4], [0.5, 1.15, 6.6]], u, 34, { grade: 'morning' });
  }],
  // "But the drive to the other yard takes twenty minutes."
  [330.95, 'street', (S, t, u) => {
    jam(S, t);
    prop(S, 'truck', P.makeTruck, [-2.4 + (t - 330.95) * 0.12, 0, 4.4], 0);
    return cam([[-7.0, 3.6, 10.0], [-1.5, 1.0, 4]], [[-5.4, 3.0, 9.4], [-1.0, 1.0, 4]], u, 38, { timer: { left: 1200, total: 1200 } });
  }],
  // "The road winds through crowded streets."
  [334.35, 'street', (S, t, u) => {
    jam(S, t);
    return cam([[-8, 9, 12], [-4, 0, 4]], [[8, 9, 12], [4, 0, 4]], u, 40);
  }],
  // "You can't safely put a building down halfway."
  [336.95, 'street', (S, t, u) => {
    jam(S, t);
    const drop = span(t, 337.6, 338.9);
    const c = cabin(S, [0, lerp(4.5, 0, drop * drop), 5.1], 0, 1);
    c.g.rotation.z = 0.06 * (1 - drop);
    who(S, 'folk0', LOOK.FOLK[0], { x: -3.6, z: 7.2, yaw: 2.3, mouth: 'o', brow: 1, L: A.head(-1), R: A.head(1) });
    who(S, 'folk2', LOOK.FOLK[2], { x: 3.7, z: 7.0, yaw: -2.4, mouth: 'o', brow: 1, R: A.point(1, 0.3, 1.5, 0.5) });
    return shake(cam([[-3.0, 3.4, 13.5], [0, 1.4, 5]], [[-1.6, 3.0, 12.6], [0, 1.3, 5]], u, 38, { grade: 'dream' }), t, 338.95, 0.08);
  }],
  // "Then your dad points across the water."
  [340.25, 'river', (S, t, u) => {
    const k = span(t, 340.4, 341.2);
    oldLot(S);
    dad(S, { x: -1.6, z: -2.0, yaw: PI + 0.2, head: [0, 0.05, 0], mouth: 'smile', brow: 0.7, R: { at: mix3([0.25, 0.85, 0.05], [0.18, 1.55, 0.62], k), dir: [0, 0.02, 1], palm: [-1, 0, 0], curl: 0.95, index: 0.02 } });
    you(S, { x: -0.7, z: -1.75, yaw: PI - 0.2, head: [0, 0.2 * (1 - k), 0], mouth: 'o', brow: k });
    return cam([[-3.0, 2.0, 1.2], [-1.0, 1.4, -5]], [[-2.4, 2.2, 0.6], [-0.4, 0.9, -12]], u, 36);
  }],
  // "The new yard is right beside the river."
  [342.9, 'river', (S, t, u) => {
    onPad(S);
    prop(S, 'padGlow', (s) => P.makeMark(s, 4.9, 4.0), PAD, 0, 1 + sin(t * 5) * 0.015);
    return cam([[-2.0, 9, -2], [0.3, 0, -18]], [[4.0, 4.5, -10.5], [1.0, 0.4, -20]], u, 37);
  }],
  // "By boat, the trip takes four minutes."
  [346.05, 'river', (S, t, u) => {
    onPad(S);
    oldLot(S, { boat: false });
    const k = span(t, 346.3, 349.0);
    floatBoat(S, t, 2.0 - sin(k * PI) * 1.4, lerp(-4.6, -13.2, k), PI / 2);
    for (let i = 0; i < 12; i++) {
      const d = prop(S, 'dot' + i, (s) => P.makeMark(s, 0.3, 0.3, '#fff0a0'), [2.0 - sin((i / 11) * PI) * 1.4, -0.12, lerp(-4.0, -14.0, i / 11)]);
      d.g.visible = i / 11 < span(t, 346.2, 347.4);
    }
    return cam([[13, 11, -1], [0, 0, -9]], [[11, 10, -5], [0, 0, -10]], u, 40, { timer: { left: 240, total: 600 } });
  }],
  // "There's just one problem."
  [349.3, 'river', (S, t, u) => {
    dad(S, { x: -1.6, z: -2.0, yaw: PI + 0.9, head: [0, 0.1, 0], mouth: 'flat', brow: 0.4 });
    you(S, { x: -0.7, z: -1.75, yaw: PI - 0.1, head: [0, -0.3, 0], mouth: 'flat', frown: 0.6, L: A.chin(-1) });
    oldLot(S);
    return cam([[-2.2, 1.9, -4.6], [-0.9, 1.35, -1.6]], [[-1.7, 1.75, -4.2], [-0.8, 1.35, -1.5]], u, 34, { dof: ['you', 'dad'], blur: 3 });
  }],
  // "Your dad's old fishing boat sits behind the workshop."
  [351.4, 'river', (S, t, u) => {
    oldLot(S);
    dad(S, { x: -2.9, z: 0.4, yaw: 1.4, head: [0, 0.2, 0], mouth: 'flat', R: { at: [0.2, 0.9, 0.55], palm: [0, -1, 0], curl: 0.2 } });
    return cam([[6.5, 4.2, -4.5], [0, 0.8, 1.8]], [[3.6, 2.4, -3.6], [0, 0.55, 0.9]], u, 38);
  }],
  // "It's much too wide for the little path down to the water."
  [354.75, 'river', (S, t, u) => {
    oldLot(S);
    dim(S, 'boatW', [0, 1.35, 0.55], 4.1, '#ff6a4a').g.visible = t > 355.2;
    dim(S, 'pathW', [0, 0.45, -2.2], 1.3, '#ffd45a').g.visible = t > 356.0;
    return cam([[0.4, 5.6, -8.0], [0, 0.3, 0.2]], [[0, 4.6, -7.0], [0, 0.2, 0]], u, 38);
  }],
  // "You grin."
  [358.25, 'river', (S, t, u) => {
    const y = you(S, { x: -0.7, z: -1.75, yaw: PI - 2.9, head: [0.05, -0.02, keys(t, [[358.4, 0], [359.0, 0.1]])], mouth: t > 358.45 ? 'grin' : 'flat', brow: span(t, 358.4, 358.9), lean: 0.03 });
    oldLot(S);
    const h = y.head.getWorldPosition(V());
    return cam([[h.x + 0.3, h.y, h.z + 1.45], [h.x, h.y - 0.04, h.z]], [[h.x + 0.12, h.y, h.z + 0.9], [h.x, h.y - 0.02, h.z]], u, 30, { dof: ['you'], blur: 9 });
  }],
  // "You let the workshop grow back in its usual spot."
  [359.65, 'river', (S, t, u) => {
    boat(S, [0, 0.07, 0.55], 0);
    const c = cabin(S, [0.6, 0, 6.2], 0, 0.13);
    if (t >= 361.0) shrink(S, c, t, 361.0, 1.9, 0.13, { from: [0.6, 0, 6.2], to: [0, 0, 3.6], size: 3.4, height: 3.6, grow: true });
    you(S, { x: 4.4, z: 7.4, yaw: -1.95, head: [-0.2 * span(t, 362, 362.8), 0, 0], mouth: 'smile' });
    dad(S, { x: -4.0, z: 7.4, yaw: 1.9, head: [-0.15, 0, 0], mouth: 'smile' });
    return shake(cam([[0, 2.2, 12.6], [0.2, 1.0, 5.5]], [[0, 3.6, 15.5], [0, 1.5, 4.0]], span(t, 361.0, 362.8), 38), t, 362.85, 0.05);
  }],
  // "Then you shrink the empty boat and carry it down to the shore with your dad."
  [363.5, 'river', (S, t, u) => {
    oldLot(S, { boat: false });
    const walk = span(t, 365.9, 368.2);
    const y = you(S, walk > 0 ? { x: 0, z: lerp(0.9, -2.2, walk), yaw: PI, walk: [t * 6.6, sin(PI * walk) * 0.8], mouth: 'grin', head: [0, 0.2, 0], L: A.carry(-1, 1.0, 0.34, 0.14), R: A.carry(1, 1.0, 0.34, 0.14) }
      : { x: 0, z: -0.95, yaw: 0, lean: 0.25, drop: 0.12, head: [0, 0.25, 0], mouth: 'smile', R: { at: [0.15, 0.8, 0.6], palm: [0, -1, 0], curl: 0.1 } });
    dad(S, { x: lerp(-1.6, -0.55, walk), z: lerp(-0.5, -1.7, walk), yaw: walk > 0 ? PI : 0.9, walk: [t * 6, sin(PI * walk) * 0.75], mouth: 'smile', head: [0, 0.15, 0] });
    const b = boat(S, [0, 0.07, 0.55], 0);
    if (t >= 364.55 && walk <= 0) shrink(S, b, t, 364.55, 0.95, 0.09, { from: [0, 0.07, 0.55], to: [0, 0.85, -0.45], size: 2.2, height: 1.2 });
    if (walk > 0) { const p = y.hand(-1), q = y.hand(1); b.g.scale.setScalar(0.09); b.g.position.set((p.x + q.x) / 2, (p.y + q.y) / 2 - 0.03, (p.z + q.z) / 2); b.g.rotation.y = 0; }
    return cam([[4.4, 2.6, -3.2], [0, 0.8, -0.2]], [[3.4, 1.9, -5.2], [0, 0.85, -1.9]], span(t, 365.6, 368.2), 37);
  }],
  // "You place it in the water."
  [368.3, 'river', (S, t, u) => {
    const k = span(t, 368.45, 369.7);
    const y = you(S, { x: 3.2, z: -4.0, yaw: -PI / 2, ...kneeling, lean: 0.3 + 0.35 * k, head: [0, 0.3, 0], mouth: 'smile', L: { at: mix3([-0.14, 0.75, 0.45], [-0.12, 0.2, 0.75], k), palm: [1, 0.3, 0], curl: 0.3 }, R: { at: mix3([0.14, 0.75, 0.45], [0.12, 0.2, 0.75], k), palm: [-1, 0.3, 0], curl: 0.3 } });
    const b = boat(S, [lerp(2.75, 2.35, k), lerp(0.5, -0.215, k), -4.0], 0, 0.09);
    if (t < 369.0) { const p = y.hand(-1), q = y.hand(1); b.g.position.set((p.x + q.x) / 2, (p.y + q.y) / 2 - 0.04, (p.z + q.z) / 2); }
    return cam([[2.2, 0.9, -6.1], [2.7, 0.15, -4.0]], [[2.2, 0.65, -5.6], [2.55, 0.05, -4.0]], u, 34, { dof: ['you', 'boat'], blur: 5 });
  }],
  // "You wait from the bank."
  [370.3, 'river', (S, t, u) => {
    you(S, { x: 1.6, z: -2.2, yaw: PI - 0.15, lean: idle(t), head: [0, 0.2, 0], mouth: 'flat', L: A.hip(-1) });
    dad(S, { x: 3.3, z: -2.2, yaw: PI + 0.2, head: [0, 0.2, 0], mouth: 'flat' });
    boat(S, [2.35, -0.215 + sin(t * 3) * 0.006, -4.0], 0, 0.09);
    return cam([[-0.2, 2.3, 0.4], [2.4, 0.3, -4.0]], [[0.4, 2.0, -0.2], [2.4, 0.2, -4.0]], u, 34);
  }],
  // "It grows and floats."
  [371.95, 'river', (S, t, u) => {
    const b = floatBoat(S, t, 0, -6.2, 0);
    if (t < 374.0) { b.g.position.set(2.35, -0.215 + sin(t * 3) * 0.008, -4.0); b.g.scale.setScalar(0.09 + Math.abs(sin(t * 21)) * 0.01 * span(t, 372.9, 374)); }
    else shrink(S, b, t, 374.0, 0.8, 0.09, { from: [2.35, -0.22, -4.0], to: [0.6, -0.33, -5.8], size: 2.3, height: 1.0, grow: true });
    you(S, { x: 1.6, z: -2.2, yaw: PI - 0.15, mouth: t > 374.6 ? 'grin' : 'flat', brow: span(t, 374, 374.4), L: A.hip(-1) });
    dad(S, { x: 3.6, z: -2.2, yaw: PI + 0.4, mouth: t > 374.6 ? 'grin' : 'flat', brow: span(t, 374, 374.4) });
    return shake(cam([[-1.8, 2.4, -0.4], [2.0, 0.3, -5.0]], [[-2.6, 2.7, 0], [1.6, 0.4, -5.6]], u, 37), t, 374.05, 0.03);
  }],
  // "Your dad checks the boat and starts the motor."
  [375.3, 'river', (S, t, u) => {
    const b = floatBoat(S, t, 0.6, -5.5, 0);
    const pull = keys(t, [[376.6, 0], [377.3, 0], [377.7, 1], [378.2, 0.4]]);
    dad(S, { x: -0.65, z: -5.5, y: b.g.position.y + 0.14, yaw: -PI / 2, ...sitting(0.42, 0.3), lean: 0.4 - pull * 0.5, head: [0, 0.2, 0], mouth: t > 378 ? 'grin' : 'flat', R: { at: [0.12 + pull * 0.15, 0.55 + pull * 0.2, 0.55 - pull * 0.3], curl: 0.9, palm: [-1, 0, 0] } });
    const on = t > 377.55;
    b.motor.position.x = -2.05 + (on ? sin(t * 70) * 0.008 : 0);
    if (on) wake(S, t, [-1.9, -5.5], -1);
    return cam([[-4.0, 1.2, -2.7], [-0.9, 0.5, -5.5]], [[-3.5, 1.05, -3.1], [-1.0, 0.5, -5.5]], u, 34, { dof: ['dad', 'boat'], blur: 2 });
  }],
  // "Now you have a full-sized boat waiting for you."
  [378.95, 'river', (S, t, u) => {
    floatBoat(S, t, 0.6, -5.5, 0.05);
    wake(S, t, [-1.9, -5.5], -1);
    dad(S, { x: -0.65, z: -5.5, y: -0.18 + sin(t * 2.2) * 0.022, yaw: -PI / 2 + 1.2, ...sitting(0.42, 0.3), head: [0, 0.3, 0], mouth: 'grin', R: A.wave(1, t) });
    you(S, { x: 3.4, z: -3.8, yaw: -2.1, head: [0, 0.2, 0], mouth: 'grin' });
    return cam([[5.0, 3.0, -0.8], [0.8, 0.3, -5.3]], [[5.6, 3.4, -1.8], [0.7, 0.3, -5.5]], u, 36);
  }],
  // "If you'd shrunk both together, the workshop would already be growing."
  [383.0, 'river', (S, t, u) => {
    floatBoat(S, t, 1.0, -8.0, 0);
    const k = span(t, 383.8, 386.2);
    const c = cabin(S, [1.0, -0.15 - k * 0.6, -8.0], 0.2, lerp(0.09, 0.95, k));
    youJ(S, { x: 0.1, z: -8.0, y: -0.2, yaw: PI / 2, ...sitting(0.42, 0.3), mouth: 'o', brow: 1, L: A.up(-1), R: A.up(1), head: [-0.3, 0, 0] });
    return shake(cam([[-3.5, 2.6, -2.0], [1.0, 0.8, -8]], [[-4.5, 3.4, 0.0], [1.0, 1.4, -8]], u, 38, { grade: 'dream' }), t, 385.1, 0.05);
  }],
  // "Earlier, your dad checked the new yard."
  [387.55, 'river', (S, t, u) => {
    onPad(S);
    dad(S, { ...walkTo(t, 387.6, 390.3, [-3.6, -18.4], [-2.4, -19.6]), head: [0, 0.1, 0], mouth: 'flat' });
    return cam([[-6.5, 2.6, -13.5], [-1.4, 1.0, -20]], [[-4.8, 2.0, -14.5], [-1.2, 1.0, -20]], u, 37, { grade: 'memory' });
  }],
  // "There is an empty metal storage container sitting on the concrete pad where the workshop will go."
  [390.75, 'river', (S, t, u) => {
    const k = onPad(S);
    k.doors.forEach((d) => (d.rotation.y = -d.userData.s * 1.9 * span(t, 391.3, 392.3)));
    const m = prop(S, 'padPlan', (s) => P.makeMark(s, 4.9, 3.9), PAD);
    m.g.visible = t > 394.6;
    return cam([[6.5, 2.2, -16], [1.0, 1.0, -20.5]], [[1.0, 7.5, -12.5], [0, 0.2, -20.5]], span(t, 393.2, 396.6), 37);
  }],
  // "The yard owner has said you can move it beside the fence."
  [397.25, 'river', (S, t, u) => {
    onPad(S);
    prop(S, 'padF', (s) => P.makeMark(s, 1.7, 3.7, '#8ff6e4'), [3.9, 0, -20.5]);
    who(S, 'owner', LOOK.OWNER, { x: 2.9, z: -17.9, yaw: -0.55, head: [0, 0.1, 0], mouth: talk(t), L: { at: [-0.5, 1.15, -0.1], dir: [-1, 0, -0.5], palm: [0, 0, 1], curl: 0.6, index: 0.05 } });
    dad(S, { x: 1.7, z: -17.8, yaw: 0.6, head: [0, 0, 0], mouth: 'smile' });
    return cam([[1.2, 2.2, -13.2], [2.6, 0.9, -19.2]], [[2.2, 2.0, -13.6], [3.0, 0.9, -19.4]], u, 36);
  }],
  // "A crane was supposed to move it."
  [400.4, 'river', (S, t, u) => {
    onPad(S);
    prop(S, 'crane', P.makeCrane, [-3.4, lerp(0, 0, u), -20.5], 0);
    return cam([[-2.0, 3.2, -11.5], [-1.0, 2.0, -20]], [[-1.0, 3.0, -12], [-0.8, 2.1, -20]], u, 42, { grade: 'dream' });
  }],
  // "It won't arrive until Monday."
  [402.65, 'shop', (S, t, u) => {
    S.state({ emptied: true, bird: false, sunColor: '#ffe6c0' });
    return cam([[-0.35, 1.8, 0.35], [-0.55, 1.75, -1.68]], [[-0.52, 1.77, -0.5], [-0.55, 1.73, -1.68]], u, 30);
  }],
  // "You don't need one."
  [404.85, 'river', (S, t, u) => {
    onPad(S);
    const k = span(t, 405.0, 405.5);
    const y = you(S, { x: -0.9, z: -16.6, yaw: 0.2, head: [0, -0.05, 0.1], mouth: 'grin', brow: 0.8, R: { at: mix3([0.3, 0.85, 0.05], [0.18, 1.36, 0.36], k), dir: [-0.2, 1, 0], palm: [0, 0, 1], curl: 0.05 } });
    return cam([[-0.5, 1.6, -13.8], [-0.6, 1.3, -17]], [[-0.55, 1.55, -14.4], [-0.65, 1.33, -17]], u, 32, { dof: ['you'], blur: 5 });
  }],
  // "Your dad waits with the boat."
  [406.55, 'river', (S, t, u) => {
    oldLot(S, { boat: false });
    floatBoat(S, t, 0.6, -5.5, 0);
    dad(S, { x: -0.65, z: -5.5, y: -0.18 + sin(t * 2.2) * 0.022, yaw: 0.3, ...sitting(0.42, 0.3), head: [-0.1, -0.2, 0], mouth: 'smile' });
    youJ(S, { x: 3.3, z: -3.4, yaw: -0.7, mouth: 'smile', R: A.wave(1, t) });
    return cam([[-2.0, 1.9, -8.4], [1.4, 0.7, -3.6]], [[-1.4, 1.7, -8.0], [1.5, 0.7, -3.2]], u, 36);
  }],
  // "You head back up the path."
  [408.25, 'river', (S, t, u) => {
    oldLot(S, { boat: false });
    youJ(S, { ...walkTo(t, 408.25, 410.4, [0, -2.4], [0, 1.4], 9), mouth: 'flat', frown: 0.4, head: [0, 0, 0] });
    return cam([[2.6, 2.4, -5.4], [0, 1.0, 0.4]], [[1.8, 2.0, -3.2], [0, 1.1, 1.8]], u, 36);
  }],
  // "You shrink the entire workshop again."
  [410.2, 'river', (S, t, u) => {
    const c = cabin(S, [0, 0, 3.6]);
    if (t >= 411.0) shrink(S, c, t, 411.0, 1.7, 0.028, { from: [0, 0, 3.6], to: [-0.45, 0, 6.5], size: 3.6, height: 3.6 });
    youJ(S, { x: 0.35, z: 7.05, yaw: PI, lean: 0.05 + 0.4 * span(t, 412.3, 413.2), drop: 0.3 * span(t, 412.3, 413.2), head: [0, 0.2, 0], mouth: 'smile', R: { at: mix3([0.16, 1.2, 0.5], [0.15, 0.3, 0.6], span(t, 412.2, 413.2)), dir: [0, 0.4, 1], palm: [0, -0.3, 1], curl: 0.1 } });
    return shake(cam([[3.6, 2.6, 12.0], [0, 1.5, 4.4]], [[2.2, 1.4, 9.2], [0.2, 0.4, 6.2]], span(t, 411.2, 413.2), 38), t, 412.65, 0.06);
  }],
  // "You start a ten-minute timer on your watch."
  [413.5, 'river', (S, t, u) => {
    const tap = t > 414.2 && t < 414.6 ? 1 : 0;
    const y = youJ(S, { x: 0.35, z: 7.3, yaw: 0.2, head: [0, 0.36, 0], mouth: 'flat', frown: 0.4, gaze: [0, -0.8], L: { at: [0.06, 1.12, 0.36], dir: [1, 0, 0.15], palm: [0, -0.15, -1], curl: 0.5 }, R: { at: [-0.0 + 0.02, 1.2 - tap * 0.02, 0.44], dir: [-0.8, -0.4, 0.2], palm: [0, -1, 0.3], curl: 0.95, index: 0.05 } });
    const w = y.hand(-1, [0, -0.04, -0.03]);
    const wt = prop(S, 'watchUp', P.makeWatch, [w.x, w.y + 0.012, w.z + 0.028], 0.2, 0.62);
    wt.g.rotation.set(PI / 2 - 0.35, 0.2, 0);
    wt.hand.rotation.y = -Math.max(0, t - 414.45) * 0.105;
    return cam([[w.x + 0.12, w.y + 0.24, w.z + 0.68], [w.x + 0.02, w.y, w.z]], [[w.x + 0.05, w.y + 0.14, w.z + 0.42], [w.x, w.y, w.z]], u, 32, { dof: ['youJ', 'watchUp'], blur: 9, timer: t > 414.45 ? { left: 600 - (t - 414.45) } : undefined });
  }],
  // "Then you slip the whole workshop into your jacket pocket."
  [416.45, 'river', (S, t, u) => {
    const y = youJ(S, { x: 0.35, z: 7.3, yaw: 0.15, lean: 0.03, head: [0, 0.3, 0], mouth: t > 419.3 ? 'grin' : 'flat', gaze: [-0.4, -0.7], L: { at: keys(t, [[416.45, [-0.18, 1.12, 0.4]], [418.0, [-0.18, 1.12, 0.4]], [418.9, [-0.12, 1.2, 0.24]], [419.5, [-0.11, 1.0, 0.17]], [420.2, [-0.3, 0.85, 0.1]]]), dir: [0.6, -0.1, 0.7], palm: [0, 1, 0], curl: 0.25 } });
    const pocket = y.torso.localToWorld(V(-0.11, 0.24, 0.17));
    const c = miniInHand(S, y, -1, 0.026, 0.4);
    const k = span(t, 418.3, 419.45);
    c.g.position.lerp(pocket, k);
    c.g.position.y -= span(t, 419.2, 419.7) * 0.05;
    c.g.visible = t < 419.6;
    return cam([[-0.2, 1.5, 9.0], [0.2, 1.1, 7.35]], [[0.0, 1.4, 8.5], [0.22, 1.08, 7.4]], u, 33, { dof: ['youJ', 'cabin'], blur: 8, timer: { left: 597 - (t - 416.45) } });
  }],
];

// traffic on the block: cars nose to tail
function jam(S, t) {
  for (let i = 0; i < 10; i++) {
    const lane = i % 2;
    const c = prop(S, 'car' + i, (s) => { const o = P.makeTruck(s, ['#c9412f', '#3f7fc0', '#d9a02b', '#7a3f8f', '#3f8a5a'][i % 5]); return o; }, [-13 + i * 2.9 + (lane ? 1.2 : 0) + Math.floor(t * 0.7 + i * 0.3) * 0.0 + ((t * (lane ? -0.12 : 0.12)) % 3), 0, lane ? 6.4 : 3.9], lane ? PI : 0, 0.55);
    c.g.position.y = Math.max(0, sin(t * 13 + i * 2)) * 0.008;
  }
}
// foam trailing from a running motor
function wake(S, t, [x, z], dir) {
  for (let i = 0; i < 14; i++) {
    const o = S.get('foam' + i, (s) => { const m = P.makeMark(s, 0.001, 0.001); m.g.clear(); P.plane(0.3, 0.3, (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = 'rgba(240,252,255,0.9)'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.34, 0, 7); c.fill(); }, m.g, [0, 0, 0], { alpha: true, lit: false, rot: [-PI / 2, 0, 0] }); return m; });
    const k = (t * 1.4 + i / 14) % 1;
    o.g.visible = true;
    o.g.position.set(x + dir * (k * 2.4), -0.17, z + ((i % 2) * 2 - 1) * (0.1 + k * 0.55));
    o.g.scale.setScalar((1 - k) * 0.9 + 0.001);
  }
}
export { floatBoat, miniInHand, oldLot, wake };
