// Small authoring helpers for the later chapters. Everything is rebuilt from t on every frame.
import { THREE, V, clamp, lerp, ease, span, mix3 } from './kit';
import { makePerson } from './person';
import { makeShrinkFx, shrinkScale } from './props';

export function stage(world) {
  const items = new Map();
  const S = {
    ...world,
    get(name, factory) {
      if (!items.has(name)) items.set(name, factory(world.scene));
      return items.get(name);
    },
    peek: (name) => items.get(name),
    hideAll() {
      for (const o of items.values()) {
        const n = o.root || o.g;
        if (n) { n.visible = false; o.reset?.(); }
        else if (o.set) o.set(0, V(), V(), 1, 1);
        else if (o.isObject3D) o.visible = false;
      }
    },
  };
  return S;
}

// a point given in a character's own frame (+z is where they face), returned in world space
export const rel = (x, z, yaw, [a, b, c], y = 0) => [x + a * Math.cos(yaw) + c * Math.sin(yaw), y + b, z - a * Math.sin(yaw) + c * Math.cos(yaw)];
const turn = ([a, b, c], yaw) => [a * Math.cos(yaw) + c * Math.sin(yaw), b, -a * Math.sin(yaw) + c * Math.cos(yaw)];

// pose a character; L.at / R.at are hand targets in the character's own frame
export function act(S, name, look, o = {}) {
  const p = S.get(name, (s) => {
    const q = makePerson(s, look);
    look.dress?.(q);
    return q;
  });
  const { x = 0, z = 0, yaw = 0, y = 0 } = o;
  const k = look.scale || 1;
  const q = { ...o };
  for (const h of ['L', 'R']) {
    const a = o[h];
    if (!a) continue;
    q[h] = { ...a };
    if (a.at) q[h].to = rel(x, z, yaw, [a.at[0] * k, a.at[1] * k, a.at[2] * k], y);
    for (const d of ['dir', 'palm']) if (a[d]) q[h][d] = turn(a[d], yaw);
  }
  p.root.visible = true;
  p.pose(q);
  return p;
}

// ready-made arm shapes (L is the -x side, R the +x side)
export const A = {
  offer: (s, y = 1.02, z = 0.34) => ({ at: [s * 0.14, y, z], dir: [-s * 0.2, 0.05, 1], palm: [0, 1, 0], curl: 0.18 }),
  carry: (s, y = 1.0, z = 0.34, w = 0.2) => ({ at: [s * w, y, z], dir: [-s * 0.3, 0.1, 1], palm: [-s, 0.4, 0], curl: 0.45 }),
  chin: (s) => ({ at: [s * 0.06, 1.28, 0.2], dir: [-s * 0.4, 1, 0], palm: [0, 0, -1], curl: 0.5 }),
  hip: (s) => ({ at: [s * 0.21, 0.82, 0.02], dir: [-s * 0.3, -0.6, 0.4], palm: [-s, 0, 0], curl: 0.6 }),
  head: (s) => ({ at: [s * 0.17, 1.5, 0.06], dir: [-s * 0.2, 1, -0.2], palm: [-s, 0, 0], curl: 0.3 }),
  face: (s) => ({ at: [s * 0.07, 1.42, 0.22], dir: [-s * 0.2, 1, 0], palm: [0, 0, -1], curl: 0.25 }),
  phone: (s) => ({ at: [s * 0.21, 1.47, 0.08], dir: [-s * 0.2, 1, -0.1], palm: [-s, 0, 0.3], curl: 0.7 }),
  wave: (s, t) => ({ at: [s * (0.4 + Math.sin(t * 8) * 0.07), 1.55, 0.1], dir: [s * 0.2, 1, 0], palm: [0, 0, 1], curl: 0.05 }),
  point: (s, x = 0.12, y = 1.25, z = 0.55) => ({ at: [s * x, y, z], dir: [s * x * 0.4, (y - 1.2) * 0.8, z], palm: [0, -1, 0], curl: 0.95, index: 0.02, thumb: 0.7 }),
  up: (s) => ({ at: [s * 0.3, 1.75, 0.05], dir: [s * 0.1, 1, 0], palm: [0, 0, 1], curl: 0.1 }),
  reach: (s, x, y, z) => ({ at: [x ?? s * 0.15, y, z], dir: [0, 0, 1], palm: [0, -1, 0], curl: 0.1 }),
};
export const talk = (t) => (Math.sin(t * 15) + Math.sin(t * 9.3) > 0.2 ? 'o' : 'flat');
export const walkTo = (t, a, b, from, to, speed = 7) => {
  const k = clamp((t - a) / (b - a));
  const dx = to[0] - from[0], dz = to[1] - from[1];
  return { x: lerp(from[0], to[0], k), z: lerp(from[1], to[1], k), yaw: Math.atan2(dx, dz), walk: [t * speed, span(t, a - 0.1, a + 0.15) * (1 - span(t, b - 0.2, b))] };
};
export const sitting = (h = 0.45, f = 0.36) => ({ drop: 0.8 - h - 0.06, footL: [-0.11, 0.065, f], footR: [0.11, 0.065, f] });
export const kneeling = { drop: 0.4, lean: 0.2, footL: [-0.11, 0.07, -0.3], footR: [0.13, 0.065, 0.27] };

export function put(S, name, factory, pos = [0, 0, 0], ry = 0, s = 1) {
  const o = S.get(name, factory);
  o.g.visible = true;
  o.g.position.set(...pos);
  o.g.rotation.set(0, ry, 0);
  o.g.scale.setScalar(s);
  return o;
}

// hold something in a hand (pt is in the hand's frame)
export function held(person, side, obj, dy = 0, pt = [0, 0.06, 0.035]) {
  const p = person.hand(side, pt);
  obj.g.position.set(p.x, p.y + dy, p.z);
  return obj;
}

export const fx = (S, name, t, start, dur, from, to, size, height) =>
  S.get(name, (s) => makeShrinkFx(s, name.length * 7 + 3)).set(clamp((t - start) / dur), V(...from), V(...to), size, height);

// shrink (or with grow=true restore) an object, with sparkles
export function shrink(S, obj, t, start, dur, small, { from, to = from, size = 1, height = 1, grow = false, name = 'fx' } = {}) {
  let s, k;
  if (grow) {
    const u = clamp((t - start) / dur);
    k = ease(u);
    const pop = u > 0.55 ? Math.sin(((u - 0.55) / 0.45) * Math.PI) * 0.09 : 0;
    s = Math.exp(lerp(Math.log(small), 0, ease(clamp(u / 0.75)))) * (1 + pop);
  } else ({ s, k } = shrinkScale(t, start, dur, small));
  const m = ease(clamp((k - 0.1) / 0.9));
  obj.g.scale.setScalar(s);
  obj.g.position.set(lerp(from[0], to[0], m), lerp(from[1], to[1], m) + Math.sin(k * Math.PI) * 0.12, lerp(from[2], to[2], m));
  fx(S, name, t, start - 0.1, dur + 0.4, from, to, size, height);
  return k;
}

// camera move from [position, look] to [position, look]
export function cam(a, b, u, fov = 34, extra = {}) {
  const k = ease(clamp(u));
  const p = mix3(a[0], b[0], k), l = mix3(a[1], b[1], k);
  const d = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
  return { p, l, fov, near: d < 1.2 ? 0.02 : 0.1, sh: [l, clamp(d * 0.75, 0.3, 26)], ...extra };
}
export const shake = (c, t, at, amp) => {
  const k = Math.max(0, 1 - (t - at) / 0.6);
  if (t >= at && k > 0) { c.p[0] += Math.sin(t * 61) * amp * k; c.p[1] += Math.sin(t * 47) * amp * k; }
  return c;
};
