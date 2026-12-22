// The family dog: sitting, wagging, head tilts, and a lick.
import { THREE, V, mat, basic, mesh, group, sph, cap, cyl, torus, rbox, limbGeo, between, rng } from './kit';

export function makeDog(parent) {
  const root = group(parent);
  const fur = mat('#c8843c', { roughness: 0.95 });
  const light = mat('#f0d3a2', { roughness: 0.95 });
  const earM = mat('#8f5526', { roughness: 0.95 });
  const black = mat('#1a1210', { roughness: 0.25 });
  const r = rng(77);

  const body = group(root);
  mesh(sph(0.2, 32), fur, body, [0, 0.36, -0.02], { scale: [0.95, 1.35, 1], rot: [0.42, 0, 0] });
  mesh(sph(0.15, 32), light, body, [0, 0.39, 0.09], { scale: [0.82, 1.25, 0.8], rot: [0.3, 0, 0] });
  // fur tufts
  for (let i = 0; i < 260; i++) {
    const a = r() * Math.PI * 2, b = Math.acos(2 * r() - 1);
    const n = V(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a));
    const p = V(n.x * 0.188, n.y * 0.262, n.z * 0.197).applyAxisAngle(V(1, 0, 0), 0.42);
    const t = mesh(cap(0.009, 0.032, 6), n.z > 0.65 ? light : fur, body, [p.x, 0.36 + p.y, -0.02 + p.z], { cast: false });
    t.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, -1, -0.25).addScaledVector(n, 0.35).normalize());
  }
  for (const s of [-1, 1]) {
    mesh(sph(0.13, 24), fur, body, [s * 0.14, 0.17, -0.09], { scale: [0.7, 1.05, 1.15] });
    mesh(cap(0.052, 0.13), fur, body, [s * 0.17, 0.05, 0.03], { rot: [Math.PI / 2, 0, 0] });
    const paw = group(body, [s * 0.17, 0.042, 0.13]);
    mesh(sph(0.055, 16), light, paw, [0, 0, 0], { scale: [1, 0.72, 1.15] });
    // front legs
    mesh(cap(0.05, 0.3), fur, body, [s * 0.085, 0.21, 0.15], { rot: [-0.06, 0, 0] });
    const fp = group(body, [s * 0.088, 0.04, 0.19]);
    mesh(sph(0.058, 16), light, fp, [0, 0, 0], { scale: [1, 0.7, 1.2] });
    for (const k of [-1, 1]) mesh(cap(0.004, 0.03, 4), earM, fp, [k * 0.018, 0.01, 0.062], { rot: [1.2, 0, 0] });
  }
  // tail
  const tail = [];
  let tp = group(root, [0, 0.13, -0.19]);
  for (let i = 0; i < 6; i++) {
    const j = i ? group(tp, [0, 0, -0.065]) : tp;
    mesh(cap(0.038 - i * 0.0045, 0.06, 10), i > 3 ? light : fur, j, [0, 0, -0.033], { rot: [Math.PI / 2, 0, 0] });
    tail.push(j);
    tp = j;
  }

  const neck = group(root, [0, 0.55, 0.08]);
  mesh(cyl(0.085, 0.115, 0.18, 24), fur, neck, [0, 0.02, 0.01], { rot: [0.25, 0, 0] });
  mesh(torus(0.102, 0.018), mat('#2f8f86', { roughness: 0.5 }), neck, [0, 0.02, 0.012], { rot: [Math.PI / 2 + 0.25, 0, 0] });
  mesh(cyl(0.028, 0.028, 0.012, 20), mat('#f2c24b', { metalness: 0.7, roughness: 0.25 }), neck, [0, -0.03, 0.135], { rot: [Math.PI / 2, 0, 0] });

  const head = group(neck, [0, 0.16, 0.04]);
  mesh(sph(0.145, 40), fur, head, [0, 0, 0], { scale: [1, 0.95, 0.95] });
  mesh(sph(0.07, 24), light, head, [0, -0.035, 0.125], { scale: [1.05, 0.72, 1.25] });
  mesh(sph(0.05, 20), light, head, [0, -0.085, 0.095], { scale: [1, 0.5, 1.2] });
  mesh(sph(0.028, 16), black, head, [0, -0.012, 0.212], { scale: [1.2, 0.85, 0.9] });
  mesh(sph(0.007, 8), basic('#ffffff'), head, [0.008, 0.002, 0.232], { cast: false });
  mesh(cap(0.004, 0.028, 6), black, head, [0, -0.045, 0.21]);
  mesh(sph(0.04, 16), light, head, [0, 0.055, 0.118], { scale: [0.45, 1.3, 0.5], cast: false });
  const eyes = [], happy = [];
  for (const s of [-1, 1]) {
    const e = group(head, [s * 0.058, 0.028, 0.127]);
    mesh(sph(0.023, 20), black, e, [0, 0, 0]);
    mesh(sph(0.007, 8), basic('#ffffff'), e, [0.007, 0.008, 0.02], { cast: false });
    eyes.push(e);
    happy.push(mesh(torus(0.022, 0.0055, Math.PI, 20), black, head, [s * 0.058, 0.02, 0.142]));
    mesh(sph(0.018, 10), earM, head, [s * 0.056, 0.072, 0.118], { scale: [1.5, 0.55, 0.6] });
  }
  const ears = [-1, 1].map((s) => {
    const e = group(head, [s * 0.115, 0.07, 0]);
    mesh(sph(0.075, 24), earM, e, [s * 0.03, -0.075, 0], { scale: [0.45, 1.35, 0.85] });
    return e;
  });
  const tongue = group(head, [0, -0.072, 0.14]);
  const tm = mat('#e86f7a', { roughness: 0.4 });
  mesh(rbox(0.05, 0.016, 0.09, 0.008), tm, tongue, [0, 0, 0.045]);
  mesh(sph(0.025, 16), tm, tongue, [0, 0, 0.088], { scale: [1, 0.34, 0.9] });

  function pose({ x = 0, y = 0, z = 0, yaw = 0, wag = 0, tilt = 0, look = [0, 0], lick = 0, lickPhase = 0, pant = 0, joy = 0, perk = 0 }) {
    root.position.set(x, y, z);
    root.rotation.y = yaw;
    tail.forEach((j, i) => {
      j.rotation.y = Math.sin(wag - i * 0.45) * (i ? 0.2 : 0.55);
      j.rotation.x = i ? 0.2 : 0.15;
    });
    head.rotation.set(look[1], look[0], tilt);
    neck.rotation.x = lick * 0.22;
    head.position.z = 0.04 + lick * 0.04;
    const out = Math.max(pant, lick);
    tongue.visible = out > 0.02;
    tongue.scale.z = 0.35 + out * 0.65 + lick * 0.45;
    tongue.rotation.x = 0.55 - lick * (0.55 + 0.65 * Math.sin(lickPhase));
    ears.forEach((e, i) => {
      const s = i ? 1 : -1;
      e.rotation.z = s * (0.12 + perk * 0.45) + s * Math.sin(wag * 0.5) * 0.04;
    });
    eyes.forEach((e) => (e.visible = joy < 0.5));
    happy.forEach((h) => (h.visible = joy >= 0.5));
    root.updateMatrixWorld(true);
  }
  const mouth = () => head.localToWorld(V(0, -0.075, 0.18));
  return { root, pose, mouth, head };
}
