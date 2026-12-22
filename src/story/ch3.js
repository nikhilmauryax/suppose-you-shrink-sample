// 126 - 206 s: a tiny moving business.
import { V, clamp, lerp, ease, span, keys, mix3, A, talk, walkTo, sitting, kneeling, put, held, fx, shrink, cam, shake, rel, you, dad, who, van, prop, idle, sin, cos, PI, P, LOOK } from './common';

const piano = (S, pos, ry, s) => prop(S, 'piano', P.makePiano, pos, ry, s);
const movers = (S, i, o) => who(S, 'mover' + i, LOOK.MOVERS[i], o);
const notesUp = (S, t, from, n = 9) => {
  for (let i = 0; i < n; i++) {
    const o = S.get('note' + i, (s) => {
      const m = P.makeMark(s, 0.001, 0.001);
      m.g.clear();
      P.plane(0.16, 0.2, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = ['#ffd45a', '#8ff6e4', '#ffb3c7'][i % 3]; c.beginPath(); c.ellipse(w * 0.34, h * 0.76, w * 0.22, h * 0.13, -0.4, 0, 7); c.fill(); c.fillRect(w * 0.5, h * 0.14, w * 0.09, h * 0.62); c.beginPath(); c.moveTo(w * 0.59, h * 0.14); c.quadraticCurveTo(w * 0.95, h * 0.3, w * 0.75, h * 0.5); c.quadraticCurveTo(w * 0.8, h * 0.3, w * 0.59, h * 0.27); c.fill(); }, m.g, [0, 0, 0], { lit: false, alpha: true });
      return m;
    });
    const k = ((t * 0.55 + i / n) % 1);
    o.g.visible = true;
    o.g.position.set(from[0] + sin(i * 2.4 + t * 2) * 0.3 + (i - n / 2) * 0.09, from[1] + k * 1.1, from[2] + cos(i * 1.7) * 0.2);
    o.g.scale.setScalar(sin(PI * k) + 0.001);
  }
};
const yardVan = (S) => van(S, [2.4, 0, -0.9], 0.45);
const theX = (S) => prop(S, 'xmark', (s) => P.makeMark(s, 1.7, 1.7), [20, 0, -0.45]);

export default [
  // "Before you risk shrinking a whole building, you need practice."
  [126.25, 'home', (S, t, u) => {
    const things = [['chairY', P.makeChair, -0.6, 0.14, 0.55], ['crate', P.makeCrate, 0.45, 0.22, 0.6], ['birdB', P.makeBirdhouse, 1.35, 0.6, 0.4]];
    const i = clamp(Math.floor((t - 126.45) / 1.15), 0, 2);
    let tx = things[i][2];
    things.forEach(([n, mk, x, s, h], j) => {
      const o = prop(S, n, mk, [x, 0, 1.5], -0.3);
      if (j <= i && t > 126.9 + j * 1.15) shrink(S, o, t, 126.9 + j * 1.15, 0.7, j === 2 ? 0.45 : 0.16, { from: [x, 0, 1.5], size: 0.5, height: h, name: 'fx' + j });
    });
    you(S, { x: tx - 0.7, z: 1.35, yaw: 1.35, lean: 0.3, drop: 0.16, head: [0, 0.15, 0], mouth: 'smile', frown: 0.3, R: { at: [0.1, 0.75, 0.62], palm: [0, -1, 0], curl: 0.1 } });
    return cam([[-0.3, 1.5, 5.2], [0, 0.6, 1.4]], [[0.8, 1.35, 4.8], [0.5, 0.55, 1.45]], u, 33, { dof: ['you', 'chairY', 'crate', 'birdB'], blur: 4 });
  }],
  // "So you start a tiny moving business."
  [130.0, 'home', (S, t, u) => {
    yardVan(S);
    const up = span(t, 130.3, 131.0);
    prop(S, 'biz', (s) => P.makeSign(s, (c, w, h) => { c.fillStyle = '#2f8c8a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fbf5e6'; c.fillRect(w * 0.06, h * 0.1, w * 0.88, h * 0.8); c.strokeStyle = '#a8502c'; c.lineWidth = h * 0.04; c.strokeRect(w * 0.55, h * 0.42, w * 0.3, h * 0.3); c.strokeRect(w * 0.55, h * 0.3, w * 0.3, h * 0.12); P.chairMark(c, w * 0.27, h * 0.5, h / 220); c.fillStyle = '#c22a24'; c.beginPath(); c.moveTo(w * 0.4, h * 0.5); c.lineTo(w * 0.5, h * 0.4); c.lineTo(w * 0.5, h * 0.46); c.lineTo(w * 0.54, h * 0.46); c.lineTo(w * 0.54, h * 0.54); c.lineTo(w * 0.5, h * 0.54); c.lineTo(w * 0.5, h * 0.6); c.fill(); }, 1.25, 0.85), [-0.35, lerp(-1.2, 0, up), 1.0], 0.1);
    for (let i = 0; i < 4; i++) prop(S, 'bx' + i, P.makeBox, [-1.7 - (i % 2) * 0.05, i * 0.135, 1.5], (i % 3) * 0.12, 1);
    you(S, { x: 0.75, z: 1.35, yaw: -0.25, head: [0, -0.02, 0.06], mouth: 'grin', brow: 0.7, L: { at: [-0.36, 1.25, 0.05], dir: [-1, 0.2, 0], palm: [0, 0, 1], curl: 0.05 }, R: A.hip(1) });
    return cam([[0.0, 1.6, 6.0], [0.1, 1.0, 0.6]], [[0.2, 1.45, 5.0], [0, 1.05, 0.9]], u, 34);
  }],
  // "Your first customer buys a grand piano for her upstairs apartment."
  [133.05, 'flat', (S, t, u) => {
    piano(S, [-2.9, 0, 1.6], 0.5, 1);
    const w = who(S, 'woman', LOOK.WOMAN, { x: 3.65, y: 2.74, z: -0.3, yaw: -0.3, lean: 0.12, head: [-0.1, 0.3, 0], mouth: 'grin', brow: 0.6, R: A.wave(1, t) });
    for (const i of [0, 1]) movers(S, i, { x: -4.2 + i * 2.6, z: 1.5 - i * 0.9, yaw: i ? -0.9 : 1.2, head: [i ? -0.4 : 0.4, 0, 0], mouth: 'flat', L: A.hip(-1), R: A.hip(1) });
    return cam([[-2.6, 1.9, 9.5], [-1.6, 1.3, 0]], [[0.2, 2.4, 10.5], [0.2, 2.2, -0.3]], span(t, 135.3, 137.6), 37);
  }],
  // "Four movers can't fit it through the stairway."
  [138.15, 'flat', (S, t, u) => {
    const push = sin(t * 9) * 0.035 * (1 - span(t, 140.4, 141.0));
    const p = piano(S, [0.15 + push, 0.75 + push * 0.5, -0.25], -PI / 2, 0.86);
    p.g.rotation.set(0.35, -PI / 2, 0.55);
    const strain = { mouth: 'flat', frown: 1, lean: 0.35, brow: 0.2 };
    movers(S, 0, { x: -1.35, z: 0.35, yaw: 2.0, ...strain, L: A.up(-1), R: { at: [0.18, 1.35, 0.55], curl: 0.6 } });
    movers(S, 1, { x: -1.3, z: -0.95, yaw: 1.3, ...strain, L: { at: [-0.2, 1.25, 0.55] }, R: { at: [0.18, 1.25, 0.55] } });
    movers(S, 2, { x: 2.25, y: 2.05, z: -0.4, yaw: -1.7, ...strain, drop: 0.2, L: { at: [-0.18, 0.55, 0.6] }, R: { at: [0.18, 0.55, 0.6] } });
    movers(S, 3, { x: 0.2, z: 1.2, yaw: PI, head: [-0.2, 0.3, 0], mouth: 'o', brow: 0.6, L: A.head(-1), R: A.head(1) });
    return shake(cam([[-1.6, 2.0, 5.8], [0.2, 1.55, -0.2]], [[-0.6, 1.9, 5.2], [0.3, 1.6, -0.3]], u, 38), t, 138.25, 0.015);
  }],
  // "You offer to help."
  [141.2, 'flat', (S, t, u) => {
    piano(S, [-0.6, 0, 1.0], 0.9, 1);
    const up = span(t, 141.3, 141.7);
    you(S, { x: 1.0, z: 1.9, yaw: -0.3, head: [0, -0.02, 0.07], mouth: 'grin', brow: 0.6 + up * 0.4, R: { ...A.up(1), at: mix3([0.25, 0.85, 0.05], [0.3, 1.7, 0.1], up) }, L: A.hip(-1) });
    movers(S, 0, { x: -2.0, z: 2.2, yaw: 1.3, head: [0.1, 0, 0], mouth: 'flat', brow: 0.7, L: A.hip(-1), R: A.hip(1) });
    movers(S, 3, { x: 2.2, z: 1.1, yaw: -1.1, mouth: 'flat', frown: 0.7, L: A.chin(-1) });
    return cam([[1.0, 1.6, 6.3], [0.3, 1.1, 1.3]], [[1.05, 1.55, 5.4], [0.55, 1.2, 1.5]], u, 33, { dof: ['you', 'mover0', 'mover3', 'piano'], blur: 3 });
  }],
  // "They watch you walk upstairs with the piano in your shirt pocket."
  [142.75, 'flat', (S, t, u) => {
    const p = piano(S, [-0.6, 0, 1.0], 0.9, 1);
    const climb = span(t, 144.3, 147.0);
    const sx = lerp(-1.1, 2.5, climb), step = clamp((sx + 1.05) / 0.28, 0, 13);
    const atStairs = span(t, 143.9, 144.3);
    const y = you(S, atStairs < 1 ? { x: lerp(0.3, -1.1, atStairs), z: lerp(1.7, -0.3, atStairs), yaw: lerp(-1.3, 1.57, atStairs), walk: [t * 7, atStairs * 0.8], mouth: 'smile', head: [0, 0, 0], R: t < 143.6 ? A.reach(1, 0.2, 0.9, 0.55) : undefined }
      : { x: sx, y: 0.19 * step + 0.02, z: -0.4, yaw: 1.57, walk: [t * 8, 0.8 * (1 - span(t, 146.8, 147.0))], head: [-0.7, 0, 0], mouth: 'grin' });
    const q = y.pocketPos();
    if (t < 143.55) shrink(S, p, t, 142.95, 0.6, 0.045, { from: [-0.6, 0, 1.0], to: [q.x, q.y - 0.03, q.z], size: 1.1, height: 1.2 });
    else { p.g.scale.setScalar(0.045); p.g.position.set(q.x, q.y - 0.035, q.z); p.g.rotation.set(-0.1, atStairs < 1 ? lerp(-1.3, 1.57, atStairs) : 1.57, 0); }
    [[-3.0, 1.2], [-2.2, 2.0], [-3.6, 2.2], [-2.9, 2.8]].forEach(([x, z], i) => movers(S, i, { x, z, yaw: Math.atan2(sx - x, -0.4 - z), head: [0, -0.2 - climb * 0.25, 0], mouth: 'o', brow: 1, lean: -0.03 }));
    return cam([[0.1, 1.7, 6.8], [-0.7, 1.15, 0.6]], [[-2.2, 2.6, 8.0], [0.2, 1.9, -0.2]], span(t, 143.9, 145.5), 38);
  }],
  // closer, on the way up: the piano riding in your shirt pocket
  [145.25, 'flat', (S, t, u) => {
    const p = piano(S, [0, 0, 0], 0.9, 0.06);
    const climb = span(t, 144.3, 147.0);
    const sx = lerp(-1.1, 2.5, climb), step = clamp((sx + 1.05) / 0.28, 0, 13);
    const y = you(S, { x: sx, y: 0.19 * step + 0.02, z: -0.4, yaw: 1.57, walk: [t * 8, 0.8 * (1 - span(t, 146.8, 147.0))], head: [-0.7, 0, 0], mouth: 'grin' });
    const q = y.pocketPos();
    p.g.position.set(q.x + 0.035, q.y + 0.004, q.z + 0.012);
    p.g.rotation.set(0.15, 0.55, 0);
    return cam([[q.x + 1.2, q.y + 0.3, q.z + 0.55], [q.x, q.y + 0.11, q.z]], [[q.x + 0.85, q.y + 0.24, q.z + 0.4], [q.x, q.y + 0.08, q.z]], u, 32, { dof: ['you', 'piano'], blur: 9 });
  }],
  // "At the top, the woman opens the door."
  [147.25, 'flat', (S, t, u) => {
    const open = span(t, 148.1, 148.9);
    S.get('topdoor', (s) => { const m = P.makeMark(s, 0.001, 0.001); m.g.clear(); return m; });
    who(S, 'woman', LOOK.WOMAN, { x: 3.45, y: 2.74, z: lerp(-0.9, -0.55, open), yaw: -0.85, mouth: open > 0.5 ? 'grin' : 'smile', brow: open * 0.7, L: { at: [-0.34, 1.05, 0.2] } });
    const y = you(S, { x: 2.45, y: 2.7, z: -0.35, yaw: 1.15, head: [0, 0, 0.05], mouth: 'smile', L: { at: [-0.05, 1.2, 0.22], dir: [1, 0.2, 0], palm: [0, 0, -1], curl: 0.2 } });
    const q = y.pocketPos();
    piano(S, [q.x, q.y - 0.035, q.z], 1.15, 0.045);
    return cam([[1.3, 4.2, 4.2], [3.0, 3.85, -0.5]], [[1.9, 4.15, 3.3], [3.05, 3.95, -0.5]], u, 34, { dof: ['you', 'woman', 'piano'], blur: 3 });
  }],
  // "You set the miniature piano on the spot she's marked."
  [149.75, 'flat', (S, t, u) => {
    theX(S);
    const k = span(t, 150.0, 151.6);
    const y = you(S, { x: 19.45, z: -0.45, yaw: 1.55, ...kneeling, lean: 0.3 + 0.1 * k, head: [0, 0.25, 0], mouth: 'flat', frown: 0.3, gaze: [0, -0.7], R: { at: keys(t, [[149.75, [0.1, 1.0, 0.4]], [151.6, [0.08, 0.17, 0.55]], [152.3, [0.08, 0.17, 0.55]], [153.1, [0.2, 0.5, 0.3]]]), dir: [-0.2, -0.3, 1], palm: [0, -1, 0], curl: 0.45 } });
    const p = piano(S, [20, 0.012, -0.45], 0.2, 0.06);
    if (t < 151.7) { held(y, 1, p, -0.07); p.g.rotation.set(0, 0.2, 0); }
    who(S, 'woman', LOOK.WOMAN, { x: 21.2, z: -0.5, yaw: -1.4, lean: 0.14, head: [0, 0.22, 0], mouth: 'o', brow: 0.7, L: A.chin(-1) });
    return cam([[20.3, 1.7, 3.6], [20.15, 0.55, -0.5]], [[20.15, 1.0, 2.2], [19.95, 0.28, -0.45]], u, 32, { dof: ['you', 'woman', 'piano'], blur: 4 });
  }],
  // "Ten minutes up."
  [153.15, 'flat', (S, t, u) => {
    theX(S);
    const p = piano(S, [20, 0, -0.1], 0.0, 0.06);
    if (t >= 154.0) shrink(S, p, t, 154.0, 0.55, 0.06, { from: [20, 0.012, -0.45], to: [20, 0, -0.1], size: 1.0, height: 1.3, grow: true });
    else { p.g.scale.setScalar(0.06 + Math.abs(sin(t * 25)) * 0.01); p.g.position.set(20, 0.012, -0.45); }
    who(S, 'woman', LOOK.WOMAN, { x: 21.45, z: 0.2, yaw: -1.3, mouth: 'o', brow: 1, L: A.up(-1), R: A.up(1) });
    you(S, { x: 18.4, z: 0.3, yaw: 1.3, mouth: 'smile', brow: 0.4, R: A.point(1, 0.3, 1.1, 0.4) });
    return shake(cam([[20, 1.7, 4.6], [20, 0.75, -0.3]], [[20, 1.8, 5.0], [20, 0.9, -0.3]], u, 36, { timer: t < 154.1 ? { left: Math.max(0, 1 - (t - 153.15)) * 8 } : undefined }), t, 154.05, 0.025);
  }],
  // "She plays the first note."
  [154.55, 'flat', (S, t, u) => {
    theX(S).g.visible = false;
    const p = piano(S, [20, 0, -0.1], 0, 1);
    const press = span(t, 154.8, 155.05);
    p.keys[14].position.y = 0.755 - 0.016 * press;
    prop(S, 'stool', P.makeChair, [20, -0.02, 0.85], PI);
    who(S, 'woman', LOOK.WOMAN, { x: 20, z: 0.82, yaw: PI, ...sitting(0.48), lean: 0.08, head: [0.25 * press, 0.1, 0.1], mouth: press > 0.5 ? 'grin' : 'flat', brow: press * 0.6, R: { at: [0.02, 0.86 - press * 0.05, 0.58], dir: [0, -0.5, 1], palm: [0, -1, 0], curl: 0.5, index: 0.1 }, L: { at: [-0.22, 0.86, 0.5], palm: [0, -1, 0] } });
    if (t > 155.0) notesUp(S, t, [20, 1.0, -0.2]);
    return cam([[21.9, 1.9, 1.9], [20, 1.0, 0.1]], [[21.2, 1.55, 1.35], [19.95, 0.95, 0.05]], u, 34, { dof: ['woman', 'piano', 'stool'], blur: 4 });
  }],
  // "The movers are still downstairs."
  [156.05, 'flat', (S, t, u) => {
    [[-0.9, 1.5], [0.1, 2.0], [1.0, 1.4], [-0.1, 0.9]].forEach(([x, z], i) => movers(S, i, { x, z, yaw: 0.25 - i * 0.2, head: [sin(i * 2) * 0.2, -0.45, 0.1 * sin(i * 3)], mouth: i % 2 ? 'o' : 'flat', brow: 0.9, L: i === 1 ? A.head(-1) : A.hip(-1), R: A.hip(1) }));
    notesUp(S, t, [2.0, 3.2, 0.2], 7);
    return cam([[0.3, 3.6, 7.0], [0, 1.2, 1.2]], [[0.3, 4.2, 6.2], [0.1, 1.3, 1.2]], u, 36);
  }],
  // "Word gets around."
  [158.65, 'home', (S, t, u) => {
    yardVan(S);
    const y = you(S, { x: -0.3, z: 1.2, yaw: 0.2, head: [0, 0.2, 0], mouth: 'o', brow: 0.8, gaze: [0, -0.5], R: { at: [0.1, 1.2, 0.36], dir: [-0.2, 0.9, 0.2], palm: [-0.2, 0.3, -1], curl: 0.55 } });
    const ph = prop(S, 'phone', P.makePhone, [0, 0, 0], 0.2);
    held(y, 1, ph, 0.05, [0, 0.07, 0.02]);
    ph.g.rotation.set(-0.5, 0.2 + PI, sin(t * 40) * 0.08);
    for (let i = 0; i < 5; i++) {
      const b = prop(S, 'bub' + i, (s) => P.makePhone(s), [-1.3 + i * 0.55, 1.85 + (i % 2) * 0.28, 0.8], 0, 1.7);
      b.g.visible = t > 158.75 + i * 0.25;
      b.g.rotation.z = sin(t * 30 + i) * 0.12;
    }
    return cam([[0.1, 1.7, 4.4], [-0.2, 1.45, 1.1]], [[0.1, 1.65, 3.8], [-0.2, 1.5, 1.1]], u, 34, { dof: ['you', 'phone', 'bub0', 'bub1', 'bub2', 'bub3', 'bub4'], blur: 6 });
  }],
  // "A theater asks you to carry a giant dinosaur model through its narrow entrance."
  [160.25, 'theatre', (S, t, u) => {
    prop(S, 'dino', P.makeDino, [-17.8, 0.1, 1.2], PI - 0.15, 0.95).jaw.rotation.z = -0.25;
    who(S, 'director', LOOK.DIRECTOR, { x: -20.45, z: -0.2, yaw: 0.5, head: [0, -0.1, 0], mouth: talk(t), brow: 0.5, R: A.point(1, 0.45, 1.2, 0.3), L: A.hip(-1) });
    you(S, { x: -19.35, z: 1.9, yaw: -2.75, head: [-0.3, 0.3, 0], mouth: 'o', brow: 0.6 });
    return cam([[-19.3, 1.9, 11.5], [-19.4, 2.0, 0]], [[-20.4, 1.7, 8.0], [-19.9, 1.45, -0.4]], span(t, 162.6, 165.4), 40);
  }],
  // "The director opens your little cardboard box and laughs."
  [166.0, 'theatre', (S, t, u) => {
    const lid = span(t, 166.55, 167.3);
    const laugh = span(t, 167.6, 168.0);
    const d = who(S, 'director', LOOK.DIRECTOR, { x: -19.6, z: 1.2, yaw: -1.3, lean: -0.12 * laugh + 0.14 * (1 - laugh), head: [-0.35 * laugh + sin(t * 17) * 0.05 * laugh, 0.3 * (1 - laugh), 0], mouth: laugh > 0.5 ? 'grin' : 'o', brow: 0.8, R: { at: [0.02, 1.16 + lid * 0.14, 0.45], dir: [-0.3, 0, 1], palm: [0, -1, 0], curl: 0.5 }, L: laugh > 0.5 ? { at: [-0.1, 0.92, 0.2], dir: [1, 0, 0], palm: [0, 0, -1] } : undefined });
    you(S, { x: -20.55, z: 1.2, yaw: 1.35, mouth: 'smile', head: [0, 0.2, 0], L: A.carry(-1, 1.02, 0.4, 0.12), R: A.carry(1, 1.02, 0.4, 0.12) });
    const b = prop(S, 'box', P.makeBox, [-20.12, 0.99, 1.2], PI / 2);
    b.lid.rotation.x = -lid * 2.0;
    const dn = prop(S, 'dino', P.makeDino, [-20.12, 1.015, 1.2], 0.2, 0.03);
    return cam([[-19.95, 1.75, 4.1], [-20.05, 1.3, 1.2]], [[-19.95, 1.6, 3.3], [-20.0, 1.33, 1.2]], u, 33, { dof: ['you', 'director', 'box', 'dino'], blur: 4 });
  }],
  // "Minutes later, a full-sized dinosaur towers over the stage."
  [170.95, 'theatre', (S, t, u) => {
    const dn = prop(S, 'dino', P.makeDino, [0, 0.1, -0.9], -PI / 2 + 0.75);
    if (t < 173.9) { dn.g.scale.setScalar(0.03 + Math.abs(sin(t * 22)) * 0.006 * span(t, 172.8, 173.9)); dn.g.position.set(0, 0.02, 0.6); }
    else shrink(S, dn, t, 173.9, 0.7, 0.03, { from: [0, 0.02, 0.6], to: [0, 0.1, -0.9], size: 2.6, height: 4.4, grow: true });
    const jump = span(t, 173.95, 174.3);
    who(S, 'director', LOOK.DIRECTOR, { x: 2.4 + jump * 0.3, z: 1.2, yaw: -1.6, lean: -0.15 * jump, head: [-0.55 * jump, 0, 0], mouth: jump > 0.3 ? 'o' : 'flat', brow: jump, L: jump > 0.5 ? A.head(-1) : A.chin(-1), R: jump > 0.5 ? A.head(1) : undefined });
    you(S, { x: -2.4, z: 1.4, yaw: 1.5, head: [-0.5 * jump, 0, 0], mouth: jump > 0.5 ? 'grin' : 'smile', L: A.hip(-1) });
    return shake(cam([[0, 1.3, 6.4], [0, 0.65, 0.3]], [[0, 1.8, 10.5], [0, 2.3, -0.8]], span(t, 173.8, 174.8), 38), t, 173.95, 0.06);
  }],
  // "Its teeth are bigger than your head."
  [175.9, 'theatre', (S, t, u) => {
    const dn = prop(S, 'dino', P.makeDino, [0, 0.1, -0.9], -PI / 2 + 0.75);
    dn.jaw.rotation.z = -0.25 - span(t, 176.1, 176.9) * 0.3;
    dn.g.updateMatrixWorld(true);
    const m = dn.g.localToWorld(V(1.95, 3.65, 0.2));
    you(S, { x: m.x + 0.42, y: m.y - 1.55, z: m.z + 0.2, yaw: -1.0, head: [-0.2, -0.45, 0], mouth: 'o', brow: 1, gaze: [-0.8, 0.3] });
    prop(S, 'ladder', P.makeCrate, [m.x + 0.42, m.y - 1.86, m.z + 0.2], 0.4, 1.4);
    return cam([[m.x + 1.0, m.y + 0.15, m.z + 3.0], [m.x + 0.15, m.y - 0.02, m.z]], [[m.x + 0.7, m.y + 0.05, m.z + 2.35], [m.x + 0.2, m.y, m.z]], u, 32, { dof: ['you', 'dino'], blur: 5 });
  }],
  // "The director suddenly needs a taller curtain."
  [178.8, 'theatre', (S, t, u) => {
    const dn = prop(S, 'dino', P.makeDino, [-0.4, 0.1, -0.9], -PI / 2 + 0.35, 1.12);
    dn.jaw.rotation.z = -0.3;
    const rise = span(t, 180.0, 181.2);
    S.valance.position.y = 4.35 + rise * 1.5;
    who(S, 'director', LOOK.DIRECTOR, { x: 1.9, z: 1.6, yaw: -0.45, head: [keys(t, [[179.4, -0.5], [180.2, -0.1]]), -0.2, 0], mouth: t > 179.8 ? talk(t) : 'o', brow: 0.9, L: A.head(-1), R: { ...A.up(1) } });
    you(S, { x: -2.3, z: 1.8, yaw: 0.7, head: [-0.4, 0.2, 0], mouth: 'grin' });
    return cam([[0, 2.0, 10.6], [0, 2.6, -0.8]], [[0, 2.6, 9.6], [0, 3.6, -0.8]], u, 38);
  }],
  // "At a repair shop, a mechanic drops a wrench behind an empty metal cabinet."
  [181.75, 'garage', (S, t, u) => {
    prop(S, 'cabinet', P.makeCabinet, [0, 0, -0.95]);
    const slip = clamp((t - 183.6) / 0.55);
    const m = who(S, 'mech', LOOK.MECHANIC, { x: -1.0, z: -0.5, yaw: 0.75, lean: 0.05 + 0.15 * span(t, 183.9, 184.4), head: [0, slip * 0.3, 0], mouth: slip > 0 ? 'o' : 'smile', brow: slip, R: { at: keys(t, [[181.75, [0.2, 1.0, 0.35]], [183.0, [0.35, 2.05, 0.35]], [183.7, [0.35, 2.05, 0.4]]]), curl: slip > 0 ? 0.1 : 0.85, palm: [-1, 0, 0] } });
    const w = prop(S, 'wrench', P.makeWrench, [0, 0, 0]);
    if (slip <= 0) held(m, 1, w, 0, [0, 0.07, 0.02]);
    else { const k = clamp((t - 183.6) / 0.75); w.g.position.set(lerp(-0.45, -0.1, k), lerp(2.1, 0.04, k * k), lerp(-0.45, -1.4, Math.min(1, k * 1.8))); w.g.rotation.set(0, 0.4, k * 9 * (1 - k)); }
    return cam([[1.3, 1.9, 4.2], [-0.3, 1.25, -0.8]], [[0.7, 1.85, 3.4], [-0.2, 1.2, -0.9]], u, 35, { dof: ['mech', 'cabinet', 'wrench'], blur: 3 });
  }],
  // "The cabinet is too heavy for him to move."
  [187.0, 'garage', (S, t, u) => {
    const c = prop(S, 'cabinet', P.makeCabinet, [0, 0, -0.95]);
    c.g.position.x = sin(t * 34) * 0.004 * (t < 189 ? 1 : 0);
    const give = span(t, 188.9, 189.4);
    who(S, 'mech', LOOK.MECHANIC, { x: -0.98 - give * 0.25, z: -0.72, yaw: 1.57 - give * 1.2, lean: lerp(0.45, 0.1, give), drop: lerp(0.16, 0, give), head: [0, 0.1, 0], mouth: 'flat', frown: 1 - give * 0.5, L: give < 0.5 ? { at: [-0.18, 1.25, 0.46], dir: [0, 0, 1], palm: [0, 0, 1] } : A.head(-1), R: give < 0.5 ? { at: [0.18, 1.05, 0.46], dir: [0, 0, 1], palm: [0, 0, 1] } : undefined, footL: [-0.12, 0.065, 0.2], footR: [0.12, 0.065, -0.3] });
    prop(S, 'wrench', P.makeWrench, [-0.1, 0.04, -1.4], 0.4);
    return cam([[0.5, 1.45, 3.6], [-0.45, 1.0, -0.8]], [[0.3, 1.4, 3.0], [-0.5, 1.05, -0.8]], u, 35);
  }],
  // "You shrink the entire cabinet."
  [190.1, 'garage', (S, t, u) => {
    const c = prop(S, 'cabinet', P.makeCabinet, [0, 0, -0.95]);
    if (t >= 190.6) shrink(S, c, t, 190.6, 0.9, 0.12, { from: [0, 0, -0.95], to: [0.6, 0, -0.3], size: 1.0, height: 2.0 });
    const low = span(t, 191.0, 191.6);
    you(S, { x: 1.0, z: -0.6, yaw: -1.6 + low * 0.7, lean: 0.1 + low * 0.3, drop: low * 0.25, head: [0, 0.1 + low * 0.3, 0], mouth: 'smile', L: { at: mix3([-0.1, 1.2, 0.42], [-0.1, 0.5, 0.5], low), palm: [0, -0.3, 1], curl: 0.05 } });
    who(S, 'mech', LOOK.MECHANIC, { x: -1.25, z: -0.5, yaw: 0.9, lean: -0.08 * low, head: [0, low * 0.25, 0], mouth: low > 0.3 ? 'o' : 'flat', brow: low });
    prop(S, 'wrench', P.makeWrench, [-0.1, 0.04, -1.3], 0.4);
    return cam([[0.4, 1.6, 4.0], [0, 0.95, -0.8]], [[0.2, 1.4, 3.4], [0.1, 0.65, -0.8]], u, 36);
  }],
  // "There it is."
  [192.9, 'garage', (S, t, u) => {
    const w = prop(S, 'wrench', P.makeWrench, [-0.1, 0.04, -1.15], 0.4);
    const m = who(S, 'mech', LOOK.MECHANIC, { x: -0.75, z: -0.75, yaw: 1.9, drop: 0.45, lean: 0.55, head: [0, 0.2, 0], mouth: 'grin', brow: 0.7, R: { to: [-0.12, 0.09, -1.15], dir: [0.4, -0.7, -0.3], palm: [0, -1, 0], curl: 0.5 }, footL: [-0.13, 0.07, -0.28], footR: [0.13, 0.065, 0.25] });
    return cam([[1.4, 1.4, 1.2], [-0.35, 0.55, -1.1]], [[1.05, 1.15, 0.7], [-0.35, 0.42, -1.1]], u, 34, { dof: ['mech', 'wrench'], blur: 4 });
  }],
  // "He looks at his little cabinet, then at the empty wall."
  [194.25, 'garage', (S, t, u) => {
    const turn = span(t, 196.1, 196.7);
    prop(S, 'cabinet', P.makeCabinet, [0.45, 0, -0.2], -0.3, 0.12);
    who(S, 'mech', LOOK.MECHANIC, { x: -0.6, z: -0.25, yaw: lerp(1.45, 2.65, turn), lean: lerp(0.35, 0.05, turn), drop: lerp(0.18, 0, turn), head: [lerp(0, -0.2, turn), lerp(0.4, -0.05, turn), 0], mouth: turn > 0.6 ? 'o' : 'flat', brow: 0.9, L: A.head(-1) });
    return cam([[0.35, 1.0, 3.0], [-0.1, 0.65, -0.3]], [[0.2, 1.7, 3.8], [-0.25, 0.95, -0.9]], turn, 36, { dof: ['mech', 'cabinet'], blur: 2 });
  }],
  // "Suddenly, everybody wants your number."
  [198.5, 'street', (S, t, u) => {
    you(S, { x: 0, z: 1.2, yaw: 0, head: [0, sin(t * 3) * 0.05, sin(t * 2) * 0.08], mouth: 'grin', brow: 0.9, gaze: [sin(t * 2.5), 0], L: { at: [-0.2, 1.1, 0.25], palm: [0, 0, 1], curl: 0.1 }, R: { at: [0.2, 1.1, 0.25], palm: [0, 0, 1], curl: 0.1 } });
    [[-2.6, 0.9], [2.6, 0.8], [-1.9, 2.2], [1.9, 2.1]].forEach(([x, z], i) => {
      const k = span(t, 198.55 + i * 0.25, 199.7 + i * 0.25);
      const px = lerp(x * 1.8, x * 0.45, k), pz = lerp(z, 1.2 + (z - 1.2) * 0.6, k);
      const f = who(S, 'folk' + i, LOOK.FOLK[i], { x: px, z: pz, yaw: Math.atan2(-px, 1.2 - pz), walk: [t * 8 + i, (1 - k) * 0.8], mouth: talk(t + i), brow: 0.8, R: { at: [0.1, 1.35, 0.45], palm: [-1, 0, 0], curl: 0.6 } });
      const ph = prop(S, 'ph' + i, P.makePhone, [0, 0, 0]);
      held(f, 1, ph, 0.05, [0, 0.07, 0.02]);
    });
    return cam([[0, 2.6, 7.6], [0, 1.0, 1.2]], [[0, 1.9, 6.0], [0, 1.2, 1.2]], u, 36);
  }],
  // "By Friday, you have more delivery requests than you can handle."
  [202.2, 'shop', (S, t, u) => {
    S.state({ emptied: false });
    const notes = S.get('notes', P.makeNotes);
    notes.g.visible = true;
    notes.g.position.set(-0.2, 0, -1.55);
    notes.items.forEach((it, i) => {
      const k = clamp((t - 202.35 - i * 0.055) / 0.2);
      it.n.visible = k > 0;
      it.n.position.set(it.x, it.y, 0.04 + (1 - ease(k)) * 0.8);
      it.n.rotation.z = it.a;
    });
    const y = you(S, { x: 0.2, z: 0.15, yaw: 0.5 - span(t, 204.2, 204.9) * 0.8, lean: -0.05, head: [keys(t, [[204.3, 0], [204.9, 0.3]]), 0, 0.1], mouth: t > 204.3 ? 'o' : 'flat', brow: 1, L: A.head(-1), R: A.head(1) });
    return cam([[0.4, 1.85, 3.2], [-0.2, 1.55, -1.0]], [[0.3, 1.75, 2.5], [-0.1, 1.55, -1.0]], u, 37, { dof: ['you', 'notes'], blur: 2 });
  }],
];
