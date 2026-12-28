import * as T from "three";

const statusNames = {
  site: "Site",
  proxy: "Approximate",
  comparison: "Modern only",
  outside: "Outside view",
  review: "Check failed",
  unplaced: "Unplaced",
};
const palette = {
  forest: "#69d68e",
  farmland: "#ffd278",
  river: "#63d3ff",
  road: "#eef0ca",
  building: "#ff9175",
};

function link(label, url) {
  const a = document.createElement("a");
  a.textContent = label;
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  return a;
}

// The shader drapes this transparent key over the same triangles as the elevation probe.
export function historyLayer(panel, field, report, g, draw) {
  if (!report || report.version !== g.version) return;
  const canvas = document.createElement("canvas");
  const size = (canvas.width = canvas.height = 2048);
  const ctx = canvas.getContext("2d");
  const texture = new T.CanvasTexture(canvas);
  const uniforms = field.material.uniforms;
  uniforms.historyMap.value = texture;
  uniforms.showHistory.value = true;
  const section = panel.querySelector("#history");
  const checks = section.querySelectorAll("input");
  const [sites, approx, modern] = checks;
  const toggles = { site: sites, proxy: approx, comparison: modern };
  section.hidden = false;
  for (const [status, check] of Object.entries(toggles)) {
    check.parentElement.hidden = !report.items.some((r) => r.status === status);
    check.onchange = paint;
  }
  if (!report.items.some((r) => ["site", "proxy"].includes(r.status)))
    section.querySelector("p").textContent =
      "No historical position confirmed in this window.";
  const list = section.querySelector("ol");
  for (const item of report.items) {
    const row = document.createElement("li");
    const title = document.createElement("b");
    title.textContent = item.label;
    title.style.color = palette[item.type];
    const info = document.createElement("div");
    info.textContent = item.note;
    row.append(
      title,
      " · " + statusNames[item.status],
      info,
      link("Source", item.source),
    );
    if (item.additionalSource)
      row.append(" · ", link("Additional source", item.additionalSource));
    if (item.checkSource)
      row.append(
        " · ",
        link("Reference offset " + item.offsetM + " m", item.checkSource),
      );
    if (item.ways) {
      for (const id of item.ways) {
        const version = report.reference.ways[id];
        row.append(
          " · ",
          link(
            "w" + id,
            "https://www.openstreetmap.org/way/" + id + "/history/" + version,
          ),
        );
      }
    }
    list.append(row);
  }
  section.querySelector("summary").textContent =
    "Evidence · " + report.items.length + " findings";
  if (!report.items.some((r) => r.status === "site" || r.status === "proxy"))
    section.querySelector("details").open = true;
  function paint() {
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.scale(size / g.widthM, size / g.widthM);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    // Point symbols sit above routes. Their size is independent of historical footprints.
    for (const shape of ["area", "line", "link", "point"])
      report.items.forEach((item, i) => {
        if (
          !item.paths ||
          shape !== item.shape ||
          !toggles[item.status]?.checked
        )
          return;
        ctx.save();
        const color = palette[item.type];
        const reference = item.status === "comparison";
        for (const path of item.paths) {
          ctx.beginPath();
          if (shape === "point") {
            const [[x, y]] = path;
            ctx.arc(x, y, 22, 0, Math.PI * 2);
            ctx.fillStyle = "#132527";
            ctx.fill();
            ctx.strokeStyle = color;
            ctx.lineWidth = 4;
            ctx.setLineDash(
              reference ? [6, 6] : item.status === "proxy" ? [16, 8] : [],
            );
            ctx.stroke();
            ctx.fillStyle = color;
            ctx.font = "bold 29px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(String(i + 1), x, y + 1);
            continue;
          }
          path.forEach(([x, y], j) =>
            j ? ctx.lineTo(x, y) : ctx.moveTo(x, y),
          );
          if (shape === "area") {
            ctx.fillStyle = color + "74";
            ctx.fill();
          }
          ctx.setLineDash(reference ? [3, 13] : [22, 12]);
          ctx.strokeStyle = "#102527";
          ctx.lineWidth = reference ? 10 : 14;
          ctx.stroke();
          ctx.strokeStyle = color;
          ctx.lineWidth = reference ? 5 : 8;
          ctx.stroke();
        }
        ctx.restore();
      });
    ctx.restore();
    texture.needsUpdate = true;
    draw();
  }
  paint();
}
