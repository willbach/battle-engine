// Run with node scripts/combat-camera.mjs <output-directory> [scenario ...].
// Vite injects this probe only in the temporary production build.
import { build, preview } from "vite";
import { chromium } from "playwright";
import { mkdir, writeFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
const out = resolve(process.argv[2] || "reports/combat-camera");
await mkdir(out, { recursive: true });
const dist = await mkdtemp(join(tmpdir(), "fieldwork-combat-"));
const scenarios = {
  mixed: [0, 6, 7, 8, 9, 0, 6, 7, 2, 3],
  steel: [7, 8, 9, 7, 0],
  archers: [2, 10],
  volley: [2, 3, 7, 6, 10, 0],
};
const chosen = process.argv.slice(3);
const sampleMs = Number(process.env.BATTLE_SAMPLE_MS ?? 12000);
if (!Number.isFinite(sampleMs) || sampleMs < 1000)
  throw Error("Invalid sample duration");
const hook = `
const audit = (window.combatAudit = {
  rows: [],
  start: 0,
  last: -100,
  active: 0,
  x: 0,
  z: 0,
});
function trackFight(s) {
  if (s[META_OFFSET] !== 1 || tick - audit.last < 12) return;
  audit.last = tick;
  let best = Infinity,
    chosen = -1,
    active = 0;
  for (let i = 0; i < SOLDIERS; i++) {
    const b = i * 8,
      u = UNIT_OFFSET + Math.floor(i / PER_UNIT) * UNIT_STRIDE;
    if (
      s[b + 4] <= 0 ||
      !s[b + 6] ||
      (audit.archery ? s[b+6]<=0 : s[u + 10] !== 2) ||
      (i >= SOLDIERS / 2 && !s[u + 23])
    )
      continue;
    active++;
    const d = (s[b] - audit.x) ** 2 + (s[b + 1] - audit.z) ** 2;
    if (d < best) {
      best = d;
      chosen = b;
    }
  }
  audit.active = active;
  if (chosen < 0 || (!audit.start && active < 60)) return;
  if (!audit.start || best > 16) {
    audit.x = s[chosen];
    audit.z = s[chosen + 1];
    controls.target.set(audit.x, height(audit.x, audit.z) + 1, audit.z);
    camera.position.copy(controls.target).add(new THREE.Vector3(5, 7, 8));
    controls.update();
  }
  if (!audit.start) audit.start = tick;
}
`;
const plugin = {
  name: "combat-audit",
  enforce: "pre",
  transform(code, id) {
    if (!id.endsWith("/apps/web/src/main.ts")) return;
    function inject(at, text) {
      if (!code.includes(at)) throw Error(at);
      code = code.replace(at, text + at);
    }
    inject("let lastFrame =", hook);
    inject(
      "      const alpha = speed",
      "trackFight(current);const prep=performance.now();",
    );
    inject(
      "      battleLayer.update(",
      "audit.body=performance.now()-prep;const kit=performance.now();",
    );
    inject("      updateMarkers();", "audit.kit=performance.now()-kit;");
    inject("    renderer.info.reset();", "const gpu=performance.now();");
    inject(
      "    if (current && previous && renderer.info.render.drawCalls",
      `
if (current && audit.start) {
  const end = performance.now();
  let engaged = 0;
  for (let j = 0; j < closeView.nearby; j++) {
    const i = closeView.nearest.ids[j];
    if (
      current[i * 8 + 4] > 0 &&
      current[i * 8 + 6] &&
      (audit.archery ? current[i*8+6]>0 : current[UNIT_OFFSET + Math.floor(i / PER_UNIT) * UNIT_STRIDE + 10] === 2)
    )
      engaged++;
  }
  audit.rows.push({
    time: now,
    tick,
    ms: rawFrameMs,
    step: simMs,
    body: audit.body,
    kit: audit.kit,
    rest: gpu - now - audit.body - audit.kit,
    submit: end - gpu,
    active: audit.active,
    engaged,
    detail: closeView.nearby,
    shots: current[META_OFFSET + 2],
    alive: current[META_OFFSET + 3] + current[META_OFFSET + 4],
    dropped,
    calls: renderer.info.render.drawCalls,
    quality: features.quality,
    reduced: features.reduced,
  });
}
`,
    );
    return code;
  },
};
await build({ plugins: [plugin], logLevel: "error", build: { outDir: dist } });
const server = await preview({
  build: { outDir: dist },
  preview: { host: "127.0.0.1", port: 5197, strictPort: false },
});
const browser = await chromium.launch({
  channel: process.env.BATTLE_CHANNEL || "chrome",
  args: ["--enable-unsafe-webgpu"],
});
try {
  for (const name of chosen.length ? chosen : Object.keys(scenarios)) {
    if (!Object.hasOwn(scenarios, name)) throw Error("Unknown battle " + name);
    const p = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
    });
    const errors = [];
    p.on("pageerror", (e) => {
      console.log(e.message);
      errors.push(e.message);
    });
    p.on("console", (m) => {
      if (/Shader Error|INVALID_OPERATION|batch exhausted/.test(m.text()))
        errors.push(m.text());
    });
    await p.goto(server.resolvedUrls.local[0] + "?size=25000");
    await p.locator("#loading").waitFor({ state: "hidden", timeout: 45000 });
    await p.evaluate((roster) => {
      document.querySelectorAll("[data-roster]").forEach((el, i) => {
        el.value = String(roster[(i % 125) % roster.length]);
        el.dispatchEvent(new Event("change"));
      });
    }, scenarios[name]);
    await p.waitForFunction(() =>
      window
        .battleDiagnostics()
        .meta.slice(3, 5)
        .every((n) => n === 12500),
    );
    await p.evaluate((enabled) => {
      window.combatAudit.archery = enabled;
    }, name === "archers");
    await p.locator("#auto-battle").click();
    console.log(name, "started");
    await p.waitForFunction(() => window.combatAudit.start, null, {
      timeout: 120000,
    });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: join(out, name + ".png") });
    await p.waitForTimeout(600);
    const start = await p.evaluate(() => window.combatAudit.rows.length);
    await p.waitForTimeout(sampleMs);
    const { rows, backend } = await p.evaluate(
      (start) => ({
        rows: window.combatAudit.rows.slice(start),
        backend: window.battleDiagnostics().backend,
      }),
      start,
    );
    const first = rows[0],
      last = rows.at(-1),
      seconds = (last.time - first.time) / 1000;
    const metrics = {};
    for (const key of [
      "ms",
      "step",
      "body",
      "kit",
      "rest",
      "submit",
      "active",
      "engaged",
      "detail",
      "shots",
      "calls",
    ]) {
      const values = rows.map((r) => r[key]).sort((a, b) => a - b);
      metrics[key] = [0.5, 0.95, 0.99].map(
        (q) => +values[Math.floor(q * values.length)].toFixed(2),
      );
    }
    const result = {
      name,
      backend,
      frames: rows.length,
      fps: +((rows.length - 1) / seconds).toFixed(1),
      ticksPerSecond: +((last.tick - first.tick) / seconds).toFixed(2),
      skips: last.dropped - first.dropped,
      alive: [first.alive, last.alive],
      engagedPct: Math.round(
        (100 * rows.filter((r) => r.engaged).length) / rows.length,
      ),
      quality: first.quality,
      reduced: first.reduced,
      errors,
      metrics,
    };
    console.log(JSON.stringify(result));
    await writeFile(
      join(out, name + ".json"),
      JSON.stringify({ result, rows }),
    );
    await p.close();
    if (
      errors.length ||
      rows.some((r) => r.quality !== "high" || r.reduced) ||
      (name === "archers"
        ? !metrics.shots[1] || !metrics.engaged[1]
        : result.engagedPct < 50) ||
      last.alive >= first.alive
    )
      throw Error("Invalid sample " + name);
  }
} finally {
  await browser.close();
  await server.close();
  await rm(dist, { recursive: true });
}
