import * as T from "three";

// Draw only the exported elevation window. The vertical and horizontal scales
// match. Contrast and contour spacing adapt to the local elevation range.
export function reliefModel(scene, { heights, geography: g }) {
  const scale = g.widthM / 320;
  const span = g.maxM - g.minM;
  const interval =
    [1, 2, 5, 10, 20, 50, 100].find((n) => span / n <= 22) ?? 200;
  const geometry = new T.PlaneGeometry(320, 320, 80, 80).rotateX(-Math.PI / 2);
  const pos = geometry.attributes.position;
  heights.forEach((v, i) => pos.setY(i, v));
  geometry.computeVertexNormals();
  const contours = { value: true };
  const field = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      uniforms: {
        historyMap: { value: null },
        showHistory: { value: false },
        contours,
        interval: { value: interval },
        units: {
          value: new T.Vector4(scale, g.centerM, g.minM, Math.max(span, 0.1)),
        },
      },
      vertexShader: `
      varying vec3 n,p;
      void main(){
        p=position;n=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec3 n,p;
      uniform sampler2D historyMap;
      uniform bool showHistory;
      uniform vec4 units;
      uniform bool contours;
      uniform float interval;
      float line(float f,float width){
        float px=max(fwidth(f),.00001);
        return (1.-smoothstep(.0,width,abs(fract(f+.5)-.5)/px))*(1.-smoothstep(.2,.6,px));
      }
      void main(){
        float elevation=p.y*units.x+units.y;
        float h=clamp((elevation-units.z)/units.w,0.,1.);
        vec3 color=mix(vec3(.13,.29,.29),vec3(.39,.55,.42),smoothstep(0.,.39,h));
        color=mix(color,vec3(.77,.74,.46),smoothstep(.32,.68,h));
        color=mix(color,vec3(.95,.83,.62),smoothstep(.63,.91,h));
        color=mix(color,vec3(.99,.95,.81),smoothstep(.9,1.,h));
        vec3 hill=normalize(n*vec3(3.,1.,3.));
        float sun=dot(hill,normalize(vec3(-.84,.85,-.54)));
        color*=.68+.54*sun;
        if(contours) {
          float level=elevation/interval;
          color=mix(color,vec3(.06,.13,.12),.34*line(level,1.05)+.26*line(level*.2,1.65));
        }
        float edge=max(abs(p.x),abs(p.z));
        color=mix(color,vec3(.99,.91,.69),.63*line(edge/1000.-.16,1.6));
        if(showHistory){
          vec4 ink=texture2D(historyMap,vec2(p.x,-p.z)/320.+.5);
          color=mix(color,ink.rgb,ink.a);
        }
        gl_FragColor=vec4(color,1.);
      }`,
    }),
  );
  scene.add(field);
  // Cut faces end at a common datum below the lowest sample.
  const sides = [];
  const bottom = (g.minM - g.centerM) / scale - 6;
  for (const [start, step] of [
    [0, 1],
    [80, 81],
    [6560, -1],
    [6480, -81],
  ]) {
    for (let i = 0; i < 80; i++) {
      const a = start + i * step,
        b = a + step;
      for (const [j, low] of [
        [a, 0],
        [a, 1],
        [b, 0],
        [a, 1],
        [b, 1],
        [b, 0],
      ])
        sides.push(pos.getX(j), low ? bottom : pos.getY(j), pos.getZ(j));
    }
  }
  const walls = new T.BufferGeometry();
  walls.setAttribute("position", new T.Float32BufferAttribute(sides, 3));
  walls.computeVertexNormals();
  scene.add(
    new T.Mesh(
      walls,
      new T.MeshLambertMaterial({ color: 0x36413b, side: T.DoubleSide }),
    ),
  );
  scene.background = new T.Color("#142325");
  scene.fog = null;
  return { field, ready: Promise.resolve(), contours, interval };
}

export function inspectElevation(canvas, field, camera, g, report) {
  const ray = new T.Raycaster();
  const pointer = new T.Vector2();
  canvas.addEventListener("pointermove", (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      ((e.clientX - rect.left) * 2) / rect.width - 1,
      1 - ((e.clientY - rect.top) * 2) / rect.height,
    );
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObject(field, false)[0];
    report(hit ? g.centerM + (hit.point.y * g.widthM) / 320 : null);
  });
  canvas.addEventListener("pointerleave", () => report(null));
}
