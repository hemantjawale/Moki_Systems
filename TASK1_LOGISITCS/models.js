import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Extrude a side profile about its centre plane. Rounded edges catch the key light.
function panel(g, c, points, z, depth, bevel = 0.016) {
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  const geometry = new T.ExtrudeGeometry(shape, {
    depth,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
  });
  return mesh(g, geometry, c, 0, 0, z - depth / 2);
}
function round(g, c, x, y, z, w, h, d, r = 0.04) {
  return mesh(g, new RoundedBoxGeometry(w, h, d, 2, r), c, x, y, z);
}
function drum(g, c, x, y, z, r, d) {
  const m = mesh(g, new T.CylinderGeometry(r, r, d, 32), c, x, y, z);
  m.rotation.x = Math.PI / 2;
  return m;
}
// Bake stationary details into one vertex-coloured mesh per articulated part.
function weld(g) {
  const items = g.children.filter(
    (m) =>
      m.isMesh &&
      !m.isInstancedMesh &&
      m.geometry !== cube &&
      m.material.isMeshStandardMaterial &&
      !m.material.map,
  );
  if (items.length < 2) return;
  const geometries = items.map((m) => {
    m.updateMatrix();
    const geo = m.geometry.index
      ? m.geometry.toNonIndexed()
      : m.geometry.clone();
    geo.applyMatrix4(m.matrix);
    const colors = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3)
      m.material.color.toArray(colors, i);
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    g.remove(m);
    return geo;
  });
  mesh(
    g,
    mergeGeometries(geometries),
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.56,
      metalness: 0.17,
    }),
    0,
    0,
    0,
  );
}
const black = 0x0e1219,
  steel = 0x90979e,
  white = 0xf4f0e5,
  blue = 0x008dc6,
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
  box(g, color, 0, 1.3, 0, 11.98, 2.56, 2.31);
  // Folded steel sheet with angled flanks instead of painted stripes.
  const path = [[-5.92, 1.148]];
  for (let i = 0; i < 48; i++) {
    const x = -5.88 + i * 0.245;
    path.push(
      [x, 1.16],
      [x + 0.047, 1.207],
      [x + 0.135, 1.207],
      [x + 0.184, 1.16],
    );
  }
  path.push([5.92, 1.148], [5.92, 1.13], [-5.92, 1.13]);
  for (const side of [-1, 1]) {
    const sheet = panel(g, color, path, 0, 2.42, 0);
    sheet.rotation.x = Math.PI / 2;
    sheet.rotation.z = side < 0 ? Math.PI : 0;
    sheet.position.set(0, 2.51, 0);
    for (const h of [0.055, 2.545])
      box(g, color, 0, h, 1.19 * side, 12, 0.105, 0.095);
    for (const x of [-5.94, 5.94]) {
      box(g, color, x, 1.3, 1.2 * side, 0.12, 2.56, 0.09);
      for (const h of [0.06, 2.54]) {
        box(g, steel, x, h, 1.24 * side, 0.13, 0.12, 0.025);
        box(g, black, x, h, 1.256 * side, 0.055, 0.045, 0.015);
      }
    }
  }
  for (let i = 0; i < 45; i++)
    box(g, color, -5.72 + i * 0.26, 2.588, 0, 0.148, 0.026, 2.29);
  weld(g);
  const face = group(g, -6.01, 0, 0);
  face.rotation.y = -Math.PI / 2;
  box(face, black, 0, 1.3, 0, 2.35, 2.48, 0.02);
  for (const side of [-1, 1]) {
    box(face, color, side * 0.58, 1.3, 0.02, 1.12, 2.4, 0.04);
    for (let i = 0; i < 5; i++)
      box(
        face,
        new T.Color(color).multiplyScalar(0.79).getHex(),
        side * 0.58,
        0.38 + i * 0.46,
        0.057,
        1.05,
        0.32,
        0.045,
      );
    for (const x of [0.23, 0.88]) {
      box(face, black, x * side - 0.012, 1.3, 0.098, 0.06, 2.39, 0.02);
      drum(face, steel, x * side, 1.3, 0.115, 0.024, 2.41).rotation.x = 0;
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
  for (const [i, line] of [
    "30 480 KG",
    "67 200 LB",
    "TARE",
    "3 850 KG",
    "CU. CAP.",
  ].entries())
    label(face, line, 0.54, 1.51 - i * 0.084, 0.128, 0.44, 0.078, ink);
  box(face, 0xffc733, -0.55, 1.52, 0.11, 0.18, 0.18, 0.015).rotation.z =
    Math.PI / 4;
  label(face, "!", -0.55, 1.52, 0.125, 0.18, 0.155, "#111");
  for (const x of [-1.1, 1.1])
    for (const y of [0.06, 2.54])
      box(face, black, x, y, 0.15, 0.092, 0.062, 0.03);
  weld(face);
  batchBoxes(face);
  batchBoxes(g);
  g.rotation.y = Math.PI / 2;
  return g;
}
function wheel(g, x, r, z) {
  for (const s of [-1, 1]) {
    const hub = group(g, x, r, z * s);
    hub.rotation.y = s < 0 ? Math.PI : 0;
    hub.name = "wheel";
    hub.userData = { r, s };
    const dark = r > 0.58;
    const rim = dark ? 0x222832 : 0xbec0c4;
    // Revolve a tyre section to keep the shoulders rounded at every camera angle.
    const profile = [
      [0.52, -0.31],
      [0.75, -0.36],
      [0.89, -0.33],
      [0.98, -0.28],
      [1, -0.22],
      [1, 0.22],
      [0.98, 0.28],
      [0.9, 0.34],
      [0.77, 0.36],
      [0.52, 0.31],
    ];
    const tyre = mesh(
      hub,
      new T.LatheGeometry(
        profile.map(([a, b]) => new T.Vector2(a * r, b * r)),
        48,
      ),
      0x101115,
      0,
      0,
      0,
    );
    tyre.rotation.x = Math.PI / 2;
    for (const z of [-0.16, 0, 0.16])
      mesh(
        hub,
        new T.TorusGeometry(0.998 * r, 0.013 * r, 4, 48),
        0x040508,
        0,
        0,
        z * r,
      );
    for (const [size, d, c, pos] of [
      [0.59, 0.62, 0x101015, 0],
      [0.56, 0.056, rim, 0.32],
      [0.49, 0.05, 0x171819, 0.33],
      [0.39, 0.065, rim, 0.337],
      [0.21, 0.09, dark ? 0x111318 : steel, 0.37],
    ]) {
      drum(hub, c, 0, 0, pos * r, size * r, d * r);
    }
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      drum(
        hub,
        black,
        Math.cos(a) * r * 0.332,
        Math.sin(a) * r * 0.332,
        0.37 * r,
        0.05 * r,
        0.01,
      );
      box(
        hub,
        dark ? 0x434950 : 0xe6e1d6,
        Math.cos(a) * r * 0.25,
        Math.sin(a) * r * 0.25,
        0.383 * r,
        0.034,
        0.034,
        0.02,
      ).rotation.z = a;
    }
    weld(hub);
    batchBoxes(hub);
  }
  shadow(g, x, 0, r * 3, 4);
}
export function stacker(parent) {
  const g = group(parent);
  shadow(g, 0, 0, 8, 7);
  panel(
    g,
    blue,
    [
      [-2.7, 0.74],
      [-2.7, 1.38],
      [-2.49, 1.63],
      [-1.7, 1.65],
      [-1.36, 1.22],
      [1.79, 1.22],
      [2.52, 1.04],
      [2.4, 0.51],
      [1.18, 0.29],
      [-1.9, 0.29],
    ],
    0,
    2.05,
    0.065,
  );
  panel(
    g,
    blue,
    [
      [-1.8, 1.42],
      [-1.65, 2.2],
      [-1.39, 2.22],
      [-0.9, 1.24],
    ],
    0,
    0.83,
  );
  round(g, black, 0, 1.25, 0, 2.95, 0.14, 2.12);
  for (let i = 0; i < 8; i++)
    box(g, black, -2.48 + i * 0.09, 1.42, 1.1, 0.032, 0.25, 0.02);
  for (const s of [-1, 1]) {
    const z = s * 1.075;
    panel(
      g,
      black,
      [
        [-0.57, 1.25],
        [-0.49, 2.39],
        [0.31, 2.32],
        [0.54, 1.27],
      ],
      z,
      0.53,
    );
    panel(
      g,
      0x638997,
      [
        [-0.44, 1.68],
        [-0.39, 2.31],
        [0.24, 2.24],
        [0.4, 1.6],
      ],
      s * 1.36,
      0.016,
    );
    panel(
      g,
      0x2b4147,
      [
        [-0.43, 1.65],
        [0.29, 2.03],
        [0.4, 1.58],
      ],
      s * 1.39,
      0.012,
    );
    panel(
      g,
      0x111921,
      [
        [-0.32, 1.58],
        [-0.31, 1.98],
        [-0.19, 1.98],
        [-0.14, 1.79],
        [0.12, 1.72],
        [0.12, 1.56],
      ],
      s * 1.417,
      0.02,
    );
    box(g, black, 0.01, 1.97, s * 1.45, 0.036, 0.63, 0.026);
    box(g, black, 0.33, 1.77, s * 1.46, 0.18, 0.035, 0.032).rotation.z = 0.55;
    box(g, black, -0.08, 2.39, z, 1.14, 0.065, 0.72).rotation.z = -0.09;
    box(g, black, 0.55, 2.17, z, 0.24, 0.03, 0.055);
    box(g, black, 0.67, 2.06, z, 0.082, 0.25, 0.065);
    panel(
      g,
      blue,
      [
        [1.1, 0.54],
        [1.37, 1.2],
        [1.61, 1.2],
        [1.32, 0.49],
      ],
      z,
      0.26,
    );
    box(g, 0xffc224, 1.93, 1.25, z, 0.14, 0.06, 0.16);
    box(g, black, 1.9, 1.57, z, 0.022, 0.59, 0.02);
    box(g, black, 1.9, 1.88, z, 0.07, 0.15, 0.04);
    for (let i = 0; i < 3; i++)
      box(g, 0x164362, -0.25, 0.78 + i * 0.13, z, 0.59, 0.058, 0.04);
    for (let i = 0; i < 7; i++)
      box(g, black, 0.42 + i * 0.065, 1.04, z, 0.032, 0.13, 0.035);
  }
  label(g, "RS 45", 0.61, 0.69, 1.1, 0.65, 0.18, "#00365b");
  wheel(g, -2.07, 0.645, 1.11);
  wheel(g, 2.04, 0.61, 1.11);
  weld(g);
  const boom = group(g, -1.53, 2.17);
  box(boom, black, 2.23, 0, 0, 4.94, 0.412, 0.7);
  box(boom, 0x363d46, 2.22, 0.21, 0, 4.91, 0.04, 0.66);
  label(boom, "RELAY   HEAVY LIFT", 3.24, 0, 0.36, 2.3, 0.166);
  for (let i = 0; i < 6; i++)
    drum(boom, steel, 0.23 + i * 0.17, 0.12, 0.36, 0.027, 0.03);
  drum(boom, black, 0, 0, 0, 0.221, 0.99);
  drum(boom, steel, 0, 0, 0.5, 0.11, 0.02);
  box(boom, black, 4.6, 0, 0, 0.15, 0.5, 0.83);
  box(boom, black, 2.6, -0.245, 0, 3.87, 0.024, 0.49);
  weld(boom);
  const ext = box(boom, 0x252b32, 0, 0, 0, 1, 0.32, 0.52);
  const piston = group(g, 1.52, 1.22, 0.59);
  const rod = box(piston, steel, 0, 0, 0, 1, 0.13, 0.13);
  box(piston, black, 0.88, 0, 0, 1.76, 0.17, 0.17);
  batchBoxes(g);
  return {
    g,
    reach(x, y) {
      const dx = x + 1.53,
        dy = y - 2.17;
      boom.rotation.z = Math.atan2(dy, dx);
      ext.scale.x = Math.hypot(dx, dy);
      ext.position.x = ext.scale.x / 2;
      const a = 2.09 * Math.cos(boom.rotation.z) - 3.05,
        b = 0.95 + 2.09 * Math.sin(boom.rotation.z);
      piston.rotation.z = Math.atan2(b, a);
      rod.scale.x = Math.hypot(a, b);
      rod.position.x = rod.scale.x / 2;
    },
  };
}
export function spreader(parent) {
  const g = group(parent);
  box(g, black, 0, 0.17, 0, 11.98, 0.32, 2.26);
  box(g, 0x343941, 0, 0.395, 0, 1.54, 0.15, 1.65);
  for (const side of [-1, 1]) {
    panel(
      g,
      black,
      [
        [-0.72, 0.39],
        [-0.22, 0.79],
        [0.22, 0.79],
        [0.68, 0.39],
      ],
      side * 0.32,
      0.13,
    );
    drum(g, steel, 0, 0.61, side * 0.41, 0.07, 0.03);
    box(g, 0x373d45, 0, 0.25, side * 1.14, 5.3, 0.043, 0.05);
    box(g, black, 2.79 * side, 0.22, 0, 0.116, 0.42, 2.31);
    box(g, 0xffb000, 5.93 * side, 0.17, 1.28, 0.072, 0.32, 0.02);
  }
  weld(g);
  for (let i = -1; i <= 1; i++)
    box(g, black, i * 5.85, 0.23, 0, 0.23, 0.44, 2.55);
  for (let i = -6; i <= 6; i++)
    box(g, 0xffb000, -6.02, 0.16, i * 0.18, 0.06, 0.25, 0.09).rotation.x = -0.6;
  batchBoxes(g);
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
