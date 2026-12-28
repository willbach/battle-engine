import {townHouses} from "./town-houses.js";
import {urbanModels} from "./urban-models.js";
import { localGrowth } from "./season.js";
import { branches } from "./bare-branches.js";
import { cottage } from "./village.js";
import { lightPass, shadowShader } from "./light-pass.js";
import { scatter, chooseSpecies, resolveTree } from "./woodland.js";
import * as T from "three";
import { heightAt, regions, hash } from "./terrain.js";

// Indices into the texture array. The second channel selects the surface response.
const kinds = {
  g: 0,
  q: 0,
  f: 1,
  o: 0,
  c: 2,
  m: 9,
  s: 3,
  w: 11,
  a: 11,
  r: 7,
  d: 4,
  b: 14,
  v: 11,
  h: 8,
  l: 12,
  t: 3,
  n: 6,
  i: 6,
  p: 5,
  u: 8,
  x: 8,
  e: 11,
  j: 7,
  k: 3,
  y: 1,
};
const responses = { w: 1, a: 2, v: 3, i: 4, c: 5, e: 2, m: 6, b: 7, t: 8 };
const common = `
uniform sampler2D sky;
uniform vec3 mist;
uniform float haze;
vec3 atmosphere(vec3 c,vec3 p){
 float d=distance(cameraPosition,p);
 float high=smoothstep(55.,350.,cameraPosition.y);
 float glow=pow(max(0.,dot(normalize(p-cameraPosition),normalize(vec3(-.84,.22,.32)))),4.);
 vec3 air=mix(mist,vec3(1.,.857,.68),glow*.57);
 return mix(c,air,1.-exp(-pow(d*haze*mix(1.,.24,high),1.52)));
}
vec3 skyColor(vec3 d){
 vec2 uv=vec2(atan(d.z,d.x)*.159155+.5,.5+asin(clamp(d.y,-1.,1.))*.31831);
 vec3 s=texture2D(sky,uv).rgb;
 return mix(mist,s*vec3(1.17,1.21,1.18),smoothstep(-.062,.137,d.y));
}
`;
const fieldFragment = `
precision highp sampler2DArray;
uniform sampler2DArray tiles;
uniform sampler2D grid,shade,shoreline;
uniform vec4 climate;
${shadowShader}
uniform float region;
varying vec3 pos,N;
${common}
float hash2(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash2(i),hash2(i+vec2(1,0)),u.x),mix(hash2(i+vec2(0,1)),hash2(i+1.),u.x),u.y);
}
vec2 surface(vec2 p){
 return floor(texture2D(grid,(p+160.5)/321.).rg*255.+.5);
}
vec3 layer(vec2 k,vec2 p){
 float i=k.x;
 vec2 uv=p/5.6;
 if(i==5.)uv=mat2(.8,.6,-.6,.8)*(p+.21*noise(p*.24))/13.8;
 if(i==6.)uv=(p+.45*noise(p*.32))/13.;
 if(i==7.||i==12.)uv=(p+pos.y*.62)/8.;
 if(i==4.)uv=vec2(p.x/8.,p.y/12.);
 if(i==14.)uv=vec2(p.y*.51,p.x*.23);
 if(i==8.)uv=p*.35;
 vec3 t=texture(tiles,vec3(uv,i)).rgb;
 if(i==5.||i==6.||i==0.||i==9.||i==12.)
 t=mix(t,texture(tiles,vec3(mat2(.53,.71,-.71,.53)*uv*2.9,i)).rgb,.46);
 if(i==0.)t*=vec3(.99,1.25,1.13);
 if(i==1.)t=mix(t,t.ggg,.44)*vec3(.57,.68,.43);
 if(i==0.)t=mix(t,t.ggg*vec3(1.16,.94,.59),climate.x*.78);
 if(i==1.)t=mix(t,t.ggg*vec3(1.42,.84,.42),max(climate.y,climate.x*.68));
 if(i==2.){
    vec3 grain=mix(vec3(.67,1.17,.54),vec3(1.18,1.05,.72),climate.w);
    t=mix(t.ggg*vec3(.85,.63,.44),t*grain,smoothstep(.03,.7,climate.z));
 }
 if(i==3.)t=t*1.35+.035;
 if(i==4.)t*=vec3(1.55,1.58,1.51);
 if(i==5.)t*=vec3(1.44,1.31,1.16);
 if(i==6.)t=t*vec3(1.06,1.12,1.18)+.08;
 if(i==7.)t=mix(t,t.ggg,.48);
 if(i==14.)t*=1.33;
 if(i==8.)t=mix(t,t.ggg,.62)*1.25;
 if(i==9.)t*=1.33;
 if(i==12.)t=mix(t,t.ggg,.79)*1.36;
 if(k.y==4.)t=t*vec3(.53,.73,.85);
 if(k.y==5.)t*=.94+.06*sin(p.x*8.+p.y*.35);
 if(k.y==8.)t*=.54;
 return t;
}
void main(){
 vec2 p=pos.xz;
 float coast=texture2D(shoreline,vec2(.5,(p.y+160.5)/321.)).r*64.+112.;
 float beach=p.x-coast;
 float border=max(abs(p.x),abs(p.y))-160.;
 float a=noise(p*.035),b=noise(p*.14),c=noise(p*.53),fine=noise(p*2.7);
 vec2 q=p+vec2(c-.5,noise(p*.67)-.5)*.51+vec2(b-.5,a-.5)*.52;
 vec2 base=floor(q),w=smoothstep(.03,.97,fract(q));
 vec2 k=surface(base),l=surface(base+vec2(1,0)),m=surface(base+vec2(0,1)),n=surface(base+1.);
 if(border>0.){
  vec2 outer=vec2(0,0);
  if(region==4.)outer=vec2(5,0);
  if(region==6.)outer=vec2(6,0);
  if(region==9.||(region==3.&&p.x>137.))outer=vec2(11,1);
  if((region==2.||region==6.)&&pos.y>18.)outer=vec2(12,0);
 if(region==4.&&pos.y>24.+a*10.)outer=vec2(12,0);
  k=outer;l=k;m=k;n=k;
 }
 if(region==3.&&p.x>122.){
 k=vec2(5,0);l=k;m=k;n=k;
 }
 vec3 t=layer(k,p);
 if(any(notEqual(k,l))||any(notEqual(k,m))||any(notEqual(k,n)))
 t=mix(mix(t,layer(l,p),w.x),mix(layer(m,p),layer(n,p),w.x),w.y);
 vec3 normal=normalize(N);
 if(region==3.&&p.x>122.){
 beach+=.37*(c-.5)+.21*(fine-.5)+.64*(b-.5)+.58*sin(p.y*.73+b);
 t*=mix(vec3(1.),vec3(.62,.67,.67),smoothstep(-4.,.25,beach+1.6*b));
 }if(normal.y<0.)normal=-normal;
 float sun=dot(normal,normalize(vec3(-.84,.93,.32)));
 float light=.49+.74*max(0.,sun);
 float cloud=noise(p*.014+.14*b);
 float shadow=border<0.?min(texture2D(shade,(p+160.)/320.).r,occlusion(pos)):1.;
 if(k.x==0.||k.x==9.||k.x==5.){
 float breakup=noise(p*1.1+.68*c)*.56+fine*.44;
 t*=.78+.44*breakup;
 }
 if(k.x==4.){
 float track=abs(fract(p.x*.43+b*.12)-.5);
 t*=.89+.14*smoothstep(.0,.11,track)+.06*c;
 }
 if(k.y==6.){
 float groove=sin(p.x*7.8+.27*p.y+noise(p*.22)*1.5);
 t*=1.+.061*groove;
 }
 t*=light*(.67+.29*a+.19*b+.12*c+.08*fine)*(.73+.47*cloud);
 t*=mix(vec3(.24,.34,.47),vec3(1.11,1.045,.942),shadow);
 if(k.x==0.)t*=mix(vec3(.61,.86,.81),vec3(1.13,1.05,.93),smoothstep(.21,.82,a*.65+c*.35));
 if(k.x==5.){
 float ridge=sin(p.x*.92+p.y*.31+a*6.+b*1.12);
 float wind=sin(p.x*15.+p.y*4.+b*7.+c*.81);
 t*=1.+.018*wind+.024*ridge;
 }
 if(k.y==4.){
 vec2 cracks=p*.24+.05*vec2(c,fine);float d1=9.,d2=9.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 vec2 cell=floor(cracks)+vec2(i,j);
 float dd=length(cell+vec2(hash2(cell),hash2(cell+5.))-cracks);
 if(dd<d1){d2=d1;d1=dd;}else d2=min(dd,d2);
 }
 t+=.29*(1.-smoothstep(.0,.017,d2-d1))*(.2+.8*b);
 t*=.82+.24*noise(p*.54);
 }
 if(k.x==6.)t=mix(t*.94,vec3(.48,.63,.81),.31*(1.-a));
 if(region==4.&&border>0.&&k.x==12.)t*=vec3(1.67,1.22,.84);
 if(region==2.||region==6.){
 float peak=pos.y+b*17.+c*9.-(1.-normal.y)*105.;
 if(pos.y>32.)t=mix(t,t.ggg*vec3(.7,.82,.97),.53);
 if(region==6.&&border>0.)peak+=34.;
 if(border>0.)peak-=max(0.,pos.y-65.)*.85+(1.-normal.y)*78.;
 if(region==6.&&border>0.&&k.x==6.)peak=120.;
 t=mix(t,vec3(.93,.96,1.)*(.33+.65*light)*(.91+.14*c),smoothstep(54.,78.,peak));
 }
 float water=mix(mix(float(k.x==11.),float(l.x==11.),w.x),mix(float(m.x==11.),float(n.x==11.),w.x),w.y);
 if(region==3.&&p.x>122.)water=smoothstep(-.4,.15,beach);
 if(water>0.||k.y==4.||k.y==6.){
  vec3 eye=normalize(cameraPosition-pos);
  vec2 waves=vec2(noise(p*vec2(1.34,2.02)+a*2.)-.5,noise(p*vec2(2.4,2.1)+b*2.)-.5)*.24;
  float rip=noise(p*vec2(2.84,4.2)+noise(p*.64)*2.);
  vec3 wn=normalize(vec3((fine-.5)*.13+waves.x,.96,(rip-.5)*.21+waves.y));
  vec3 refl=reflect(-eye,wn);
  vec3 pool=mix(vec3(.041,.15,.23),vec3(.14,.55,.57),.22+a*.32+b*.12);
  if(region==5.||region==1.)pool=vec3(.14,.27,.25)*(.76+.4*b);
  float fres=pow(1.-clamp(dot(eye,wn),0.,1.),3.);
  vec3 reflected=skyColor(refl);
 if(hasMirror){
 vec4 proj=mirrorVP*vec4(pos,1.);
 vec2 coord=.5+.5*proj.xy/proj.w;
 float attenuation=1.-smoothstep(20.,95.,length(pos-cameraPosition));
 coord+=vec2(waves.x*.041,(rip-.5)*.028+waves.y*.027)*(.14+.86*attenuation);
 float mask=1.-smoothstep(.442,.499,max(abs(coord.x-.5),abs(coord.y-.5)));
 reflected=mix(reflected,texture2D(mirror,coord).rgb,mask*(.3+.7*attenuation)*smoothstep(0.,2.,cameraPosition.y)*(1.-smoothstep(57.,89.,cameraPosition.y)));
 }
 vec3 sea=mix(pool,reflected,.27+.61*fres);
  sea+=.105*smoothstep(.7,.95,rip);
 float chop=noise(p*vec2(1.8,3.8)+a*4.+b*.53);
 sea*=.90+.18*chop;
 sea+=pow(max(0.,dot(refl,normalize(vec3(-.8,.46,.3)))),180.)*.54;
  sea+=.052*(rip-.5);
 if(region==3.||region==9.){
 float ridge=sin(dot(p,vec2(1.11,.75))+noise(p*.27)*5.7+noise(p*.95)*1.6);
 ridge=.57*ridge+.43*sin(dot(p,vec2(.32,1.81))+6.2*b+3.*c);
 sea*=.99+.09*ridge+.17*(rip-.5);
 sea+=.26*smoothstep(.87,1.26,ridge*.49+rip*.55+fine*.36);
 }
  if(region==9.){
 float swell=sin(p.x*.62+p.y*1.68+noise(p*.23)*6.1+noise(p*.376)*2.6);
 swell=.55*swell+.45*sin(p.x*1.94+p.y*1.19+c*.49+noise(p*.28)*4.);
 sea*=.73+.33*rip+.16*swell;
 sea+=.37*pow(max(0.,dot(refl,normalize(vec3(-.44,.21,-.91)))),135.);
 sea+=.37*smoothstep(.94,1.38,swell*.36+rip*.66+fine*.45);
 }
 // Show the submerged bed at the ford. Reeds and marsh have still,
 // darker water. Interpolate the response at mixed cells.
 vec4 weights=vec4((1.-w.x)*(1.-w.y),w.x*(1.-w.y),(1.-w.x)*w.y,w.x*w.y);
 vec4 type=vec4(k.y,l.y,m.y,n.y);
 float ford=dot(weights,vec4(equal(type,vec4(3.))));
 float bog=dot(weights,vec4(equal(type,vec4(2.))));
 sea=mix(sea,vec3(.17,.24,.135)*(.61+.64*c+.39*b),bog*.58);
 sea=mix(sea,texture(tiles,vec3(p*.32,7.)).rgb*vec3(.9,1.12,1.07),ford*.67);
 sea+=ford*.24*smoothstep(.57,.86,rip);
 sea*=.52+.48*shadow;
  if(region==3.){
 float shore=1.-smoothstep(-1.,15.,beach);
 float surf=sin(beach*1.41+b*3.+c+fine*.35+chop);
 sea=mix(sea,vec3(.18,.58,.61),shore*.62);
 float foam=(1.-smoothstep(-.5,2.4,beach+rip*1.16))+.89*smoothstep(.78,1.22,surf*.47+rip*.66+fine*.31)*shore;
 sea=mix(sea,vec3(.91,.967,.94),min(1.,foam*(.54+.81*chop)));
 }
  t=mix(t,sea,smoothstep(.12,.79,water));
  if(k.y==4.||k.y==6.)t=mix(t,skyColor(refl),k.y==4.?.14+.48*fres:.23*smoothstep(.48,.7,c*.32+b*.68));
 }
 gl_FragColor=vec4(atmosphere(t,pos),1.);
}`;

// The inner grid remains the pickable simulation mesh. Concentric skirts
// outside it give the horizon depth without extending the playable area.
function outskirts(data, region) {
  const vertices = [],
    indices = [];
  const sea = region === 9,
    alpine = region === 2,
    desert = region === 4;
  const width = 320;
  for (let j = 0; j <= 96; j++) {
    const r = 160 + j * 4.8;
    for (let i = 0; i < width; i++) {
      const u = (i % 80) / 40 - 1,
        s = Math.floor(i / 80);
      const x = [u, 1, -u, -1][s],
        z = [-1, u, 1, -u][s];
      const edge = heightAt(data, x * 160, z * 160);
      const X = x * r,
        Z = z * r;
      const mix = Math.min(1, j / 30);
      const wave = (a) =>
        Math.sin((X + Z * 0.41) / a) * Math.cos((Z - X * 0.34) / a);
      const ridge = 1 - Math.abs(wave(52) + wave(24) * 0.39 + wave(9) * 0.13);
      let y =
        edge * (1 - mix) +
        mix *
          ((alpine ? 53 : desert ? 11 : 19) * (ridge + 0.44) +
            wave(15) * 4 +
            wave(5) * 1.6 +
            wave(2));
      const rise = Math.min(1, Math.max(0, (r - 180) / 190));
      const summit = Math.pow(
        1 - Math.abs(wave(64) + 0.22 * wave(23) + 0.09 * wave(10)),
        2,
      );
      if (alpine || region === 6) {
        const mass =
          42 + summit * 70 + wave(22) * 16 + wave(8) * 8 + wave(3) * 4;
        y =
          edge * (1 - mix) +
          mix * (0.3 * edge + 17 * ridge + 6 * wave(11) + 2 * wave(4)) +
          rise * mass;
        if (region === 6) y *= 0.82;
      }
      if (desert) {
        const dune =
          1 -
          Math.abs(Math.sin(0.044 * X + 0.32 * Math.sin(Z * 0.06) + wave(42)));
        y =
          edge * (1 - mix) +
          mix * (dune * 6.8 + wave(29) * 4.1 + 3) +
          rise * (13 + 34 * summit + wave(9) * 4 + wave(4) * 1.6);
      }
      if (region === 3 && X < 130) y *= Math.min(1, (130 - X) / 56);
      if (sea || (region === 3 && X >= 130)) y = 0;
      vertices.push(X, y, Z);
      const a = j * width + i,
        b = j * width + ((i + 1) % width);
      if (j) indices.push(a - width, b - width, a, b - width, b, a);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
function foliage(scene, items, map, uniforms, tree, msaa = false, batch = -1) {
  if (!items.length) return;
  const geo = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1));
  geo.instanceCount = items.length;
  const flat = new Float32Array(items.length * 8);
  for (let i = 0; i < items.length; i++) flat.set(items[i], i * 8);
  items.length = 0;
  const buffer = new T.InstancedInterleavedBuffer(flat, 8);
  geo.setAttribute("origin", new T.InterleavedBufferAttribute(buffer, 3, 0));
  geo.setAttribute("shape", new T.InterleavedBufferAttribute(buffer, 4, 3));
  geo.setAttribute("tint", new T.InterleavedBufferAttribute(buffer, 1, 7));
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    // Coverage preserves depth within an instanced stand, without sorting trees.
    alphaToCoverage: tree && msaa,
    defines: tree && !msaa ? { SCREEN_DOOR: 1 } : {},
    uniforms: {
      ...uniforms,
      batch: { value: batch },
      leaf: { value: map },
      tree: { value: tree },
    },
    vertexShader: `
 attribute vec3 origin;attribute vec4 shape;attribute float tint;
 varying vec2 v,other;varying vec3 pos;varying float tone,blend;
 uniform bool tree;
 void main(){
 vec3 right=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]); if(cameraPosition.y<0.)right=-right;
 vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 float slope=cameraPosition.y<0.?0.:smoothstep(.35,.94,length(up.xz));
 vec3 axis=tree?vec3(0,1,0):mix(vec3(0,1,0),up,slope);
 float dist=distance(cameraPosition,origin);
 float scale=tree?1.:1.-smoothstep(74.,128.,dist);
 pos=origin+(right*position.x*shape.x+(axis*(uv.y-.5)+vec3(0,.46,0))*shape.y)*scale;
 v=(vec2(shape.w<0.?1.-uv.x:uv.x,uv.y)*.978+.011+vec2(mod(shape.z,2.),1.-floor(shape.z/2.)))*.5;
 other=v;blend=0.;
 if(tree){
  float turn=atan(cameraPosition.x-origin.x,cameraPosition.z-origin.z)*.15915494;
  float aspect=fract(turn+shape.w)*4.;
  vec2 texel=uv*.994+.003;
  v=(texel+vec2(floor(aspect),1.-shape.z))*vec2(.25,.5);
  other=(texel+vec2(mod(floor(aspect)+1.,4.),1.-shape.z))*vec2(.25,.5);
  blend=smoothstep(.402,.598,fract(aspect));
 }
 tone=tint*(tree?.82+.24*uv.y:.76+.39*uv.y);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,
    fragmentShader: `
 ${common}
 varying vec2 v,other;varying vec3 pos;varying float tone,blend;
 uniform sampler2D leaf;uniform vec4 climate;uniform float batch;uniform bool tree;uniform float region;
 void main(){
 vec4 c=texture2D(leaf,v,-.72);
 if(tree){
  vec4 alt=texture2D(leaf,other,-.72);
  float alpha=mix(c.a,alt.a,blend);
  c.rgb=mix(c.rgb*c.a,alt.rgb*alt.a,blend)/max(.001,alpha);
  c.a=alpha;
  float value=dot(c.rgb,vec3(.27,.58,.15));
  float lightSide=dot(normalize(cameraPosition.xz-pos.xz+vec2(.0001)),vec2(-.934,.356));
  float side=fract(v.x*4.);
  float rim=abs(side-.5)*1.6;
  float light=clamp(.24+fract(v.y*2.)*.62+.29*lightSide+rim*.16,.04,1.);
  c.rgb=mix(c.rgb,value*vec3(.99,1.1,.71),.21);
  c.rgb=(c.rgb-.23)*1.21+.215;
  c.rgb*=mix(vec3(.63,.74,.87),vec3(1.27,1.24,1.09),light);
  c.rgb+=vec3(.039,.032,.008)*smoothstep(.41,.6,value);
  if(batch<5. || (batch==6. && v.y<.5)){
    vec3 golden=mix(vec3(1.54,.56,.18),vec3(1.64,1.14,.28),smoothstep(.72,1.14,tone));
    c.rgb=mix(c.rgb,dot(c.rgb,vec3(.27,.58,.15))*golden,climate.y*smoothstep(.06,.27,value));
  }
  if(region==6.)c.rgb=mix(c.rgb,vec3(.85,.89,.98),smoothstep(.145,.51,value));
  if(c.a<.32)discard;
 }else{
    if(c.a<.36)discard;
    bool grain=batch==-1. && v.x>.5 && v.y>.5;
    float lum=dot(c.rgb,vec3(.27,.58,.15));
    if(grain)c.rgb=lum*mix(vec3(.64,1.23,.41),vec3(1.44,1.16,.62),climate.w);
    else c.rgb=mix(c.rgb,lum*vec3(1.33,1.06,.68),climate.x*.83);
 }
 // Keep the trunk rooted. Fade close branches instead of shrinking the tree.
 float opacity=1.;
 if(tree){
  float d=distance(cameraPosition,pos);
  opacity=mix(batch==8.?.91:.49,.97,smoothstep(24.,138.,d))*smoothstep(.5,4.,d)*smoothstep(.32,.68,c.a);
 }
 #ifdef SCREEN_DOOR
  float threshold=fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  if(opacity<=threshold) discard;
  opacity=1.;
 #endif
 gl_FragColor=vec4(atmosphere(c.rgb*tone,pos),opacity);
 }`,
  });
  const mesh = new T.Mesh(geo, mat);
  if (tree) mesh.layers.enable(5);
  mesh.frustumCulled = false;
  scene.add(mesh);
}
function surfaceTiles(image) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const pixels = new Uint8Array(16 * 512 * 512 * 4),
    maps = [];
  for (let i = 0; i < 16; i++) {
    ctx.drawImage(
      image,
      (i % 4) * 512,
      Math.floor(i / 4) * 512,
      512,
      512,
      0,
      0,
      512,
      512,
    );
    const start = i * 512 * 512 * 4;
    pixels.set(ctx.getImageData(0, 0, 512, 512).data, start);
    const t = new T.DataTexture(
      pixels.subarray(start, start + 512 * 512 * 4),
      512,
      512,
    );
    t.colorSpace = T.SRGBColorSpace;
    maps.push(t);
  }
  const tiles = new T.DataArrayTexture(pixels, 512, 512, 16);
  for (const t of [...maps, tiles]) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.generateMipmaps = true;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.magFilter = T.LinearFilter;
    t.anisotropy = 4;
    t.needsUpdate = true;
  }
  return { tiles, maps };
}
export function landscape(scene, data, redraw, renderer) {
  const region = regions.indexOf(data.region),
    height = (x, z) => heightAt(data, x, z);
  const geometry = new T.PlaneGeometry(320, 320, 80, 80).rotateX(-Math.PI / 2);
  for (let i = 0; i < data.heights.length; i++)
    geometry.attributes.position.setY(i, data.heights[i]);
  geometry.computeVertexNormals();
  const field = new T.Mesh(
    geometry,
    new T.MeshLambertMaterial({ color: 0x848765 }),
  );
  scene.add(field);
  const loader = new T.TextureLoader();
  const ready = Promise.all(
    [
      "tiles.jpg",
      "sky.jpg",
      "plants.webp",
      "biome.webp",
      "stone.jpg",
      "strata.jpg",
      "masonry.jpg",
      ...Array.from({ length: 8 }, (_, i) => "canopy-" + i + ".webp"),
    ].map(async (file) => {
      const url = new URL("land/" + file, import.meta.url).href;
      try {
        return await loader.loadAsync(url);
      } catch {
        return loader.loadAsync(url);
      }
    }),
  ).then(([atlas, sky, plants, biome, stone, strata, masonry, ...sheets]) => {
    const { tiles, maps } = surfaceTiles(atlas.image);
    atlas.dispose();
    for (const t of [stone, strata, masonry]) {
      t.colorSpace = T.SRGBColorSpace;
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.anisotropy = 4;
      maps.push(t);
    }
    // Remove light fringes before generating mip levels. Otherwise fine twigs
    // become white outlines against the forest at medium distance.
    for (const t of [plants, biome]) {
      const img = t.image,
        can = document.createElement("canvas");
      can.width = img.width;
      can.height = img.height;
      const ctx = can.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const frame = ctx.getImageData(0, 0, img.width, img.height),
        d = frame.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = Math.min(d[i], d[i + 1], d[i + 2]);
        if (lum > 137 && !(t === biome && i < img.width * img.height * 2)) {
          const keep = Math.max(0, (197 - lum) / 60);
          d[i + 3] *= keep;
          d[i] *= keep;
          d[i + 1] *= keep;
          d[i + 2] *= keep;
        }
      }
      ctx.putImageData(frame, 0, 0);
      t.image = can;
      t.needsUpdate = true;
    }
    const codes = new Uint8Array(321 * 321 * 4);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 2048;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 2048, 2048);
    ctx.scale(6.4, 6.4);
    ctx.translate(160, 160);
    const shade = new T.CanvasTexture(canvas);
    shade.flipY = false;
    const grid = new T.DataTexture(codes, 321, 321);
    grid.needsUpdate = true;
    const mist =
      region === 4
        ? [0.94, 0.83, 0.66]
        : region === 6
          ? [0.81, 0.87, 0.94]
          : [0.76, 0.821, 0.846];
    // Smooth the signed distance to the beach along the coast, retaining the
    // location of every inlet. Only the generated coast uses a single shoreline.
    const shore = new Uint8Array(321);
    for (let j = 0; j <= 320; j++) {
      let sum = 0;
      for (let a = -2; a <= 2; a++)
        sum +=
          (3 - Math.abs(a)) *
          (data.ground[Math.max(0, Math.min(320, j + a))].indexOf("w") - 272);
      shore[j] = Math.max(0, Math.min(255, (sum * 255) / (64 * 9)));
    }
    const shoreline = new T.DataTexture(shore, 1, 321, T.RedFormat);
    shoreline.minFilter = shoreline.magFilter = T.LinearFilter;
    shoreline.needsUpdate = true;
    const at = localGrowth(data),
      climate = at(0);
    const uniforms = {
      climate: {
        value: new T.Vector4(
          climate.dry,
          climate.autumn,
          climate.crop,
          ["Ripe", "Stubble"].includes(climate.stage) ? 1 : 0,
        ),
      },
      shoreline: { value: shoreline },
      tiles: { value: tiles },
      sky: { value: sky },
      grid: { value: grid },
      shade: { value: shade },
      region: { value: region },
      mist: { value: mist },
      haze: {
        value:
          region === 9
            ? 0.00194
            : region === 8
              ? 0.0052
              : region === 2 || region === 6
                ? 0.0031
                : 0.0033,
      },
    };
    scene.fog = new T.Fog(new T.Color(...mist).convertSRGBToLinear(), 90, 725);
    const dome = new T.Mesh(
      new T.SphereGeometry(1220, 48, 32),
      new T.ShaderMaterial({
        uniforms,
        depthWrite: false,
        side: T.BackSide,
        vertexShader: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
        fragmentShader: `${common}
 varying vec3 d;void main(){gl_FragColor=vec4(skyColor(normalize(d)),1.);}`,
      }),
    );
    dome.layers.enable(5);
    dome.frustumCulled = false;
    dome.renderOrder = -5;
    scene.add(dome);
    field.material.dispose();
    field.material = new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      vertexShader: `varying vec3 pos,N;void main(){pos=position;N=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader: fieldFragment,
    });
    const far = outskirts(data, region);
    scene.add(new T.Mesh(far, field.material));
    field.userData.outskirts = far;
    let seed = hash(data.seed ?? data.title);
    const rnd = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    let left = 321,
      right = -1;
    for (const row of data.ground) {
      const start = row.indexOf("b");
      if (start !== -1) left = Math.min(left, start);
      right = Math.max(right, row.lastIndexOf("b"));
    }
    const wood = Array.from({ length: 9 }, () => []),
      grass = [],
      brush = [],
      models = new Map(),
      obj = new T.Object3D();
    function part(
      tile,
      x,
      y,
      z,
      w,
      h,
      d,
      yaw = 0,
      pitch = 0,
      roll = 0,
      color = 0xffffff,
      shape = "box",
    ) {
      if (shape === "rock") {
        const cliff = Math.max(w, d) > 2.35;
        shape = "rock" + (Math.abs(Math.floor(x * 19 + z * 13)) % 4);
        if (cliff) {
          tile = 17;
          color = 0xbad9e2;
          yaw = 0.31 + 0.44 * Math.sin(z * 0.33) + yaw * 0.12;
          pitch *= 0.47;
          roll = roll * 0.61 - 0.28;
        }
      }
      const key = tile + shape;
      if (!models.has(key)) models.set(key, { tile, shape, parts: [] });
      obj.position.set(x, y, z);
      obj.rotation.set(pitch, yaw, roll, "YXZ");
      obj.scale.set(w, h, d);
      obj.updateMatrix();
      models.get(key).parts.push([obj.matrix.clone(), new T.Color(color)]);
    }
    function shadow(x, z, r, long) {
      ctx.save();
      ctx.translate(x, z);
      ctx.rotate(-0.43);
      ctx.scale(r + long * 0.5, r);
      const g = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1);
      g.addColorStop(0, "rgba(0,0,0,.87)");
      g.addColorStop(0.64, "rgba(0,0,0,.52)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    const forestSeed = hash("forest:" + seed);
    function tree(x, y, z, h, local) {
      const species = resolveTree(forest, forestSeed, x, z, local);
      const deciduous = species < 10 || species === 13;
      const bare =
        deciduous &&
        Math.abs(Math.sin(x * 9.67 + z * 2.37) * 563.7) % 1 >= at(y).leaf;
      const index = bare ? 8 : Math.floor(species / 2),
        row = species % 2;
      if (bare && !sheets[8]) sheets[8] = branches();
      const yaw = (((Math.sin(x * 11.7 + z * 13.9) * 19237.4) % 1) + 1) % 1;
      const width = h * (0.89 + 0.21 * ((yaw * 151) % 1));
      const tint = 0.84 + 0.24 * ((yaw * 89) % 1);
      wood[index].push([x, y - 0.025, z, width, h, row, yaw, tint]);
      if (Math.max(Math.abs(x), Math.abs(z)) > 160) return;
      shadow(x, z, width * (bare ? 0.08 : 0.23), h * (bare ? 0.07 : 0.19));
      // A fixed aspect facing the sun keeps shadows stable as the user orbits.
      const img = sheets[index].image,
        side = Math.floor((yaw + 0.3125) * 4 + 0.5) % 4;
      ctx.save();
      ctx.translate(x, z);
      ctx.transform(0.356, 0.934, -0.904, 0.344, 0, 0);
      ctx.globalAlpha = 0.91;
      ctx.drawImage(
        img,
        (side * img.width) / 4,
        (row * img.height) / 2,
        img.width / 4,
        img.height / 2,
        -width / 2,
        -h,
        width,
        h,
      );
      ctx.restore();
    }
    const forest = data.forestStyle;
    scatter(data, forestSeed, region, (x, z, h, id) =>
      tree(x, height(x, z), z, h, id),
    );
    function plant(x, z, h, i) {
      const y = height(x, z),
        p = at(y);
      h *=
        i === 1
          ? p.crop
          : i === 2
            ? p.reeds
            : i === 3
              ? 0.2 + 0.8 * p.leaf
              : i === 7 || i === 0
                ? p.grass
                : 1;
      (i >= 4 ? brush : grass).push([
        x,
        y,
        z,
        h * (i === 7 ? 2.76 + rnd() : 1.1 + rnd() * 0.94),
        h,
        i % 4,
        rnd() - 0.5,
        i === 7 ? 0.86 + rnd() * 0.32 : 0.72 + rnd() * 0.41,
      ]);
    }
    function house(x, y, z) {
      cottage(part, x, y, z);
      shadow(x, z, 4.6, 2);
    }
    // Worn ground around the generated houses. Do not scatter tall plants
    // through the alleys or change the mapped movement surfaces.
    const yards=new Uint8Array(321*321);
    for(const s of data.urban?.structures||[]){
      if(s.kind!=="townhouse")continue;
      const i=160+Math.round(s.x),j=160+Math.round(s.z);
      for(let z=j-3;z<=j+3;z++)for(let x=i-3;x<=i+3;x++){
        const d=(i-x)**2+(j-z)**2;
        if(d<=11)yards[z*321+x]=Math.max(yards[z*321+x],d<=5?2:1);
      }
    }
    for (let j = 0; j < 321; j++)
      for (let i = 0; i < 321; i++) {
        const original=data.ground[j][i],yard=yards[j*321+i];
        const code = yard&&(original==="g"||original==="q")?(yard===2?"u":"d"):original,
          at = (j * 321 + i) * 4;
        codes[at] = data.urban && code==="b"?kinds.w:kinds[code];
        codes[at + 1] = data.urban && code==="b"?1:responses[code] ?? 0;
        const x = i - 160,
          z = j - 160,
          y = height(x, z),
          r = rnd();
        if (code === "f" || code === "o") {
          if (rnd() < 0.14) plant(x, z, 0.55 + rnd() * 1.23, 3);
        }
        if (region === 2 && code === "l" && r > 0.974)
          tree(
            x,
            y,
            z,
            6 + rnd() * 10,
            chooseSpecies(forestSeed, x, z, "alpine"),
          );
        const patch =
          Math.sin(x * 0.31 + Math.sin(z * 0.13) * 2) +
          Math.cos(z * 0.42 + x * 0.16);
        if (code === "g" || code === "o" || code === "y") {
          if (r < 0.94 + patch * 0.39) {
            for (let a = 0; a < 3; a++)
              plant(
                x + rnd() - 0.5,
                z + rnd() - 0.5,
                (0.18 + rnd() * 0.4) * (1 + patch * 0.21),
                rnd() < 0.017 ? 0 : 7,
              );
          }
          if (r < 0.012 && patch > 0.6) plant(x, z, 0.67 + rnd() * 0.73, 3);
        }
        if (
          code === "p" &&
          r < 0.035 &&
          patch > 0.35 &&
          (region !== 3 || x < 118)
        ) {
          plant(x + rnd(), z + rnd(), 0.38 + rnd() * 0.61, 6);
          shadow(x + 0.34, z, 0.57, 0.65);
        }
        if (
          region === 4 &&
          code === "p" &&
          patch > 1.1 &&
          r < 0.21 &&
          Math.cos(x * 0.084) + Math.sin(z * 0.1 + x * 0.017) > 1.43
        ) {
          const size = 0.21 + 1.66 * Math.pow(rnd(), 2);
          part(
            15,
            x,
            y - 0.16,
            z,
            size * 1.45,
            size * 0.74,
            size * 1.2,
            r * 45,
            0.14,
            0.1,
            0xffe6cd,
            "rock",
          );
          shadow(x + size, z, size * 1.4, size);
        }
        if (region === 3 && x > 115 && x < 151 && patch > 1.3 && r < 0.12) {
          const size = (0.32 + rnd() * 1.34) * (patch - 0.82);
          part(
            7,
            x,
            y - 0.12,
            z,
            size * 1.3,
            size * 0.82,
            size,
            r * 43,
            0.18,
            rnd(),
            0x928779,
            "rock",
          );
          shadow(x, z, size * 1.4, size);
        }
        if (
          (code === "g" || code === "o") &&
          (region === 1 || region === 5) &&
          r < 0.42
        ) {
          if ([-2, 2].some((d) => "wav".includes(data.ground[j + d]?.[i])))
            plant(x + rnd(), z, 0.42 + rnd() * 0.94, 2);
        }
        if (
          code === "n" &&
          patch > 0.8 &&
          r < 0.011 &&
          ![-3, 3].some(
            (a) =>
              data.ground[j + a]?.[i] === "i" ||
              data.ground[j]?.[i + a] === "i",
          )
        )
          tree(
            x,
            y,
            z,
            5 + rnd() * 8.3,
            chooseSpecies(forestSeed, x, z, "winter"),
          );
        if (code === "r" && r < 0.018 && region === 2)
          tree(x, y, z, 5 + rnd() * 8, 11);
        if (code === "q")
          for (let a = 0; a < 4; a++)
            plant(x + rnd() - 0.5, z + rnd() - 0.5, 1.15 + rnd() * 0.55, 7);
        if (code === "c")
          for (let a = 0; a < 2; a++)
            plant(x + rnd() * 0.56, z + rnd() - 0.5, 0.74 + rnd() * 0.44, 1);
        if (code === "a" || code === "e")
          if (code === "e" || r < 0.15) plant(x, z, 0.7 + rnd() * 1.32, 2);
        if (code === "v" && r < 0.14) {
          const size = 0.1 + 0.32 * Math.abs(Math.sin(z * 1.76 + x * 3.1));
          part(
            7,
            x,
            y - 0.02,
            z,
            size * 1.54,
            size * 0.58,
            size,
            r * 26,
            0.18,
            0.26,
            0xaea796,
            "rock",
          );
          shadow(x, z, size * 1.4, size);
        }
        if (code === "y") {
          if (r < 0.062) {
            const len = 1.2 + rnd() * 1.7,
              angle = rnd() * 6.28;
            part(
              14,
              x,
              y + 0.25,
              z,
              0.28,
              len,
              0.28,
              angle,
              1.53,
              0,
              0xffce96,
              "log",
            );
            part(
              14,
              x + 0.16,
              y + 0.28,
              z,
              0.07,
              0.45,
              0.07,
              angle + 0.6,
              0.82,
              0,
              0xcac0a6,
              "log",
            );
            shadow(x, z, 0.69, len);
          }
          if (rnd() < 0.061) plant(x + rnd(), z + rnd(), 0.61 + rnd(), 3);
          if (rnd() < 0.015) tree(x, y, z, 6 + rnd() * 6, 10);
        }
        if (
          (code === "l" && r < 0.024) ||
          (code === "r" && r < 0.22) ||
          (code === "j" && r < 0.31) ||
          ("pgmn".includes(code) && r < 0.0026)
        ) {
          const size =
            (code === "l"
              ? 4.4
              : code === "r"
                ? 1.1
                : code === "j"
                  ? 0.61
                  : 0.32) *
            (0.25 + rnd());
          part(
            7,
            x,
            y,
            z,
            size * (0.76 + rnd()),
            size * (code === "l" ? 0.42 + rnd() * 1.67 : 0.34 + rnd()),
            size,
            rnd() * 6,
            0.41 * rnd(),
            rnd() * 0.32,
            code === "p" ? 0xfce6be : 0xd9dae2,
            "rock",
          );
          shadow(x + 0.18 * size, z, size * 1.42, size * 0.64);
        }
        if (code === "x") {
          part(14, x, y + 2.99, z - 0.726, 1.01, 0.1, 0.082);
          if (i % 4 === 0)
            part(
              14,
              x,
              y + 2.18,
              z - 0.71,
              0.14,
              0.64,
              0.06,
              0,
              0,
              0,
              0x211810,
            );
          part(16, x, y + 1.6, z, 1.01, 3.5, 1.4, 0, 0, 0, 0xd7d5ce);
          part(18, x, y + 0.26, z, 1.01, 0.92, 1.72);
          part(16, x, y + 3.26, z, 1.01, 0.21, 1.61);
          if (i % 12 === 0) {
            part(16, x, y + 2.17, z, 3.21, 5.35, 3.2);
            part(18, x, y + 4.74, z, 3.54, 0.34, 3.54);
            for (const a of [-1, 0, 1])
              part(16, x + a * 1.31, y + 5.23, z - 1.42, 0.65, 0.82, 0.62);
            part(14, x, y + 3.22, z - 1.63, 0.19, 0.95, 0.1, 0, 0, 0, 0x151815);
            for (const side of [-1, 1]) {
              part(16, x + side * 1.52, y + 2.04, z - 0.12, 0.49, 5.2, 3.71);
              for (const d of [-1, 0, 1])
                part(
                  16,
                  x + side * 1.46,
                  y + 5.23,
                  z + d * 1.24,
                  0.62,
                  0.87,
                  0.61,
                );
              for (const d of [-1, 1])
                part(
                  18,
                  x + side * 1.72,
                  y + 4.32,
                  z + d * 1.1,
                  0.45,
                  0.58,
                  0.38,
                );
            }
            part(18, x, y + 0.34, z, 3.93, 1.12, 4.02);
            part(18, x, y + 4.68, z, 4, 0.34, 4.06);
            // Alternate open towers and roofed watch posts.
            if (i % 24 === 0) {
              for (const a of [-1, 1])
                for (const b of [-1, 1])
                  part(
                    14,
                    x + a * 1.41,
                    y + 5.88,
                    z + b * 1.39,
                    0.19,
                    1.95,
                    0.19,
                  );
              part(14, x, y + 6.65, z, 3.8, 0.22, 3.82);
              part(
                13,
                x,
                y + 7.82,
                z,
                3.27,
                2.38,
                3.27,
                Math.PI * 0.25,
                0,
                0,
                0xbec5ce,
                "cap",
              );
              part(14, x, y + 9.04, z, 0.18, 0.65, 0.18);
            }
            shadow(x + 1, z - 0.5, 2.5, 2);
          }
          if (i % 2) {
            part(16, x, y + 3.74, z, 0.95, 0.9, 1.43);
            part(18, x, y + 4.18, z, 1.06, 0.14, 1.57);
          }
          if (i % 6 === 0) part(18, x, y + 1.23, z - 0.84, 0.72, 3.08, 0.66);
          part(18, x, y + 3.23, z - 0.77, 1.01, 0.22, 0.25);
          shadow(x + 0.4, z - 0.2, 1, 1);
        }
        if (code === "s" || code === "k") {
          for (let a = -1; a <= 1; a += 2)
            part(
              14,
              x + a * 0.23,
              y + 0.77,
              z,
              0.105,
              1.3,
              0.105,
              0,
              0.54,
              a * 0.22,
              0xc0a482,
              "log",
            );
          if (code === "k") {
            part(14, x, y + 1, z, 1.04, 0.4, 0.35);
            part(14, x, y + 0.51, z, 1.04, 0.33, 0.32);
            part(
              14,
              x,
              y + 1.3,
              z,
              0.14,
              0.81,
              0.14,
              0,
              0.24,
              0.09,
              0xd3c18d,
              "log",
            );
          }
          shadow(x + 0.44, z, 0.38, 1.65);
        }
        if (code === "s" && i % 3 === 0)
          part(14, x, y + 0.71, z - 0.41, 2.95, 0.14, 0.12);
        if (code === "t" && data.ground[j + 1]?.[i] !== "t") {
          part(14, x, y + 0.18, z, 1.04, 0.23, 0.26);
          part(14, x, y + 0.45, z, 1.03, 0.22, 0.21);
          if (i % 2 === 0) part(14, x, y + 0.33, z - 0.24, 0.16, 0.9, 0.16);
          shadow(x, z, 1, 1);
        }
        if (
          !data.urban && code === "h" &&
          data.ground[j - 1]?.[i] !== "h" &&
          data.ground[j][i - 1] !== "h"
        )
          house(x + 4, height(x + 4, z + 4), z + 4);
        if (
          !data.urban && code === "b" &&
          (i === left || i === right) &&
          data.ground[j - 1]?.[i] !== "b"
        ) {
          let count = 0;
          while (data.ground[j + count]?.[i] === "b") count++;
          const mid = z + count * 0.5 - 0.5;
          part(14, x, y + 0.94, mid, 0.24, 0.21, count + 0.35);
          part(14, x, y + 0.32, mid, 0.16, 0.15, count + 0.35);
          for (let a = 0; a < count; a += 2) {
            part(14, x, y + 0.46, z + a, 0.23, 1.43, 0.23);
            shadow(x + 0.25, z + a, 0.3, 1.3);
          }
        }
        // A continuous row of boards across the channel avoids seams along
        // bends. The two outside files of bridge cells carry the rails.
        if (!data.urban && code === "b" && data.ground[j][i - 1] !== "b") {
          let count = 0;
          while (data.ground[j][i + count] === "b") count++;
          for (let offset = 0; offset < count; offset += 4) {
            const width = Math.min(count - offset, 4);
            const center = x + offset + (width - 1) / 2;
            for (let a = -1; a <= 1; a++) {
              part(
                14,
                center,
                height(center, z) + 0.046,
                z + a / 3,
                width - 0.012,
                0.135,
                0.322,
                0,
                0,
                0,
                (j + a) % 3 === 0 ? 0xe9d6c1 : 0xffffff,
              );
            }
          }
        }
      }
    // The foundation follows the registered polygon. The upper church is illustrative.
    for(const s of data.urban?.structures||[]){
      if(!s.outline)continue;
      const shape=new T.Shape(s.outline.map(([x,z])=>new T.Vector2(x,-z)));
      const base=height(s.x,s.z);
      const bottom=Math.min(base,...s.outline.map(([x,z])=>height(x,z)))-.5;
      const depth=Math.max(base+Math.min(4,s.length*.13),...s.outline.map(([x,z])=>height(x,z)+.5))-bottom;
      const body=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}).rotateX(-Math.PI/2);
      const stone=new T.Mesh(body,new T.MeshLambertMaterial({color:0xc2ac8a}));
      stone.position.y=bottom;
      stone.castShadow=stone.receiveShadow=true;
      scene.add(stone);
    }
    townHouses(scene,data.urban,height,uniforms);
    urbanModels(data,part,height,shadow);
    const p = far.attributes.position;
    for (let i = 320; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        y = p.getY(i);
      if (region === 6 && rnd() < 0.27 && y < 32)
        tree(
          x,
          y - 1.6,
          z,
          7 + rnd() * 11,
          chooseSpecies(forestSeed, x, z, "winter"),
        );
      if (
        [4, 6, 9].includes(region) ||
        (region === 3 && x > 88) ||
        (region === 2 && y > 65)
      )
        continue;
      if (rnd() < 0.21 + 0.15 * Math.sin(x * 0.062 + z * 0.043))
        tree(
          x,
          y - 1.4,
          z,
          6 + rnd() * 10,
          chooseSpecies(
            forestSeed,
            x,
            z,
            region === 2 ? "alpine" : region === 3 ? "dry" : "dense",
          ),
        );
    }
    for (const { tile, shape, parts } of models.values()) {
      const g =
        shape === "cap"
          ? new T.ConeGeometry(1, 1, 4)
          : shape === "box"
            ? new T.BoxGeometry()
            : shape === "log"
              ? new T.CylinderGeometry(0.56, 1, 2, 7)
              : new T.IcosahedronGeometry(1, 2);
      if (shape.startsWith("rock")) {
        const attr = g.attributes.position;
        for (let v = 0; v < attr.count; v++) {
          const x = attr.getX(v),
            y = attr.getY(v),
            z = attr.getZ(v);
          const variant = Number(shape.at(-1)),
            power = variant % 2 ? 0.86 : 0.72;
          const ridge =
            0.128 * Math.sin(8 * y + variant) +
            0.12 * Math.cos(7 * x + 7 * z + variant) +
            0.061 * Math.cos(12 * z + variant);
          const f = 1 + ridge;
          const cut = (t) => Math.sign(t) * Math.pow(Math.abs(t), power);
          attr.setXYZ(
            v,
            cut(x) * f + y * 0.15,
            Math.min(0.84 + 0.06 * variant, cut(y) * f) + x * 0.26 + z * 0.13,
            cut(z) * f - y * 0.08,
          );
        }
        g.computeVertexNormals();
      }
      const mesh = new T.InstancedMesh(
        g,
        new T.MeshLambertMaterial({
          map: maps[tile],
          emissive: tile === 14 ? 0x110e09 : 0x0b0c0e,
        }),
        parts.length,
      );
      const rock = shape.startsWith("rock");
      if (rock || tile === 16 || tile === 18) {
        // Physical texture scale stays constant across blocks of different sizes.
        mesh.material.customProgramCacheKey = () =>
          rock ? "bedrock" : "stonework";
        mesh.material.onBeforeCompile = (shader) => {
          shader.vertexShader =
            "varying vec3 wp;\n" +
            shader.vertexShader.replace(
              "#include <begin_vertex>",
              "#include <begin_vertex>\nwp=(instanceMatrix*vec4(position,1.)).xyz;",
            );
          shader.fragmentShader =
            "varying vec3 wp;\n" +
            shader.fragmentShader.replace(
              "#include <map_fragment>",
              `
            vec3 weights=abs(normalize(cross(dFdx(wp),dFdy(wp))));
            weights=pow(weights,vec3(5.));weights/=max(.001,dot(weights,vec3(1.)));
            vec3 u=wp/${rock ? "6.8" : "3.1"};
            ${rock ? "u.y+=.32*u.z-.16*u.x+.052*sin(wp.z*.83)+.013*sin(wp.x*3.1);" : ""}
            diffuseColor.rgb*=texture2D(map,u.zy).rgb*weights.x+texture2D(map,u.xz).rgb*weights.y+texture2D(map,u.xy).rgb*weights.z;
            ${rock ? "float bed=sin(wp.y*9.+wp.x*.81+wp.z*.43);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.32,.54,.14))),.54)*(1.46+.14*bed);" : ""}
          `,
            );
        };
      }
      const setup = mesh.material.onBeforeCompile.bind(mesh.material);
      const cacheKey = mesh.material.customProgramCacheKey();
      mesh.material.customProgramCacheKey = () => cacheKey + "-shade";
      mesh.material.onBeforeCompile = (shader, context) => {
        setup(shader, context);
        shader.uniforms.depth = uniforms.depth;
        shader.uniforms.sunSpace = uniforms.sunSpace;
        shader.vertexShader =
          "varying vec3 shadowWorld;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nshadowWorld=(instanceMatrix*vec4(position,1.)).xyz;",
          );
        shader.fragmentShader =
          shadowShader +
          "\nvarying vec3 shadowWorld;\n" +
          shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
          if(cameraPosition.y<0.&&shadowWorld.y<.03)discard;
          float shade=occlusion(shadowWorld);
          outgoingLight*=mix(vec3(.53,.61,.73),vec3(1.12,1.08,1.03),shade);
          #include <opaque_fragment>
        `,
          );
      };
      parts.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, c);
      });
      if (rock) mesh.userData.groundRock = true;
      mesh.layers.enable(4);
      mesh.layers.enable(5);
      scene.add(mesh);
    }

    foliage(scene, brush, biome, uniforms, false, false, -2);
    const msaa = renderer.getContext().getContextAttributes()?.antialias;
    wood.forEach((batch, i) =>
      foliage(scene, batch, sheets[i], uniforms, true, msaa, i),
    );
    foliage(scene, grass, plants, uniforms, false);
    scene.userData.reflect = lightPass(scene, renderer, region, uniforms);
    redraw();
  });
  return { field, ready };
}
