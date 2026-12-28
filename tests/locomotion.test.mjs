// node --experimental-strip-types --test tests/locomotion.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { Step, approach, envelope, Reactions } from "../packages/locomotion.ts";

test("feet stay planted through support and pass smoothly through the stride boundary", () => {
  const foot = new Step();
  for (const rate of [4.08, 4.15, 1.98, 2.45])
    for (const support of [0.25, 0.41, 0.55, 0.57]) {
      const z = foot.sample(0, rate, support, 0.24).z;
      for (let j = 0; j <= 100; j++) {
        const angle = (2 * Math.PI * support * j) / 100;
        foot.sample(angle, rate, support, 0.24);
        assert.ok(Math.abs(foot.z - angle / rate - z) < 1e-8);
        assert.ok(foot.lift < 1e-8);
      }
      assert.ok(Math.abs(foot.sample(-1e-6, rate, support, 0.24).z - z) < 1e-5);
      assert.ok(
        Math.abs(
          foot.sample(Math.PI * (1 + support), rate, support, 0.24).lift - 0.24,
        ) < 1e-8,
      );
    }
});

test("gallop has four distinct contacts and suspension, walk stays grounded", () => {
  const foot = new Step();
  for (const running of [true, false]) {
    const beats = new Set();
    let suspended = false;
    for (let n = 0; n < 100; n++) {
      let contacts = 0;
      for (const s of [-1, 1])
        for (const e of [-1, 1]) {
          const phase = (n * 2 * Math.PI) / 100;
          const airborne =
            foot.hoof(phase - 0.01, s, e, running, 2.45).lift > 1e-9;
          if (foot.hoof(phase + 0.01, s, e, running, 2.45).lift < 1e-9) {
            contacts++;
            if (airborne) beats.add(n);
          }
        }
      if (!contacts) suspended = true;
    }
    assert.equal(beats.size, 4);
    assert.equal(suspended, running);
  }
});

test("blends hold on pause and are independent of frame rate", () => {
  assert.equal(approach(0.4, 1, 0), 0.4);
  assert.ok(
    Math.abs(approach(0, 1, 1) - approach(approach(0, 1, 0.5), 1, 0.5)) < 1e-8,
  );
  assert.equal(envelope(0, 0.27), 0);
  assert.equal(envelope(0.27, 0.27), 1);
  assert.equal(envelope(1, 0.27), 0);
});

test("only low incoming projectiles and nearby falls trigger local reactions", () => {
  const r = new Reactions();
  const p = Float32Array.of(1, 8, 1, 2, 0, 0.7, 1, 1);
  r.incoming(p, 0, 1, () => 0);
  assert.equal(r.response(1, 1, 6, 0), 0);
  p[1] = 1;
  p[5] = 0.1;
  r.incoming(p, 0, 8, () => 0);
  assert.equal(r.response(1, 1, 13, 0), 0);
  p[5] = 0.8;
  r.incoming(p, 0, 16, () => 0);
  const alarm = r.response(1, 1, 21, 0);
  assert.ok(alarm > 0);
  assert.equal(r.response(12, 1, 21, 0), 0);
  assert.notEqual(alarm, r.response(1, 1, 21, 0.7));
  r.mark(1, 1, 20, 1);
  assert.ok(r.response(1, 1, 25, 0) > alarm);
  assert.equal(r.response(1, 1, 40, 0), 0);
  r.reset();
  assert.equal(r.response(1, 1, 25, 0), 0);
});
