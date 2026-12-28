import { createLandscape } from "./landscape.js";
import { Nearest } from "../rigs/nearest.ts";
import { approach, Reactions, envelope } from "../locomotion.ts";
import { createFigures } from "./men-at-arms.js";
import * as T from "three";

import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { heightAt } from "./terrain.js";

export function createView(canvas, data, manual) {
  const { scene, camera, controls, field, ready, draw, bindKeys, renderer } =
    createLandscape(canvas, data, { antialias: false });
  ready.catch((error) =>
    console.error("Could not load terrain materials", error),
  );
  const height = (x, z) => heightAt(data, x, z);
  let tracking = false,
    watch = -1,
    followTick = -1;
  function home() {
    tracking = false;
    controls.target.set(0, 0, 0);
    camera.position.set(0, 438, 283);
    controls.update();
  }
  home();
  bindKeys({
    manual: () => {
      tracking = false;
      manual?.();
    },
  });
  const obj = new T.Object3D();
  function batch(geometry, color, n) {
    const mesh = new T.InstancedMesh(
      geometry,
      new T.MeshLambertMaterial({ color }),
      n,
    );
    mesh.count = 0;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  }
  function put(mesh, x, y, z, angle = 0, scale = 1) {
    obj.position.set(x, y, z);
    obj.rotation.set(0, angle, 0);
    obj.scale.setScalar(scale);
    obj.updateMatrix();
    mesh.setMatrixAt(mesh.count++, obj.matrix);
  }
  const box = (x, y, z, h, offset = 0) =>
    new T.BoxGeometry(x, y, z).translate(0, h, offset);
  const o = data.objective;
  if (o) {
    const points = [];
    for (let a = 0; a <= 128; a++) {
      const x = (o.y - 70 + o.radius * Math.cos((a * Math.PI) / 64)) * 2.5,
        z = (125 - o.x + o.radius * Math.sin((a * Math.PI) / 64)) * 1.1;
      points.push(new T.Vector3(x, height(x, z) + 0.4, z));
    }
    scene.add(
      new T.Line(
        new T.BufferGeometry().setFromPoints(points),
        new T.LineDashedMaterial({ color: 0xffe6a3, dashSize: 3, gapSize: 2 }),
      ).computeLineDistances(),
    );
  }
  function tint(geo, color) {
    const c = new T.Color(color),
      colors = [];
    for (let i = 0; i < geo.attributes.position.count; i++)
      colors.push(c.r, c.g, c.b);
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    return geo;
  }
  const figures = createFigures(scene);
  function detailed(color) {
    const limbs = [-1, 1].flatMap((sign) => [
      tint(box(0.2, 0.74, 0.27, 0.39).translate(sign * 0.15, 0, 0), "#3c3431"),
      tint(
        box(0.22, 0.2, 0.39, 0.11, -0.06).translate(sign * 0.15, 0, 0),
        "#262327",
      ),
      tint(box(0.18, 0.48, 0.21, 1.21).translate(sign * 0.34, 0, 0), color),
      tint(
        box(0.17, 0.18, 0.47, 1.04, -0.16).translate(sign * 0.34, 0, 0),
        "#64666a",
      ),
    ]);
    const mesh = batch(
      mergeGeometries([
        ...limbs,
        tint(box(0.54, 0.79, 0.38, 1.08), color),
        tint(box(0.58, 0.1, 0.4, 0.89), "#463329"),
        tint(box(0.33, 0.31, 0.33, 1.62), "#ac7953"),
        tint(
          new T.CylinderGeometry(0.13, 0.25, 0.23, 7).translate(0, 1.8, 0),
          "#515961",
        ),
        tint(box(0.42, 0.06, 0.42, 1.7), "#949a9f"),
      ]),
      "white",
      16000,
    );
    mesh.material.vertexColors = true;
    return mesh;
  }
  const closeUnits = ["#268ac8", "#d3442f", "#f0c951"].map(detailed);
  const units = ["#3195d1", "#c44732", "#ffe595"].map((c) => {
    const mesh = batch(
      mergeGeometries([
        tint(box(0.46, 0.79, 0.37, 0.45), "#40362c"),
        tint(box(0.66, 0.7, 0.41, 1.15), c),
        tint(box(0.38, 0.4, 0.4, 1.68), "#818b94"),
      ]),
      "white",
      16000,
    );
    mesh.material.vertexColors = true;
    return mesh;
  });
  const horses = batch(
    mergeGeometries([
      box(0.9, 1.12, 1.86, 0.97),
      box(0.5, 0.85, 0.53, 1.66, -0.76),
    ]),
    "#633c28",
    32000,
  );
  const arrows = batch(
    mergeGeometries([
      box(0.031, 0.031, 0.89, 0),
      box(0.074, 0.042, 0.127, 0, 0.381),
    ]),
    "#edd6a3",
    16384,
  );
  const gear = batch(box(0.08, 0.08, 2.6, 0, -0.8), "#d0c8aa", 32000);
  const bows = batch(
    new T.TorusGeometry(0.68, 0.048, 3, 7, Math.PI)
      .rotateZ(Math.PI / 2)
      .rotateY(-Math.PI / 2),
    "#774726",
    32000,
  );
  const batches = [...units, ...closeUnits, horses, arrows, gear, bows];
  let updating = false,
    latest,
    wasNear = false;
  controls.addEventListener("change", () => {
    const near = camera.position.distanceTo(controls.target) < 175;
    if (updating) return;
    if (
      latest &&
      (near ||
        near !== wasNear ||
        Math.abs(lastDistance - camera.position.distanceTo(controls.target)) >
          2)
    )
      update(...latest);
    else draw();
  });
  const frustum = new T.Frustum(),
    clip = new T.Matrix4(),
    bounds = new T.Sphere(new T.Vector3(), 4.4);
  const lastX = new Float32Array(32000),
    lastZ = new Float32Array(32000),
    stride = new Float32Array(32000),
    motion = new Float32Array(32000);
  for (let i = 0; i < 32000; i++) stride[i] = (i * 2.39996) % 6.283;
  const reactions = new Reactions(),
    health = new Float32Array(32000),
    hurt = new Float32Array(32000).fill(-1000),
    death = new Float32Array(32000).fill(-1000);
  let lastTick = -1,
    lastDistance = 0;
  // Follow an actual soldier. Prefer melee, then a volley, then an advancing rank.
  function follow(soldiers, formations, tick) {
    if (watch < 0 || soldiers[watch + 4] <= 0 || tick - followTick >= 150) {
      watch = -1;
      let best = -Infinity;
      for (let i = 0; i < soldiers.length; i += 8) {
        if (soldiers[i + 4] <= 0 || soldiers[i + 7]) continue;
        const id = soldiers[i + 3],
          state = formations[id * 40 + 10];
        const score =
          (tick < 120 && soldiers[i + 5] % 11 === 1 ? 8 : 0) +
          (state === 2 ? 10 : soldiers[i + 6] > 0 ? 6 : state === 1 ? 4 : 0) +
          (id >= 160 && state === 2 && soldiers[i + 6] > 0 ? 1 : 0) -
          Math.abs(soldiers[i]) / 220 -
          Math.abs(soldiers[i + 1] - 50) / 370;
        if (score > best) {
          best = score;
          watch = i;
        }
      }
      followTick = tick;
    }
    if (watch < 0) return;
    const x = soldiers[watch],
      z = soldiers[watch + 1],
      y = height(x, z) + 1;
    const dx = x - controls.target.x,
      dy = y - controls.target.y,
      dz = z - controls.target.z;
    const factor = dx * dx + dz * dz > 100 ? 1 : 0.24;
    camera.position.x += dx * factor;
    camera.position.y += dy * factor;
    camera.position.z += dz * factor;
    controls.target.x += dx * factor;
    controls.target.y += dy * factor;
    controls.target.z += dz * factor;
    controls.update();
  }
  // Only the close-up needs individual facing. The core sends a formation
  // heading, so look for a nearby opponent instead of turning the entire rank.
  const heads = new Int32Array(20 * 20),
    next = new Int32Array(32000);
  const facing = new Float32Array(32000),
    facingTick = new Float32Array(32000).fill(-100);
  const bin = (x, z) =>
    Math.floor((x - controls.target.x) / 3 + 10) +
    20 * Math.floor((z - controls.target.z) / 3 + 10);
  // Retain full animation for the nearest figures. Reduce intermediate
  // mesh density and fill rate before cutting back on the foreground.
  const levels = [
    [10, 8, 24, 576],
    [16, 10, 30, 672],
    [24, 12, 38, 800],
    [36, 15, 48, 928],
    [64, 22, 65, 1120],
  ];
  let level = 2,
    slow = 0,
    fast = 0,
    lastDraw = 0;
  // Leave CPU and memory bandwidth for the worker. Use hysteresis so
  // a single long tick cannot change detail on every frame.
  let stepCost = 0, cap = levels.length - 1;
  function simulationCost(ms) {
    if (!(ms > 0)) return;
    stepCost += (Math.min(ms, 60) - stepCost) * 0.1;
    if (stepCost > 29) cap = 2;
    else if (stepCost < 23) cap = levels.length - 1;
  }
  function budget(now) {
    level = Math.min(level, cap);
    const dt = now - lastDraw;
    lastDraw = now;
    if (dt > 0 && dt < 800) {
      slow = dt > 28 ? slow + 1 : Math.max(0, slow - 1);
      fast = dt < 21 ? fast + 1 : 0;
      if (slow >= 3 && level > 0) {
        level--;
        slow = fast = 0;
      }
      if (fast >= 90 && level < cap) {
        level++;
        fast = slow = 0;
      }
    }
    const size = levels[level][3];
    if (canvas.width !== size) renderer.setSize(size, size, false);
  }
  const close = new Nearest(64),
    nearRig = new Uint8Array(32000);
  function opponents(s) {
    close.reset(levels[level][0]);
    heads.fill(-1);
    for (let i = 0; i < s.length; i += 8) {
      if (
        s[i + 4] <= 0 ||
        Math.abs(s[i] - controls.target.x) > 26 ||
        Math.abs(s[i + 1] - controls.target.z) > 26
      )
        continue;
      const k = bin(s[i], s[i + 1]);
      if (lastDistance < 19) {
        bounds.radius = 1.1;
        bounds.center.set(s[i], height(s[i], s[i + 1]) + 1, s[i + 1]);
        if (frustum.intersectsSphere(bounds)) {
          const d = bounds.center.distanceToSquared(camera.position);
          if (d < 18 ** 2) close.add(i / 8, d * (nearRig[i / 8] ? 0.82 : 1));
        }
      }
      next[i / 8] = heads[k];
      heads[k] = i;
    }
    nearRig.fill(0);
    for (let n = 0; n < close.count; n++) nearRig[close.ids[n]] = 1;
  }
  function duelist(s, i, tick) {
    const j = i / 8;
    if (facingTick[j] === tick) return facing[j];
    const x = s[i],
      z = s[i + 1],
      k = bin(x, z);
    let angle = s[i + 2],
      dist = 2.85 ** 2;
    for (let row = -20; row <= 20; row += 20)
      for (let n = k + row - 1; n <= k + row + 1; n++) {
        for (let t = heads[n]; t >= 0; t = next[t / 8]) {
          if (s[i + 3] < 160 === s[t + 3] < 160) continue;
          const dx = x - s[t],
            dz = z - s[t + 1],
            d = dx * dx + dz * dz;
          if (d < dist) {
            dist = d;
            angle = Math.atan2(dx, dz);
          }
        }
      }
    const dt = tick - facingTick[j],
      delta = angle - facing[j];
    facing[j] =
      dt > 8 || dt < 0
        ? angle
        : facing[j] +
          Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 0.35);
    facingTick[j] = tick;
    return facing[j];
  }
  function update(
    soldiers,
    selected,
    shots,
    tick = 0,
    formations,
    meleeModes = [],
  ) {
    latest = [soldiers, selected, shots, tick, formations, meleeModes];
    updating = true;
    if (tracking && formations) follow(soldiers, formations, tick);
    lastDistance = camera.position.distanceTo(controls.target);
    figures.reset();
    if (tick < lastTick) {
      health.fill(0);
      hurt.fill(-1000);
      death.fill(-1000);
      motion.fill(0);
      facingTick.fill(-100);
      for (let j = 0; j < stride.length; j++) stride[j] = (j * 2.39996) % 6.283;
      reactions.reset();
      lastTick = -1;
    }
    if (tick !== lastTick) {
      if (shots && lastDistance < 83)
        reactions.incoming(shots, 0, tick, height);
      for (let j = 0; j < health.length; j++) {
        const i = j * 8,
          hp = soldiers[i + 4];
        if (hp < 0) {
          health[j] = 0;
          death[j] = hurt[j] = -1000;
          continue;
        }
        if (health[j] > hp && !soldiers[i + 7]) {
          hurt[j] = tick;
          if (hp <= 0) {
            death[j] = tick;
            reactions.mark(soldiers[i], soldiers[i + 1], tick, 1);
          }
        }
        health[j] = hp;
      }
    }

    wasNear = camera.position.distanceTo(controls.target) < 175;
    for (const m of batches) m.count = 0;
    const detail = camera.position.distanceTo(controls.target) < 175;
    scene.fog.near = Math.max(20, lastDistance * 1.03);
    scene.fog.far = Math.max(166, lastDistance * 1.55 + 150);

    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    if (tick !== lastTick) budget(performance.now());
    if (lastDistance < 83) opponents(soldiers);
    let front = 0,
      back = 0,
      engaged = 0;
    const radius = levels[level][1] ** 2;
    const motionBlend = approach(0, 1, tick - lastTick);
    const farSquared = (scene.fog.far + 5) ** 2;
    for (let i = 0; i < soldiers.length; i += 8) {
      if (soldiers[i + 4] < 0) continue;
      const fallen = soldiers[i + 4] === 0;
      if (fallen && (lastDistance >= 83 || tick - death[i / 8] > 105)) continue;
      const x = soldiers[i],
        z = soldiers[i + 1],
        a = soldiers[i + 2],
        id = soldiers[i + 3],
        kind = soldiers[i + 5] % 11,
        mounted = kind === 1;
      if (
        detail &&
        (x - camera.position.x) ** 2 + (z - camera.position.z) ** 2 > farSquared
      )
        continue;
      const y = height(x, z);
      const j = i / 8;
      if (fallen) {
        bounds.radius = 2.6;
        bounds.center.set(x, y + 1, z);
        if (!frustum.intersectsSphere(bounds)) continue;
        if (
          (x - controls.target.x) ** 2 + (z - controls.target.z) ** 2 <
          22 ** 2
        )
          figures.collapse(
            x,
            y,
            z,
            a,
            j,
            kind,
            tick - death[j],
            id < 160 ? 0 : 1,
          );
        continue;
      }
      if (tick !== lastTick) {
        const dx = x - lastX[j],
          dz = z - lastZ[j],
          d2 = dx * dx + dz * dz;
        if (lastTick >= 0 && d2 < 16) {
          const d = Math.sqrt(d2);
          stride[j] = (stride[j] + d * (mounted ? 2.45 : 4.08)) % 6.283185;
          motion[j] +=
            motionBlend *
            (Math.min(1, (d * 22) / (tick - lastTick)) - motion[j]);
        }
        lastX[j] = x;
        lastZ[j] = z;
      }
      if (detail) {
        bounds.radius = mounted ? 4.4 : 2.55;
        bounds.center.set(x, y + 1, z);
        if (!frustum.intersectsSphere(bounds)) continue;
      }
      const range2 =
        (x - controls.target.x) ** 2 + (z - controls.target.z) ** 2;
      if (range2 < 22 ** 2) {
        if (id < 160) front++;
        else back++;
        if (formations?.[id * 40 + 10] === 2) engaged++;
      }
      if (
        lastDistance < 83 &&
        (nearRig[j] || range2 < radius) &&
        figures.add(
          x,
          y,
          z,
          mounted || soldiers[i + 7] ? a : duelist(soldiers, i, tick),
          id < 160 ? 0 : 1,
          kind,
          stride[j],
          motion[j],
          soldiers[i + 6],
          !!meleeModes[id] || formations?.[id * 40 + 10] === 2,
          selected.has(id),
          soldiers[i + 5],
          j,
          tick,
          !!formations?.[id * 40 + 16] || formations?.[id * 40 + 10] === 6,
          reactions.response(x, z, tick, Math.sin(j * 73.11)),
          envelope((tick - hurt[j]) / 10, 0.26),
          formations?.[id * 40 + 8] ?? 0,
          nearRig[j],
        )
      )
        continue;
      if (mounted) put(horses, x, y, z, a);
      const base = y + (mounted ? 1.18 : 0);
      const near = detail && range2 < levels[level][2] ** 2;
      put(
        (near ? closeUnits : units)[selected.has(id) ? 2 : id < 160 ? 0 : 1],
        x,
        base + (near ? 0.055 * Math.abs(Math.sin(stride[j])) * motion[j] : 0),
        z,
        a,
      );
      if (near)
        put(
          kind === 2 && !meleeModes[id] ? bows : gear,
          x + 0.35 * Math.cos(a),
          base + 1.12,
          z - 0.35 * Math.sin(a),
          a + soldiers[i + 6] * 0.7,
          kind === 7 || meleeModes[id] ? 0.56 : 1,
        );
    }
    if (shots)
      for (let k = 0; k < shots.length && shots[k + 7]; k += 8) {
        if (detail) {
          bounds.radius = 1;
          bounds.center.set(shots[k], shots[k + 1], shots[k + 2]);
          if (!frustum.intersectsSphere(bounds)) continue;
        }
        const source = shots[k + 4] * 40,
          yaw = formations?.[source + 2] ?? 0;
        const pitch = Math.atan2(
          14 * ((shots[k + 6] - 0.25) * 0.5 - shots[k + 5]),
          48,
        );
        obj.position.set(shots[k], shots[k + 1], shots[k + 2]);
        obj.rotation.set(pitch, yaw, 0, "YXZ");
        obj.scale.setScalar(1);
        obj.updateMatrix();
        arrows.setMatrixAt(arrows.count++, obj.matrix);
      }
    figures.finish();
    for (const m of batches) {
      m.visible = m.count > 0;
      if (m.visible) {
        m.instanceMatrix.clearUpdateRanges();
        m.instanceMatrix.addUpdateRange(0, m.count * 16);
        m.instanceMatrix.needsUpdate = true;
      }
    }
    if (canvas.hasAttribute("data-profile")) {
      canvas.dataset.stats = [
        tick,
        lastDistance,
        level,
        front,
        back,
        engaged,
        close.count,
      ].join(",");
    }
    lastTick = tick;
    updating = false;
    draw();
  }
  const ray = new T.Raycaster();
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - r.left) * 2) / r.width - 1,
        1 - ((e.clientY - r.top) * 2) / r.height,
      ),
      camera,
    );
    return ray.intersectObject(field, false)[0]?.point;
  }
  draw();
  return {
    update,
    simulationCost,
    busy: () => cap < levels.length - 1,
    pick,
    home,
    track(enabled) {
      tracking = enabled;
      watch = -1;
      if (enabled && latest) {
        camera.position.copy(controls.target).add(new T.Vector3(5, 2.4, 6));
        update(...latest);
      }
    },
    focus(x, z, angle = 0) {
      tracking = false;
      const y = height(x, z);
      controls.target.set(x, y + 1, z);
      camera.position.set(
        x - 7 * Math.sin(angle - 0.56),
        y + 3.45,
        z - 7 * Math.cos(angle - 0.56),
      );
      controls.update();
    },
  };
}
