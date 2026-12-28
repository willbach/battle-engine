import test from "node:test";
import assert from "node:assert/strict";
import {
  BoxGeometry,
  PlaneGeometry,
  PerspectiveCamera,
  Vector3,
  Matrix4,
  InstancedMesh,
  EventDispatcher,
} from "three";
import {
  terrainFloor,
  constrainCamera,
} from "../packages/browser/navigation.js";
function setup() {
  const g = new PlaneGeometry(320, 320, 80, 80).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++)
    p.setY(i, Math.max(0, 40 - Math.abs(p.getX(i) - 80)));
  const floor = terrainFloor(g);
  const camera = new PerspectiveCamera();
  const controls = Object.assign(new EventDispatcher(), {
    minDistance: 4,
    maxDistance: 620,
    target: new Vector3(0, 1, 0),
  });
  const enforce = constrainCamera(camera, controls, floor);
  return { floor, camera, controls, enforce };
}
test("uses triangle height instead of averaging across an elevated corner", () => {
  const g = new PlaneGeometry(4, 4).rotateX(-Math.PI / 2);
  g.attributes.position.setY(1, 20);
  const floor = terrainFloor(g);
  assert.equal(floor.at(0, 0), 10);
  assert.equal(floor.at(2, -2), 20);
});
test("horizontal movement climbs then descends, even at the boundary", () => {
  const { camera, controls, enforce } = setup();
  camera.position.set(0, 3, 10);
  enforce();
  for (const x of [50, 70, 80, 110, 130, 220, -220]) {
    controls.target.x = x;
    camera.position.x = x;
    enforce();
    assert.equal(controls.target.y, Math.max(0, 40 - Math.abs(x - 80)) + 1);
    assert.ok(Math.abs(controls.target.x) <= 160);
    assert.ok(camera.position.y >= controls.target.y + 1.99);
  }
});
test("a ridge between the eye and target cannot cover the target", () => {
  const { camera, controls, enforce } = setup();
  camera.position.set(145, 4, 0);
  enforce();
  assert.ok(camera.position.y > 40);
  assert.ok(
    Math.abs(camera.position.distanceTo(controls.target) - Math.hypot(145, 3)) <
      1e-6,
  );
});
test("panning past a ridge restores tilt without changing zoom", () => {
  const { camera, controls, enforce } = setup();
  camera.position.set(20, 3, 0);
  enforce();
  for (const x of [50, 110]) {
    camera.position.x += x - controls.target.x;
    controls.target.x = x;
    enforce();
    if (x === 50) assert.ok(camera.position.y > 20);
  }
  assert.ok(Math.abs(camera.position.y - 13) < 1e-5);
});
test("transformed rocks raise the floor and clamp a buried camera", () => {
  const { floor, camera, controls, enforce } = setup();
  const rocks = new InstancedMesh(
    new BoxGeometry(5, 6, 5).toNonIndexed(),
    undefined,
    1,
  );
  rocks.setMatrixAt(0, new Matrix4().makeTranslation(15, 3, 5));
  floor.addRocks(rocks);
  assert.equal(floor.at(15, 5), 6);
  controls.target.set(15, -3, 5);
  camera.position.set(15, -2, 9);
  enforce();
  assert.ok(controls.target.y > 6);
});
test("repeated downward tilts never put the camera inside a slope", () => {
  const { camera, controls, floor, enforce } = setup();
  for (let i = 0; i < 360; i++) {
    const a = (i * Math.PI) / 180;
    controls.target.set(68, 29, 30);
    camera.position.set(68 + 12 * Math.cos(a), 29.01, 30 + 12 * Math.sin(a));
    enforce();
    const { x, y, z } = camera.position;
    assert.ok(y >= floor.at(x, z) + 1.55);
  }
});
