import { ocean } from "./sea";
import * as T from "three";
import { container, group, shadow, spreader, stacker, truck } from "./models";
import { clamp, ease, route } from "./motion";
const half = Math.PI / 2;
export function createScene(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-12, 12, 8, -8, 0.1, 200);
  camera.position.z = 70;
  scene.add(new T.HemisphereLight(0xffffff, 0xd6d4d1, 1.87));
  const sun = new T.DirectionalLight(0xfffaf3, 2.35);
  sun.position.set(-5, 6, 3.7);
  scene.add(sun);
  const frame = group(scene),
    yard = group(frame);
  const base = group(yard, 5.4);
  container(base, 0, 0, 0x10265c);
  container(base, 2.57, 0, 0xd72315);
  shadow(base, 1.3, 0, 8, 19);
  const load = container(yard, 5.4, 2.6, 0xf4f0e5);
  const handler = stacker(yard),
    head = spreader(yard),
    lorry = truck(yard);
  const kingpin = lorry.getObjectByName("kingpin");
  const shadows = lorry.getObjectsByProperty("name", "shadow");
  function wheels(vehicle) {
    const hubs = vehicle.getObjectsByProperty("name", "wheel");
    return (distance) => {
      for (const hub of hubs)
        hub.rotation.z = (-distance * hub.userData.s) / hub.userData.r;
    };
  }
  const rollStacker = wheels(handler.g),
    rollTruck = wheels(lorry);
  let w, h, sea;
  return function render(t) {
    canvas.hidden = false;
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2, 2000 / w));
      renderer.setSize(w, h, false);
    }
    const step = (a, b) => ease(t, a, b);
    const advance = step(0.15, 1.14),
      turn = step(1.47, 2.59),
      lift = step(1.24, 1.72),
      approach = step(2.53, 3.06),
      drop = step(3.01, 3.24),
      release = step(3.3, 3.64),
      leave = step(3.56, 4.25);
    const zoom = step(3.36, 4.24),
      overhead = step(6.37, 7.03),
      path = route(t, w / h);
    const width =
      t >= 7
        ? path.width
        : Math.max(23, (12.7 * w) / h) +
          zoom * (3 + 12 * clamp(w / h - 0.6)) -
          step(1.5, 2.8) * (1 - zoom) * (1.1 + 2 * clamp(1.5 - w / h));
    const height = (width * h) / w;
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();
    const portrait = clamp((1.1 - w / h) * 1.55);
    const floor =
      0.846 +
      0.125 * step(0.1, 1.18) -
      0.53 * zoom -
      portrait * (0.09 + 0.225 * step(0.1, 1.18)) * (1 - zoom);
    const road = step(8.4, 9.55);
    for (const m of shadows) m.material.opacity = 1 - overhead;
    frame.position.y =
      height * ((0.5 - floor) * (1 - overhead) + road * 0.88) -
      1.2 * overhead * (1 - step(6.7, 7.08));
    frame.rotation.z = -path.trailing;
    frame.position.x = 0;
    kingpin.rotation.y = path.trailing - path.angle;
    if (t >= 7.08) {
      frame.position.x = path.px - 4.35 * Math.cos(path.trailing);
      frame.position.y =
        -path.py + 4.35 * Math.sin(path.trailing) + road * 0.91 * height;
    }
    yard.rotation.x = 0.006 + (half - 0.006) * overhead;
    // Truck and load share the fifth-wheel offset once the chassis is aligned.
    const travel = -5.76 * step(3.38, 4.61) + 4.45 * step(5, 7.08);
    const x =
      t >= 7.08
        ? 0
        : 5.4 - 7.82 * step(1.43, 2.34) + 2.42 * step(2.4, 3.16) + travel;
    const bottom = 2.6 + 0.89 * lift - 0.84 * step(2.06, 2.75) - 1.45 * drop;
    base.position.x = 5.4 + 9.2 * step(1.86, 2.98);
    load.position.set(x, bottom, 0);
    load.rotation.y = half * (1 - turn);
    head.rotation.y = load.rotation.y;
    head.position.set(
      x - 4 * (1 - advance) - 21 * leave,
      bottom + 2.6 + 0.88 * (1 - step(0.7, 1.19)) + 0.7 * release,
      0,
    );
    const angle = turn * half,
      reach = 7.25 - 2.12 * advance + 0.76 * turn;
    handler.g.rotation.y = -angle;
    handler.g.position.set(
      head.position.x - Math.cos(angle) * reach,
      0,
      -Math.sin(angle) * reach,
    );
    handler.reach(reach, head.position.y + 0.58);
    lorry.position.x = x + 20 * (1 - approach);
    rollTruck(-20 * approach + 47 * step(3.4, 7.4));
    rollStacker(6.12 * advance - 4.29 * turn);
    handler.g.visible = head.visible = t < 4.25;
    base.visible = t < 2.98;
    if (t < 9.55) renderer.render(scene, camera);
    if (t > 8.4) {
      sea ??= ocean(renderer);
      const offset = Math.round(h * (1 - road));
      renderer.setScissorTest(true);
      renderer.setScissor(0, 0, w, h - offset);
      renderer.setViewport(0, -offset, w, h);
      sea(t, w, h);
      renderer.setViewport(0, 0, w, h);
      renderer.setScissorTest(false);
    }
  };
}
