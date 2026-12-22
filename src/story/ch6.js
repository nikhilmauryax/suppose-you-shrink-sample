// 420 - 567 s: ten minutes to move a building, and the new address.
import { V, clamp, lerp, ease, span, keys, mix3, A, talk, walkTo, sitting, kneeling, put, held, fx, shrink, cam, shake, rel, you, youJ, dad, who, van, prop, cabin, boat, container, idle, sin, cos, PI, P, LOOK } from './common';
import { floatBoat, miniInHand, oldLot, wake } from './ch5';

const PADZ = -20.5;
const beside = (S) => container(S, [3.9, 0, PADZ], PI / 2);
const onPad = (S) => container(S, [0, 0, PADZ], 0);
const home = (S, o) => { const c = cabin(S, [0, 0, PADZ]); return c; };
const palmOut = { at: [-0.14, 1.06, 0.4], dir: [0.25, 0.05, 1], palm: [0, 1, 0], curl: 0.2 };

// the crossing: boat heading to -z, you in front, dad at the motor
function voyage(S, t, z, o = {}) {
  const x = o.x ?? 2.0;
  const b = floatBoat(S, t, x, z, PI / 2);
  const y = b.g.position.y + 0.14;
  const me = youJ(S, { x, z: z - 0.9, y, yaw: o.yaw ?? 0.25, ...sitting(0.42, 0.3), lean: 0.1, head: o.head || [0, 0.3, 0], mouth: o.mouth || 'smile', brow: o.brow || 0, frown: o.frown || 0, gaze: o.gaze || [-0.2, -0.6], L: o.L === undefined ? palmOut : o.L, R: o.R });
  const d = dad(S, { x, z: z + 1.15, y, yaw: PI, ...sitting(0.42, 0.3), lean: 0.08, head: o.dadHead || [0, 0, 0], mouth: o.dadMouth || 'flat', brow: o.dadBrow || 0, L: { at: [-0.22, 0.72, 0.34], curl: 0.9 } });
  if (o.moving !== false) wake(S, t, [x, z + 2.3], 0.0001);
  if (o.mini !== false && o.L === undefined) miniInHand(S, me, -1, 0.026, 0.3);
  return { b, me, d, z, x };
}
// foam behind the boat along +z
function trail(S, t, x, z) {
  for (let i = 0; i < 14; i++) {
    const o = S.get('trail' + i, (s) => { const m = P.makeMark(s, 0.001, 0.001); m.g.clear(); P.plane(0.3, 0.3, (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = 'rgba(240,252,255,0.85)'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.34, 0, 7); c.fill(); }, m.g, [0, 0, 0], { alpha: true, lit: false, rot: [-PI / 2, 0, 0] }); return m; });
    const k = (t * 1.4 + i / 14) % 1;
    o.g.visible = true;
    o.g.position.set(x + ((i % 2) * 2 - 1) * (0.15 + k * 0.6), -0.17, z + 2.1 + k * 2.2);
    o.g.scale.setScalar((1 - k) * 0.9 + 0.001);
  }
}
function rowers(S, t, x, z) {
  const row = S.get('shell', P.makeBoat);
  row.g.visible = true;
  row.g.position.set(x, -0.3, z);
  row.g.scale.set(1.5, 0.6, 0.55);
  const stroke = sin(t * 5);
  for (let i = 0; i < 4; i++) {
    const rx = x - 1.8 + i * 1.15;
    who(S, 'rower' + i, LOOK.ROWERS[i], { x: rx, z, y: -0.34, yaw: -PI / 2, ...sitting(0.42, 0.34), lean: 0.1 + stroke * 0.3, mouth: 'o', L: { at: [-0.16, 0.8, 0.42 - stroke * 0.14], curl: 0.9 }, R: { at: [0.16, 0.8, 0.42 - stroke * 0.14], curl: 0.9 } });
    const oar = S.get('oar' + i, (s) => { const m = P.makeMark(s, 0.001, 0.001); m.g.clear(); P.plane(2.6, 0.12, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#c49058'; c.fillRect(0, h * 0.35, w, h * 0.3); c.fillStyle = '#fbf5e6'; c.fillRect(w * 0.84, 0, w * 0.16, h); c.fillRect(0, h * 0.2, w * 0.04, h * 0.6); }, m.g, [1.0, 0, 0], { alpha: true }); return m; });
    const side = i % 2 ? 1 : -1;
    oar.g.visible = true;
    oar.g.position.set(rx, 0.32, z);
    oar.g.rotation.set(0, side > 0 ? -PI / 2 + stroke * 0.45 : PI / 2 - stroke * 0.45, -0.22 - Math.max(0, cos(t * 5)) * 0.08);
  }
}
const newYard = (S) => { beside(S); };

export default [
  // "You climb into the boat."
  [420.65, 'river', (S, t, u) => {
    const b = floatBoat(S, t, 1.9, -4.9, PI / 2);
    const k = span(t, 420.75, 422.0);
    youJ(S, { x: lerp(3.3, 1.9, k), z: lerp(-3.8, -5.8, k), y: k < 0.9 ? sin(PI * k) * 0.35 - 0.18 * k : -0.18, yaw: PI - 3.0 * span(t, 421.6, 422.3), drop: 0.25 * span(t, 421.5, 422.3), walk: [t * 8, sin(PI * k) * 0.6], head: [0, 0.2, 0], mouth: 'flat', R: { at: [0.12, 0.95, 0.2], curl: 0.3 } });
    dad(S, { x: 1.9, z: -3.75, y: b.g.position.y + 0.14, yaw: PI, ...sitting(0.42, 0.3), mouth: 'smile', head: [0, 0.2, 0], L: { at: [-0.22, 0.72, 0.34], curl: 0.9 } });
    return cam([[6.0, 2.2, -2.0], [2.2, 0.55, -4.4]], [[5.6, 1.9, -2.8], [2.2, 0.55, -4.7]], u, 36, { timer: { left: 593 - (t - 420.65) } });
  }],
  // "Your dad pulls away."
  [422.4, 'river', (S, t, u) => {
    const z = lerp(-4.9, -6.8, span(t, 422.6, 424.4));
    voyage(S, t, z, { mini: false, L: null });
    trail(S, t, 2.0, z);
    return cam([[5.8, 2.0, -3.0], [1.8, 0.5, z]], [[5.4, 2.0, -3.6], [1.8, 0.5, z - 0.4]], u, 36);
  }],
  // "In your hand, you can see every tiny window."
  [424.4, 'river', (S, t, u) => {
    const v = voyage(S, t, -6.8 - (t - 424.4) * 0.12);
    trail(S, t, 2.0, v.z);
    const h = v.me.hand(-1, [0, 0.058, 0.03]);
    cabin(S, [h.x, h.y + 0.004, h.z], 0.0 + (t - 424.4) * 0.32, 0.028);
    return cam([[h.x - 0.05, h.y + 0.22, h.z + 0.52], [h.x, h.y + 0.05, h.z]], [[h.x + 0.04, h.y + 0.12, h.z + 0.32], [h.x, h.y + 0.055, h.z]], u, 30, { dof: ['cabin', 'youJ'], blur: 10, timer: { left: 589 - (t - 424.4) } });
  }],
  // "Your first birdhouse was bigger than this building."
  [428.1, 'river', (S, t, u) => {
    const v = voyage(S, t, -7.3 - (t - 428.1) * 0.1, { brow: 0.6, mouth: 'grin' });
    trail(S, t, 2.0, v.z);
    const h = v.me.hand(-1, [0, 0.058, 0.03]);
    const bird = prop(S, 'birdK', P.makeBirdhouse, [h.x - 0.34, h.y - 0.02, h.z + 0.02], 0.25, span(t, 428.4, 429.0) * 0.9 + 0.001);
    return cam([[h.x - 0.2, h.y + 0.22, h.z + 1.15], [h.x - 0.15, h.y + 0.1, h.z]], [[h.x - 0.18, h.y + 0.14, h.z + 0.85], [h.x - 0.16, h.y + 0.1, h.z]], u, 30, { grade: 'memory', dof: ['cabin', 'birdK', 'youJ'], blur: 10 });
  }],
  // "Five minutes left."
  [431.65, 'river', (S, t, u) => {
    const v = voyage(S, t, -8.0, { head: [0, 0.34, 0], frown: 0.6, mouth: 'flat', R: { at: [0.1, 1.05, 0.34], dir: [-1, 0, 0.1], palm: [0, -0.2, -1], curl: 0.5 } });
    trail(S, t, 2.0, v.z);
    const w = v.me.hand(1, [0, -0.04, -0.03]);
    const wt = prop(S, 'watchUp', P.makeWatch, [w.x, w.y + 0.02, w.z + 0.035], 0, 0.75);
    wt.g.rotation.set(PI / 2 - 0.4, 0.2, 0);
    wt.hand.rotation.y = -(PI + (t - 431.65) * 0.105);
    return cam([[w.x + 0.05, w.y + 0.2, w.z + 0.55], [w.x, w.y + 0.01, w.z]], [[w.x + 0.02, w.y + 0.13, w.z + 0.36], [w.x, w.y + 0.015, w.z]], u, 32, { dof: ['youJ', 'watchUp'], blur: 9, timer: { left: 300 - (t - 431.65) } });
  }],
  // "Then a rowing team crosses your path."
  [433.45, 'river', (S, t, u) => {
    const v = voyage(S, t, -7.6, { head: [0, -0.5, 0], mouth: 'o', brow: 1, gaze: [0, 0] });
    trail(S, t, 2.0, v.z);
    rowers(S, t, lerp(-7.0, -1.2, u), -11.3);
    return cam([[8.5, 4.2, -2.0], [0.5, 0.3, -9.5]], [[7.4, 3.8, -2.6], [0.3, 0.3, -9.8]], u, 40, { timer: { left: 298 - (t - 433.45) } });
  }],
  // "Your dad slows down."
  [436.55, 'river', (S, t, u) => {
    rowers(S, t, lerp(-1.2, -0.5, u), -11.3);
    voyage(S, t, lerp(-7.6, -8.0, ease(u)), { moving: false, dadHead: [0, 0.1, 0], dadBrow: 0.3 });
    return cam([[3.6, 1.6, -4.2], [2.0, 0.7, -6.8]], [[3.4, 1.5, -4.6], [2.0, 0.75, -7.0]], u, 36, { dof: ['dad', 'boat', 'youJ'], blur: 3, timer: { left: 295 - (t - 436.55) } });
  }],
  // "You point to your watch."
  [438.25, 'river', (S, t, u) => {
    rowers(S, t, -0.4 + (t - 438.25) * 0.2, -11.3);
    voyage(S, t, -8.0, { moving: false, yaw: 0.1, mouth: talk(t), brow: 1, L: { at: [0.02, 1.08, 0.38], dir: [1, 0, 0.1], palm: [0, -0.2, -1], curl: 0.5 }, R: { at: [0.06, 1.18, 0.45], dir: [-0.7, -0.6, 0.1], palm: [0, -1, 0.2], curl: 0.95, index: 0.02 }, head: [0, -0.05, 0.08], gaze: [0, 0] });
    return cam([[4.9, 1.8, -7.0], [2.0, 0.95, -8.4]], [[4.2, 1.6, -7.6], [2.0, 0.95, -8.6]], u, 34, { timer: { left: 293 - (t - 438.25) } });
  }],
  // Dad: "We wait."
  [439.85, 'river', (S, t, u) => {
    rowers(S, t, (t - 439.85) * 0.2, -11.3);
    voyage(S, t, -8.0, { moving: false, dadMouth: t < 440.8 ? talk(t) : 'flat', dadHead: [keys(t, [[440.2, 0], [440.5, 0.15], [440.9, 0]]), 0, 0], mouth: 'flat', frown: 0.7 });
    return cam([[2.9, 1.65, -9.4], [2.0, 1.05, -6.85]], [[2.7, 1.55, -9.0], [2.0, 1.08, -6.85]], u, 32, { dof: ['dad', 'boat'], blur: 5, timer: { left: 291 - (t - 439.85) } });
  }],
  // "You watch the tiny workshop in your palm."
  [441.35, 'river', (S, t, u) => {
    rowers(S, t, 0.3 + (t - 441.35) * 0.3, -11.3);
    const v = voyage(S, t, -8.0, { moving: false, head: [0, 0.42, 0], mouth: 'flat', frown: 0.8, gaze: [-0.3, -0.9] });
    const h = v.me.hand(-1, [0, 0.058, 0.03]);
    cabin(S, [h.x, h.y + 0.004, h.z], 0.3, 0.028 * (1 + Math.max(0, sin(t * 7)) * 0.04));
    return cam([[h.x + 0.3, h.y + 0.55, h.z + 0.8], [h.x, h.y + 0.08, h.z - 0.05]], [[h.x + 0.14, h.y + 0.32, h.z + 0.52], [h.x, h.y + 0.05, h.z]], u, 32, { dof: ['youJ', 'cabin'], blur: 9, timer: { left: 289 - (t - 441.35) * 8 } });
  }],
  // "It can't grow back in this boat."
  [444.8, 'river', (S, t, u) => {
    const v = voyage(S, t, -8.0, { moving: false, mini: false, mouth: 'o', brow: 1, L: null, head: [-0.3, 0, 0] });
    const k = span(t, 445.1, 446.6);
    cabin(S, [2.0, v.b.g.position.y - k * 0.6, -8.0], 0.4, lerp(0.03, 0.85, k));
    return shake(cam([[7.5, 2.8, -4.0], [2.0, 1.0, -8]], [[8.5, 3.4, -3.0], [2.0, 1.5, -8]], u, 38, { grade: 'dream', timer: { left: 210 } }), t, 446.4, 0.06);
  }],
  // "Three minutes left."
  [447.25, 'river', (S, t, u) => {
    rowers(S, t, 2.2 + (t - 447.25) * 0.8, -11.3);
    const v = voyage(S, t, -8.0, { moving: false, head: [0, 0.3, 0], frown: 1, mouth: 'flat' });
    const h = v.me.head.getWorldPosition(V());
    return cam([[h.x - 0.35, h.y + 0.05, h.z + 1.55], [h.x, h.y - 0.1, h.z]], [[h.x - 0.2, h.y, h.z + 1.15], [h.x, h.y - 0.08, h.z]], u, 31, { dof: ['youJ', 'cabin'], blur: 9, timer: { left: 180 - (t - 447.25) } });
  }],
  // "You can see the new yard from here."
  [449.2, 'river', (S, t, u) => {
    onPad(S);
    rowers(S, t, 4.0 + (t - 449.2) * 1.0, -11.3);
    voyage(S, t, -8.0, { moving: false, yaw: PI - 0.2, head: [0, 0, 0], mouth: 'flat', L: null, mini: false, R: { at: [0.2, 1.35, 0.5], curl: 0.9, index: 0.02 } });
    return cam([[3.2, 1.9, -5.0], [1.6, 0.9, -12]], [[2.8, 1.8, -6.4], [0.6, 0.6, -20]], u, 34, { timer: { left: 178 - (t - 449.2) } });
  }],
  // "The storage container is sitting exactly where the workshop has to grow."
  [451.6, 'river', (S, t, u) => {
    onPad(S);
    const m = prop(S, 'padPlan', (s) => P.makeMark(s, 4.9, 3.9), [0, 0, PADZ], 0, 1 + sin(t * 6) * 0.02);
    m.g.visible = t > 453.0;
    return cam([[0.5, 2.4, -12], [0, 0.9, PADZ]], [[0, 6.5, -14.5], [0, 0.4, PADZ]], u, 36, { timer: { left: 150 - (t - 451.6) * 8 } });
  }],
  // "The rowers pass."
  [456.1, 'river', (S, t, u) => {
    onPad(S);
    rowers(S, t, lerp(3.5, 9.5, u), -11.3);
    voyage(S, t, -8.0, { moving: false, head: [0, -0.4, 0], mouth: 'o', brow: 0.5 });
    return cam([[-4.5, 3.0, -3.5], [2.5, 0.4, -10.5]], [[-5.0, 3.0, -4.0], [3.5, 0.4, -11]], u, 40, { timer: { left: 80 - (t - 456.1) * 6 } });
  }],
  // "Your dad gets moving."
  [457.85, 'river', (S, t, u) => {
    onPad(S);
    const z = lerp(-8.0, -11.0, span(t, 457.9, 459.8));
    voyage(S, t, z, { dadMouth: 'grin', mouth: 'flat', brow: 0.6 });
    trail(S, t, 2.0, z);
    return shake(cam([[-2.6, 1.6, z + 1.2], [2.0, 0.6, z]], [[-2.8, 1.6, z + 0.6], [2.0, 0.6, z - 0.4]], u, 36, { timer: { left: 70 - (t - 457.85) * 4 } }), t, 458, 0.012);
  }],
  // "You reach the dock with one minute left."
  [459.7, 'river', (S, t, u) => {
    onPad(S);
    const z = lerp(-11.0, -12.8, span(t, 459.7, 461.6));
    const out = span(t, 461.6, 463.0);
    const b = floatBoat(S, t, 2.0, z, PI / 2);
    dad(S, { x: 2.0, z: z + 1.15, y: b.g.position.y + 0.14, yaw: PI, ...sitting(0.42, 0.3), mouth: 'flat', brow: 0.6, L: { at: [-0.22, 0.72, 0.34], curl: 0.9 } });
    const me = youJ(S, { x: lerp(2.0, 3.2, out), z: lerp(z - 0.9, -16.3, out), y: out > 0 ? sin(PI * out) * 0.4 - 0.18 * (1 - out) : b.g.position.y + 0.14, yaw: PI, ...(out > 0 ? {} : sitting(0.42, 0.3)), walk: [t * 9, sin(PI * out) * 0.6], mouth: 'o', brow: 0.8, L: palmOut });
    miniInHand(S, me, -1, 0.026, 0.3);
    return cam([[6.6, 2.4, -11.0], [2.0, 0.6, -13.5]], [[6.0, 2.2, -12.8], [2.2, 0.7, -15.2]], u, 37, { timer: { left: 62 - Math.min(2, (t - 459.7)) - Math.max(0, t - 461.7) } });
  }],
  // "You run to the concrete pad."
  [463.1, 'river', (S, t, u) => {
    onPad(S);
    const run = walkTo(t, 463.1, 465.4, [3.2, -16.2], [0.9, -18.9], 12);
    const me = youJ(S, { ...run, lean: 0.22, mouth: 'o', brow: 0.7, L: palmOut, R: { at: [0.3, 1.0 + sin(t * 12) * 0.2, 0.1 + sin(t * 12) * 0.25], curl: 0.8 } });
    miniInHand(S, me, -1, 0.026, 0.3);
    dad(S, { ...walkTo(t, 463.6, 465.6, [3.3, -15.6], [2.2, -17.6], 9), mouth: 'o' });
    return cam([[-2.8, 1.5, -18.8], [1.8, 1.0, -17.2]], [[-2.0, 1.4, -19.8], [1.1, 1.0, -18.6]], u, 40, { timer: { left: 57 - (t - 463.1) } });
  }],
  // "The container is enormous."
  [465.5, 'river', (S, t, u) => {
    onPad(S);
    youJ(S, { x: 0.3, z: -18.7, yaw: PI - 0.1, head: [-0.5, 0, 0], mouth: 'o', brow: 1 });
    return cam([[0.9, 0.45, -16.0], [0.1, 1.2, -20]], [[1.3, 0.3, -16.4], [0, 1.9, -20.5]], u, 48, { timer: { left: 54 - (t - 465.5) } });
  }],
  // "Only the container is narrow enough to fit beside the fence."
  [468.9, 'river', (S, t, u) => {
    onPad(S);
    prop(S, 'padF', (s) => P.makeMark(s, 1.7, 3.7, '#8ff6e4'), [3.9, 0, PADZ]);
    youJ(S, { x: 2.4, z: -18.2, yaw: 2.6, mouth: 'flat', R: A.point(1, 0.4, 1.0, 0.5) });
    return cam([[2.2, 6.5, -14], [1.8, 0, PADZ]], [[3.0, 5.6, -14.5], [2.4, 0, PADZ]], u, 40, { timer: { left: 50 - (t - 468.9) } });
  }],
  // "The workshop needs that entire pad."
  [472.55, 'river', (S, t, u) => {
    onPad(S);
    const c = cabin(S, [0, 0, PADZ]);
    const ghost = span(t, 472.9, 474.0);
    c.g.visible = ghost > 0.02 && sin(t * 12) > -0.6;
    c.g.scale.setScalar(Math.max(0.001, ghost));
    prop(S, 'padPlan', (s) => P.makeMark(s, 4.9, 3.9), [0, 0, PADZ]);
    return cam([[-6, 5.5, -13], [0, 0.8, PADZ]], [[-4.6, 5.0, -12.6], [0, 0.9, PADZ]], u, 38, { grade: 'dream', timer: { left: 46 - (t - 472.55) } });
  }],
  // "Your dad holds out his hands."
  [475.2, 'river', (S, t, u) => {
    onPad(S);
    const k = span(t, 475.4, 476.2);
    dad(S, { x: 1.1, z: -17.4, yaw: -1.35, lean: 0.06, head: [0, 0.05, 0], mouth: 'flat', brow: 0.3, L: { ...A.offer(-1, 1.05, 0.44), at: mix3([-0.3, 0.85, 0.05], [-0.1, 1.05, 0.46], k) }, R: { ...A.offer(1, 1.05, 0.44), at: mix3([0.3, 0.85, 0.05], [0.1, 1.05, 0.46], k) } });
    const me = youJ(S, { x: 0.05, z: -17.45, yaw: 1.4, head: [0, 0.2, 0], mouth: 'flat', L: palmOut });
    miniInHand(S, me, -1, 0.026, 0.3);
    return cam([[0.8, 1.55, -14.2], [0.6, 1.1, -17.4]], [[0.65, 1.45, -14.9], [0.6, 1.1, -17.4]], u, 33, { dof: ['youJ', 'dad', 'cabin'], blur: 5, timer: { left: 43 - (t - 475.2) } });
  }],
  // Dad: "Give me the shop."
  [477.65, 'river', (S, t, u) => {
    dad(S, { x: 1.1, z: -17.4, yaw: -1.05, lean: 0.1, head: [0, 0.08, 0], mouth: t < 478.7 ? talk(t) : 'flat', brow: 0.4, frown: 0.4, L: A.offer(-1, 1.05, 0.46), R: A.offer(1, 1.05, 0.46) });
    onPad(S);
    return cam([[-0.6, 1.75, -15.4], [1.05, 1.5, -17.4]], [[-0.3, 1.7, -15.8], [1.05, 1.52, -17.4]], u, 31, { dof: ['dad'], blur: 8, timer: { left: 41 - (t - 477.65) } });
  }],
  // "You hesitate."
  [479.25, 'river', (S, t, u) => {
    const me = youJ(S, { x: 0.05, z: -17.45, yaw: 0.9, head: [0, keys(t, [[479.4, 0.3], [480.0, 0.1], [480.6, 0.3]]), 0], mouth: 'flat', frown: 0.5, brow: 0.8, gaze: [sin(t * 3) * 0.6, -0.4], L: { ...palmOut, at: [-0.08, 1.08, 0.3] }, R: { at: [-0.06, 1.0, 0.28], palm: [0, 1, 0], dir: [-0.6, 0.2, 0.6], curl: 0.4 } });
    miniInHand(S, me, -1, 0.026, 0.3);
    onPad(S);
    const h = me.head.getWorldPosition(V());
    return cam([[h.x + 0.75, h.y, h.z + 1.35], [h.x, h.y - 0.15, h.z]], [[h.x + 0.55, h.y - 0.02, h.z + 1.05], [h.x, h.y - 0.16, h.z]], u, 32, { dof: ['youJ', 'cabin'], blur: 9, timer: { left: 39 - (t - 479.25) } });
  }],
  // "Then you hand him the tiny building."
  [480.95, 'river', (S, t, u) => {
    const k = span(t, 481.2, 482.6);
    const d = dad(S, { x: 0.78, z: -17.4, yaw: -1.45, lean: 0.12, head: [0, 0.28, 0], mouth: k > 0.8 ? 'smile' : 'flat', L: A.offer(-1, 1.02, 0.4), R: A.offer(1, 1.02, 0.4) });
    const me = youJ(S, { x: -0.12, z: -17.4, yaw: 1.5, lean: 0.06 + k * 0.08, head: [0, 0.25, 0], mouth: 'flat', L: { ...palmOut, at: mix3([-0.08, 1.06, 0.3], [-0.02, 1.08, 0.5], k) } });
    const a = me.hand(-1, [0, 0.06, 0.03]), x = d.hand(1, [0, 0.06, 0.03]), z = d.hand(-1, [0, 0.06, 0.03]);
    const to = x.clone().add(z).multiplyScalar(0.5);
    const give = span(t, 482.0, 482.9);
    cabin(S, [lerp(a.x, to.x, give), lerp(a.y, to.y, give) + sin(PI * give) * 0.04 + 0.004, lerp(a.z, to.z, give)], 0.3, 0.028);
    onPad(S);
    return cam([[0.35, 1.45, -15.4], [0.34, 1.08, -17.4]], [[0.36, 1.35, -15.9], [0.36, 1.07, -17.4]], u, 33, { dof: ['youJ', 'dad', 'cabin'], blur: 7, timer: { left: 37 - (t - 480.95) } });
  }],
  // "You can't be in two places at once."
  [483.55, 'river', (S, t, u) => {
    onPad(S);
    dad(S, { x: -2.7, z: -17.6, yaw: 0.35, head: [0, 0.2, 0], mouth: 'flat', L: A.offer(-1, 1.02, 0.36), R: A.offer(1, 1.02, 0.36) });
    cabin(S, [...rel(-2.7, -17.6, 0.35, [0, 1.19, 0.42])], 0.3, 0.028);
    youJ(S, { x: 2.5, z: -18.2, yaw: -0.5, head: [0, -0.35, 0], mouth: 'flat', frown: 0.5, gaze: [-0.6, 0] });
    return cam([[-0.2, 2.2, -11.8], [-0.1, 1.1, -18.5]], [[0, 1.9, -12.6], [0, 1.1, -18.5]], u, 38, { timer: { left: 34 - (t - 483.55) } });
  }],
  // "You touch the metal container."
  [486.55, 'river', (S, t, u) => {
    onPad(S);
    const r = span(t, 486.7, 487.6);
    youJ(S, { x: -0.6, z: -19.2, yaw: PI, lean: 0.06 + r * 0.08, head: [0, 0.1, 0], mouth: 'flat', frown: 0.6, R: { at: mix3([0.25, 0.9, 0.2], [0.15, 1.2, 0.52], r), dir: [0, 1, 0.1], palm: [0, 0, 1], curl: 0.02 } });
    return cam([[-2.8, 1.7, -17.2], [-0.5, 1.2, -19.7]], [[-2.2, 1.55, -17.6], [-0.5, 1.2, -19.7]], u, 34, { timer: { left: 31 - (t - 486.55) } });
  }],
  // "It shrinks down to the size of a lunchbox."
  [488.6, 'river', (S, t, u) => {
    const c = onPad(S);
    if (t >= 488.8) shrink(S, c, t, 488.8, 1.4, 0.11, { from: [0, 0, PADZ], to: [-0.4, 0, -19.3], size: 2.6, height: 2.4 });
    const low = span(t, 489.8, 490.6);
    youJ(S, { x: -0.6, z: -18.55, yaw: PI - 0.25, lean: low * 0.5, drop: low * 0.3, head: [0, low * 0.3, 0], mouth: t > 490.6 ? 'grin' : 'flat', R: { at: mix3([0.15, 1.2, 0.52], [0.1, 0.4, 0.55], low), palm: [0, -0.4, 1], curl: 0.1 } });
    return shake(cam([[-3.5, 2.6, -14.6], [-0.2, 1.0, -20]], [[-2.2, 1.3, -17.0], [-0.45, 0.35, -19.3]], span(t, 489.2, 491.3), 38, { timer: { left: 29 - (t - 488.6) } }), t, 490.1, 0.04);
  }],
  // "You carry it to the empty space beside the fence."
  [492.0, 'river', (S, t, u) => {
    const run = walkTo(t, 492.0, 494.6, [-0.4, -19.3], [3.6, -19.6], 11);
    const set = span(t, 494.7, 495.6);
    const me = youJ(S, { ...run, yaw: lerp(run.yaw, 1.2, set), lean: 0.1 + set * 0.5, drop: set * 0.36, head: [0, 0.2, 0], mouth: 'flat', L: A.carry(-1, lerp(1.0, 0.45, set), lerp(0.34, 0.55, set), 0.2), R: A.carry(1, lerp(1.0, 0.45, set), lerp(0.34, 0.55, set), 0.2) });
    const a = me.hand(-1), b = me.hand(1);
    const k = container(S, [(a.x + b.x) / 2, (a.y + b.y) / 2 - 0.11, (a.z + b.z) / 2], PI / 2, 0.11);
    if (t > 495.3) k.g.position.set(3.9, 0, -19.6);
    return cam([[-0.5, 2.0, -15.2], [1.4, 0.8, -19.4]], [[1.4, 1.7, -15.8], [3.4, 0.6, -19.6]], u, 38, { timer: { left: 25 - (t - 492.0) * 1.2 } });
  }],
  // "Twenty seconds."
  [495.7, 'river', (S, t, u) => {
    const me = youJ(S, { x: 3.0, z: -19.4, yaw: -0.3, head: [0, 0.32, 0], mouth: 'o', brow: 1, gaze: [0, -0.8], L: { at: [0.04, 1.14, 0.38], dir: [1, 0, 0.1], palm: [0, -0.15, -1], curl: 0.5 } });
    const w = me.hand(-1, [0, -0.04, -0.03]);
    const wt = prop(S, 'watchUp', P.makeWatch, [w.x - 0.01, w.y + 0.012, w.z + 0.03], 0, 0.62);
    wt.g.rotation.set(PI / 2 - 0.35, -0.3, 0);
    wt.hand.rotation.y = -(t - 495.7 + 40) * 0.105;
    return cam([[w.x - 0.1, w.y + 0.18, w.z + 0.5], [w.x, w.y, w.z]], [[w.x - 0.05, w.y + 0.11, w.z + 0.32], [w.x, w.y, w.z]], u, 32, { dof: ['youJ', 'watchUp'], blur: 10, timer: { left: 20 - (t - 495.7) } });
  }],
  // "Your dad lines up the miniature workshop with the marks he made."
  [497.3, 'river', (S, t, u) => {
    beside(S).g.scale.setScalar(0.11);
    prop(S, 'padTiny', (s) => P.makeMark(s, 0.16, 0.125), [0, 0.006, -20.5]);
    const k = span(t, 497.6, 499.8);
    const d = dad(S, { x: -0.02, z: -19.98, yaw: PI, ...kneeling, drop: 0.58, lean: 1.05, head: [0, 0.1, 0], mouth: 'flat', frown: 0.6, gaze: [0, -0.8], L: { to: [0.085 - (1 - k) * 0.08, 0.06, -20.5 + (1 - k) * 0.12], dir: [0, -0.4, -1], palm: [-1, 0, 0], curl: 0.3 }, R: { to: [-0.085 - (1 - k) * 0.08, 0.06, -20.5 + (1 - k) * 0.12], dir: [0, -0.4, -1], palm: [1, 0, 0], curl: 0.3 } });
    cabin(S, [-(1 - k) * 0.08, 0.006, -20.5 + (1 - k) * 0.12], (1 - k) * 0.5, 0.028);
    return cam([[0.6, 0.65, -21.45], [0, 0.1, -20.4]], [[0.28, 0.6, -21.1], [0, 0.04, -20.45]], u, 32, { dof: ['dad', 'cabin', 'pad'], blur: 8, timer: { left: 18.4 - (t - 497.3) * 1.3 } });
  }],
  // "You run back to him."
  [500.95, 'river', (S, t, u) => {
    cabin(S, [0, 0.006, -20.5], 0, 0.028);
    prop(S, 'padPlan', (s) => P.makeMark(s, 4.9, 3.9), [0, 0, -20.5]);
    youJ(S, { ...walkTo(t, 500.95, 502.3, [3.2, -19.0], [0.8, -18.0], 12), lean: 0.2, mouth: 'o' });
    dad(S, { x: -0.3, z: -18.6, yaw: PI - lerp(0, 2.2, span(t, 501.5, 502.2)), drop: 0.3 * (1 - span(t, 501.3, 502.0)), mouth: 'o', R: A.reach(1, 0.35, 1.1, 0.45) });
    return cam([[-2.0, 1.8, -14.6], [0.6, 0.8, -18.8]], [[-1.4, 1.7, -14.8], [0.3, 0.8, -18.8]], u, 38, { timer: { left: 9 - (t - 500.95) * 2.4 } });
  }],
  // "You both step away from the pad."
  [502.35, 'river', (S, t, u) => {
    cabin(S, [0, 0.006, -20.5], 0, 0.028 + Math.abs(sin(t * 24)) * 0.004);
    prop(S, 'padPlan', (s) => P.makeMark(s, 4.9, 3.9), [0, 0, -20.5]);
    const k = span(t, 502.4, 504.3);
    youJ(S, { x: lerp(0.7, 1.8, k), z: lerp(-18.2, -16.2, k), yaw: PI + 0.45, walk: [-t * 7, sin(PI * k) * 0.7], head: [0.1, 0, 0], mouth: 'o', brow: 0.8 });
    dad(S, { x: lerp(-0.5, -1.7, k), z: lerp(-18.4, -16.2, k), yaw: PI - 0.45, walk: [-t * 7 + 1.5, sin(PI * k) * 0.7], mouth: 'o', brow: 0.8 });
    return cam([[0, 2.8, -12.8], [0, 0.5, -19]], [[0, 2.6, -12.2], [0, 0.6, -19.5]], u, 38, { timer: { left: Math.max(1, 5 - (t - 502.35) * 2) } });
  }],
  // "The little windows rise above your head."
  [504.6, 'river', (S, t, u) => {
    const c = cabin(S, [0, 0, -20.5]);
    shrink(S, c, t, 504.65, 4.4, 0.028, { from: [0, 0.006, -20.5], to: [0, 0, -20.5], size: 3.8, height: 3.6, grow: true });
    youJ(S, { x: 1.8, z: -16.2, yaw: PI + 0.45, head: [-0.55 * span(t, 505, 507), 0, 0], mouth: 'o', brow: 1, lean: -0.05 });
    dad(S, { x: -1.7, z: -16.2, yaw: PI - 0.45, head: [-0.5 * span(t, 505, 507), 0, 0], mouth: 'o', brow: 1 });
    return shake(cam([[0.4, 1.0, -12.6], [0, 0.9, -19]], [[0.6, 0.7, -12.2], [0, 2.1, -20]], span(t, 505.0, 508.6), 42), t, 504.7, 0.07);
  }],
  // "The walls reach their full height."
  [507.5, 'river', (S, t, u) => {
    const c = cabin(S, [0, 0, -20.5]);
    shrink(S, c, t, 504.65, 4.4, 0.028, { from: [0, 0.006, -20.5], to: [0, 0, -20.5], size: 3.8, height: 3.6, grow: true });
    youJ(S, { x: 2.9, z: -17.6, yaw: PI + 0.7, head: [-0.45, 0, 0], mouth: 'grin', brow: 0.9 });
    return cam([[5.8, 1.2, -13.6], [0, 1.6, -20.5]], [[4.6, 2.4, -12.6], [0, 1.7, -20.5]], u, 40);
  }],
  // "And there's your grandfather's workshop, standing on the other side of the river."
  [510.1, 'river', (S, t, u) => {
    home(S);
    newYard(S);
    floatBoat(S, t, 5.4, -13.6, 0.1);
    youJ(S, { x: 1.9, z: -17.4, yaw: 0.15, mouth: 'grin', brow: 0.6, L: A.wave(-1, t) });
    dad(S, { x: -1.8, z: -17.4, yaw: -0.1, mouth: 'grin' });
    return cam([[0.5, 2.2, -6.0], [0, 1.6, -20]], [[-3.0, 4.2, 5.0], [0, 1.0, -18]], u, 38);
  }],
  // "Your dad opens the door."
  [515.1, 'river', (S, t, u) => {
    const c = home(S);
    const o = span(t, 515.35, 516.6);
    c.door.rotation.y = -1.9 * o;
    dad(S, { x: -0.95 + o * 0.25, z: -18.0, yaw: PI - 0.15, head: [0, 0.05, 0], mouth: 'smile', R: { at: o < 0.3 ? [0.35, 1.3, 0.5] : [0.32, 1.15, 0.2], curl: 0.8 } });
    youJ(S, { x: 1.1, z: -16.6, yaw: PI + 0.25, mouth: 'smile', brow: 0.5 });
    newYard(S);
    return cam([[1.6, 2.0, -13.6], [-0.1, 1.4, -19.5]], [[0.6, 1.7, -15.0], [-0.1, 1.3, -20]], u, 38);
  }],
  // "The workbench hasn't moved an inch inside."
  [516.95, 'shop', (S, t, u) => {
    S.state({ emptied: true, bird: false, photo: false, sunColor: '#ffe0b0' });
    const r = span(t, 517.2, 518.4);
    dad(S, { x: -0.95, z: -0.45, yaw: 2.9, lean: 0.34, head: [0, 0.2, 0], mouth: 'smile', brow: 0.3, R: { at: [0.15 + sin(t * 1.6) * 0.16, 0.97, 0.55], dir: [0, -0.1, 1], palm: [0, -1, 0], curl: 0.05 } });
    return cam([[1.6, 1.95, 1.6], [-0.5, 1.15, -1.1]], [[0.25, 1.65, 0.85], [-0.85, 1.2, -1.1]], u, 36);
  }],
  // "He puts the old photograph back on the wall."
  [520.3, 'shop', (S, t, u) => {
    S.state({ emptied: true, bird: false, photo: t > 522.0, sunColor: '#ffe0b0' });
    const up = span(t, 520.5, 522.0), back = span(t, 522.1, 522.9);
    const d = dad(S, { x: 1.3 - back * 0.35, z: -0.95 + back * 0.4, yaw: PI - 0.15 - back * 0.5, head: [0, 0.05, 0.04], mouth: 'smile', brow: 0.3, R: { to: [lerp(1.3, 1.42, up), lerp(1.3, 1.73, up), lerp(-1.25, -1.6, up)], dir: [0.1, 0.8, -0.4], palm: [0, 0, -1], curl: 0.45 } });
    const ph = prop(S, 'photoH', P.makePhoto, [0, 0, 0], 0, 1.5);
    held(d, 1, ph, 0.08, [0, 0.07, 0.02]);
    ph.g.visible = t <= 522.0;
    return cam([[2.75, 1.95, 0.1], [1.25, 1.62, -1.45]], [[2.5, 1.85, -0.6], [1.35, 1.7, -1.6]], u, 33, { dof: ['dad', 'photoH'], blur: 2 });
  }],
  // "Ten minutes after you shrank the container, you hear another pop outside."
  [523.2, 'shop', (S, t, u) => {
    S.state({ emptied: true, sunColor: '#ffe0b0' });
    const hear = span(t, 527.05, 527.35);
    youJ(S, { x: 0.3, z: -0.15, yaw: lerp(2.9, 1.0, hear), head: [-0.1 * hear, hear * -0.5, 0], mouth: hear > 0.5 ? 'o' : 'smile', brow: hear });
    dad(S, { x: -0.8, z: -0.35, yaw: lerp(2.6, 1.1, hear), head: [0, hear * -0.35, 0], mouth: hear > 0.5 ? 'o' : 'smile', brow: hear });
    return shake(cam([[1.0, 1.9, 2.6], [-0.2, 1.3, -0.8]], [[1.7, 1.75, 1.8], [-0.2, 1.4, -0.5]], u, 40, { timer: t < 527.0 ? { left: Math.max(0, 4 - (t - 523.2)) } : undefined }), t, 527.1, 0.03);
  }],
  // "It's back, exactly where you left it."
  [527.65, 'river', (S, t, u) => {
    home(S);
    const c = beside(S);
    shrink(S, c, t, 527.7, 0.7, 0.11, { from: [3.9, 0, -19.6], to: [3.9, 0, -20.5], size: 1.9, height: 2.2, grow: true });
    c.g.rotation.y = PI / 2;
    return shake(cam([[6.8, 2.6, -13.5], [2.2, 1.0, -20.5]], [[5.6, 2.4, -13.2], [2.4, 1.0, -20.5]], u, 40), t, 528.1, 0.04);
  }],
  // "Its doors open without touching the workshop."
  [531.0, 'river', (S, t, u) => {
    home(S);
    const c = beside(S);
    c.g.rotation.y = -PI / 2;
    c.doors.forEach((d) => (d.rotation.y = -d.userData.s * 1.7 * span(t, 531.4, 533.2)));
    youJ(S, { x: 4.5, z: -17.2, yaw: 2.8, mouth: t > 533 ? 'grin' : 'flat' });
    return cam([[1.6, 5.8, -13.5], [3.0, 0.4, -19.5]], [[4.2, 5.4, -13.8], [3.0, 0.4, -19.8]], u, 40);
  }],
  // "The next morning, a customer calls from the old address."
  [534.65, 'river', (S, t, u) => {
    boat(S, [-6, 0.07, 1], 0.6).g.visible = false;
    for (const z of [-1.35, 0, 1.35]) prop(S, 'beam' + z, (s) => { const o = P.makeCrate(s); o.g.clear(); P.plane(4.7, 0.3, (c, w, h) => { c.fillStyle = '#7a5c40'; c.fillRect(0, 0, w, h); }, o.g, [0, 0, 0], { rot: [-PI / 2, 0, 0] }); return o; }, [0, 0.012, 3.6 + z]);
    const y = who(S, 'caller', LOOK.CALLER, { x: 0.3, z: 5.8, yaw: PI - 0.3 + span(t, 536.6, 537.6) * -2.6, head: [0, sin(t * 2) * 0.3, 0], mouth: t > 537.6 ? talk(t) : 'o', brow: 1, L: A.phone(-1), R: A.head(1) });
    const ph = prop(S, 'phone', P.makePhone);
    held(y, -1, ph, 0.03, [0, 0.05, 0.02]);
    return cam([[1.8, 3.4, 11.8], [0, 0.6, 3.6]], [[1.0, 2.2, 10.0], [0.2, 1.0, 4.6]], u, 38, { grade: 'morning' });
  }],
  // Customer: "Did somebody steal your shop?"
  [539.55, 'river', (S, t, u) => {
    const y = who(S, 'caller', LOOK.CALLER, { x: 0.3, z: 5.8, yaw: 0.35, head: [0, -0.02, 0.08], mouth: talk(t), brow: 1, gaze: [sin(t * 3), 0], L: A.phone(-1), R: { at: [0.42, 1.15, 0.3], palm: [0, 1, 0], curl: 0.1 } });
    const ph = prop(S, 'phone', P.makePhone);
    held(y, -1, ph, 0.03, [0, 0.05, 0.02]);
    return cam([[1.0, 1.65, 8.2], [0.3, 1.4, 5.8]], [[0.8, 1.6, 7.5], [0.28, 1.42, 5.8]], u, 32, { grade: 'morning', dof: ['caller', 'phone'], blur: 5 });
  }],
  // "You send him a picture of the building across the river."
  [542.4, 'river', (S, t, u) => {
    home(S); newYard(S);
    const y = youJ(S, { x: 1.2, z: -2.2, yaw: PI + 0.06, head: [0, 0.05, 0], mouth: 'smile', R: A.carry(1, 1.45, 0.5, 0.16), L: A.carry(-1, 1.45, 0.5, 0.16) });
    const a = y.hand(-1), b = y.hand(1);
    const ph = prop(S, 'phonePic', (s) => P.makePhone(s, pictureOfShop), [(a.x + b.x) / 2, (a.y + b.y) / 2 + 0.01, (a.z + b.z) / 2], PI / 2 * 0, 1.9);
    ph.g.rotation.set(0, 0, PI / 2);
    ph.screen.rotation.z = -PI / 2;
    ph.screen.scale.set(1.9, 0.52, 1);
    const k = ph.g.position;
    return cam([[2.6, 2.3, 1.0], [0.6, 1.3, -9]], [[k.x + 0.55, k.y + 0.27, k.z + 0.78], [k.x, k.y, k.z]], span(t, 542.9, 544.6), 34, { dof: ['youJ', 'phonePic'], blur: 2.5, grade: 'morning' });
  }],
  // "Even the old sign is still above the door."
  [545.3, 'river', (S, t, u) => {
    home(S); newYard(S);
    return cam([[1.6, 2.4, -13.5], [0, 1.8, -20]], [[0.25, 2.45, -16.5], [0, 2.35, -19]], u, 34, { grade: 'morning' });
  }],
  // "Inside, your dad has cleared half the workbench for you."
  [548.25, 'shop', (S, t, u) => {
    S.state({ bird: false, sunColor: '#ffe6c0' });
    const k = span(t, 548.5, 550.4);
    dad(S, { x: -0.7, z: -0.5, yaw: PI - 0.3 + span(t, 550.5, 551.3) * -2.0, lean: 0.2, head: [0, 0.1, 0], mouth: 'smile', R: { at: [0.3 - k * 0.6, 1.0, 0.5], palm: [0, -1, 0], curl: 0.1 } });
    for (let i = 0; i < 3; i++) prop(S, 'crate' + i, P.makeCrate, [lerp(0.1 + i * 0.4, -1.5 + i * 0.3, k), 0.965, -1.3 + (i % 2) * 0.2], i * 0.4, 0.55);
    return cam([[1.6, 2.0, 2.0], [0, 1.0, -1.1]], [[1.0, 1.8, 1.3], [0.2, 1.0, -1.15]], u, 38);
  }],
  // "He sets down a watch and a little pad of paper."
  [552.3, 'shop', (S, t, u) => {
    S.state({ bird: false, sunColor: '#ffe6c0' });
    const a = span(t, 552.5, 553.4), b = span(t, 553.8, 554.7);
    const d = dad(S, { x: 0.15, z: -0.45, yaw: PI - 0.15, lean: 0.3, head: [0, 0.2, 0], mouth: 'smile', R: { to: [lerp(0.1, 0.3, a), lerp(1.3, 1.01, a), lerp(-0.8, -1.05, a)], dir: [0.1, -0.3, -1], palm: [0, -1, 0], curl: 0.45 }, L: { to: [lerp(0.55, 0.62, b), lerp(1.3, 1.0, b), lerp(-0.8, -1.05, b)], dir: [-0.1, -0.3, -1], palm: [0, -1, 0], curl: 0.4 } });
    const w = prop(S, 'watchB', P.makeWatch, [0.3, 0.968, -1.12], 0.3);
    if (t < 553.4) { held(d, 1, w, -0.05); }
    const p = prop(S, 'padB', P.makePad, [0.66, 0.968, -1.13], -0.2);
    if (t < 554.7) held(d, -1, p, -0.05);
    return cam([[2.0, 1.85, -0.2], [0.35, 1.02, -1.15]], [[1.65, 1.6, -0.75], [0.45, 0.98, -1.13]], u, 33, { dof: ['dad', 'watchB', 'padB'], blur: 6 });
  }],
  // Dad: "One delivery at a time."
  [556.3, 'shop', (S, t, u) => {
    S.state({ bird: false, sunColor: '#ffe6c0' });
    dad(S, { x: -0.3, z: -0.55, yaw: 0.6, lean: 0.04, head: [keys(t, [[557.2, 0], [557.5, 0.14], [557.9, 0]]), 0.1, 0.05], mouth: t < 557.9 ? talk(t) : 'smile', brow: 0.4, gaze: [0.3, 0], R: { at: [0.16, 1.3, 0.36], dir: [-0.1, 1, 0.2], palm: [0, 0, 1], curl: 0.95, index: 0.02 } });
    prop(S, 'watchB', P.makeWatch, [0.3, 0.968, -1.12], 0.3);
    prop(S, 'padB', P.makePad, [0.66, 0.968, -1.13], -0.2);
    return cam([[0.65, 1.75, 1.3], [-0.25, 1.45, -0.55]], [[0.5, 1.72, 1.0], [-0.27, 1.5, -0.55]], u, 32, { dof: ['dad'], blur: 6 });
  }],
  // "You take your birdhouse out of a box."
  [558.4, 'shop', (S, t, u) => {
    S.state({ bird: false, sunColor: '#ffe6c0' });
    const lift = span(t, 558.8, 560.2), down = span(t, 560.2, 560.9);
    const by = 0.97 + lift * 0.3 - down * 0.3, bx = -0.35 + down * 0.38;
    const bx0 = prop(S, 'bigbox', P.makeBox, [-0.35, 0.965, -1.12], 0, 1.8);
    bx0.lid.rotation.x = -2.0 * span(t, 558.45, 558.9);
    prop(S, 'birdK', P.makeBirdhouse, [bx, by, -1.12], 0.1);
    you(S, { x: -0.3, z: -0.55, yaw: PI + 0.05, lean: 0.2, head: [0, 0.28, 0], mouth: 'smile', brow: 0.3, L: { to: [bx + 0.16, by + 0.1, -1.1], dir: [0, 0, -1], palm: [-1, 0, 0], curl: 0.35 }, R: { to: [bx - 0.16, by + 0.1, -1.1], dir: [0, 0, -1], palm: [1, 0, 0], curl: 0.35 } });
    prop(S, 'watchB', P.makeWatch, [0.45, 0.968, -1.12], 0.3);
    return cam([[1.2, 1.85, 0.45], [-0.15, 1.12, -1.15]], [[0.9, 1.7, 0.15], [-0.1, 1.1, -1.15]], u, 35, { dof: ['you', 'birdK', 'bigbox', 'watchB'], blur: 4 });
  }],
  // "You finally build a roof for it."
  [561.0, 'shop', (S, t, u) => {
    S.state({ bird: false, sunColor: '#ffe6c0' });
    const b = prop(S, 'birdK', P.makeBirdhouse, [0.03, 0.968, -1.12], 0.1);
    const on = span(t, 561.15, 562.3);
    b.roof.visible = true;
    b.roof.position.y = 0.25 + (1 - on) * 0.2;
    const hit = t > 562.4 ? Math.abs(sin(t * 9)) : 0;
    const y = you(S, { x: -0.22, z: -0.6, yaw: 2.75, lean: 0.24, head: [0, 0.3, 0], mouth: t > 563 ? 'grin' : 'flat', L: { to: [0.19, 1.22 + (1 - on) * 0.2, -1.1], dir: [0.2, -0.2, -1], palm: [0, -1, 0], curl: 0.3 }, R: { to: [-0.1, t < 562.4 ? 1.24 + (1 - on) * 0.2 : 1.33 + hit * 0.1, -1.02], dir: [0.3, 0, -1], palm: [1, 0, 0], curl: 0.8 } });
    const h = put(S, 'hammer', P.makeHammer, [0, 0, 0], 0, 0.6);
    held(y, 1, h, -0.02, [0, 0.05, 0.02]);
    h.g.rotation.set(-1.5 + hit * 0.6, -0.3, 0);
    h.g.visible = t > 562.4;
    return cam([[1.4, 1.8, -0.2], [0, 1.18, -1.12]], [[1.1, 1.68, -0.45], [0.02, 1.2, -1.12]], u, 32, { dof: ['you', 'birdK', 'hammer'], blur: 5 });
  }],
  // "It takes two hours."
  [563.55, 'shop', (S, t, u) => {
    const k = span(t, 563.6, 565.0);
    S.state({ bird: false, sunI: lerp(2.6, 1.5, k), sunColor: '#' + (k < 0.34 ? 'ffe6c0' : k < 0.67 ? 'ffbc74' : 'ff9a56') });
    const b = prop(S, 'birdK', P.makeBirdhouse, [0.03, 0.968, -1.12], 0.1 + k * 0.5);
    b.roof.visible = true;
    const s = sin(t * 8) * 0.04;
    you(S, { x: -0.3, z: -0.55, yaw: 2.65, lean: 0.26, head: [0, 0.3, 0], mouth: 'smile', L: { to: [0.18, 1.1, -1.08], palm: [-1, 0, 0], curl: 0.4 }, R: { to: [-0.12 + s, 1.2 + s, -1.05], dir: [0.4, 0, -1], palm: [1, 0, 0], curl: 0.7 } });
    prop(S, 'watchB', P.makeWatch, [0.45, 0.968, -1.12], 0.3);
    return cam([[1.3, 1.85, 0.5], [0, 1.15, -1.15]], [[1.05, 1.75, 0.3], [0.05, 1.12, -1.15]], u, 36);
  }],
  // "You don't look at your watch once."
  [565.0, 'shop', (S, t, u) => {
    S.state({ bird: false, sunI: 1.6, sunColor: '#ff9a56' });
    const b = prop(S, 'birdK', P.makeBirdhouse, [0.03, 0.968, -1.12], 0.55);
    b.roof.visible = true;
    const w = prop(S, 'watchB', P.makeWatch, [0.5, 0.968, -0.98], 0.3);
    w.hand.rotation.y = -(t - 565) * 0.105;
    you(S, { x: -0.34, z: -0.6, yaw: 2.55, lean: 0.22, head: [0.05, 0.22, 0.1], mouth: 'grin', brow: 0.3, L: { to: [0.19, 1.1, -1.08], palm: [-1, 0, 0], curl: 0.4 }, R: { to: [-0.13, 1.14 + sin(t * 3) * 0.02, -1.08], palm: [1, 0, 0], curl: 0.4 } });
    dad(S, { x: 1.35, z: -0.45, yaw: -2.0, lean: 0.03, head: [0, 0.15, 0], mouth: 'smile', brow: 0.2 });
    return cam([[0.95, 1.45, 0.25], [0.3, 1.02, -1.05]], [[1.3, 2.0, 1.9], [0, 1.15, -1.1]], u, 36, { dof: ['you', 'dad', 'birdK', 'watchB'], blur: 3 });
  }],
];

// the photo sent to the customer: the workshop, its sign, the river
function pictureOfShop(c, w, h) {
  // drawn on the upright screen, then shown landscape
  c.save();
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#86bbe8'); g.addColorStop(0.5, '#ffd9a8'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#6f9c3e'; c.fillRect(0, h * 0.62, w, h * 0.14);
  c.fillStyle = '#4f93b0'; c.fillRect(0, h * 0.76, w, h * 0.24);
  c.fillStyle = '#a9703e'; c.fillRect(w * 0.14, h * 0.38, w * 0.72, h * 0.28);
  c.fillStyle = '#8e3f2c'; c.beginPath(); c.moveTo(w * 0.06, h * 0.39); c.lineTo(w * 0.5, h * 0.2); c.lineTo(w * 0.94, h * 0.39); c.fill();
  c.fillStyle = '#2f6f6c'; c.fillRect(w * 0.42, h * 0.47, w * 0.16, h * 0.19);
  c.fillStyle = '#ffd38a'; c.fillRect(w * 0.2, h * 0.47, w * 0.15, h * 0.09); c.fillRect(w * 0.65, h * 0.47, w * 0.15, h * 0.09);
  c.fillStyle = '#f1e6cc'; c.fillRect(w * 0.3, h * 0.4, w * 0.4, h * 0.05);
  c.restore();
}
