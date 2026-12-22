// 31.0 - 69.6 s: the catch. Ten minutes later, separate clocks.
import { V, clamp, lerp, ease, span, keys, mix3, act, A, talk, walkTo, kneeling, put, held, fx, shrink, cam, shake, you, dad, who, van, prop, idle, sin, cos, PI, P, makeVan, makeFridge, makeSofa, makeBike, makeTrailer, makeDog } from './common';

const VS = 0.022;
const pocketed = (S, y, s, tilt = 0.14) => {
  const c = y.pocketPos();
  const v = van(S, [c.x, c.y - 0.022 + (s - VS) * 1.0, c.z - 0.004 + (s - VS) * 1.4], 0.55, s);
  v.g.rotation.z = tilt;
  return v;
};
// torn stitches and flapping cloth at the pocket
const rips = (S, y, k, t) => {
  const c = y.pocketPos();
  const g = S.get('rips', (s) => {
    const o = P.makeMark(s, 0.001, 0.001);
    o.g.clear();
    for (let i = 0; i < 9; i++) {
      const flap = P.plane(0.05, 0.018, (cx, w, h) => { cx.clearRect(0, 0, w, h); cx.strokeStyle = '#4a3524'; cx.lineWidth = h * 0.22; cx.beginPath(); cx.moveTo(0, h / 2); for (let x = 0; x <= w; x += w / 8) cx.lineTo(x, h / 2 + ((x / (w / 8)) % 2 ? h * 0.35 : -h * 0.35)); cx.stroke(); }, o.g, [0, 0, 0], { alpha: true });
      flap.userData.i = i;
    }
    return o;
  });
  g.g.visible = k > 0;
  g.g.position.set(c.x, c.y - 0.05, c.z + 0.035);
  g.g.children.forEach((f, i) => {
    const s = i - 4;
    f.visible = i < k * 9;
    f.position.set(s * 0.022 + sin(i * 9) * 0.01, -Math.abs(s) * 0.006 + (i % 3) * 0.03, 0.01 + sin(t * 20 + i) * 0.003);
    f.rotation.set(0, 0, 1.3 + s * 0.5);
    f.scale.setScalar(0.6 + k * 0.7);
  });
};
const drive = (S) => prop(S, 'bike2', makeBike, [3.4, 0, -2.6], -0.4, 0.9);

export default [
  // "Ten minutes after you shrink the van, your pocket starts ripping."
  [30.8, 'home', (S, t, u) => {
    const w = span(t, 30.8, 33.0);
    const stop = span(t, 33.0, 33.3);
    const y = you(S, { x: lerp(-1.6, -0.4, w), z: 1.4, yaw: lerp(1.25, 0.25, stop), walk: [t * 6.5, (1 - stop) * 0.75], head: [0.05, stop * 0.45, 0], gaze: [0.3 * stop, -0.7 * stop], mouth: t > 33.1 ? 'o' : 'smile', brow: stop });
    pocketed(S, y, VS);
    drive(S);
    return cam([[0.5, 1.5, 5.6], [-0.9, 1.05, 1.3]], [[-0.1, 1.45, 4.0], [-0.4, 1.1, 1.4]], u, 32, { dof: ['you', 'van'], blur: 4 });
  }],
  [33.25, 'home', (S, t, u) => {
    const k = span(t, 33.5, 35.5);
    const y = you(S, { x: -0.4, z: 1.4, yaw: 0.25, lean: 0.03 + idle(t), head: [0.1, 0.45, 0], mouth: 'o', brow: 1, gaze: [0.4, -0.8], L: A.offer(-1, 0.95, 0.28), R: { at: [0.3, 1.0, 0.25], curl: 0.1 } });
    const s = VS * (1 + k * 1.3 + Math.max(0, sin(t * 17)) * 0.18 * k);
    pocketed(S, y, s, 0.14 + sin(t * 23) * 0.08 * k);
    rips(S, y, span(t, 34.0, 35.4), t);
    const c = y.pocketPos();
    fx(S, 'sparkA', t, 34.45, 1.2, [c.x, c.y - 0.05, c.z + 0.04], [c.x, c.y - 0.05, c.z + 0.04], 0.14, 0.12);
    return shake(cam([[c.x + 0.22, c.y + 0.08, c.z + 0.8], [c.x, c.y - 0.02, c.z]], [[c.x + 0.1, c.y + 0.04, c.z + 0.5], [c.x, c.y - 0.01, c.z]], u, 32, { dof: ['you', 'van', 'rips'], blur: 9 }), t, 34.5, 0.006);
  }],
  // "You throw it onto the empty driveway."
  [35.55, 'home', (S, t, u) => {
    const wind = span(t, 35.55, 36.05), sw = span(t, 36.05, 36.4), after = span(t, 36.4, 36.8);
    const hand = keys(t, [[35.55, [0.1, 1.15, 0.25]], [36.05, [0.34, 1.35, -0.3]], [36.4, [0.18, 1.3, 0.56]], [36.9, [0.2, 0.95, 0.4]]]);
    const y = you(S, { x: -1.7, z: 1.3, yaw: 1.45, lean: lerp(-0.08, 0.22, sw) * (1 - after * 0.4), head: [0.05, 0, 0], mouth: sw > 0.5 ? 'o' : 'flat', brow: 0.8, frown: wind * (1 - sw), R: { at: hand, dir: [0, 0.4, 1], palm: [-1, 0, 0], curl: sw > 0.6 ? 0.05 : 0.6 }, L: { at: [-0.34, 1.0, 0.15 + sw * 0.2] }, footR: [0.12, 0.065, -0.18], footL: [-0.12, 0.065, 0.2] });
    const fly = clamp((t - 36.3) / 1.45);
    if (fly <= 0) { const v = van(S, [0, 0, 0], 0, 0.05); held(y, 1, v, -0.02); v.g.rotation.z = -wind * 0.5; }
    else {
      const from = V(-1.15, 1.33, 1.27), to = V(1.5, 0.06, 0.55);
      const p = from.clone().lerp(to, fly);
      p.y += sin(PI * fly) * 0.8;
      const v = van(S, [p.x, p.y, p.z], fly * 4, lerp(0.05, 0.09, fly));
      v.g.rotation.z = -fly * 5.8 * (1 - fly * 0.1);
    }
    return cam([[-0.2, 1.5, 5.0], [-0.8, 1.05, 1.1]], [[0.6, 1.35, 4.6], [0.4, 0.75, 0.8]], span(t, 36.2, 37.6), 36, { dof: ['you', 'van'], blur: 3 });
  }],
  // "Pop!"
  [37.9, 'home', (S, t, u) => {
    const v = van(S, [1.5, 0, 0.3], -0.25);
    shrink(S, v, t, 37.95, 0.75, 0.09, { from: [1.5, 0, 0.3], size: 2.5, height: 2.2, grow: true });
    v.g.rotation.y = -0.25;
    you(S, { x: -2.1, z: 2.0, yaw: 1.35, lean: -0.1 * span(t, 38.0, 38.2), head: [-0.15, 0, 0], mouth: 'o', brow: 1, L: A.up(-1), R: A.up(1) });
    return shake(cam([[0.2, 1.7, 7.4], [0.2, 0.9, 0.5]], [[0.4, 1.6, 6.8], [0.4, 1.0, 0.4]], u, 36), t, 38.0, 0.045);
  }],
  // "There's your dad's van again."
  [39.05, 'home', (S, t, u) => {
    const v = van(S, [1.5, 0, 0.3], -0.25);
    S.door.rotation.y = 1.75 * span(t, 39.1, 39.5);
    dad(S, { ...walkTo(t, 39.3, 40.8, [-3.6, -5.6], [-2.6, -2.8]), y: 0, mouth: 'o', brow: 0.9 });
    you(S, { x: -0.9, z: 1.9, yaw: 0.6, lean: 0.03, head: [0.1, -0.25, 0], mouth: 'smile', brow: 0.5, R: { at: [0.12, 1.1, 0.2], palm: [0, 0, -1], dir: [-1, 0.4, 0], curl: 0.15 } });
    return cam([[-2.6, 1.7, 6.6], [-0.2, 0.9, -0.2]], [[-1.4, 2.0, 6.2], [0, 0.9, -0.6]], u, 37);
  }],
  // "You quickly set the other objects down."
  [40.85, 'home', (S, t, u) => {
    const lt = t - 40.85;
    const spots = [[-1.35, 1.65], [-0.45, 1.75], [0.45, 1.65]];
    const i = Math.min(2, Math.floor(lt / 0.8));
    const k = (lt - i * 0.8) / 0.8;
    const y = you(S, { x: spots[i][0] - 0.1, z: 1.0, yaw: 0.1, ...kneeling, head: [0, 0.3, 0], mouth: 'flat', brow: 0.3, R: { at: keys(k, [[0, [0.15, 0.7, 0.3]], [0.55, [0.12, 0.13, 0.62]], [1, [0.2, 0.55, 0.35]]]), palm: [0, -1, 0.2], curl: 0.4 } });
    const makers = [['fridge', makeFridge, 0.075], ['sofa', makeSofa, 0.09], ['trailer', makeTrailer, 0.085]];
    makers.forEach(([n, mk, s], j) => {
      if (j > i) return;
      const o = prop(S, n, mk, [spots[j][0], 0.005, spots[j][1]], 0.25 - j * 0.2, s);
      if (j === i && k < 0.55) held(y, 1, o, -0.06);
    });
    const b = prop(S, 'bike', makeBike, [1.15, 0, 1.55], -0.3, 0.11);
    b.g.visible = lt > 1.6;
    return cam([[0.5, 1.35, 4.5], [-0.4, 0.4, 1.4]], [[0.1, 1.1, 4.0], [0, 0.35, 1.5]], u, 33, { dof: ['you', 'fridge', 'sofa', 'trailer', 'bike'], blur: 5 });
  }],
  // "The refrigerator comes back, followed by your bicycle."
  [43.4, 'home', (S, t, u) => {
    const f = prop(S, 'fridge', makeFridge, [-0.45, 0, 0.9], 0.2, 0.075);
    shrink(S, f, t, 44.1, 0.8, 0.075, { from: [-1.1, 0, 0.9], size: 0.9, height: 1.9, grow: t >= 44.1, name: 'fxA' });
    if (t < 44.1) { f.g.scale.setScalar(0.075); f.g.position.set(-1.1, 0.005 + Math.abs(sin(t * 26)) * 0.012, 0.9); }
    const b = prop(S, 'bike', makeBike, [1.0, 0, 1.0], -0.35, 0.11);
    if (t >= 45.35) shrink(S, b, t, 45.35, 0.75, 0.11, { from: [1.0, 0, 1.0], size: 1.0, height: 1.0, grow: true, name: 'fxB' });
    b.g.rotation.y = -0.35;
    f.g.rotation.y = 0.2;
    you(S, { x: -2.5, z: 1.9, yaw: 1.3, head: [keys(t, [[45.2, 0], [45.8, 0.3]]), 0.05, 0], lean: -0.05 * span(t, 44.2, 44.5), mouth: t > 46.0 ? 'grin' : 'o', brow: 0.7 });
    return shake(cam([[-0.6, 1.5, 6.2], [-0.8, 0.75, 1.0]], [[0.4, 1.4, 5.8], [-0.1, 0.75, 1.0]], u, 36), t, 46.0, 0.02);
  }],
  // "Each one stays small for exactly ten minutes."
  [47.15, 'home', (S, t, u) => {
    const sofa = prop(S, 'sofa', makeSofa, [-0.45, 0.005, 1.7], 0.2, 0.1);
    prop(S, 'trailer', makeTrailer, [0.35, 0.005, 1.75], -0.2, 0.09);
    you(S, { x: 0, z: 0.75, yaw: 0, ...kneeling, head: [0, 0.2, 0], mouth: 'flat', brow: 0.4, L: { at: [-0.1, 0.85, 0.42], dir: [1, 0, 0.2], palm: [0, -0.2, -1], curl: 0.5 }, gaze: [0, -0.5] });
    for (let i = 0; i < 2; i++) ringClock(S, 'clk' + i, [i ? 0.35 : -0.45, 0.36, 1.72], clamp((t - 47.3) / 3.2), i);
    return cam([[0.0, 1.35, 4.5], [0, 0.7, 1.4]], [[0.0, 1.15, 3.9], [0, 0.62, 1.45]], u, 32, { timer: { left: lerp(600, 40, span(t, 47.4, 50.3)) }, dof: ['you', 'sofa', 'trailer', 'clk0', 'clk1'], blur: 6 });
  }],
  // "You touch the tiny trailer to reset its timer."
  [50.9, 'home', (S, t, u) => {
    prop(S, 'trailer', makeTrailer, [0.35, 0.005, 1.75], -0.2, 0.09);
    const r = span(t, 51.2, 51.9);
    const y = you(S, { x: 0.25, z: 0.95, yaw: 0.05, ...kneeling, lean: 0.35, head: [0, 0.3, 0], mouth: 'flat', frown: 0.6, gaze: [0, -0.8], R: { at: mix3([0.2, 0.6, 0.35], [0.1, 0.21, 0.74], r), dir: [0, -0.7, 0.7], palm: [0, -1, -0.4], curl: 0.95, index: 0.05, thumb: 0.8 } });
    const touch = t > 52.0 && t < 53.6;
    const p = y.hand(1, [0.02, 0.15, 0.02]);
    fx(S, 'fizzT', t, 52.05, 1.4, [p.x, p.y - 0.04, p.z], [p.x, p.y - 0.04, p.z], 0.09, 0.08);
    ringClock(S, 'clk1', [0.66, 0.3, 1.6], 0.94, 1);
    return cam([[1.6, 1.3, 3.9], [0.3, 0.55, 1.45]], [[1.25, 0.95, 3.25], [0.32, 0.4, 1.55]], u, 30, { timer: { left: touch ? 34 - (t - 52) * 6 : 40 - (t - 50.9) * 5 }, dof: ['you', 'trailer', 'clk1'], blur: 7 });
  }],
  // "Nothing happens."
  [54.0, 'home', (S, t, u) => {
    prop(S, 'trailer', makeTrailer, [0.35, 0.005, 1.75], -0.2, 0.09);
    const y = you(S, { x: 0.25, z: 0.95, yaw: 0.05, ...kneeling, lean: 0.24, head: [keys(t, [[54.3, 0], [54.7, 0.14]]), 0.18, 0.05], mouth: 'flat', brow: 0.9, gaze: [0, -0.7], R: { at: [0.1, 0.22, 0.73], dir: [0, -0.7, 0.7], palm: [0, -1, -0.4], curl: 0.95, index: 0.05, thumb: 0.8 } });
    const h = y.head.getWorldPosition(V());
    return cam([[h.x + 0.35, h.y + 0.02, h.z + 1.3], [h.x, h.y - 0.08, h.z]], [[h.x + 0.2, h.y, h.z + 1.05], [h.x, h.y - 0.04, h.z]], u, 30, { dof: ['you'], blur: 10, timer: { left: 14 - (t - 54) * 6 } });
  }],
  // "It grows anyway."
  [55.55, 'home', (S, t, u) => {
    const tr = prop(S, 'trailer', makeTrailer, [0.6, 0, 1.0], -0.3, 0.09);
    shrink(S, tr, t, 56.3, 0.55, 0.09, { from: [0.6, 0, 1.6], to: [0.9, 0, 0.6], size: 1.6, height: 1.3, grow: t >= 56.3 });
    if (t < 56.3) { tr.g.scale.setScalar(0.09 + Math.abs(sin(t * 24)) * 0.012); tr.g.position.set(0.6, 0.005, 1.6); }
    tr.g.rotation.y = -0.3;
    const back = span(t, 56.35, 56.7);
    you(S, { x: -0.85 - back * 0.55, z: 1.5 + back * 0.4, yaw: 1.55, drop: (1 - back) * 0.35, lean: 0.2 - back * 0.35, head: [-0.1, 0.05, 0], mouth: 'o', brow: 1, L: back > 0.3 ? A.up(-1) : undefined, R: back > 0.3 ? A.up(1) : undefined });
    return shake(cam([[0.1, 1.4, 5.4], [0, 0.55, 1.3]], [[0.4, 1.55, 5.9], [0.1, 0.8, 1.1]], u, 37), t, 56.4, 0.03);
  }],
  // "Think small as you touch an object."  "It shrinks."
  [57.12, 'home', (S, t, u) => {
    const ch = prop(S, 'chairY', P.makeChair, [0.45, 0, 1.3], -0.6);
    const r = span(t, 57.3, 58.2);
    if (t >= 59.55) shrink(S, ch, t, 59.55, 0.85, 0.14, { from: [0.45, 0, 1.3], size: 0.55, height: 1.0 });
    ch.g.rotation.y = -0.6;
    const low = span(t, 59.8, 60.4);
    you(S, { x: -0.3, z: 1.15, yaw: 1.3, lean: 0.14 + low * 0.3, drop: low * 0.2, head: [0, 0.2 + low * 0.3, 0], mouth: t > 60.1 ? 'grin' : 'flat', brow: low, frown: (1 - low) * 0.6,
      L: A.chin(-1), R: { at: mix3([0.2, 0.95, 0.35], [0.06, 1.0, 0.63], r), dir: [0, -0.4, 1], palm: [0, -1, 0], curl: 0.15 } });
    const think = span(t, 57.4, 58.2) * (1 - span(t, 59.3, 59.6));
    const m = prop(S, 'miniChair', P.makeChair, [-0.15, 1.95, 1.2], t, 0.2 * think);
    m.g.visible = think > 0.02;
    return cam([[0.25, 1.55, 4.6], [0, 1.0, 1.2]], [[0.2, 1.1, 3.5], [0.2, 0.62, 1.25]], span(t, 59.2, 60.3), 34, { dof: ['you', 'chairY', 'miniChair'], blur: 5 });
  }],
  // "Living things don't shrink,"
  [60.95, 'home', (S, t, u) => {
    const d = S.get('dog', makeDog);
    d.root.visible = true;
    d.pose({ x: 0.55, z: 1.5, yaw: -1.25, wag: t * 9, tilt: sin(t * 2) * 0.12, look: [0, 0.1], pant: 0.5 + sin(t * 9) * 0.2, joy: t > 62.6 ? 1 : 0 });
    const h = d.head.localToWorld(V(0.01, 0.15, 0.01));
    const y = you(S, { x: -0.3, z: 1.45, yaw: 1.5, ...kneeling, head: [0, 0.2, 0.1], mouth: 'grin', brow: 0.5, R: { to: [h.x, h.y + 0.02 + sin(t * 8) * 0.012, h.z], dir: [1, -0.1, 0], palm: [0, -1, 0], curl: 0.3 } });
    fx(S, 'fizzD', t, 61.6, 1.4, [h.x, h.y - 0.3, h.z], [h.x, h.y - 0.3, h.z], 0.45, 0.4);
    return cam([[0.5, 1.05, 4.4], [0.15, 0.7, 1.45]], [[0.3, 0.95, 3.8], [0.15, 0.68, 1.45]], u, 31, { dof: ['you', 'dog'], blur: 8 });
  }],
  // "and every object has its own clock."
  [63.1, 'home', (S, t, u) => {
    const items = [['chairY', P.makeChair, -1.2, 0.3], ['fridge', makeFridge, -0.45, 0.14], ['sofa', makeSofa, 0.4, 0.13], ['trailer', makeTrailer, 1.3, 0.12]];
    items.forEach(([n, mk, x, s], i) => {
      prop(S, n, mk, [x, 0.005, 1.5 + (i % 2) * 0.25], 0.3 - i * 0.2, s);
      ringClock(S, 'clk' + i, [x, 0.55, 1.5 + (i % 2) * 0.25], clamp((t - 63.2) * (0.14 + i * 0.09) + i * 0.17), i);
    });
    return cam([[-0.9, 1.5, 5.0], [-0.1, 0.35, 1.5]], [[0.9, 1.2, 4.6], [0.1, 0.35, 1.55]], u, 31, { dof: ['chairY', 'fridge', 'sofa', 'trailer', 'clk0', 'clk1', 'clk2', 'clk3'], blur: 6 });
  }],
  // Dad: "Next time, tell me where you parked."
  [66.2, 'home', (S, t, u) => {
    const v = van(S, [1.1, 0, -1.6], 0.55);
    v.g.rotation.z = 0.015;
    prop(S, 'mailbox', P.makeChair, [2.65, 0.3, 0.05], 1.2).g.rotation.set(0, 0.4, 1.5);
    const speaking = t > 66.55 && t < 68.85;
    dad(S, { x: -1.0, z: 0.9, yaw: 0.35, lean: -0.02 + idle(t), head: [keys(t, [[67.6, 0.25], [68.1, -0.1]]), 0, 0.08], mouth: speaking ? talk(t) : 'flat', frown: 0.6, brow: 0.3, L: A.hip(-1), R: { ...A.point(1, 0.6, 1.0, 0.2), curl: 0.5 } });
    you(S, { x: 0.05, z: 1.25, yaw: -0.15, head: [-0.3, 0.14, 0.1], mouth: t > 68.3 ? 'grin' : 'flat', brow: 0.9, gaze: [-0.5, 0.2], L: A.head(-1) });
    return cam([[-0.6, 1.55, 5.6], [-0.3, 1.2, 0.6]], [[-0.55, 1.5, 4.7], [-0.45, 1.3, 0.9]], u, 34, { dof: ['you', 'dad'], blur: 3 });
  }],
];

// a small floating dial: the ring empties as the object's ten minutes run out
function ringClock(S, name, pos, k, i) {
  const o = S.get(name, (s) => {
    const m = P.makeMark(s, 0.001, 0.001);
    m.g.clear();
    let last = -1;
    const mesh2 = P.plane(0.24, 0.24, () => {}, m.g, [0, 0, 0], { lit: false, alpha: true });
    const cv = mesh2.material.map.image;
    m.draw = (v) => {
      const q = Math.round(v * 240);
      if (q === last) return;
      last = q;
      const c = cv.getContext('2d'), w = cv.width;
      c.clearRect(0, 0, w, w);
      c.fillStyle = 'rgba(30,22,18,0.82)'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.45, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = w * 0.11; c.beginPath(); c.arc(w / 2, w / 2, w * 0.33, 0, 7); c.stroke();
      c.strokeStyle = v > 0.8 ? '#ff6a4a' : ['#8ff6e4', '#ffd45a', '#c8a6ff', '#9be06a'][i % 4]; c.lineCap = 'round';
      c.beginPath(); c.arc(w / 2, w / 2, w * 0.33, -PI / 2 + v * PI * 2, PI * 1.5); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = w * 0.035;
      c.beginPath(); c.moveTo(w / 2, w / 2); c.lineTo(w / 2 + sin(v * PI * 2) * w * 0.22, w / 2 - cos(v * PI * 2) * w * 0.22); c.stroke();
      mesh2.material.map.needsUpdate = true;
    };
    return m;
  });
  o.g.visible = true;
  o.g.position.set(...pos);
  o.draw(k);
}
export { ringClock };
