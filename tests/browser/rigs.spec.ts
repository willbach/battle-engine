import { test, expect } from "@playwright/test";
test("close cavalry, chariots and infantry share bounded, animated skins", async ({
  page,
}) => {
  await page.goto("/drill.html");
  const result = await page.evaluate(async () => {
    const { Figures } = await import("/src/figure.ts" as string);
    const models: any[] = [];
    const f = new Figures(
      {
        isScene: true,
        add(m: any) {
          if (m.isSkinnedMesh) models.push(m);
        },
      },
      2,
    );
    function draw(mount: string, travel: number, enabled = true) {
      f.begin();
      f.place(1, 0, 3, 0.3);
      f.draw({
        id: 3,
        rigged: enabled,
        seconds: travel,
        travel,
        moving: true,
        run: true,
        mount,
        weapon: "sword",
        shield: 2,
        two: false,
        brace: false,
        rout: false,
        tired: 0,
        strike: 0.7,
        attackPhase: travel,
        guard: 0,
        recoil: 0,
        load: 0,
        aim: true,
        hit: 0,
        reduced: false,
        enemy: false,
      });
      f.end();
      return models
        .filter((m) => m.visible)
        .map((m) => {
          const { map, normalMap, metalnessMap, roughnessMap } = m.material;
          if (
            !map?.generateMipmaps ||
            !normalMap?.generateMipmaps ||
            !metalnessMap ||
            metalnessMap !== roughnessMap ||
            map !== models[0].material.map ||
            normalMap !== models[0].material.normalMap
          )
            throw Error("Missing or duplicated texture atlas");
          const { aoMap, envMap } = m.material;
          if (
            aoMap !== roughnessMap ||
            !aoMap.image.data.some(
              (v: number, i: number) => i % 4 === 0 && v < 250,
            )
          )
            throw Error("Missing material occlusion");
          if (
            !envMap ||
            envMap !== models[0].material.envMap ||
            !envMap.image.data.some((v: number) => v > 0x3c00)
          )
            throw Error("Missing shared HDR radiance");
          const uv = m.geometry.attributes.uv;
          if (
            uv.count !== m.geometry.attributes.position.count ||
            !uv.array.every((v: number) => v >= 0 && v <= 1)
          )
            throw Error("Invalid UV");
          m.skeleton.update();
          const data = Array.from(m.skeleton.boneMatrices);
          if (!data.every(Number.isFinite)) throw Error("Nonfinite bone");
          const { skinIndex: j, skinWeight: w } = m.geometry.attributes;
          for (let i = 0; i < j.array.length; i += 4) {
            let sum = 0;
            for (let k = 0; k < 4; k++) {
              sum += w.array[i + k];
              if (j.array[i + k] >= m.skeleton.bones.length)
                throw Error("Missing bone");
            }
            if (Math.abs(sum - 1) > 0.001) throw Error("Invalid weight");
          }
          return JSON.stringify(data);
        });
    }
    const first = draw("horse", 0.15),
      second = draw("horse", 0.55),
      repeat = draw("horse", 0.15);
    const cart = draw("chariot", 0.5),
      foot = draw("foot", 0.5),
      low = draw("foot", 0.5, false);
    return {
      moves: first.map((s, i) => s !== second[i]),
      repeat: JSON.stringify(first) === JSON.stringify(repeat),
      counts: [cart.length, foot.length, low.length, models.length],
    };
  });
  expect(result).toEqual({
    moves: [true, true],
    repeat: true,
    counts: [3, 1, 0, 3],
  });
});

test("bowmen keep their kit through sidearm changes and react to impacts", async ({
  page,
}) => {
  await page.goto("/drill.html");
  const results = await page.evaluate(async () => {
    const { Figures } = await import("/src/figure.ts" as string);
    const skins: any[] = [];
    const group = new Figures(
      {
        isScene: true,
        add(mesh: any) {
          if (mesh.isSkinnedMesh) skins.push(mesh);
        },
      },
      1,
    );
    function pose(
      kit: string,
      weapon: string,
      cycle: number,
      hit = 0,
      travel = 0,
      enemy = false,
    ) {
      group.begin();
      group.place(0, 0, 0, 0);
      group.draw({
        kit,
        weapon,
        hit,
        cycle,
        travel,
        enemy,
        mount: "foot",
        id: 12,
        seconds: 1,
        rigged: true,
        moving: travel !== 0,
        run: true,
        shield: 0,
        two: false,
        brace: false,
        rout: false,
        tired: 0,
        strike: 0,
        attackPhase: 0,
        guard: 0,
        recoil: 0,
        load: 0,
        aim: true,
        reduced: false,
      });
      group.end();
      const m = skins[0],
        g = m.geometry,
        a = g.attributes;
      m.skeleton.update();
      if (!m.skeleton.boneMatrices.every(Number.isFinite))
        throw Error("Nonfinite pose");
      const slots = new Set<number>(),
        surfaces = new Set<number>();
      for (let i = 0; i < a.position.count; i++) {
        // The atlas has four columns and two rows. Check both the tile and
        // the padding that separates this material from adjacent tiles.
        const u = a.uv.getX(i) * 4,
          v = a.uv.getY(i) * 2;
        if (
          !(u >= 0 && u < 4 && v >= 0 && v < 2) ||
          Math.min(u % 1, 1 - (u % 1), v % 1, 1 - (v % 1)) < 0.04
        )
          throw Error("Texture bleed");
        surfaces.add(Math.floor(u) + 4 * Math.floor(v));
        let total = 0;
        for (let j = 0; j < 4; j++) {
          const w = a.skinWeight.getComponent(i, j);
          const bone = a.skinIndex.getComponent(i, j);
          if (w) slots.add(bone);
          if (bone >= m.skeleton.bones.length) throw Error("Invalid joint");
          total += w;
        }
        if (Math.abs(total - 1) > 0.001) throw Error("Invalid weights");
      }
      const bones = m.skeleton.bones.map((b: any) =>
        JSON.stringify(b.matrixWorld.elements),
      );
      return {
        name: g.name,
        geometry: g.uuid,
        bones,
        panels: slots.has(bones.length - 1) && slots.has(bones.length - 2),
        surfaces: [...surfaces].sort(),
      };
    }
    const bow = pose("bow", "bow", 1),
      nock = pose("bow", "bow", 0.4),
      hurt = pose("bow", "bow", 1, 1),
      run = pose("bow", "bow", 1, 0, 0.44),
      dagger = pose("bow", "dagger", 1),
      bolt = pose("crossbow", "crossbow", 1),
      red = pose("bow", "bow", 1, 0, 0, true),
      steel = pose("sword", "sword", 1),
      again = pose("bow", "bow", 1);
    return {
      names: [bow.name, bolt.name, steel.name],
      tiles: [bow.surfaces, steel.surfaces],
      panels: bow.panels && steel.panels,
      sidearm: bow.geometry === dagger.geometry,
      arm: bow.bones[10] !== nock.bones[10],
      head: bow.bones[0] !== hurt.bones[0],
      hem: bow.bones.at(-1) !== run.bones.at(-1),
      colors: red.geometry !== bow.geometry,
      reset: JSON.stringify(bow) === JSON.stringify(again),
      count: skins.length,
    };
  });
  expect(results).toEqual({
    names: ["Longbowman", "Crossbowman", "Knight"],
    tiles: [
      [0, 1, 3, 7],
      [0, 1, 2, 3, 7],
    ],
    panels: true,
    sidearm: true,
    arm: true,
    head: true,
    hem: true,
    colors: true,
    reset: true,
    count: 1,
  });
});

test("gait and attack curves preserve velocity through sample boundaries", async ({
  page,
}) => {
  await page.goto("/drill.html");
  const delta = await page.evaluate(async () => {
    const { Figures } = await import("/src/figure.ts" as string);
    const { capture } = new Figures({ add() {} }, 1);
    let largest = 0;
    for (const run of [false, true]) {
      const pose = (t: number) => {
        capture.sample((t - 0.5) * Math.PI * 2, run, t, Number(run));
        return [...capture.gait, ...capture.attack];
      };
      for (let i = 0; i < 32; i++) {
        const t = i / 32,
          dt = 0.0001;
        const left = pose(t - dt),
          mid = pose(t),
          right = pose(t + dt);
        // Walking and running wrap. Sword strokes have distinct endpoints.
        for (let j = 0; j < (i === 0 ? capture.gait.length : mid.length); j++)
          largest = Math.max(
            largest,
            Math.abs(right[j] - mid[j] - (mid[j] - left[j])) / dt,
          );
      }
    }
    return largest;
  });
  expect(delta).toBeLessThan(0.18);
});
