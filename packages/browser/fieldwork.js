// Browser entry point. The worker supplies its own layout, independent of the host URL.
export function createBattle({
  size = 2000,
  scenario,
  onFrame,
  onEvent = () => {},
} = {}) {
  if (scenario === "agincourt" || (scenario && typeof scenario === "object"))
    size = 32000;
  else if (scenario !== undefined) throw new RangeError("Unknown scenario");
  else if (![2000, 4000, 10000, 25000].includes(size))
    throw new RangeError("Invalid capacity");
  if (typeof onFrame !== "function" || typeof onEvent !== "function")
    throw new TypeError("Expected synchronous frame and event handlers");
  const url = new URL("./worker.js", import.meta.url);
  url.searchParams.set("size", String(size));
  url.searchParams.set("portable", "1");
  const worker = new Worker(url, { type: "module", name: String(size) });
  if (size === 32000) worker.postMessage(scenario);
  let closed = false,
    layout,
    resolve,
    reject;
  const ready = new Promise((ok, fail) => {
    resolve = ok;
    reject = fail;
  });
  function close(reason = new Error("Battle closed before startup")) {
    if (closed) return;
    closed = true;
    worker.terminate();
    reject(reason);
  }
  function fail(message) {
    close(new Error(message));
    onEvent({ type: "error", message });
  }
  worker.onerror = (event) => fail(event.message || "Worker failed");
  worker.onmessageerror = () => fail("Cannot read worker message");
  worker.onmessage = ({ data }) => {
    if (closed) return;
    if (data.type === "error") return fail(data.message);
    if (data.type === "ready") {
      if (data.size !== size) return fail("Capacity mismatch");
      layout = Object.freeze(data);
      resolve(layout);
      return;
    }
    if (data.type !== "snapshot") return onEvent(data);
    const { buffer, ...stats } = data;
    if (!layout || buffer.byteLength !== 4 * layout.floats)
      return fail("Invalid snapshot");
    try {
      // The callback borrows these views only until it returns.
      onFrame({
        ...stats,
        layout,
        soldiers: new Float32Array(buffer, 0, layout.unitOffset),
        formations: new Float32Array(
          buffer,
          layout.unitOffset * 4,
          layout.formations * layout.unitStride,
        ),
        projectiles: new Float32Array(
          buffer,
          layout.projectileOffset * 4,
          layout.metaOffset - layout.projectileOffset,
        ),
        meta: new Float32Array(buffer, layout.metaOffset * 4),
      });
    } finally {
      if (!closed) worker.postMessage({ type: "recycle", buffer }, [buffer]);
    }
  };
  function send(command) {
    if (closed) throw new Error("Battle is closed");
    if (!layout) throw new Error("Await battle.ready before sending commands");
    if (typeof command?.type !== "string" || command.type === "recycle")
      throw new TypeError("Invalid command");
    worker.postMessage(command);
  }
  return { ready, send, close };
}
