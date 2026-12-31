import * as T from "three";
const black = 0x141922,
  steel = 0x90979e,
  white = 0xf4f0e5,
  blue = 0x009cd6,
  glass = 0x264559;
const cube = new T.BoxGeometry();
const materials = new Map();
function mat(color) {
  if (!materials.has(color))
    materials.set(
      color,
      new T.MeshStandardMaterial({ color, roughness: 0.68 }),
    );
  return materials.get(color);
}
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function mesh(parent, geometry, color, x, y, z) {
  const m = new T.Mesh(
    geometry,
    typeof color === "object" ? color : mat(color),
  );
  parent.add(m);
  m.position.set(x, y, z);
  return m;
}
export function box(parent, c, x, y, z, w, h, d) {
  const m = mesh(parent, cube, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
function label(g, text, x, y, z, w, h, ink = "#fff") {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = ink;
  ctx.font = "900 106px Arial";
  ctx.textAlign = "center";
  ctx.fillText(text, 256, 102, 500);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return mesh(
    g,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    x,
    y,
    z,
  );
}
export function shadow(g, x, z, w, d) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "#15121ac0");
  grad.addColorStop(0.65, "#18182255");
  grad.addColorStop(1, "#191a2200");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const m = mesh(
    g,
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(c),
      transparent: true,
      depthWrite: false,
    }),
    x,
    0.001,
    z,
  );
  m.name = "shadow";
  m.rotation.x = -Math.PI / 2;
  return m;
}
export function container(parent, x, y, color) {
  const g = group(parent, x, y);
  box(g, color, 0, 1.3, 0, 12, 2.58, 2.4);
  for (const side of [-1, 1]) {
    for (let i = -5.8; i < 5.9; i += 0.29)
      box(
        g,
        new T.Color(color).multiplyScalar(0.89).getHex(),
        i,
        1.3,
        side * 1.21,
        0.14,
        2.37,
        0.06,
      );
    for (const h of [0.06, 2.54])
      box(g, color, 0, h, side * 1.23, 12, 0.12, 0.08);
  }
  const face = group(g, -6.01, 0, 0);
  face.rotation.y = -Math.PI / 2;
  box(face, black, 0, 1.3, 0, 2.35, 2.48, 0.02);
  for (const side of [-1, 1]) {
    box(face, color, side * 0.58, 1.3, 0.02, 1.12, 2.4, 0.04);
    for (let i = 0; i < 5; i++)
      box(
        face,
        new T.Color(color).multiplyScalar(0.89).getHex(),
        side * 0.58,
        0.38 + i * 0.46,
        0.057,
        1.05,
        0.32,
        0.045,
      );
    for (const x of [0.23, 0.88]) {
      box(face, steel, x * side, 1.3, 0.11, 0.038, 2.4, 0.05);
      box(face, black, x * side, 0.9, 0.15, 0.22, 0.05, 0.04);
      for (const h of [0.2, 1, 1.8, 2.38])
        box(face, steel, x * side, h, 0.13, 0.075, 0.085, 0.06);
    }
    for (const h of [0.1, 0.62, 1.95, 2.5])
      box(face, steel, side * 1.1, h, 0.1, 0.15, 0.07, 0.06);
    box(face, 0xffb013, side * 0.52, 0.35, 0.11, 0.2, 0.12, 0.03);
  }
  const ink = color === white ? "#1b2129" : "#fff";
  label(face, "RL  4820", 0.55, 2.15, 0.12, 0.5, 0.13, ink);
  label(face, "MAX. GR", 0.54, 1.63, 0.12, 0.46, 0.1, ink);
  label(face, "RELAY", -0.55, 2.1, 0.12, 0.53, 0.16, ink);
  label(g, "/// Relay", -3.25, 1.45, 1.25, 4, 1.06, "#14235d");
  batchBoxes(face);
  batchBoxes(g);
  g.rotation.y = Math.PI / 2;
  return g;
}
function wheel(g, x, r, z) {
  for (const s of [-1, 1]) {
    const hub = group(g, x, r, z * s);
    hub.rotation.y = s < 0 ? Math.PI : 0;
    for (const [size, depth, c, pos] of [
      [1, 0.66, 0x121316, 0],
      [0.83, 0.08, 0x222326, 0.33],
      [0.57, 0.1, steel, 0.35],
      [0.46, 0.1, 0x424549, 0.37],
      [0.26, 0.12, steel, 0.4],
    ]) {
      mesh(
        hub,
        new T.CylinderGeometry(size * r, size * r, depth * r, 40),
        c,
        0,
        0,
        pos * r,
      ).rotation.x = Math.PI / 2;
    }
    for (let i = 0; i < 8; i++)
      box(
        hub,
        black,
        Math.cos(i * 0.785) * r * 0.35,
        Math.sin(i * 0.785) * r * 0.35,
        0.43 * r,
        0.045,
        0.045,
        0.04,
      );
  }
  shadow(g, x, 0, r * 3, 4);
}
export function stacker(parent) {
  const g = group(parent);
  shadow(g, 0, 0, 8, 7);
  box(g, black, 0, 0.75, 0, 4.9, 0.78, 2.28);
  box(g, blue, -0.16, 1, 0, 5.08, 0.83, 2.4);
  box(g, blue, -1.66, 1.54, 0, 1.82, 0.52, 2.22);
  box(g, black, -1.55, 1.85, 0, 1.42, 0.12, 1.9);
  for (let i = 0; i < 9; i++)
    box(g, black, -2.22 + i * 0.095, 1.56, 1.12, 0.04, 0.32, 0.03);
  for (const s of [-1, 1]) {
    box(g, black, -0.06, 1.99, s * 0.93, 1.37, 1.64, 0.85);
    box(g, glass, -0.06, 2.14, s * 0.94, 1.27, 1.22, 0.9);
    box(g, black, -0.06, 2.8, s * 0.95, 1.54, 0.1, 1);
    box(g, black, -0.31, 2.13, s * 1.4, 0.065, 1.32, 0.04);
    box(g, black, 0.52, 2.15, s * 1.4, 0.07, 1.32, 0.05).rotation.z = 0.16;
    box(g, 0xff9500, -0.54, 2.94, s * 0.92, 0.14, 0.19, 0.14);
    box(g, black, 0.7, 2.46, s * 1.37, 0.33, 0.04, 0.05);
    box(g, black, 0.85, 2.3, s * 1.37, 0.13, 0.4, 0.08);
  }
  for (let i = 0; i < 3; i++)
    box(g, steel, -0.65, 0.43 + i * 0.19, 1.24, 0.62, 0.05, 0.12);
  label(g, "RL-45", 0.28, 1, 1.225, 0.87, 0.23, "#08172a");
  wheel(g, -1.85, 0.73, 1.16);
  wheel(g, 1.87, 0.79, 1.16);
  const boom = group(g, -1.87, 1.99);
  box(boom, black, 2.23, 0, 0, 4.94, 0.55, 0.7);
  box(boom, 0x363d46, 2.22, 0.29, 0, 4.91, 0.04, 0.66);
  label(boom, "RELAY", 2.75, 0, 0.36, 1.11, 0.29);
  const ext = box(boom, 0x252b32, 0, 0, 0, 1, 0.39, 0.52);
  const piston = group(g, 1.25, 1.3, 0.59);
  const rod = box(piston, steel, 0, 0, 0, 1, 0.13, 0.13);
  box(piston, black, 0.48, 0, 0, 1, 0.21, 0.21);
  batchBoxes(g);
  return {
    g,
    reach(x, y) {
      const dx = x + 1.87,
        dy = y - 1.99;
      boom.rotation.z = Math.atan2(dy, dx);
      ext.scale.x = Math.hypot(dx, dy);
      ext.position.x = ext.scale.x / 2;
      const a = 3.45 * Math.cos(boom.rotation.z) - 3.12,
        b = 0.69 + 3.45 * Math.sin(boom.rotation.z);
      piston.rotation.z = Math.atan2(b, a);
      rod.scale.x = Math.hypot(a, b);
      rod.position.x = rod.scale.x / 2;
    },
  };
}
export function spreader(parent) {
  const g = group(parent);
  box(g, black, 0, 0.17, 0, 11.98, 0.32, 2.26);
  box(g, 0x32383e, 0, 0.42, 0, 1.55, 0.38, 1.85);
  for (let i = -1; i <= 1; i++)
    box(g, black, i * 5.85, 0.23, 0, 0.23, 0.44, 2.55);
  for (let i = -6; i <= 6; i++)
    box(g, 0xffb000, -6.02, 0.16, i * 0.18, 0.06, 0.25, 0.09).rotation.x = -0.6;
  return g;
}
export function truck(parent) {
  const g = group(parent);
  shadow(g, 1, 0, 21, 6);
  box(g, black, 0.95, 0.86, 0, 13.9, 0.38, 2);
  box(g, steel, 0, 1.12, 0, 12.13, 0.16, 2.4);
  for (let i = -5.9; i < 6; i += 0.6)
    box(g, 0xffc157, i, 1.13, 1.21, 0.18, 0.045, 0.02);
  box(g, steel, 5.45, 0.66, 0, 1.51, 0.72, 2.2);
  box(g, 0x26272b, 7.47, 1.62, 0, 2.4, 2.27, 2.39);
  box(g, 0x35363b, 7.34, 2.91, 0, 2.14, 0.72, 2.28);
  box(g, 0x35363b, 8.38, 2.85, 0, 0.45, 0.86, 2.26).rotation.z = 0.36;
  for (const s of [-1, 1]) {
    box(g, glass, 7.96, 2.15, s * 1.2, 1.18, 0.86, 0.04);
    box(g, black, 8.3, 2.16, s * 1.26, 0.06, 0.91, 0.09);
    box(g, black, 8.57, 2.13, s * 1.35, 0.19, 0.44, 0.2);
    box(g, white, 8.61, 0.71, s * 1.2, 0.29, 0.16, 0.04);
    label(g, "/// Relay", 7.1, 1.41, 1.21, 1.21, 0.32);
  }
  box(g, glass, 8.68, 2.17, 0, 0.05, 0.88, 2.3);
  for (let i = 0; i < 5; i++)
    box(g, black, 8.69, 0.75 + i * 0.18, 0, 0.06, 0.12, 2);
  for (const x of [-4.5, -3.37, -2.24, 4.57, 7.79]) wheel(g, x, 0.53, 1.08);
  batchBoxes(g);
  return g;
}

// Combine rigid box details in local coordinates, preserving joints as separate groups.
export function batchBoxes(root) {
  const parts = root.children.filter((child) => child.geometry === cube);
  if (parts.length < 3) return;
  const batch = new T.InstancedMesh(cube, mat(0xffffff), parts.length);
  parts.forEach((part, i) => {
    part.updateMatrix();
    batch.setMatrixAt(i, part.matrix);
    batch.setColorAt(i, part.material.color);
    root.remove(part);
  });
  root.add(batch);
}
