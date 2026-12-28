import { test } from "node:test";
import assert from "node:assert/strict";
import { generate, hash } from "../packages/browser/terrain.js";
import {
  species,
  scatter,
  chooseSpecies,
  mixes,
  resolveTree,
} from "../packages/browser/woodland.js";
import { readFileSync } from "node:fs";
test("each of 16 trees has four cells in a two-row texture sheet", () => {
  assert.equal(new Set(species).size, 16);
  for (let i = 0; i < 8; i++) {
    const bytes = readFileSync(
      new URL(
        "../packages/browser/land/canopy-" + i + ".webp",
        import.meta.url,
      ),
    );
    assert.equal(bytes.toString("ascii", 8, 16), "WEBPVP8X");
    assert.equal(bytes.readUIntLE(24, 3) + 1, 1536);
    assert.equal(bytes.readUIntLE(27, 3) + 1, 768);
  }
});
test("single species settings override local, fallen timber and backdrop choices", () => {
  for (let i = 0; i < species.length; i++) {
    assert.equal(resolveTree("deciduous", 1, 0, 0, i), 0);
    assert.equal(resolveTree("coniferous", 1, 0, 0, i), 11);
    assert.equal(resolveTree("auto", 1, 0, 0, i), i);
  }
});
test("mixed stands have local clustering, variety and habitat restrictions", () => {
  const seen = new Set();
  for (const mix in mixes) {
    let same = 0;
    for (let i = 0; i < 1000; i++) {
      const a = chooseSpecies(91, i % 100, Math.floor(i / 100) * 10, mix);
      const b = chooseSpecies(91, (i % 100) + 2, Math.floor(i / 100) * 10, mix);
      if (a === b) same++;
      assert.ok(mixes[mix].includes(a));
      seen.add(a);
    }
    assert.ok(same > 270 && same < 900, mix + " " + same);
  }
  assert.equal(seen.size, 16);
});
test("repeatable stands respect land use, spacing and relative density", () => {
  const data = generate("Alder", 8);
  const original = JSON.stringify(data);
  function stand(style, seed) {
    const result = [],
      occupied = new Set();
    scatter({ ...data, forestStyle: style }, hash(seed), 8, (x, z, h, id) => {
      const i = Math.round(x) + 160,
        j = Math.round(z) + 160;
      assert.ok("fo".includes(data.ground[j][i]));
      for (let u = -2; u <= 2; u++)
        for (let v = -2; v <= 2; v++)
          if (i + u >= 0 && i + u <= 320 && u * u + v * v <= 4)
            assert.ok(!occupied.has((j + v) * 321 + i + u));
      occupied.add(j * 321 + i);
      result.push([x, z, h, id]);
    });
    return result;
  }
  const sparse = stand("sparse", "Alder"),
    dense = stand("dense", "Alder");
  assert.ok(dense.length > 2 * sparse.length);
  assert.deepEqual(dense, stand("dense", "Alder"));
  assert.notDeepEqual(sparse, stand("sparse", "Cedar"));
  assert.equal(JSON.stringify(data), original);
});
