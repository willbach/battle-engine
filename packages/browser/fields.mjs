let index;
export function catalog() {
  return (index ??= fetch("./specs/index.json", { cache: "no-cache" }).then(
    (r) => {
      if (r.status === 404) return {};
      if (!r.ok) throw Error("Cannot read battlefield catalog");
      return r.json();
    },
  ));
}
export async function loadField(
  id,
  scenario = false,
  illustrative = true,
  variant = "default",
  density = "standard",
) {
  if (!/^[a-z0-9_-]+$/i.test(id)) throw Error("Invalid battlefield");
  const list = await catalog();
  if (!Object.hasOwn(list, id)) {
    const r = await fetch((scenario ? "./" : "./relief/") + id + ".json");
    if (!r.ok) throw Error("Missing battlefield " + id);
    return r.json();
  }
  const start = performance.now();
  const worker = new Worker(new URL("./field-worker.mjs", import.meta.url), {
    type: "module",
  });
  try {
    const { data, cached } = await new Promise((ok, fail) => {
      worker.onmessage = ({ data }) =>
        data.error ? fail(Error(data.error)) : ok(data);
      worker.onerror = (e) => fail(Error(e.message));
      worker.postMessage({
        id,
        hash: list[id],
        illustrative,
        variant,
        density,
      });
    });
    performance.measure("load-field:" + id, { start });
    document.documentElement.dataset.fieldSource = cached
      ? "cache"
      : "generated";
    if (scenario) return data;
    const field = {};
    for (const key of [
      "plan",
      "procedural",
      "ground",
      "heights",
      "geography",
      "seed",
      "month",
      "reconstruction",
      "region",
      "vegetationMix",
      "urban",
      "fortifications",
      "season",
    ])
      if (key in data) field[key] = data[key];
    return field;
  } finally {
    worker.terminate();
  }
}
