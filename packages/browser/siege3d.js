import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import profiles from "./fortifications.json" with { type: "json" };
import equipment from "./siege.json" with { type: "json" };

const PI = Math.PI,
  clamp = (x) => Math.min(1, Math.max(0, x));
function random(seed = 37) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function texture(kind) {
  const rand = random(),
    c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d");
  if (kind === "ground") {
    g.fillStyle = "#8e9657";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 20000; i++) {
      const r = rand() ** 5 * 33 + 1;
      g.fillStyle = i % 2 ? "#52452720" : "#c5bf7720";
      g.fillRect(rand() * 512, rand() * 512, r, r / 2);
    }
  } else {
    const wood = kind === "wood",
      n = wood ? 8 : 12;
    g.fillStyle = wood ? "#52321c" : "#686256";
    g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < n; j++) {
      const y = (j * 512) / n,
        h = 512 / n;
      for (let i = -1; i < 6; i++) {
        const x = wood ? 0 : (i * 512) / 6 + ((j % 2) * 512) / 12,
          b = wood ? 512 : 512 / 6;
        g.fillStyle = wood
          ? "hsl(29,40%," + (31 + rand() * 12) + "%)"
          : "hsl(39,10%," + (51 + rand() * 20) + "%)";
        g.fillRect(x + 1, y + 1, b - 2, h - 2);
        g.fillStyle = "#ffe6aa65";
        g.fillRect(x + 1, y + 1, b - 3, 2);
        g.fillStyle = "#2e201955";
        g.fillRect(x + 1, y + h - 4, b - 3, 3);
        if (wood) break;
      }
    }
  }
  for (let i = 0; i < 48000; i++) {
    g.fillStyle = i % 2 ? "#241c1426" : "#ffffed1b";
    g.fillRect(
      rand() * 512,
      rand() * 512,
      kind === "wood" ? rand() * 24 : rand() * 3,
      rand() * 3,
    );
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
export function siegeView(flat) {
  const host = flat.parentElement,
    canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false });
  if (!gl)
    return {
      reset() {},
      needsDraw() {
        return false;
      },
      render() {
        return false;
      },
    };
  canvas.id = "siege3d";
  canvas.setAttribute(
    "aria-label",
    "3D battlefield. Drag to orbit, scroll to zoom, right drag to pan.",
  );
  host.append(canvas);
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    antialias: true,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.setPixelRatio(Math.min(1.45, devicePixelRatio));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 0.15, 350);
  scene.background = new T.Color(0xc8d7d4);
  scene.fog = new T.FogExp2(0xc8d7d4, 0.008);
  const controls = new OrbitControls(camera, canvas);
  let dirty = true;
  const invalidate = () => {
    dirty = true;
  };
  controls.addEventListener("change", invalidate);
  new ResizeObserver(invalidate).observe(host);
  function needsDraw() {
    if (shown) controls.update();
    return dirty;
  }
  controls.maxPolarAngle = PI / 2 - 0.06;
  controls.minDistance = 3;
  controls.maxDistance = 160;
  controls.enableDamping = true;
  controls.dampingFactor = 0.18;
  controls.screenSpacePanning = false;
  const light = new T.DirectionalLight(0xffe6be, 2.4);
  light.position.set(-34, 55, -32);
  light.castShadow = true;
  light.shadow.mapSize.set(1536, 1536);
  Object.assign(light.shadow.camera, {
    left: -48,
    right: 48,
    bottom: -48,
    top: 48,
    near: 1,
    far: 185,
  });
  light.shadow.normalBias = 0.035;
  light.shadow.bias = -0.0003;
  scene.add(
    light,
    light.target,
    new T.HemisphereLight(0xe4f0ff, 0x998473, 1.8),
  );
  const geo = {
    box: new T.BoxGeometry(),
    round: new T.SphereGeometry(0.5, 10, 7),
    post: new T.CylinderGeometry(0.5, 0.5, 1, 10),
    cone: new T.ConeGeometry(0.5, 1, 9),
  };
  const mat = new T.MeshStandardMaterial({ roughness: 0.85 });
  const wood = new T.MeshStandardMaterial({ map: texture("wood") });
  const metal = new T.MeshStandardMaterial({ roughness: 0.42, metalness: 0.4 });
  const batches = {},
    tmp = new T.Object3D(),
    color = new T.Color(),
    up = new T.Vector3(0, 1, 0),
    dir = new T.Vector3();
  function make(key, shape, n, m = mat) {
    const mesh = new T.InstancedMesh(geo[shape], m, n);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);
    batches[key] = mesh;
  }
  make("box", "box", 2800);
  make("wood", "box", 950, wood);
  make("post", "post", 1400);
  make("steel", "post", 500, metal);
  make("ball", "round", 800);
  make("helm", "round", 200, metal);
  make("cone", "cone", 220);
  const part = (type, col, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => {
    const mesh = batches[type],
      i = mesh.count++;
    tmp.position.set(x, y, z);
    tmp.scale.set(sx, sy, sz);
    tmp.rotation.set(rx, ry, rz);
    tmp.updateMatrix();
    mesh.setMatrixAt(i, tmp.matrix);
    mesh.setColorAt(i, color.set(col));
  };
  const beam = (col, x, y, z, X, Y, Z, r = 0.065, type = "post") => {
    const mesh = batches[type],
      i = mesh.count++;
    dir.set(X - x, Y - y, Z - z);
    tmp.position.set((x + X) / 2, (y + Y) / 2, (z + Z) / 2);
    tmp.scale.set(r, dir.length(), r);
    tmp.quaternion.setFromUnitVectors(up, dir.normalize());
    tmp.updateMatrix();
    mesh.setMatrixAt(i, tmp.matrix);
    mesh.setColorAt(i, color.set(col));
  };
  const field = texture("ground");
  field.repeat.set(28, 28);
  const land = new T.Mesh(
    new T.PlaneGeometry(460, 460),
    new T.MeshStandardMaterial({ map: field }),
  );
  land.rotation.x = -PI / 2;
  land.receiveShadow = true;
  scene.add(land);
  const rocks = texture("brick");
  const walls = [],
    stone = new T.MeshStandardMaterial({ map: rocks });
  // Crossed planes keep each tree upright during camera orbits.
  const rand = random(),
    loader = new T.TextureLoader();
  for (const sheet of [0, 5]) {
    const map = loader.load("./land/canopy-" + sheet + ".webp", invalidate);
    map.colorSpace = T.SRGBColorSpace;
    const leaves = new T.MeshLambertMaterial({
      map,
      side: T.DoubleSide,
      alphaTest: 0.42,
    });
    for (let aspect = 0; aspect < 4; aspect++) {
      const g = new T.PlaneGeometry(),
        uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++)
        uv.setXY(
          i,
          (aspect + 0.006 + uv.getX(i) * 0.988) / 4,
          ((aspect % 2) + 0.006 + uv.getY(i) * 0.988) / 2,
        );
      const grove = new T.InstancedMesh(g, leaves, 300);
      for (let j = 0; j < 300; j += 2) {
        const x = (rand() > 0.5 ? 1 : -1) * (34 + rand() * 120),
          z = rand() * 245 - 115,
          size = 6 + rand() * 13;
        tmp.position.set(x, size * 0.475, z);
        tmp.rotation.set(0, rand() * PI, 0);
        tmp.scale.set(size * 0.87, size, 1);
        tmp.updateMatrix();
        grove.setMatrixAt(j, tmp.matrix);
        tmp.rotation.y += PI / 2;
        tmp.updateMatrix();
        grove.setMatrixAt(j + 1, tmp.matrix);
      }
      scene.add(grove);
    }
  }
  const bar = document.createElement("div");
  bar.className = "viewtools";
  bar.innerHTML =
    '<button type="button" id="viewMode">Plan view</button><button type="button" id="overview">Overview</button><button type="button" id="follow">Follow</button>';
  host.append(bar);
  let shown = true,
    follow = false,
    mode,
    weapon,
    data,
    ticks,
    lastTime,
    prev = [],
    focus = 0,
    engineStart = 0;
  const vec = new T.Vector3();
  function aim(x, y, z, distance) {
    controls.target.set(x, y, z);
    camera.position.set(
      x + distance * 0.48,
      y + distance * 0.42,
      z - distance * 0.84,
    );
    controls.update();
  }
  function overview() {
    follow = false;
    bar.lastChild.textContent = "Follow";
    const d =
      mode === 12
        ? 76
        : mode === 11
          ? 36
          : mode === 2
            ? 39
            : mode === 0 && weapon !== "ram"
              ? 83
              : 24;
    aim(
      0,
      mode === 12 ? 3 : 2,
      mode === 12
        ? 19
        : mode === 2
          ? -9
          : mode === 11
            ? -6
            : mode === 0 && weapon !== "ram"
              ? -32
              : 0,
      d,
    );
  }
  bar.firstChild.onclick = () => {
    shown = !shown;
    invalidate();
    flat.hidden = shown;
    canvas.hidden = !shown;
    bar.firstChild.textContent = shown ? "Plan view" : "3D view";
    bar.children[1].disabled = bar.children[2].disabled = !shown;
  };
  bar.children[1].onclick = overview;
  bar.lastChild.onclick = () => {
    follow = !follow;
    invalidate();
    bar.lastChild.textContent = follow ? "Release" : "Follow";
    if (follow) camera.position.copy(controls.target).add(vec.set(9, 6, -13));
  };
  function reset(d, m, k) {
    data = d;
    mode = m;
    weapon = k;
    prev = [];
    lastTime = -1;
    focus = 0;
    engineStart = 0;
    for (const obj of walls) {
      scene.remove(obj);
      obj.geometry.dispose();
    }
    walls.length = 0;
    for (const f of d.fortifications) {
      const base = profiles[f.kind],
        H = f.height ?? base.height,
        W = f.thickness ?? base.width;
      const dx = f.b[0] - f.a[0],
        dz = f.b[1] - f.a[1],
        L = Math.hypot(dx, dz),
        angle = Math.atan2(dz, dx);
      const geometry = new T.BoxGeometry(L, H, W);
      const uv = geometry.attributes.uv;
      for (let j = 0; j < uv.count; j++)
        uv.setXY(
          j,
          (uv.getX(j) * (j < 8 ? W : L)) / 6,
          (uv.getY(j) * (j >= 8 && j < 16 ? W : H)) / 5,
        );
      const wall = new T.Mesh(geometry, stone);
      wall.position.set((f.a[0] + f.b[0]) / 2, H / 2, (f.a[1] + f.b[1]) / 2);
      wall.rotation.y = -angle;
      wall.userData = {
        L,
        W,
        H,
        dx: dx / L,
        dz: dz / L,
        material: f.material ?? base.material,
      };
      wall.castShadow = wall.receiveShadow = true;
      scene.add(wall);
      walls.push(wall);
    }
    flat.hidden = shown;
    canvas.hidden = !shown;
    overview();
  }
  const oak = 0xb38554,
    iron = 0x343338;
  function wheel(x, y, z, r, spin, side = 1) {
    part("steel", iron, x, y, z, 2 * r, 0.16, 2 * r, 0, 0, PI / 2);
    part(
      "post",
      0x603e24,
      x + 0.08 * side,
      y,
      z,
      1.73 * r,
      0.07,
      1.73 * r,
      0,
      0,
      PI / 2,
    );
    for (let i = 0; i < 3; i++) {
      let t = spin + (i * PI) / 3;
      part("box", oak, x + 0.13 * side, y, z, 0.065, r * 1.7, 0.08, t);
    }
    part(
      "steel",
      0x99978c,
      x + 0.15 * side,
      y,
      z,
      0.24,
      0.14,
      0.24,
      0,
      0,
      PI / 2,
    );
  }
  function tower(x, z, H, setup, spin) {
    const top = H + 0.04;
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        const X = x + side * 1.78,
          Z = z + end * 1.45;
        wheel(X, 0.56, Z, 0.57, spin, side);
        part("wood", 0x876b4c, X, 0.56 + top / 2, Z, 0.24, top, 0.24);
      }
      for (let h = 0.8; h < top; h += 1.75) {
        const y = Math.min(top, h + 1.75);
        part("wood", 0xd3aa72, x + side * 1.77, h, z, 0.23, 0.16, 3.2);
        beam(
          0x714225,
          x + side * 1.78,
          h,
          z - 1.42,
          x + side * 1.78,
          y,
          z + 1.42,
          0.22,
        );
        beam(
          0x714225,
          x + side * 1.78,
          y,
          z - 1.42,
          x + side * 1.78,
          h,
          z + 1.42,
          0.22,
        );
      }
    }
    for (const y of [0.76, top])
      part("wood", 0xd2ac83, x, y, z, 3.8, 0.22, 3.5);
    for (const side of [-1, 1]) {
      part("wood", 0xdaba94, x + side * 1.79, top + 0.5, z, 0.2, 1.05, 3.4);
      for (const h of [top + 0.12, top + 0.88])
        part("box", iron, x + side * 1.79, h, z, 0.24, 0.075, 3.45);
    }
    for (let h = 1; h < top; h += 0.46)
      part("wood", 0xba956c, x, h, z + 1.49, 3.5, 0.44, 0.17);
    for (let h = 1; h < top; h += 0.38)
      part("box", oak, x, h, z - 1.39, 1.12, 0.08, 0.14);
    for (const dx of [-0.6, 0.6])
      part("wood", 0x795431, x + dx, top * 0.5, z - 1.39, 0.14, top, 0.16);
    const open = (clamp((setup - 0.55) / 0.45) * PI) / 2;
    part(
      "wood",
      0xecce9e,
      x,
      top + 1.08 * Math.cos(open),
      z + 1.55 + 1.08 * Math.sin(open),
      3.12,
      2.16,
      0.13,
      open,
    );
    for (const side of [-1, 1])
      beam(
        iron,
        x + side * 1.53,
        top + 1,
        z + 0.8,
        x + side * 1.53,
        top + 2.16 * Math.cos(open),
        z + 1.55 + 2.16 * Math.sin(open),
        0.06,
      );
  }
  function artillery(x, z, k, reload) {
    const cycle = reload / (equipment.engines[k].reload * 30);
    const ram = k === "ram",
      cat = ["onager", "firepot", "traction", "trebuchet"].includes(k);
    const large = k === "trebuchet";
    const recoil = clamp((cycle - 0.91) * 11);
    for (const side of [-1, 1]) {
      part(
        "wood",
        0xc2976a,
        x + side * 0.74,
        0.55,
        z,
        0.27,
        0.39,
        ram ? 4 : 3.3,
      );
      for (const end of [-1, 1])
        wheel(x + side * 1.02, 0.52, z + end * 1.02, 0.52, 0, side);
    }
    if (ram) {
      for (const side of [-1, 1]) {
        part(
          "wood",
          0x977153,
          x + side * 0.64,
          2.25,
          z,
          1.55,
          0.18,
          4.35,
          0,
          0,
          -side * 0.44,
        );
        for (const end of [-1, 1])
          part(
            "wood",
            0xc19870,
            x + side,
            1.18,
            z + end * 1.55,
            0.21,
            1.72,
            0.21,
          );
      }
      const thrust = cycle ? Math.pow(cycle, 4) : 0;
      part("post", 0x74512f, x, 1.25, z + thrust, 0.58, 5.25, 0.58, PI / 2);
      part("steel", iron, x, 1.25, z + thrust + 2.44, 0.68, 0.5, 0.68, PI / 2);
    } else if (cat) {
      const height = large ? 4 : 2.1,
        angle = 0.25 + Math.min(1, cycle * 1.9) * 1.95;
      for (const side of [-0.63, 0.63]) {
        for (const end of [-1.4, 1.4])
          beam(oak, x + side, 0.6, z + end, x + side, height, z, 0.32);
      }
      beam(iron, x - 1, height, z, x + 1, height, z, 0.26);
      const reach = large ? 5 : 2.65;
      beam(
        oak,
        x,
        height - 1.3 * Math.sin(angle),
        z + 1.3 * Math.cos(angle),
        x,
        height + reach * Math.sin(angle),
        z - reach * Math.cos(angle),
        0.22,
      );
      part(
        "wood",
        0x9b805b,
        x,
        height - 1.2 * Math.sin(angle),
        z + 1.2 * Math.cos(angle),
        1,
        0.8,
        0.82,
      );
    } else if (k === "ballista") {
      part("wood", 0xc99758, x, 1, z, 0.35, 0.36, 4);
      for (const side of [-1, 1]) {
        beam(oak, x, 1, z + 1.3, x + side * 2.15, 1, z + 0.6, 0.18);
        beam(
          iron,
          x,
          1,
          z - 1.5 + recoil * 2,
          x + side * 2.15,
          1,
          z + 0.6,
          0.045,
        );
      }
    } else {
      const r = k === "cannon" ? 0.38 : 0.59;
      beam(
        0x474740,
        x,
        1.1,
        z - 1.25 - recoil * 0.5,
        x,
        k === "mortar" ? 2.42 : 1.55,
        z + (k === "mortar" ? 0.58 : 2.2) - recoil * 0.5,
        2 * r,
        "steel",
      );
      part(
        "steel",
        0x1e1e1c,
        x,
        1.55,
        z + 2.22 - recoil * 0.5,
        r * 1.65,
        0.05,
        r * 1.65,
        PI / 2,
      );
    }
  }
  function man(x, y, z, side, id, action, climb, walking, wielding) {
    const t = ticks * 0.28 + id * 2.39,
      swing = walking || climb ? Math.sin(t) * 0.32 : 0;
    const cloth = side ? 0xcb8023 : 0x26608c,
      cap = 0x9b9e9a;
    const forward = side ? 1 : -1;
    const foot = y + 0.04,
      hip = foot + 0.74 + Math.abs(swing) * 0.2;
    const strike = clamp(Math.abs(action) * 4),
      lean = forward * (strike * 0.23 + 0.065);
    for (const dir of [-1, 1]) {
      const leg = dir * swing,
        X = x + dir * 0.125;
      beam(
        0x413426,
        X,
        hip,
        z,
        X,
        foot + 0.38 + Math.abs(leg) * 0.4,
        z + leg * 0.55,
        0.18,
      );
      beam(
        0x493320,
        X,
        foot + 0.38 + Math.abs(leg) * 0.4,
        z + leg * 0.55,
        X,
        foot + 0.06 + Math.max(leg, 0) * 0.62,
        z + leg,
        0.14,
      );
      part(
        "box",
        0x362a1e,
        X,
        foot + 0.08 + Math.max(leg, 0) * 0.62,
        z + leg + forward * 0.06,
        0.155,
        0.14,
        0.26,
      );
      const handY = climb
        ? hip + 0.83 + leg
        : hip + 0.24 + strike * 0.24 + leg * 0.3;
      beam(
        cloth,
        x + dir * 0.235,
        hip + 0.49,
        z + lean,
        x + dir * 0.28,
        handY,
        z + lean + forward * (0.23 + strike * 0.4),
        0.15,
      );
    }
    part("post", cloth, x, hip + 0.18, z + lean * 0.5, 0.53, 0.73, 0.38);
    part("post", 0x3c2b21, x, hip + 0.12, z + lean * 0.6, 0.55, 0.09, 0.41);
    part("steel", 0x66696b, x, hip + 0.47, z + lean, 0.57, 0.25, 0.4);
    part("ball", 0xc98e60, x, hip + 0.74, z + lean, 0.34, 0.41, 0.35);
    part("helm", cap, x, hip + 0.86, z + lean, 0.415, 0.32, 0.42);
    part("steel", 0x757675, x, hip + 0.8, z + lean, 0.48, 0.046, 0.48);
    if (climb || (id >= 16000 && id < 16100)) return;
    if (mode === 5) {
      const swing = wielding ? Math.sin(t * 0.55) : 0;
      const X = x + 0.28,
        Y = hip + 0.4 + swing * 0.54,
        Z = z + forward * (0.65 - 0.22 * swing);
      beam(oak, x + 0.28, hip + 0.21, z + 0.12 * forward, X, Y, Z, 0.07);
      beam(iron, X - 0.21, Y, Z, X + 0.21, Y, Z, 0.12);
      return;
    }
    if (side) {
      part(
        "post",
        0xb36119,
        x - 0.28,
        hip + 0.25,
        z + lean + 0.32,
        0.64,
        0.105,
        0.64,
        PI / 2,
      );
      part(
        "helm",
        0x8c8675,
        x - 0.28,
        hip + 0.25,
        z + lean + 0.38,
        0.21,
        0.21,
        0.14,
      );
      const tilt = 0.12 + strike * 1.35;
      beam(
        0x55391c,
        x + 0.28,
        hip - 0.45,
        z + 0.3,
        x + 0.28,
        hip + 0.34 + 1.65 * Math.cos(tilt),
        z + 0.34 + 1.65 * Math.sin(tilt),
        0.045,
      );
    } else {
      const Y = hip + 0.4,
        Z = z - 0.4;
      for (const end of [-1, 1]) {
        beam(
          0x51341a,
          x - 0.29,
          Y,
          Z - 0.1,
          x - 0.29,
          Y + 0.72 * end,
          Z + 0.16,
          0.05,
        );
        beam(
          0xf4dac2,
          x - 0.29,
          Y + 0.72 * end,
          Z + 0.16,
          x - 0.29,
          Y,
          Z + 0.18 + 0.29 * strike,
          0.015,
        );
      }
    }
  }
  function render(w, a, t) {
    dirty = false;
    if (!shown) return false;
    ticks = t;
    const W = host.clientWidth,
      H = host.clientHeight;
    if (
      canvas.clientWidth !== W ||
      canvas.clientHeight !== H ||
      canvas.width !== Math.floor(W * renderer.getPixelRatio()) ||
      canvas.height !== Math.floor(H * renderer.getPixelRatio())
    ) {
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
    }
    for (const m of Object.values(batches)) m.count = 0;
    const unit = (id, k) => a[256000 + 40 * id + k],
      state = (k) => w.wall_state(161, k);
    const firing = w.siege_state(160, 2),
      rolling = state(8);
    const x = unit(161, 0),
      z = unit(161, 1),
      height = walls[0].userData.H;
    const hq =
      mode === 12
        ? Math.min(2, (w.siege_ring(160) || (w.fort_state(0, 0) ? 1 : 3)) - 1) *
          6
        : 0;
    if (mode === 12 && focus !== hq && !follow) {
      focus = hq;
      aim(0, 2, walls[hq].position.z - 2, 39);
    }
    const ox = unit(160, 0),
      oz = unit(160, 1);
    if (follow) {
      const isGun = mode === 0 && !state(0);
      vec.set(
        isGun ? ox : x,
        isGun ? 1 : w.wall_height(16100) + 1,
        isGun ? oz : z,
      );
      vec.sub(controls.target);
      if (vec.lengthSq() > 0.001) invalidate();
      vec.multiplyScalar(0.14);
      controls.target.add(vec);
      camera.position.add(vec);
    }
    controls.update();
    camera.position.y = Math.max(1.05, camera.position.y);
    light.target.position.copy(controls.target);
    light.position.set(-34, 55, -32).add(controls.target);
    planeRoad();
    for (const [i, wall] of walls.entries()) {
      const f = data.fortifications[i],
        { x, z } = wall.position,
        { L, W, H, material, dx, dz } = wall.userData;
      const hp = w.fort_state(i, 0),
        open = w.fort_state(i, 2),
        damage = w.fort_state(i, 5);
      const timber = material === "timber",
        port = f.kind === "portcullis",
        bridge = f.kind === "drawbridge",
        gate = f.kind === "gate";
      const rnd = random(i + 2);
      if (prev[i] && hp !== prev[i].hp) prev[i].hit = t;
      if (!prev[i]) prev[i] = { hit: -120, lift: 0 };
      prev[i].hp = hp;
      prev[i].lift = clamp(
        prev[i].lift + ((open ? 1 : -1) * Math.max(0, t - lastTime)) / 24,
      );
      const elapsed = (t - prev[i].hit) / 30;
      wall.visible = !!(
        hp &&
        !open &&
        !timber &&
        !port &&
        !bridge &&
        material === "stone"
      );
      if (!hp) {
        for (let j = 0; j < 90; j++) {
          const along = (rnd() - 0.5) * L,
            bounce = (0.45 + rnd()) * clamp(1 - elapsed);
          part(
            "box",
            j % 2 ? 0x948975 : 0x6a6259,
            x + along * dx + (rnd() - 0.5) * 3,
            0.06 + rnd() * 0.35 + bounce * H,
            z + along * dz + (rnd() - 0.5) * 3,
            0.28 + rnd() * 0.7,
            0.24 + rnd() * 0.5,
            0.3 + rnd() * 0.5,
            rnd() + bounce,
            rnd(),
            rnd(),
          );
        }
      } else if (bridge) {
        const angle = ((1 - prev[i].lift) * PI) / 2;
        part(
          "wood",
          0xbd9161,
          x,
          0.11 + Math.sin(angle) * 3.5,
          z + Math.cos(angle) * 3.5,
          L,
          0.26,
          7,
          -angle,
        );
      } else if (port) {
        const lift = prev[i].lift * H;
        for (let k = -L / 2; k <= L / 2; k += 0.57)
          part("steel", iron, x + k, H / 2 + lift, z, 0.15, H, 0.15);
        for (let j = 0; j < H; j += 1.2)
          part("box", iron, x, lift + j + 0.42, z, L, 0.17, 0.22);
      } else if (!open) {
        if (!wall.visible) {
          const tone = timber
            ? 0xebbd83
            : {
                earth: 0x73593b,
                brick: 0x9c523c,
                iron: 0x555456,
                plaster: 0xe1d2b7,
              }[material];
          part(
            timber ? "wood" : "box",
            tone,
            x,
            H / 2,
            z,
            L,
            H,
            W,
            0,
            wall.rotation.y,
          );
        }
        if (gate || timber) {
          for (const offset of [0.17, 0.79])
            part("box", iron, x, offset * H, z - W / 2 - 0.02, L, 0.2, 0.1);
          for (let j = -L / 2; j <= L / 2; j += 1.2)
            part("wood", 0x906337, x + j, H / 2, z - W / 2, 0.12, H, 0.14);
          for (const side of [-1, 1])
            part(
              "wood",
              0xbb9665,
              x + (side * L) / 2,
              H * 0.5,
              z,
              0.55,
              H + 0.65,
              W + 0.4,
            );
        } else {
          const n = Math.min(80, Math.floor(L / 1.65));
          for (let j = 0; j < n; j++) {
            const u = L * ((j + 0.5) / n - 0.5);
            if (damage && rnd() < damage * 0.28) continue;
            part(
              "box",
              0xaca28f,
              x + dx * u + dz * (W * 0.5 - 0.22),
              H + 0.38,
              z + dz * u - dx * (W * 0.5 - 0.22),
              0.9,
              0.78,
              0.45,
              0,
              wall.rotation.y,
            );
          }
        }
        for (let j = 0; j < damage * 9; j++)
          part(
            "box",
            0x453e34,
            x + (rnd() - 0.5) * L,
            rnd() * H,
            z - W / 2 - 0.02,
            0.13,
            0.9,
            0.09,
            0,
            0,
            rnd() - 0.5,
          );
        const intensity = w.fort_state(i, 3);
        for (let j = 0; j < intensity * 0.7; j++) {
          const q = (t * 0.04 + rnd()) % 1;
          part(
            "cone",
            j % 2 ? 0xff7c18 : 0xffca43,
            x + (rnd() - 0.5) * L,
            H * q,
            z - W * 0.58,
            0.56,
            1 + 2 * Math.sin(q * PI),
            0.45,
          );
        }
      }
      if (elapsed < 1.3)
        for (let k = 0; k < 24; k++) {
          const s = 0.2 + rnd() * 0.45;
          part(
            "ball",
            0xb2a28a,
            x + (rnd() - 0.5) * elapsed * 6,
            H * 0.35 + elapsed * (2 + rnd() * 3),
            z - W * 0.6 - elapsed * rnd() * 2,
            s,
            s,
            s,
          );
        }
    }
    if (mode === 5 && state(0)) {
      const progress = clamp(w.fort_state(0, 4) / 360);
      part("box", 0x382819, x, 0.04, z, 3.8, 0.07, 1.3);
      for (const side of [-1, 1]) {
        part("wood", oak, x, 0.1, z + side * 0.68, 4, 0.17, 0.13);
        part(
          "ball",
          0x775135,
          x + side * 2.7,
          0.07,
          z,
          1.8,
          progress * 1.6 + 0.1,
          2.1,
        );
      }
    }
    if (mode === 1 && state(3)) {
      const tilt = (1 - clamp(state(4) / state(5))) * 1.3;
      const base = -2.2,
        top = base + 1.7 - height * Math.sin(tilt),
        high = height * Math.cos(tilt);
      for (const side of [-0.54, 0.54])
        beam(0x754622, side, 0, base, side, high + 0.6, top, 0.16);
      for (let j = 0; j <= height * 2.6; j++) {
        const v = j / (height * 2.6);
        beam(
          oak,
          -0.54,
          v * high,
          base + (top - base) * v,
          0.54,
          v * high,
          base + (top - base) * v,
          0.11,
        );
      }
    }
    if (mode === 2) {
      if (state(0)) engineStart = 1;
      if (!engineStart || state(3) || state(2))
        tower(
          rolling || !engineStart ? x : 0,
          rolling || !engineStart ? z : -3.6,
          height,
          state(4) / Math.max(1, state(5)),
          z / 0.56,
        );
    }
    if (mode === 0 || mode === 10 || mode === 12) {
      artillery(ox, oz, weapon, w.siege_state(160, 1));
      if (firing) {
        const q = 1 - firing / w.siege_state(160, 3),
          target = walls[w.siege_state(160, 5) - 1] || walls[0];
        const dst = target.position,
          distance = Math.hypot(dst.x - ox, dst.z - oz);
        const py =
          1.4 +
          (target.userData.H * 0.5 - 1.4) * q +
          4 * equipment.engines[weapon].arc * distance * q * (1 - q);
        part(
          "ball",
          weapon === "firepot" ? 0xff7124 : iron,
          ox + (dst.x - ox) * q,
          py,
          oz + (dst.z - oz) * q,
          0.51,
          0.51,
          0.51,
        );
      }
    }
    for (const id of [0, 160, 161]) {
      if (id === 160 && mode !== 10 && mode !== 12 && mode !== 0) continue;
      const moving = unit(id, 4) || (id === 161 && rolling);
      for (let j = 0; j < unit(id, 34); j++) {
        const i = id * 100 + j,
          o = i * 8;
        if (!a[o + 4] || a[o + 4] <= 0) continue;
        const y = w.wall_height(i);
        man(
          a[o],
          y,
          a[o + 1],
          id > 0,
          i,
          a[o + 6],
          y > 0 && y < height - 0.04 && w.wall_state(id, 2) === 0,
          moving,
          mode === 5 && w.wall_state(id, 0),
        );
      }
    }
    for (let i = 268800; i < a.length && a[i + 7] > 0; i += 8)
      beam(
        0x4a2d18,
        a[i],
        a[i + 1],
        a[i + 2],
        a[i],
        a[i + 1] + 0.045,
        a[i + 2] + 0.65,
        0.045,
      );
    for (const m of Object.values(batches)) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    renderer.render(scene, camera);
    lastTime = t;
    return true;
  }
  function planeRoad() {
    part("box", 0xa08c63, 0, 0.005, 0, 9, 0.01, 190);
    for (const dx of [-2, 2])
      part("box", 0x947d55, dx, 0.011, 0, 0.42, 0.009, 190);
    if (mode === 11) part("box", 0x3b727c, 0, 0.042, -9, 210, 0.08, 7);
  }
  return { reset, render, needsDraw };
}
