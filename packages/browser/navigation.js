import { Vector3, Spherical, MathUtils, Matrix4 } from "three";

const { clamp } = MathUtils;
// Index the actual rendered triangles, including the ring of mountains around
// the map. Bilinear elevation samples can be below the two rendered faces.
export function terrainFloor(geometry) {
  const tiles = new Map();
  function add(mesh, matrix) {
    const pos = matrix
        ? mesh.attributes.position.clone().applyMatrix4(matrix)
        : mesh.attributes.position,
      indices = mesh.index?.array;
    for (let i = 0; i < (indices?.length ?? pos.count); i += 3) {
      const a = indices?.[i] ?? i,
        b = indices?.[i + 1] ?? i + 1,
        c = indices?.[i + 2] ?? i + 2;
      const x = pos.getX(a),
        z = pos.getZ(a),
        y = pos.getY(a);
      const bx = pos.getX(b) - x,
        bz = pos.getZ(b) - z,
        cx = pos.getX(c) - x,
        cz = pos.getZ(c) - z;
      const det = bx * cz - bz * cx;
      if (!det) continue;
      const tri = [
        x,
        z,
        y,
        cz / det,
        -cx / det,
        -bz / det,
        bx / det,
        pos.getY(b) - y,
        pos.getY(c) - y,
      ];
      const x1 = Math.floor((x + Math.max(0, bx, cx)) / 8),
        z1 = Math.floor((z + Math.max(0, bz, cz)) / 8);
      for (let j = Math.floor((z + Math.min(0, bz, cz)) / 8); j <= z1; j++)
        for (let k = Math.floor((x + Math.min(0, bx, cx)) / 8); k <= x1; k++) {
          const key = j * 256 + k;
          if (!tiles.has(key)) tiles.set(key, []);
          tiles.get(key).push(tri);
        }
    }
  }
  add(geometry);
  function at(x, z) {
    const tris = tiles.get(Math.floor(z / 8) * 256 + Math.floor(x / 8));
    let floor = -Infinity;
    if (tris)
      for (const t of tris) {
        const dx = x - t[0],
          dz = z - t[1],
          u = t[3] * dx + t[4] * dz,
          v = t[5] * dx + t[6] * dz;
        if (u >= -1e-6 && v >= -1e-6 && u + v <= 1.000001)
          floor = Math.max(floor, t[2] + t[7] * u + t[8] * v);
      }
    return floor;
  }
  function addRocks(mesh) {
    const m = new Matrix4(),
      scale = new Vector3();
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m);
      // Ignore pebbles well below eye clearance.
      if (scale.setFromMatrixScale(m).length() > 0.9) add(mesh.geometry, m);
    }
  }
  return { add, at, addRocks };
}

export function constrainCamera(camera, controls, floor) {
  controls.screenSpacePanning = false;
  const last = new Vector3(Infinity, 0, 0),
    offset = new Vector3(),
    s = new Spherical();
  let clearance = 0,
    requestedTilt = 0,
    previousTilt = 0;
  function constrain() {
    const target = controls.target,
      eye = camera.position;
    offset.subVectors(eye, target);
    // A planar drag and a keyboard pan both preserve the target's Y. Carry
    // its elevation above the ground through ascents and descents.
    const pan =
      Math.abs(last.y - target.y) < 1e-7 &&
      (last.x !== target.x || last.z !== target.z);
    target.x = clamp(target.x, -160, 160);
    target.z = clamp(target.z, -160, 160);
    const surface = floor.at(target.x, target.z);
    if (pan && Number.isFinite(last.x)) target.y = surface + clearance;
    target.y = Math.max(target.y, surface + 0.45);
    clearance = target.y - surface;
    last.copy(target);
    s.setFromVector3(offset);
    s.radius = clamp(s.radius, controls.minDistance, controls.maxDistance);
    // Return to the chosen tilt after crossing a crest.
    if (pan && Math.abs(s.phi - previousTilt) < 1e-6) s.phi = requestedTilt;
    else requestedTilt = s.phi;
    // Lift by pitching around the target, keeping zoom distance fixed. Check
    // the centre sight line as well so a ridge cannot hide the navigation point.
    const valid = () => {
      offset.setFromSpherical(s);
      const x = target.x + offset.x,
        z = target.z + offset.z;
      if (
        Math.max(Math.abs(x), Math.abs(z)) > 600 ||
        target.y + offset.y < floor.at(x, z) + 1.55
      )
        return false;
      const steps = Math.ceil(Math.hypot(offset.x, offset.z) / 2);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        if (
          target.y + offset.y * t <
          floor.at(target.x + t * offset.x, target.z + t * offset.z) + 0.16
        )
          return false;
      }
      return true;
    };
    if (!valid()) {
      let high = s.phi,
        low = 0;
      for (let i = 0; i < 10; i++) {
        s.phi = (high + low) * 0.5;
        if (valid()) low = s.phi;
        else high = s.phi;
      }
      s.phi = low;
      offset.setFromSpherical(s);
    }
    previousTilt = s.phi;
    eye.copy(target).add(offset);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }
  controls.addEventListener("change", constrain);
  return constrain;
}

const keys = new Set([
  "KeyW",
  "KeyS",
  "KeyA",
  "KeyD",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "KeyQ",
  "KeyE",
  "KeyR",
  "KeyF",
  "Equal",
  "Minus",
  "NumpadAdd",
  "NumpadSubtract",
  "KeyZ",
  "KeyX",
]);
export function keyboardNavigation(
  canvas,
  camera,
  controls,
  { preset, help, hide, manual } = {},
) {
  const down = new Set(),
    offset = new Vector3(),
    s = new Spherical();
  let frame = 0,
    last = 0,
    boost = false;
  const blocked = (e) =>
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    e.isComposing ||
    document.querySelector("dialog[open]") ||
    e.target.closest?.("input,textarea,select,[contenteditable=true]");
  function stop() {
    down.clear();
    cancelAnimationFrame(frame);
    frame = 0;
    boost = false;
  }
  function tick(now) {
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    const axis = (...codes) => Number(codes.some((c) => down.has(c)));
    const forward = axis("KeyW", "ArrowUp") - axis("KeyS", "ArrowDown");
    const right = axis("KeyD", "ArrowRight") - axis("KeyA", "ArrowLeft");
    const turn = axis("KeyQ") - axis("KeyE"),
      tilt = axis("KeyF") - axis("KeyR");
    const zoom =
      axis("Minus", "NumpadSubtract", "KeyX") -
      axis("Equal", "NumpadAdd", "KeyZ");
    s.setFromVector3(offset.subVectors(camera.position, controls.target));
    s.theta += turn * dt * 1.35;
    s.phi = clamp(s.phi + tilt * dt, 0.045, controls.maxPolarAngle);
    s.radius = clamp(
      s.radius * Math.exp(zoom * dt * 1.45),
      controls.minDistance,
      controls.maxDistance,
    );
    const speed =
      (clamp(s.radius * 0.68, 4, 125) * dt * (boost ? 2.5 : 1)) /
      Math.max(1, Math.hypot(forward, right));
    const sin = Math.sin(s.theta),
      cos = Math.cos(s.theta);
    controls.target.x += (right * cos - forward * sin) * speed;
    controls.target.z -= (forward * cos + right * sin) * speed;
    camera.position.copy(controls.target).add(offset.setFromSpherical(s));
    controls.update();
    frame = requestAnimationFrame(tick);
  }
  canvas.tabIndex = 0;
  canvas.addEventListener("pointerdown", () =>
    canvas.focus({ preventScroll: true }),
  );
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) {
      stop();
      return;
    }
    if (blocked(e) || e.defaultPrevented) return;
    boost = e.shiftKey;
    const view = {
      Digit1: "near",
      Digit2: "hill",
      Digit3: "map",
      Home: "hill",
    }[e.code];
    const action =
      view && preset
        ? () => preset(view)
        : e.key === "?"
          ? help
          : e.code === "KeyH"
            ? hide
            : null;
    if (action) {
      e.preventDefault();
      stop();
      if (!e.repeat) action();
      return;
    }
    if (!keys.has(e.code)) return;
    e.preventDefault();
    if (e.repeat) return;
    down.add(e.code);
    if (!frame) {
      manual?.();
      last = performance.now() - 1000 / 60;
      tick(performance.now());
    }
  });
  window.addEventListener("keyup", (e) => {
    boost = e.shiftKey;
    down.delete(e.code);
    if (!down.size) stop();
  });
  window.addEventListener("blur", stop);
  window.addEventListener("pointerdown", stop, true);
  document.addEventListener("visibilitychange", stop);
  document.addEventListener("focusin", (e) => {
    if (e.target !== canvas) stop();
  });
}
