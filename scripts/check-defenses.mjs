import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: process.env.BATTLE_CHANNEL || "chrome",
});
try {
  const p = await b.newPage();
  const errors = [];
  p.setDefaultTimeout(7500);
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.goto(process.argv[2] ?? "http://127.0.0.1:4216/defenses.html");
  await p.locator("#result").waitFor();
  const choose = async (id) => p.selectOption("#weapon", { label: id });
  for (const width of [1440, 390]) {
    await p.setViewportSize({ width, height: 900 });
    await p.fill("#q", "steel cuirass");
    await choose("Matchlock gun");
    const measure = async (pct) =>
      p.evaluate((pct) => {
        const range = document.querySelector("#yards");
        range.value = String(pct);
        range.dispatchEvent(new Event("input"));
        return parseFloat(
          document.querySelector("#result").textContent.split(" · ").at(-1),
        );
      }, pct);
    assert.ok((await measure(10)) < (await measure(90)));
    await p.fill("#q", "pavise");
    await choose("English longbow");
    await p.uncheck("#rear");
    assert.ok((await measure(30)) > 0);
    await p.check("#rear");
    assert.equal(await measure(30), 0);
    await p.uncheck("#rear");
    await p.fill("#q", "");
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    console.log(width, await p.locator("#total").innerText());
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
