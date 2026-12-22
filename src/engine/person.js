// A jointed, posable person. pose() takes world-space targets and solves arms and legs (two-bone IK).
import { THREE, V, mat, basic, mesh, group, sph, cap, cyl, box, rbox, torus, limbGeo, between, canvasTex, rng, clamp } from './kit';

const UP = V(0, 1, 0);

function ik(root, target, a, b, pole) {
  const d = target.clone().sub(root);
  const len = clamp(d.length(), Math.abs(a - b) + 0.001, a + b - 0.001);
  d.normalize();
  const x = (a * a - b * b + len * len) / (2 * len);
  const h = Math.sqrt(Math.max(0, a * a - x * x));
  const p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return [root.clone().addScaledVector(d, x).addScaledVector(p, h), root.clone().addScaledVector(d, len)];
}

function makeHand(parent, skin, nail, side) {
  const h = group(parent);
  mesh(rbox(0.082, 0.085, 0.036, 0.018), skin, h, [0, 0.042, 0]);
  mesh(sph(0.026, 14), skin, h, [side * 0.024, 0.026, 0.012], { scale: [1, 1.3, 0.8] });
  const finger = (x, y, l, r, rz) => {
    const a = group(h, [x, y, 0]);
    a.rotation.z = rz;
    mesh(cap(r, l, 8), skin, a, [0, l / 2, 0]);
    const b = group(a, [0, l, 0]);
    mesh(cap(r * 0.9, l * 0.8, 8), skin, b, [0, l * 0.4, 0]);
    mesh(sph(r * 0.62, 8), nail, b, [0, l * 0.72, -r * 0.62], { scale: [1, 1.5, 0.45] });
    return [a, b];
  };
  // index first (thumb side), little finger last
  const fingers = [0, 1, 2, 3].map((i) => finger(side * (0.029 - i * 0.0193), 0.083, [0.036, 0.041, 0.038, 0.029][i], 0.0103, -side * (0.029 - i * 0.0193) * 1.2));
  const thumb = finger(side * 0.04, 0.018, 0.034, 0.0135, -side * 0.75);
  return {
    g: h,
    curl(k, index = k, thumbK = k) {
      fingers.forEach(([a, b], i) => {
        const c = i === 0 ? index : k;
        a.rotation.x = c * 1.05;
        b.rotation.x = c * 1.25;
      });
      thumb[0].rotation.x = thumbK * 0.85;
      thumb[1].rotation.x = thumbK * 0.6;
    },
  };
}

export function makePerson(parent, look) {
  const L = {
    skin: '#b9825c', hair: '#1c1512', top: '#f4efe4', pants: '#44597a', shoe: '#7a4b2c',
    iris: '#4a2a18', width: 1, scale: 1, ...look,
  };
  const r = rng(L.seed || 11);
  const root = group(parent);
  const body = group(root);
  body.scale.setScalar(L.scale);
  const skin = mat(L.skin, { roughness: 0.6 });
  const nail = mat('#d9a58a', { roughness: 0.35 });
  const hair = mat(L.hair, { roughness: 0.55 });
  const white = basic('#fbf8f2');
  const dark = basic('#120c0a');
  const lip = mat('#7e3b35', { roughness: 0.5 });
  let topMat = mat(L.top, { roughness: 0.85 });
  if (L.check) {
    topMat = mat('#ffffff', {
      roughness: 0.9,
      map: canvasTex(128, 128, (g) => {
        g.fillStyle = L.top; g.fillRect(0, 0, 128, 128);
        g.fillStyle = 'rgba(40,12,8,0.35)'; g.fillRect(0, 0, 36, 128); g.fillRect(0, 0, 128, 36);
        g.fillStyle = 'rgba(255,235,200,0.35)'; g.fillRect(76, 0, 5, 128); g.fillRect(0, 76, 128, 5);
      }, [6, 5]),
    });
  }
  const pants = mat(L.pants, { roughness: 0.9 });
  const pantsDark = mat(L.pants, { roughness: 0.9, side: THREE.DoubleSide });
  const shoe = mat(L.shoe, { roughness: 0.55 });
  const trim = mat(L.trim || '#c9a36a', { roughness: 0.6 });
  const w = L.width;

  // hips and torso
  const hips = group(body, [0, 0.8, 0]);
  mesh(cyl(0.135 * w, 0.13 * w, 0.14, 24), pants, hips, [0, 0, 0], { scale: [1, 1, 0.72] });
  const torso = group(hips);
  const profile = (L.kurta
    ? [[0.19, -0.2], [0.182, -0.05], [0.158, 0.14], [0.168, 0.3], [0.178, 0.4], [0.14, 0.455], [0.058, 0.48]]
    : [[0.155, -0.02], [0.152, 0.05], [0.162, 0.18], [0.186, 0.3], [0.196, 0.4], [0.15, 0.455], [0.062, 0.48]]
  ).map(([x, y]) => new THREE.Vector2(x * w, y));
  const trunk = mesh(new THREE.LatheGeometry(profile, 48), topMat, torso);
  trunk.scale.z = L.kurta ? 0.76 : 0.7;
  trunk.material.side = THREE.DoubleSide;
  if (L.kurta) {
    mesh(torus(0.188 * w, 0.007), trim, torso, [0, -0.197, 0], { rot: [Math.PI / 2, 0, 0], scale: [1, 0.76, 1] });
    // placket, buttons, collar
    mesh(rbox(0.026, 0.23, 0.01, 0.004), topMat, torso, [0, 0.335, 0.119], { rot: [-0.06, 0, 0] });
    for (let i = 0; i < 4; i++) mesh(sph(0.008, 10), trim, torso, [0, 0.43 - i * 0.058, 0.129 - i * 0.002]);
    mesh(torus(0.066, 0.014), topMat, torso, [0, 0.482, 0], { rot: [Math.PI / 2, 0, 0] });
  } else {
    mesh(rbox(0.024, 0.45, 0.012, 0.004), topMat, torso, [0, 0.22, 0.128]);
    for (let i = 0; i < 5; i++) mesh(sph(0.008, 10), mat('#f1e2c4'), torso, [0, 0.4 - i * 0.082, 0.14 - (i > 2 ? 0.012 : 0)]);
    for (const s of [-1, 1]) mesh(rbox(0.085, 0.032, 0.012, 0.006), topMat, torso, [s * 0.05, 0.468, 0.072], { rot: [-0.65, 0, s * 0.55] });
    mesh(torus(0.158 * w, 0.016), mat('#3b2a1c'), torso, [0, 0.015, 0], { rot: [Math.PI / 2, 0, 0], scale: [1, 0.7, 1] });
    mesh(rbox(0.05, 0.036, 0.012, 0.005), mat('#d3b264', { metalness: 0.7, roughness: 0.3 }), torso, [0, 0.015, 0.117 * w]);
  }
  // chest pocket (on the character's left, camera right when facing us)
  const pocket = group(torso, [0.08 * w, 0.27, 0.124]);
  pocket.rotation.y = 0.33;
  pocket.rotation.x = -0.05;
  if (L.kurta) {
    mesh(rbox(0.105, 0.095, 0.012, 0.005), topMat, pocket, [0, -0.012, 0.009]);
    mesh(rbox(0.108, 0.009, 0.016, 0.003), trim, pocket, [0, 0.038, 0.01]);
  }

  // neck and head
  mesh(cyl(0.05, 0.058, 0.11, 20), skin, torso, [0, 0.5, 0]);
  const head = group(torso, [0, 0.69, 0.005]);
  mesh(sph(0.172, 48), skin, head, [0, 0, 0], { scale: [0.98, 1.02, 0.95] });
  mesh(sph(0.11, 32), skin, head, [0, -0.072, 0.045], { scale: [1.1, 0.75, 1] });
  for (const s of [-1, 1]) {
    const ear = group(head, [s * 0.168, -0.015, -0.005]);
    mesh(sph(0.036, 16), skin, ear, [0, 0, 0], { scale: [0.55, 1.1, 0.8] });
    mesh(torus(0.018, 0.005, Math.PI * 1.4, 16), nail, ear, [s * 0.016, 0, 0.004], { rot: [0, s * Math.PI / 2, 0] });
  }
  // hair: cap, back volume, locks
  mesh(new THREE.SphereGeometry(L.receding ? 0.178 : 0.183, 48, 24, 0, Math.PI * 2, 0, Math.PI * (L.receding ? 0.37 : 0.44)), hair, head, [0, 0.008, -0.008], { rot: [L.receding ? -0.6 : -0.34, 0, 0] });
  mesh(sph(0.158, 32), hair, head, [0, -0.002, -0.042]);
  const sweep = V(-0.8, 0.05, 0.55);
  for (let i = 0; i < (L.tufts ?? 130); i++) {
    const a = r() * Math.PI * 2, b = r() * 1.15;
    const n = V(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a));
    if (n.z > 0.35 && n.y < 0.82) continue;
    if (n.z > -0.2 && n.y < 0.5) continue;
    const t = mesh(cap(0.011 + r() * 0.011, 0.035 + r() * 0.04, 8), hair, head, [n.x * 0.172, n.y * 0.176 + 0.008, n.z * 0.166 - 0.008]);
    t.quaternion.setFromUnitVectors(UP, sweep.clone().addScaledVector(n, -sweep.dot(n)).normalize());
  }
  if (!L.receding) {
    for (let i = 0; i < 9; i++) {
      const x = -0.1 + i * 0.025;
      const t = mesh(cap(0.022, 0.07, 10), hair, head, [x, 0.138 - x * x * 1.6, 0.108 - x * x * 1.2 + (r() - 0.5) * 0.008]);
      t.rotation.set(0.5, 0, 1.15 + x * 1.5);
    }
  }
  for (const s of [-1, 1]) mesh(cap(0.014, 0.06, 8), L.receding ? mat('#b9b1a8') : hair, head, [s * 0.158, 0.02, 0.045]);
  if (L.receding) for (const s of [-1, 1]) for (let i = 0; i < 9; i++) mesh(cap(0.01, 0.035, 6), mat('#a89f96'), head, [s * (0.155 - i * 0.004), 0.06 - (i % 3) * 0.028, 0.02 - i * 0.012], { rot: [0.9, 0, s * 0.2] });

  // face
  const eyes = [], pupils = [], brows = [], lids = [];
  for (const s of [-1, 1]) {
    const e = group(head, [s * 0.061, 0.006, 0.148]);
    e.rotation.y = s * 0.2;
    mesh(sph(0.034, 24), white, e, [0, 0, 0], { scale: [1, 1.12, 0.5], cast: false });
    const p = group(e, [0, 0, 0.017]);
    mesh(sph(0.02, 20), mat(L.iris, { roughness: 0.3 }), p, [0, 0, 0], { scale: [1, 1, 0.3], cast: false });
    mesh(sph(0.011, 14), dark, p, [0, 0, 0.005], { scale: [1, 1, 0.3], cast: false });
    mesh(sph(0.0048, 8), white, p, [0.006, 0.007, 0.009], { cast: false });
    lids.push(mesh(torus(0.036, 0.0048, Math.PI * 0.8, 20), hair, e, [0, 0.002, 0.012], { rot: [0, 0, Math.PI * 0.1], cast: false }));
    eyes.push(e); pupils.push(p);
    const b = group(head, [s * 0.064, 0.064, 0.158]);
    mesh(cap(0.0095, 0.05, 8), hair, b, [0, 0, 0], { rot: [0, 0, Math.PI / 2] });
    brows.push(b);
    mesh(sph(0.028, 14), mat('#c4745c', { roughness: 0.9, transparent: true, opacity: 0.45 }), head, [s * 0.098, -0.048, 0.129], { scale: [1.2, 0.75, 0.4], rot: [0, s * 0.6, 0], cast: false });
  }
  mesh(sph(0.023, 16), skin, head, [0, -0.033, 0.168], { scale: [0.95, 1.05, 0.95] });
  const mouths = {};
  const mz = 0.163, my = -0.087;
  mouths.smile = group(head, [0, my + 0.022, mz - 0.004]);
  mesh(torus(0.036, 0.0062, Math.PI * 0.66, 20), lip, mouths.smile, [0, 0, 0], { rot: [0.25, 0, -Math.PI * 0.83] });
  mouths.grin = group(head, [0, my + 0.008, mz - 0.006]);
  const half = (rad, m, z) => mesh(new THREE.CircleGeometry(rad, 24, Math.PI, Math.PI), m, mouths.grin, [0, 0, z], { cast: false });
  half(0.043, lip, 0.008);
  mesh(rbox(0.066, 0.012, 0.004, 0.002), white, mouths.grin, [0, -0.006, 0.011], { cast: false });
  mesh(sph(0.018, 12), mat('#c96a68'), mouths.grin, [0, -0.028, 0.006], { scale: [1.2, 0.6, 0.3] });
  mouths.o = group(head, [0, my - 0.004, mz]);
  mesh(sph(0.026, 20), lip, mouths.o, [0, 0, 0], { scale: [0.95, 1.2, 0.45] });
  mesh(sph(0.018, 16), dark, mouths.o, [0, 0, 0.008], { scale: [0.95, 1.2, 0.4], cast: false });
  mouths.flat = group(head, [0, my, mz]);
  mesh(cap(0.006, 0.04, 8), lip, mouths.flat, [0, 0, 0], { rot: [0, 0, Math.PI / 2] });
  if (L.moustache) {
    for (const s of [-1, 1]) mesh(cap(0.017, 0.05, 10), hair, head, [s * 0.033, -0.062, 0.172], { rot: [0, s * 0.3, s * -1.25 + Math.PI], scale: [1, 1, 0.7] });
    for (let i = 0; i < 70; i++) {
      const a = (r() - 0.5) * 1.9, y = -0.105 - r() * 0.05;
      mesh(sph(0.012, 6), hair, head, [Math.sin(a) * 0.115, y - Math.abs(a) * -0.02, 0.042 + Math.cos(a) * 0.108], { cast: false });
    }
  }
  if (L.glasses) {
    const fr = mat('#3a2a22', { roughness: 0.3, metalness: 0.4 });
    for (const s of [-1, 1]) {
      mesh(torus(0.047, 0.0048, Math.PI * 2, 32), fr, head, [s * 0.064, 0.005, 0.185], { rot: [0, s * 0.18, 0] });
      mesh(box(0.004, 0.006, 0.19), fr, head, [s * 0.155, 0.012, 0.093], { rot: [0, s * 0.3, 0] });
    }
    mesh(box(0.034, 0.005, 0.005), fr, head, [0, 0.015, 0.192]);
  }

  // limbs
  const mk = (geo, m, p) => mesh(geo, m, p);
  const arms = [-1, 1].map((s) => {
    const shoulder = V(s * 0.178 * w, 0.39, 0);
    mk(sph(0.058 * w, 20), topMat, torso).position.copy(shoulder);
    const up = mk(limbGeo(0.058, 0.046), topMat, torso);
    const elbow = mk(sph(0.046, 16), L.rolled ? skin : topMat, torso);
    const fore = mk(limbGeo(0.046, L.rolled ? 0.028 : 0.033), L.rolled ? skin : topMat, torso);
    const cuff = mk(torus(L.rolled ? 0.048 : 0.035, L.rolled ? 0.012 : 0.006, Math.PI * 2, 24), L.rolled ? topMat : trim, torso);
    const hand = makeHand(torso, skin, nail, s);
    let watch;
    if (s < 0 && L.watch) {
      watch = group(torso);
      mesh(torus(0.032, 0.0065, Math.PI * 2, 24), mat('#2b2120'), watch, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
      const face = group(watch, [-0.036, 0, 0]);
      face.rotation.y = -Math.PI / 2;
      mesh(cyl(0.016, 0.016, 0.008, 24), mat('#c9a54e', { metalness: 0.7, roughness: 0.3 }), face, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
      mesh(new THREE.CircleGeometry(0.0125, 24), mat('#fbf5e6'), face, [0, 0, 0.0045]);
      mesh(box(0.0018, 0.009, 0.001), dark, face, [0, 0.0035, 0.0052]);
      mesh(box(0.007, 0.0018, 0.001), dark, face, [0.0025, 0, 0.0052]);
    }
    return { s, shoulder, up, elbow, fore, cuff, hand, watch };
  });
  const legs = [-1, 1].map((s) => {
    const thigh = mk(limbGeo(0.082 * w, 0.064), pants, body);
    const knee = mk(sph(0.064, 18), pants, body);
    const shin = mk(limbGeo(0.064, 0.05), pantsDark, body);
    const hipBall = mk(sph(0.082 * w, 18), pants, body);
    const foot = group(body);
    if (L.sandals) {
      mesh(rbox(0.11, 0.03, 0.23, 0.014), shoe, foot, [0, -0.044, 0.045]);
      mesh(sph(0.052, 18), skin, foot, [0, -0.015, 0.05], { scale: [0.95, 0.6, 1.9] });
      for (let i = 0; i < 4; i++) mesh(sph(0.014, 10), skin, foot, [-s * (0.03 - i * 0.02), -0.022, 0.145 - i * 0.006]);
      for (const k of [-1, 1]) mesh(cap(0.008, 0.075, 8), shoe, foot, [k * 0.025, 0.008, 0.08], { rot: [1.25, 0, k * 0.55] });
    } else {
      mesh(rbox(0.13, 0.085, 0.24, 0.04), shoe, foot, [0, -0.012, 0.04]);
      mesh(rbox(0.138, 0.028, 0.252, 0.012), mat('#2a1c14'), foot, [0, -0.05, 0.042]);
      mesh(cyl(0.056, 0.064, 0.09, 18), shoe, foot, [0, 0.035, -0.012]);
      for (let i = 0; i < 3; i++) mesh(box(0.062, 0.008, 0.008), mat('#e8d3a8'), foot, [0, 0.032 - i * 0.006, 0.055 + i * 0.028]);
    }
    return { s, thigh, knee, shin, hipBall, foot };
  });

  const restHand = (s) => V(s * 0.265 * w, -0.13, 0.03);

  // p: {x,z,y,yaw,drop,lean,twist,walk:[phase,amp], head:[yaw,pitch,tilt], gaze:[x,y], brow, frown, mouth,
  //     L / R: {to:[world], dir:[world], palm:[world], curl, index, thumb, pole:[local]}, footL, footR (local)}
  function pose(p = {}) {
    root.position.set(p.x || 0, p.y || 0, p.z || 0);
    root.rotation.y = p.yaw || 0;
    const [phase, amp] = p.walk || [0, 0];
    const drop = p.drop || 0;
    hips.position.set(0, 0.8 - drop + amp * Math.abs(Math.cos(phase)) * 0.028 - amp * 0.02, -drop * 0.25);
    hips.rotation.set(0, Math.sin(phase) * amp * 0.08, 0);
    torso.rotation.set(p.lean || 0, p.twist || 0, p.sway || 0);
    const [hy, hp, ht] = p.head || [0, 0, 0];
    head.rotation.set(hp, hy, ht);
    root.updateMatrixWorld(true);

    for (const leg of legs) {
      const c = Math.sin(phase + (leg.s > 0 ? Math.PI : 0));
      const lift = Math.max(0, Math.cos(phase + (leg.s > 0 ? Math.PI : 0)));
      const custom = leg.s < 0 ? p.footL : p.footR;
      const target = custom ? V(...custom) : V(leg.s * 0.095 * w, 0.065 + lift * amp * 0.11, c * amp * 0.24);
      const hip = V(leg.s * 0.082 * w, hips.position.y - 0.02, hips.position.z);
      const [knee, ankle] = ik(hip, target, 0.367, 0.357, V(leg.s * 0.12, 0, 1));
      leg.hipBall.position.copy(hip);
      between(leg.thigh, hip, knee);
      leg.knee.position.copy(knee);
      between(leg.shin, knee, ankle);
      leg.foot.position.copy(ankle);
      leg.foot.rotation.set(custom ? 0 : -c * amp * 0.25, leg.s * 0.08, 0);
    }

    for (const arm of arms) {
      const q = (arm.s < 0 ? p.L : p.R) || {};
      let target;
      if (q.to) target = torso.worldToLocal(V(...q.to));
      else {
        target = restHand(arm.s);
        const swing = Math.sin(phase + (arm.s > 0 ? 0 : Math.PI)) * amp;
        target.z += swing * 0.2;
        target.y += Math.abs(swing) * 0.05;
      }
      const pole = q.pole ? V(...q.pole) : V(arm.s * 0.7, -0.25, -0.8);
      // the solved chain ends at the wrist; "to" means the middle of the palm
      const inv = torso.getWorldQuaternion(new THREE.Quaternion()).invert();
      let dir = q.dir ? V(...q.dir).applyQuaternion(inv).normalize() : null;
      if (q.to && !dir) dir = target.clone().sub(arm.shoulder).normalize();
      const wristT = q.to ? target.clone().addScaledVector(dir, -0.05) : target;
      const [elbow, wrist] = ik(arm.shoulder, wristT, 0.27, 0.25, pole);
      const fdir = wrist.clone().sub(elbow).normalize();
      if (!dir) dir = fdir;
      between(arm.up, arm.shoulder, elbow);
      arm.elbow.position.copy(elbow);
      between(arm.fore, elbow, wrist);
      arm.cuff.position.copy(L.rolled ? elbow.clone().lerp(arm.shoulder, 0.12) : wrist.clone().addScaledVector(fdir, -0.018));
      arm.cuff.quaternion.setFromUnitVectors(V(0, 0, 1), L.rolled ? elbow.clone().sub(arm.shoulder).normalize() : fdir);
      let palm = q.palm ? V(...q.palm).applyQuaternion(inv) : V(-arm.s, 0, 0.15);
      palm.addScaledVector(dir, -palm.dot(dir));
      if (palm.lengthSq() < 1e-5) palm = V(0, 0, 1).addScaledVector(dir, -dir.z);
      palm.normalize();
      const x = dir.clone().cross(palm);
      arm.hand.g.position.copy(wrist);
      arm.hand.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, dir, palm));
      arm.hand.curl(q.curl ?? 0.22, q.index ?? q.curl ?? 0.18, q.thumb ?? q.curl ?? 0.2);
      if (arm.watch) {
        arm.watch.position.copy(wrist).addScaledVector(fdir, -0.045);
        arm.watch.quaternion.setFromUnitVectors(UP, fdir);
      }
    }

    const [gx, gy] = p.gaze || [0, 0];
    for (const pu of pupils) pu.position.set(gx * 0.012, gy * 0.012, 0.017);
    const b = p.brow || 0, f = p.frown || 0;
    brows.forEach((br, i) => {
      const s = i ? 1 : -1;
      br.position.y = 0.064 + b * 0.022 - f * 0.006;
      br.rotation.z = s * (-0.08 * b + 0.3 * f) + s * 0.04;
    });
    eyes.forEach((e) => e.scale.setScalar(1 + Math.max(0, b) * 0.09));
    for (const [name, m] of Object.entries(mouths)) m.visible = name === (p.mouth || 'smile');
    root.updateMatrixWorld(true);
  }

  // world position of a point in a hand's frame (x sideways, y along fingers, z out of the palm)
  const hand = (side, pt = [0, 0.055, 0.03]) => arms[side < 0 ? 0 : 1].hand.g.localToWorld(V(...pt));
  const handQuat = (side) => arms[side < 0 ? 0 : 1].hand.g.getWorldQuaternion(new THREE.Quaternion());
  const pocketPos = () => pocket.localToWorld(V(0, 0.038, 0.004));

  pose();
  return { root, head, torso, pose, hand, handQuat, pocketPos };
}

export const YOU = { kurta: true, sandals: true, watch: true, seed: 5 };
export const DAD = {
  skin: '#a9724f', hair: '#4b443f', top: '#b4452f', pants: '#5d5344', shoe: '#8a5a2e', check: true, rolled: true,
  moustache: true, glasses: true, receding: true, tufts: 90, width: 1.16, scale: 1.1, seed: 23, trim: '#8a3424',
};
