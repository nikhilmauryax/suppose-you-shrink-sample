// The storyboard. render(t) is a pure function of time: it never depends on the previous frame.
import { THREE, V, clamp, lerp, ease, span, keys, mix3, glow } from './kit';
import { makePerson, YOU, DAD } from './person';
import { makeDog } from './dog';
import { makeVan, makeFridge, makeSofa, makeBike, makeTrailer, makeKeys, makeShrinkFx, shrinkScale } from './props';
import { buildYard, buildKitchen, buildLiving } from './world';
import { stage } from './stage';
import { buildShopIn, buildRiver, buildFlat, buildTheatre, buildGarage, buildStreet } from './sets2';
import ch1 from '../story/ch1';
import ch2 from '../story/ch2';
import ch3 from '../story/ch3';
import ch4 from '../story/ch4';
import ch5 from '../story/ch5';
import ch6 from '../story/ch6';

const VAN_S = 0.022; // pocket size: about 9.5 cm long, smaller than dad's keys
const FRIDGE_S = 0.072;
const sin = Math.sin, PI = Math.PI;

function yardSet() {
  const w = buildYard();
  const s = w.scene;
  return {
    ...w,
    you: makePerson(s, YOU),
    dad: makePerson(s, DAD),
    dog: makeDog(s),
    van: makeVan(s),
    bike: makeBike(s),
    trailer: makeTrailer(s),
    keys: makeKeys(s),
    fx: makeShrinkFx(s, 3),
    glint: glow('#ffffff', 0.03, 0, s),
    fizz: Array.from({ length: 26 }, (_, i) => glow(i % 2 ? '#8ff6e4' : '#ffe39a', 0.03, 0, s)),
  };
}
const kitchenSet = () => {
  const w = buildKitchen();
  return { ...w, you: makePerson(w.scene, YOU), fridge: makeFridge(w.scene), fx: makeShrinkFx(w.scene, 8) };
};
const livingSet = () => {
  const w = buildLiving();
  return { ...w, you: makePerson(w.scene, YOU), sofa: makeSofa(w.scene), fx: makeShrinkFx(w.scene, 12) };
};

// shrink an object from where it stands to `to`
function shrink(set, obj, t, start, dur, final, from, to, size, height) {
  const { s, k } = shrinkScale(t, start, dur, final);
  obj.g.scale.setScalar(s);
  const move = ease(clamp((k - 0.1) / 0.9));
  obj.g.position.set(lerp(from[0], to[0], move), lerp(from[1], to[1], move) + sin(k * PI) * 0.12, lerp(from[2], to[2], move));
  obj.g.rotation.y = sin(k * PI * 3) * 0.09 * (1 - k);
  set.fx.set(clamp((t - start + 0.15) / (dur + 0.45)), V(...from), V(...to), size, height);
}

const pinch = (p, side) => p.hand(side, [side * 0.024, 0.098, 0.04]);
const breathe = (t, k = 1) => sin(t * 2.1) * 0.012 * k;

// ---- shared staging for the close "show him" shots ----
const PALM = [-0.9, 1.06, 1.26];
function showPose(set, t, o = {}) {
  const { you, dad, van } = set;
  const flick = o.flick || 0;
  you.pose({
    x: -1.3, z: 1.0, yaw: 0.85, lean: 0.06 + breathe(t), head: o.youHead || [0.05, 0.22, -0.04], gaze: [0.3, -0.5],
    mouth: o.youMouth || 'grin', brow: 0.6,
    L: { to: PALM, dir: [0.75, 0.05, 0.66], palm: [0, 1, 0], curl: 0.16 },
    R: flick ? { to: [PALM[0] - 0.105, PALM[1] + 0.016, PALM[2] + 0.028 + (o.tap || 0)], dir: [0.95, -0.05, -0.1], palm: [0, -1, 0.2], curl: 0.95, index: 0.05, thumb: 0.8 } : undefined,
  });
  const palm = you.hand(-1, [0, 0.05, 0.019]);
  van.g.visible = true;
  van.g.scale.setScalar(VAN_S);
  van.g.position.set(palm.x, palm.y + 0.001, palm.z);
  van.g.rotation.set(0, 0, 0);
}

// ---- the shots: start time, set, and a function that poses everything and returns the camera ----
const SHOTS = [
  // "You touch your dad's empty van."
  [0, 'yard', (set, t, u) => {
    const { you, van, fx } = set;
    van.g.position.set(0, 0, 0); van.g.scale.setScalar(1);
    const k = span(t, 0, 1.05), x = lerp(-2.3, -1.02, k), z = lerp(2.0, 1.45, k);
    const reach = span(t, 0.75, 1.3);
    const hand = mix3([x + 0.1, 0.75, z - 0.2], [-0.62, 1.17, 0.965], reach);
    you.pose({
      x, z, yaw: lerp(1.9, 2.05, reach), walk: [t * 8, (1 - span(t, 0.75, 1.1)) * 0.95], lean: 0.05 + reach * 0.07,
      head: [-reach * 0.35, -0.04, 0], gaze: [-0.4 * reach, 0.1], mouth: t > 1.3 ? 'o' : 'smile', brow: span(t, 1.2, 1.5),
      R: reach > 0.02 ? { to: hand, dir: [0.35, 0.8, -0.45], palm: [0.1, 0, -1], curl: 0.04 } : undefined,
    });
    const hit = clamp((t - 1.18) / 0.9);
    set.glint.position.set(-0.62, 1.18, 0.985);
    set.glint.scale.setScalar(0.12 + hit * 0.75);
    set.glint.material.opacity = sin(PI * hit) * 0.9;
    if (t > 1.3) fx.set((t - 1.3) * 0.2, V(-0.62, 0.2, 1.0), V(-0.62, 1.15, 0.98), 0.32, 0.25);
    return { p: mix3([4.6, 1.25, 6.4], [2.2, 1.45, 4.3], ease(u)), l: mix3([-0.3, 1.15, 0], [-0.55, 1.1, 0.6], ease(u)), fov: 34, sh: [[0, 0, 0], 8] };
  }],
  // "One second later,"
  [2.45, 'yard', (set, t, u) => {
    const { you, van } = set;
    const K = span(t, 2.75, 3.6);
    shrink(set, van, t, 2.7, 1.05, VAN_S, [0, 0, 0], [-0.62, 0, 1.8], 2.3, 2.0);
    you.pose({
      x: -1.02, z: 1.45, yaw: lerp(2.05, 0.7, K), lean: lerp(0.12, 0.2, K), head: [lerp(-0.3, -0.05, K), lerp(0, 0.42, K), 0],
      mouth: 'o', brow: 1, gaze: [0, -0.6 * K],
      R: { to: mix3([-0.62, 1.17, 0.965], [-0.6, 0.9, 1.6], K), dir: [0.4, 0.5, -0.2], palm: [0, -0.2, -1], curl: 0.05 },
      L: { to: mix3([-1.35, 0.8, 1.55], [-1.3, 0.95, 1.8], K), curl: 0.05 },
    });
    return { p: mix3([1.2, 1.9, 6.3], [0.7, 1.55, 5.4], ease(u)), l: mix3([-0.2, 0.9, 0], [-0.6, 0.65, 1.2], span(t, 2.8, 3.8)), fov: 36, sh: [[0, 0, 0], 6] };
  }],
  // "it fits inside your pocket."
  [3.95, 'yard', (set, t) => {
    const { you, van } = set;
    const down = keys(t, [[3.95, 0.45], [4.4, 1], [4.6, 1], [5.05, 0]]);
    const ground = [-0.62, 0, 1.8];
    const place = span(t, 5.2, 5.75);
    const pat = span(t, 5.85, 6.0);
    const glance = span(t, 6.0, 6.2);
    const pose = (to, palmUp) => you.pose({
      x: -0.78, z: 1.42, yaw: 0.18, drop: down * 0.46, lean: down * 0.82 + 0.03,
      head: [keys(t, [[5.05, 0], [5.4, 0.18], [5.9, 0.1], [6.2, -0.05]]), keys(t, [[3.95, 0.3], [4.6, 0.35], [5.05, 0.15], [5.7, 0.3], [6.1, 0]]), 0],
      mouth: t > 5.8 ? 'grin' : 'smile', brow: 0.4, gaze: [0, t > 5.95 ? 0 : -0.6],
      R: { to, dir: palmUp ? [-0.45, lerp(-0.6, 0.1, 1 - down), 0.65] : [-0.95, 0.25, -0.1], palm: palmUp ? [0, 1, 0.1] : [0, 0.1, -1], curl: palmUp ? lerp(0.15, 0.5, span(t, 4.35, 4.55)) : 0.1 },
    });
    pose([-0.63, 0.1, 1.78], true);
    const chest = you.pocketPos();
    // the hand travels: ground -> in front of the chest -> into the pocket -> a proud pat
    let hand;
    if (t < 4.55) hand = mix3([-0.5, 0.4, 1.7], [-0.62, 0.075, 1.8], span(t, 3.95, 4.45));
    else hand = keys(t, [[4.55, [-0.62, 0.075, 1.8]], [5.15, [-0.63, 1.02, 1.82]], [5.72, [chest.x + 0.012, chest.y + 0.045, chest.z + 0.05]], [5.86, [chest.x + 0.02, chest.y - 0.09, chest.z + 0.06]], [5.99, [chest.x + 0.02, chest.y - 0.085, chest.z + 0.035]], [6.22, [chest.x + 0.21, chest.y - 0.36, chest.z + 0.03]]]);
    pose(hand, t < 5.6);
    van.g.scale.setScalar(VAN_S);
    van.g.rotation.set(0, 0, 0);
    if (t < 4.5) van.g.position.set(...ground);
    else {
      const held = you.hand(1, [0, 0.055, 0.022]);
      van.g.position.copy(held);
      if (place > 0) {
        const c = you.pocketPos();
        const inPocket = V(c.x, c.y - 0.022, c.z - 0.004);
        van.g.position.lerp(inPocket, place);
        van.g.rotation.set(0, 0.55 * place, 0.14 * place);
        van.g.scale.set(VAN_S, VAN_S, VAN_S * (1 - 0.5 * span(t, 5.55, 5.75)));
      }
    }
    const push = span(t, 4.9, 6.35);
    return {
      p: mix3(keys(t, [[3.95, [0.5, 0.9, 4.3]], [4.6, [0.3, 0.8, 3.9]], [5.1, [-0.1, 1.35, 3.6]]]), [-0.45, 1.3, 2.75], push),
      l: mix3(keys(t, [[3.95, [-0.65, 0.45, 1.6]], [4.5, [-0.65, 0.45, 1.6]], [5.1, [-0.7, 1.05, 1.5]]]), [-0.7, 1.22, 1.55], push),
      fov: 29, sh: [[-0.7, 0.6, 1.5], 1.6], dof: ['you', 'van'], blur: 4 * push + pat,
    };
  }],
  // "Your dad comes outside with the keys."
  [6.35, 'yard', (set, t, u) => {
    const { dad, keys: k, door } = set;
    door.rotation.y = 1.75 * span(t, 6.35, 6.9);
    const z = keys(t, [[6.5, -6.75], [7.2, -5.6], [8.6, -3.2]]);
    const x = keys(t, [[6.5, -3.62], [7.2, -3.6], [8.6, -2.6]]);
    const y = z < -5.25 ? 0.32 : z < -4.65 ? lerp(0.32, 0.0, (z + 5.25) / 0.6) : 0;
    const walking = span(t, 6.5, 6.7);
    const jx = x - 0.34, jy = y + 1.18 + sin(t * 9) * 0.025, jz = z + 0.34;
    dad.pose({
      x, y, z, yaw: 0.25, walk: [t * 6.6, walking * 0.85], lean: 0.03, head: [sin(t * 2) * 0.12, 0.02, 0], mouth: 'smile', brow: 0.2,
      L: { to: [jx, jy, jz], dir: [-0.15, 0.55, 0.8], palm: [1, 0, 0], curl: 0.85, index: 0.6 },
    });
    k.g.visible = true;
    k.g.position.copy(pinch(dad, -1));
    k.g.scale.setScalar(1.25);
    k.swing(sin(t * 9.5) * 0.45, sin(t * 7) * 0.2);
    return { p: mix3([-1.3, 1.65, 1.6], [-1.7, 1.45, 1.0], ease(u)), l: mix3([-3.75, 1.45, -6], [-2.9, 1.1, -3.8], span(t, 6.7, 8.5)), fov: 34, sh: [[-3, 0, -5], 5] };
  }],
  // "You show him the van."
  [8.6, 'yard', (set, t, u) => {
    const { dad } = set;
    showPose(set, t, { youHead: [0.25, 0.05, -0.05] });
    const lean = span(t, 8.9, 9.6);
    dad.pose({ x: -0.3, z: 1.0, yaw: -0.85, lean: 0.06 + lean * 0.26, head: [0, 0.1 + lean * 0.22, 0.07 * lean], gaze: [-0.2, -0.6], mouth: t > 9.3 ? 'o' : 'smile', brow: lean,
      L: { to: [-0.55, 0.86, 0.95], curl: 0.3 } });
    return { p: mix3([-0.62, 1.55, 3.9], [-0.7, 1.45, 3.15], ease(u)), l: mix3([-0.8, 1.24, 1.1], [-0.83, 1.2, 1.15], u), fov: 28, sh: [[-0.8, 1, 1.1], 1.4], dof: ['you', 'dad', 'van'], blur: 6 };
  }],
  // "Wheels turn."
  [10.0, 'yard', (set, t, u) => {
    const { dad, van } = set;
    const tap = keys(t, [[10.0, 0.035], [10.22, -0.004], [10.42, 0.03], [11.4, 0.045]]);
    showPose(set, t, { flick: 1, tap });
    dad.pose({ x: -0.1, z: 0.8, yaw: -0.85, lean: 0.2, head: [0, 0.2, 0], mouth: 'o', brow: 0.8 });
    const a = t < 10.22 ? 0 : 26 * (1 - Math.exp(-(t - 10.22) * 1.1));
    van.wheels.forEach((w) => (w.rotation.z = -a));
    const c = van.g.position;
    return { p: [c.x - 0.09 + u * 0.075, c.y + 0.055 - u * 0.012, c.z + 0.34 - u * 0.06], l: [c.x - 0.008, c.y + 0.018, c.z], fov: 27, near: 0.01, sh: [[c.x, c.y, c.z], 0.25], dof: ['you', 'van'], blur: 13 };
  }],
  // "The dent's still there."
  [11.4, 'yard', (set, t, u) => {
    const { van, glint } = set;
    showPose(set, t);
    van.wheels.forEach((w) => (w.rotation.z = -26));
    const d = van.g.localToWorld(van.dentAt.clone());
    const g = clamp((t - 11.95) / 0.6);
    glint.position.set(d.x + lerp(-0.008, 0.008, g), d.y + lerp(-0.002, 0.004, g), d.z + 0.003);
    glint.scale.setScalar(0.012 * sin(PI * g) + 0.0001);
    glint.material.opacity = sin(PI * g);
    const k = ease(u);
    return { p: [d.x + lerp(0.085, 0.03, k), d.y + lerp(0.045, 0.014, k), d.z + lerp(0.23, 0.145, k)], l: [d.x + lerp(0.008, 0, k), d.y + 0.002, d.z - 0.02], fov: 28, near: 0.01, sh: [[d.x, d.y, d.z], 0.2], dof: ['you', 'van'], blur: 14 };
  }],
  // "His keys are bigger than it."
  [12.95, 'yard', (set, t) => {
    const { dad, keys: k } = set;
    showPose(set, t, { youMouth: 'grin', youHead: [keys(t, [[13.8, 0.05], [14.3, 0.4]]), 0.12, -0.05] });
    const drop = span(t, 12.95, 13.45);
    const hx = PALM[0] + 0.135, hy = lerp(1.42, 1.215, drop), hz = PALM[2] + 0.015;
    const shock = span(t, 13.8, 14.2);
    dad.pose({ x: -0.3, z: 1.0, yaw: -0.85, lean: 0.14, head: [-shock * 0.25, lerp(0.3, 0.1, shock), 0.05], gaze: [-0.2, lerp(-0.7, -0.2, shock)], mouth: shock > 0.5 ? 'o' : 'flat', brow: shock,
      R: { to: [hx, hy, hz], dir: [-0.85, -0.35, 0.3], palm: [0, -0.4, 1], curl: 0.8, index: 0.55, thumb: 0.55 } });
    k.g.visible = true;
    const p = pinch(dad, 1);
    k.g.position.copy(p);
    k.g.scale.setScalar(1.15);
    k.swing(sin((t - 13.4) * 8) * 0.3 * Math.exp(-Math.max(0, t - 13.4) * 1.8));
    const out = span(t, 13.6, 14.8);
    return { p: mix3([-0.8, 1.16, 1.99], [-0.72, 1.4, 3.35], out), l: mix3([-0.83, 1.09, 1.26], [-0.78, 1.27, 1.15], out), fov: 27, near: 0.02, sh: [[-0.8, 1.1, 1.15], 1.0], dof: ['you', 'dad', 'van', 'keys'], blur: lerp(11, 5, out) };
  }],
  // "You try the refrigerator."
  [15.1, 'kitchen', (set, t, u) => {
    const { you, fridge } = set;
    fridge.door.rotation.y = 0;
    fridge.lamp.material.opacity = 0;
    shrink(set, fridge, t, 15.85, 0.9, FRIDGE_S, [0.35, 0, -1.0], [0.12, 0, 0.12], 0.9, 1.9);
    const reach = span(t, 15.25, 15.65), let_ = span(t, 15.95, 16.3);
    you.pose({ x: -0.52, z: -0.22, yaw: lerp(2.05, 1.1, let_), lean: 0.06 + reach * 0.06 + let_ * 0.12, head: [lerp(-0.5, 0.1, let_), lerp(0, 0.4, let_), 0], mouth: t > 16.1 ? 'o' : 'smile', brow: let_,
      gaze: [0, -0.6 * let_], R: reach > 0.02 && let_ < 0.98 ? { to: mix3(mix3([-0.4, 0.8, -0.3], [-0.06, 1.2, -0.55], reach), [-0.1, 0.85, -0.1], let_), dir: [0.6, 0.65, -0.4], palm: [0.8, 0, -0.6], curl: 0.05 } : undefined });
    return { p: mix3([1.0, 1.55, 3.5], [0.6, 1.4, 3.0], ease(u)), l: mix3([0, 1.05, -0.6], [-0.1, 0.7, -0.2], span(t, 15.9, 16.8)), fov: 34, sh: [[0, 0.5, -0.4], 2.2] };
  }],
  // "It still opens,"
  [16.85, 'kitchen', (set, t, u) => {
    const { you, fridge } = set;
    fridge.g.scale.setScalar(FRIDGE_S);
    fridge.g.position.set(0.12, 0, 0.12);
    fridge.g.rotation.y = 0;
    const open = span(t, 17.15, 17.75);
    fridge.door.rotation.y = -1.9 * open;
    fridge.lamp.material.opacity = open * 0.9;
    fridge.lamp.scale.setScalar(0.14);
    fridge.g.updateMatrixWorld(true);
    const handle = fridge.door.localToWorld(V(0.82, 1.05, 0.2));
    you.pose({ x: -0.16, z: -0.3, yaw: 0.28, drop: 0.47, lean: 0.62, head: [0.05, 0.36, 0.1], mouth: open > 0.4 ? 'grin' : 'o', brow: 0.5 + open * 0.4, gaze: [0.25, -0.5],
      L: { to: [handle.x - 0.012, handle.y, handle.z + 0.012], dir: [0.65, -0.5, 0.1], palm: [0.2, -0.2, -1], curl: 0.9, index: 0.3, thumb: 0.4 },
      R: { to: [0.35, 0.3, 0.0], curl: 0.2 } });
    return { p: mix3([0.55, 0.85, 2.45], [0.36, 0.68, 1.95], ease(u)), l: mix3([0.02, 0.52, -0.02], [0.05, 0.42, 0.02], ease(u)), fov: 33, near: 0.02, sh: [[0, 0.3, 0], 1.2], dof: ['you', 'fridge'], blur: 7 };
  }],
  // "but you carry it with two fingers."
  [18.2, 'kitchen', (set, t, u) => {
    const { you, fridge } = set;
    const walk = 1 - span(t, 19.9, 20.3);
    const z = lerp(-0.55, 0.55, span(t, 18.2, 20.3));
    const lift = span(t, 20.3, 20.8);
    const hand = [lerp(0.33, 0.27, lift), lerp(1.06, 1.3, lift) + sin(t * 7) * 0.008 * walk, z + 0.34];
    you.pose({ x: 0, z, yaw: 0.05, walk: [t * 6, walk * 0.75], lean: 0.02, head: [keys(t, [[19.6, 0.28], [20.5, 0.05], [21, 0.22]]), keys(t, [[19.6, 0.15], [20.5, -0.03], [21, 0.05]]), -0.07], mouth: 'grin', brow: 0.7, gaze: [t < 20.4 ? 0.5 : 0, t < 20.4 ? -0.2 : 0],
      R: { to: hand, dir: [-0.15, 0.55, 0.45], palm: [-1, -0.2, 0.3], curl: 0.75, index: 0.55, thumb: 0.45, pole: [1, -0.6, -0.3] },
      L: t > 20.0 ? { to: mix3([-0.29, 0.75, z], [-0.17, 0.86, z + 0.09], span(t, 20.0, 20.4)), dir: [0.5, -0.8, 0], palm: [1, 0, 0], curl: 0.35, pole: [-1, 0, -0.4] } : undefined });
    const p = pinch(you, 1);
    fridge.g.scale.setScalar(FRIDGE_S);
    fridge.g.position.set(p.x, p.y - 1.93 * FRIDGE_S, p.z);
    fridge.g.rotation.y = -0.35 + sin(t * 5) * 0.12;
    fridge.door.rotation.y = -Math.max(0, sin(t * 4.2)) * 0.45 * walk;
    fridge.lamp.material.opacity = 0.2 * walk;
    fridge.lamp.scale.setScalar(0.12);
    return { p: mix3([-0.5, 1.45, 3.4], [0.3, 1.35, 2.75], ease(u)), l: mix3([0.02, 1.03, -0.2], [0.09, 1.17, 0.7], ease(u)), fov: 31, sh: [[0, 0.8, 0.2], 1.8], dof: ['you', 'fridge'], blur: 5 };
  }],
  // "You shrink a sofa,"
  [21.55, 'living', (set, t, u) => {
    const { you, sofa } = set;
    shrink(set, sofa, t, 21.95, 0.72, 0.075, [0.25, 0, -0.75], [-0.6, 0, 0.0], 1.35, 1.0);
    const k = span(t, 22.0, 22.45);
    sofa.cushions.forEach((c, i) => (c.position.y = 0.55 + Math.max(0, sin((t - 21.8) * 16 - i)) * 0.05 * span(t, 21.8, 21.95)));
    you.pose({ x: -1.45, z: -0.3, yaw: lerp(1.85, 1.15, k), lean: 0.38 + k * 0.12, drop: 0.08 + k * 0.15, head: [-0.45 + k * 0.6, 0.15 + k * 0.25, 0], mouth: k > 0.4 ? 'grin' : 'smile', brow: k,
      L: { to: mix3([-0.94, 0.78, -0.45], [-0.9, 0.6, 0.05], k), dir: [0.8, -0.3, -0.3], palm: [0, -1, 0], curl: 0.08 } });
    return { p: mix3([-0.1, 1.7, 3.7], [-0.35, 1.4, 3.0], ease(u)), l: mix3([-0.3, 0.75, -0.6], [-0.75, 0.6, -0.2], k), fov: 36, sh: [[0, 0.5, -0.4], 2.6] };
  }],
  // "a bicycle,"
  [22.9, 'yard', (set, t, u) => {
    const { you, bike } = set;
    shrink(set, bike, t, 23.25, 0.66, 0.085, [2.7, 0, -2.5], [2.3, 0, -2.05], 0.9, 1.0);
    const k = span(t, 23.3, 23.75);
    bike.wheels.forEach((w, i) => (w.rotation.z = -t * 9 - i));
    you.pose({ x: 1.82, z: -2.3, yaw: lerp(1.75, 0.95, k), lean: 0.14 + k * 0.45, drop: k * 0.28, head: [-0.3 * (1 - k), 0.12 + k * 0.3, 0], mouth: k > 0.5 ? 'grin' : 'smile', brow: k * 0.8,
      R: { to: mix3([2.4, 0.99, -2.48], [2.28, 0.4, -2.0], k), dir: [0.8, -0.35, -0.2], palm: [0, -1, 0], curl: 0.15 } });
    return { p: mix3([2.0, 1.45, 1.3], [2.15, 1.15, 0.6], ease(u)), l: mix3([2.4, 0.85, -2.4], [2.15, 0.6, -2.2], k), fov: 33, sh: [[2.3, 0.5, -2.4], 2.2], dof: ['you', 'bike'], blur: 4 };
  }],
  // "and your dad's empty trailer."
  [24.1, 'yard', (set, t, u) => {
    const { you, dad, trailer } = set;
    shrink(set, trailer, t, 24.65, 1.1, 0.06, [0.45, 0, 0.1], [-0.82, 0, 1.45], 1.7, 1.25);
    const k = span(t, 24.75, 25.5);
    you.pose({ x: -1.45, z: 0.95, yaw: lerp(1.95, 1.15, k), lean: 0.3 + k * 0.2, drop: 0.08 + k * 0.3, head: [-0.45 + k * 0.7, 0.2 + k * 0.22, 0], mouth: t > 25.6 ? 'grin' : 'o', brow: 0.7,
      R: { to: mix3([-0.75, 0.93, 0.75], [-0.85, 0.35, 1.4], k), dir: [0.7, -0.45, 0.2], palm: [0, -1, 0], curl: 0.08 } });
    const gasp = span(t, 25.0, 25.55);
    dad.pose({ x: 1.35, z: -0.9, yaw: -0.75, lean: -0.06 * gasp, head: [0, 0.2, 0], mouth: gasp > 0.4 ? 'o' : 'flat', brow: gasp, gaze: [0, -0.6],
      L: { to: mix3([1.0, 0.85, -0.85], [1.16, 1.86, -0.86], gasp), dir: [0.5, 0.7, -0.2], palm: [1, -0.2, 0], curl: 0.3, pole: [-1, 0.2, 0.2] },
      R: { to: mix3([1.7, 0.85, -0.95], [1.55, 1.86, -0.93], gasp), dir: [-0.5, 0.7, -0.2], palm: [-1, -0.2, 0], curl: 0.3, pole: [1, 0.2, 0.2] } });
    return { p: mix3([1.5, 3.3, 6.3], [-0.2, 1.7, 5.2], ease(u)), l: mix3([0, 0.65, 0], [-0.4, 0.8, 0.4], ease(u)), fov: 35, sh: [[0, 0, 0], 4] };
  }],
  // "Then you touch your dog."
  [26.6, 'yard', (set, t, u) => {
    const { you, dog, fizz } = set;
    const at = span(t, 27.0, 27.75);
    dog.pose({ x: -1.85, z: 4.4, yaw: -0.95, wag: t * 7, tilt: span(t, 28.3, 28.75) * 0.34, look: [0.15, -0.08 + span(t, 27.5, 28) * 0.06], pant: 0.5 + sin(t * 9) * 0.2, perk: span(t, 27.7, 28.0) });
    const top = dog.head.localToWorld(V(0.01, 0.15, 0.01));
    kneel(you, t, { head: [-0.1, 0.22, 0], mouth: t > 27.8 ? 'o' : 'smile', brow: span(t, 27.8, 28.1) * 0.8, gaze: [0.5, -0.3],
      R: { to: mix3([-2.42, 0.62, 4.62], [top.x - 0.015, top.y + 0.012, top.z], at), dir: [0.95, lerp(0.3, -0.25, at), -0.1], palm: [0, -1, 0], curl: lerp(0.05, 0.3, at) } });
    // the shrink tries to start, then gives up
    const f = clamp((t - 27.75) / 1.1);
    fizz.forEach((s, i) => {
      const a = i * 2.4 + f * 4, rad = 0.12 + (i % 5) * 0.03 + f * 0.25;
      s.position.set(top.x + Math.cos(a) * rad, top.y - 0.18 + ((i * 37) % 26) / 60 - f * f * 0.45, top.z + sin(a) * rad);
      s.scale.setScalar(0.035 + (i % 3) * 0.012);
      s.material.opacity = f > 0 && f < 1 ? sin(PI * f) * 0.9 : 0;
    });
    return { p: mix3([-1.6, 1.35, 7.5], [-2.0, 1.05, 6.55], ease(u)), l: mix3([-2.22, 0.65, 4.4], [-2.12, 0.72, 4.4], u), fov: 28, sh: [[-2.2, 0.4, 4.4], 1.5], dof: ['you', 'dog'], blur: 6 };
  }],
  // "He just licks your hand."
  [28.95, 'yard', (set, t, u) => {
    const { you, dog } = set;
    const phase = t * 11;
    const d = { x: -1.85, z: 4.4, yaw: -0.95, wag: t * 16, tilt: -0.08 + sin(t * 5.5) * 0.05, look: [0.05, 0.16 + sin(phase) * 0.07], lick: 1, lickPhase: phase, joy: t > 29.5 ? 1 : 0 };
    dog.pose(d);
    const m = dog.mouth();
    kneel(you, t, { head: [-0.05, 0.12 + sin(t * 12) * 0.025, 0.13], mouth: 'grin', brow: 0.6, gaze: [0.4, -0.3],
      R: { to: [m.x - 0.085, m.y - 0.052 + sin(phase) * 0.007, m.z + 0.02], dir: [0.95, 0.15, -0.05], palm: [0.15, 1, 0.3], curl: 0.2 + sin(phase) * 0.08 } });
    return { p: mix3([-1.75, 1.08, 6.35], [-2.02, 0.92, 5.75], ease(u)), l: mix3([-2.15, 0.73, 4.42], [-2.1, 0.72, 4.42], u), fov: 27, sh: [[-2.2, 0.5, 4.4], 1.3], dof: ['you', 'dog'], blur: 9 };
  }],
];

const OPENING = SHOTS.length;
SHOTS.push(...ch1, ...ch2, ...ch3, ...ch4, ...ch5, ...ch6);
const DURATION = 566.816;

function kneel(you, t, o) {
  you.pose({ x: -2.62, z: 4.42, yaw: 1.2, drop: 0.4, lean: 0.14 + breathe(t), footL: [-0.11, 0.07, -0.3], footR: [0.13, 0.065, 0.27], ...o });
}

export function createFilm(canvas) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;
  const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 200);
  const builders = {
    yard: yardSet, kitchen: kitchenSet, living: livingSet,
    home: () => stage(buildYard()), shop: () => stage(buildShopIn()), river: () => stage(buildRiver()), flat: () => stage(buildFlat()),
    theatre: () => stage(buildTheatre()), garage: () => stage(buildGarage()), street: () => stage(buildStreet()),
  };
  const sets = {};

  function render(t) {
    let i = SHOTS.length - 1;
    while (SHOTS[i][0] > t + 1e-6) i--;
    const [start, name, fn] = SHOTS[i];
    const end = SHOTS[i + 1]?.[0] ?? DURATION;
    const set = (sets[name] ||= builders[name]());
    // everything starts from the same clean state in every frame
    const later = i >= OPENING;
    if (later) {
      set.hideAll();
      if (set.door) set.door.rotation.y = 0;
      if (set.valance) set.valance.position.y = 4.35;
      set.animate(name === 'home' ? t % 30 : t);
    } else {
    for (const k of ['you', 'dad', 'dog']) if (set[k]) set[k].root.visible = true;
    for (const k of ['van', 'bike', 'trailer', 'keys', 'fridge', 'sofa']) if (set[k]) set[k].g.visible = false;
    set.fx.set(0, V(), V(), 1, 1);
    if (name === 'yard') {
      set.door.rotation.y = 0;
      set.glint.material.opacity = 0;
      set.fizz.forEach((s) => (s.material.opacity = 0));
      set.van.wheels.forEach((w) => (w.rotation.z = 0));
      set.dad.root.visible = [3, 4, 5, 7, 13].includes(i);
      set.dog.root.visible = i >= 14;
      set.you.root.visible = i !== 3;
      set.van.g.visible = i <= 2;
      set.bike.g.visible = i === 12;
      set.trailer.g.visible = i === 13;
    } else if (set.fridge) set.fridge.g.visible = true;
    else set.sofa.g.visible = true;
      set.animate(t);
    }

    const c = fn(set, t, clamp((t - start) / (end - start)));
    // a little handheld life, scaled to the shot distance
    const P = V(...c.p), L = V(...c.l), d = P.distanceTo(L);
    P.x += (sin(t * 1.3) + sin(t * 2.9) * 0.4) * d * 0.0022;
    P.y += (sin(t * 1.7 + 2) + sin(t * 3.4) * 0.3) * d * 0.0018;
    camera.position.copy(P);
    camera.fov = c.fov;
    camera.near = c.near || 0.1;
    camera.updateProjectionMatrix();
    camera.lookAt(L);

    // keep the sun's shadow map tight around the action
    const [centre, area] = c.sh;
    set.scene.traverse((o) => {
      if (!o.isDirectionalLight || !o.castShadow) return;
      const dir = (o.userData.dir ||= o.position.clone().normalize());
      o.target.position.set(...centre);
      o.position.set(...centre).addScaledVector(dir, Math.max(6, area * 2.5));
      const cam = o.shadow.camera;
      cam.left = cam.bottom = -area;
      cam.right = cam.top = area;
      cam.near = 0.5;
      cam.far = Math.max(6, area * 2.5) + area * 3;
      cam.updateProjectionMatrix();
      o.shadow.normalBias = Math.min(0.02, area * 0.0022);
      o.target.updateMatrixWorld();
    });

    ctx.filter = 'none';
    ctx.clearRect(0, 0, W, H);
    const subjects = (c.dof || []).map((k) => (later ? set.peek(k) : set[k])).filter(Boolean).map((o) => o.root || o.g);
    if (subjects.length && c.blur > 0.3) {
      // two passes: soft background, sharp subjects
      const fg = new Set(subjects);
      const rest = set.scene.children.filter((o) => !fg.has(o) && !o.isLight && o.visible && !o.isSprite);
      const fgList = [...fg].filter((o) => o.visible);
      fgList.forEach((o) => (o.visible = false));
      renderer.render(set.scene, camera);
      const pad = c.blur * 3 * (W / 1920);
      ctx.filter = `blur(${(c.blur * W) / 1920}px)`;
      ctx.drawImage(renderer.domElement, -pad, (-pad * H) / W, W + pad * 2, H + (pad * 2 * H) / W);
      ctx.filter = 'none';
      fgList.forEach((o) => (o.visible = true));
      rest.forEach((o) => (o.visible = false));
      const bg = set.scene.background;
      set.scene.background = null;
      renderer.render(set.scene, camera);
      ctx.drawImage(renderer.domElement, 0, 0);
      rest.forEach((o) => (o.visible = true));
      set.scene.background = bg;
    } else {
      renderer.render(set.scene, camera);
      ctx.drawImage(renderer.domElement, 0, 0);
    }
    if (c.grade) grade(ctx, c.grade, W, H);
    // warm grade and vignette
    const v = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.45, W / 2, H / 2, W * 0.66);
    v.addColorStop(0, 'rgba(30,12,4,0)');
    v.addColorStop(1, 'rgba(30,12,4,0.42)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
    if (c.timer) dial(ctx, c.timer, W, H);
  }

  return { render, dispose: () => renderer.dispose() };
}

// a flat colour wash over the finished frame: old memories, imagined moments, early morning
function grade(ctx, kind, W, H) {
  ctx.save();
  const wash = (mode, color) => { ctx.globalCompositeOperation = mode; ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); };
  if (kind === 'memory') { wash('color', 'rgba(150,110,64,0.62)'); wash('soft-light', 'rgba(255,214,150,0.35)'); }
  else if (kind === 'dream') { wash('color', 'rgba(70,110,170,0.24)'); wash('screen', 'rgba(40,60,110,0.22)'); }
  else wash('soft-light', 'rgba(170,205,255,0.3)');
  ctx.restore();
}

// the ten-minute dial in the corner: a ring that empties, with the time left
function dial(ctx, { left, total = 600 }, W, H) {
  const k = W / 1920;
  const x = W - 150 * k, y = 150 * k, R = 76 * k;
  const v = clamp(left / total);
  const s = Math.ceil(Math.max(0, left));
  ctx.save();
  ctx.fillStyle = 'rgba(28,18,12,0.72)';
  ctx.beginPath(); ctx.arc(x, y, R + 16 * k, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 11 * k;
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = left <= 60 ? '#ff6a4a' : '#ffd45a';
  ctx.lineCap = 'round';
  if (v > 0) { ctx.beginPath(); ctx.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + v * Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = '#fff7e8';
  ctx.font = `600 ${42 * k}px Arial, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, x, y + 2 * k);
  ctx.restore();
}
