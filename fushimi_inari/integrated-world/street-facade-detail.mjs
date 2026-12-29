import * as THREE from 'three';
import {Fn,float,vec3,texture,materialColor,vertexColor,positionWorld,normalWorld,positionView,normalView,faceDirection,dot,max,min,mix,smoothstep,select,uniform} from 'three/tsl';

// Shared surface detail for the shop streets (Inari-shinmichi, Urasandō,
// Hommachi) and the mountain tea houses. Most of their facades are flat
// vertex-coloured batches, several without UVs, so one world-projected detail
// field is chosen per fragment from the surface's own colour: board seams and
// grain on brown timber, soft mottling on pale plaster, speckle on grey stone
// and ribs on painted metal. One 512² texture, one sample, screen-space bump:
// no extra lights, draw calls, tangents or UV channels. The detail is generic
// and original; it never claims the finish of an individual building.
export const FACADE_DETAIL_METRES=2;
const SIZE=512;
const hash=(x,y)=>{let n=Math.imul(x+19,374761393)^Math.imul(y+83,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;};
function noise(u,v,cx,cy=cx){
 const x=u*cx,y=v*cy,ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
 const s=(a,b)=>hash(((a%cx)+cx)%cx,((b%cy)+cy)%cy);
 return THREE.MathUtils.lerp(THREE.MathUtils.lerp(s(ix,iy),s(ix+1,iy),sx),THREE.MathUtils.lerp(s(ix,iy+1),s(ix+1,iy+1),sx),sy);
}

// Channels (0.5 = neutral): R timber boards, G plaster, B granite, A metal ribs.
export function facadeDetailData(size=SIZE){
 const data=new Uint8Array(size*size*4),boards=10,ribs=32;
 const seam=(t,w)=>1-THREE.MathUtils.smoothstep(Math.abs(t-Math.round(t)),0,w);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)/size,v=(y+.5)/size,i=(y*size+x)*4,n=hash(x,y)-.5;
  // Vertical boards 0.2 m wide: per-board tone, warped grain, dark seams.
  const board=Math.floor(u*boards),tone=hash(board,3)-.5,warp=(noise(u,v,8,3)-.5)*.9;
  const grain=Math.sin((u*boards-board+warp)*Math.PI*(9+tone*4)+noise(u,v,4,40)*3)*.5;
  const knot=Math.exp(-(((u*boards%1-.5-tone*.4)/.08)**2+((v*3%1-.5+tone)/.05)**2));
  const wood=.5+tone*.16+grain*.07+(noise(u,v,boards,64)-.5)*.1+n*.03-seam(u*boards,.012)*.38-knot*.16;
  // Lime plaster: two scales of mottling and rare hairline cracks.
  const crack=Math.max(0,1-Math.abs(noise(u,v,6)-.5)*90)*(noise(u,v,3)>.62?1:0);
  const plaster=.5+(noise(u,v,6)-.5)*.16+(noise(u,v,24)-.5)*.08+n*.035-crack*.16;
  // Granite: dark and light flecks over a gentle cloud.
  const fleck=hash(x>>1,y>>1),granite=.5+(noise(u,v,10)-.5)*.12+n*.06+(fleck>.93?-.22:fleck<.06?.16:0);
  // Pressed ribs (roller shutters, roof sheet) every 62.5 mm.
  const rib=Math.cos((v*ribs%1)*Math.PI*2),metal=.5+rib*.2+n*.02-seam(v*ribs,.03)*.18;
  const c=[wood,plaster,granite,metal];
  for(let k=0;k<4;k++)data[i+k]=Math.round(THREE.MathUtils.clamp(c[k],0,1)*255);
 }
 return data;
}

export function createFacadeDetailTexture(){
 const t=new THREE.DataTexture(facadeDetailData(),SIZE,SIZE,THREE.RGBAFormat);
 t.name='Shop street shared facade detail';t.colorSpace=THREE.NoColorSpace;
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;t.needsUpdate=true;
 return t;
}

// Pure mirror of the shader's weights, used by tests and for audit counts.
const smooth=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b);
export function facadeWeights([r,g,b],metalness=0){
 const lum=.3*r+.59*g+.11*b,sat=Math.max(r,g,b)-Math.min(r,g,b),warm=r-b;
 const metal=smooth(.25,.45,metalness),hue=g/Math.max(r,1e-4);
 // Timber is warm but not vermilion: green stays above a third of red.
 const wood=smooth(.025,.045,warm)*smooth(.3,.42,hue)*(1-smooth(.3,.5,lum))*(1-metal);
 const plaster=smooth(.42,.62,lum)*(1-smooth(.18,.3,sat))*(1-metal);
 const stone=(1-smooth(.05,.12,sat))*smooth(.2,.32,lum)*(1-smooth(.55,.7,lum))*(1-metal);
 return {wood,plaster,stone,metal,lum,sat};
}

export function applyFacadeDetail(original,map,strength){
 const material=original.isMeshPhysicalMaterial?new THREE.MeshPhysicalNodeMaterial():new THREE.MeshStandardNodeMaterial();
 (original.isMeshPhysicalMaterial?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial).prototype.copy.call(material,original);
 material.name=`${original.name||'Facade'} · street detail`;
 material.userData={...original.userData,streetFacadeDetail:true};
 // Same texture object for every converted material: one upload, one binding.
 material.streetFacadeDetailMap=map;
 const metalness=float(original.metalness??0);
 const base=original.vertexColors?materialColor.rgb.mul(vertexColor().rgb):materialColor.rgb;
 const a=normalWorld.abs();
 const useY=a.y.greaterThan(a.x).and(a.y.greaterThan(a.z)),useX=a.x.greaterThan(a.z);
 const uvw=select(useY,positionWorld.xz,select(useX,positionWorld.zy,positionWorld.xy)).div(FACADE_DETAIL_METRES);
 const d=texture(map,uvw);
 const lum=dot(base,vec3(.3,.59,.11)),sat=max(max(base.r,base.g),base.b).sub(min(min(base.r,base.g),base.b)),warm=base.r.sub(base.b);
 const metal=smoothstep(.25,.45,metalness),rest=float(1).sub(metal);
 const hue=base.g.div(max(base.r,1e-4));
 const wood=smoothstep(.025,.045,warm).mul(smoothstep(.3,.42,hue)).mul(float(1).sub(smoothstep(.3,.5,lum))).mul(rest);
 const plaster=smoothstep(.42,.62,lum).mul(float(1).sub(smoothstep(.18,.3,sat))).mul(rest);
 const stone=float(1).sub(smoothstep(.05,.12,sat)).mul(smoothstep(.2,.32,lum)).mul(float(1).sub(smoothstep(.55,.7,lum))).mul(rest);
 const k=uniform(strength);
 // Painted or printed colours keep a quiet 15% of plaster grain.
 const generic=float(1).sub(max(max(wood,plaster),max(stone,metal))).mul(.15);
 const centred=d.sub(.5);
 const albedo=centred.r.mul(wood.mul(1.1)).add(centred.g.mul(plaster.add(generic).mul(.6))).add(centred.b.mul(stone)).add(centred.a.mul(metal.mul(.5)));
 material.colorNode=materialColor.rgb.mul(albedo.mul(k).add(1));
 // Height in metres: seams 3 mm, ribs 4 mm, stone and plaster below 1 mm.
 const height=centred.r.mul(wood.mul(.006)).add(centred.g.mul(plaster.add(generic).mul(.0012))).add(centred.b.mul(stone.mul(.0016))).add(centred.a.mul(metal.mul(.008))).mul(k);
 material.normalNode=Fn(()=>{
  const sx=positionView.dFdx(),sy=positionView.dFdy(),n=normalView;
  const r1=sy.cross(n),r2=n.cross(sx),det=sx.dot(r1).mul(faceDirection);
  const grad=det.sign().mul(height.dFdx().mul(r1).add(height.dFdy().mul(r2)));
  return det.abs().mul(n).sub(grad).normalize();
 })();
 material.needsUpdate=true;
 return material;
}

// Only static architecture: these groups hold walls, roofs, shutters, curbs
// and lanterns. People, food, goods, machines and moving parts are excluded.
const ALLOW=/Urasando merchant corridor|approach food storefronts|Keihan street neighborhood|Inari-shinmichi bridge and Urasando approach|Yataimura · stalls|tea-house frontage|tea houses|timber street|Takeya mapped timber|Okusha (mapped timber|source-supported frontage)|Suehiro-ya · mapped summit shop|Hommachi · (lanes|north|end)|Mitsutsuji|Shinsenjo north frontage|Daily Yamazaki and MIO Park frontage|street interface/i;
const DENY=/pedestrian|attendant|visitor|passenger|food service|serving|merchandise|souvenir|goods|display|vending|machine|drink|cabinet|counter details|tea setting|cup|pot|cloth|noren|sign|label|lantern glow|glass|glaz|window|pane|mirror|water|stream|car\b|cars\b|bicycle|cycle|train|leaves|hedge|foliage/i;

export function installStreetFacadeDetail(root,{strength=1}={}){
 const stats={materials:0,meshes:0,skipped:0,textures:0,extraDraws:0};
 if(!root?.traverse)return {stats,dispose(){}};
 const usage=new Map();
 root.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh&&o.userData.dynamic)return;
  let path=(root.name||'')+'/',dynamic=false;for(let a=o;a&&a!==root;a=a.parent){path+=(a.name||'')+'/';if(a.userData?.dynamic)dynamic=true;}
  for(const m of [o.material].flat()){
   if(!m)continue;
   if(!usage.has(m))usage.set(m,{ok:true,meshes:[]});
   const u=usage.get(m);u.meshes.push(o);
   if(dynamic||!ALLOW.test(path)||DENY.test(path)||DENY.test(m.name||''))u.ok=false;
  }
 });
 let map=null;const converted=new Map();
 for(const [m,u]of usage){
  const eligible=u.ok&&(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)&&!m.isNodeMaterial&&!m.map&&!m.transparent&&!(m.opacity<1)&&!(m.transmission>0)&&!(m.roughness<.3&&!(m.metalness>.25))&&!m.userData?.label&&!(m.emissiveIntensity>.05&&m.emissive?.getHex());
  if(!eligible){stats.skipped++;continue;}
  map??=createFacadeDetailTexture();
  converted.set(m,applyFacadeDetail(m,map,strength));
 }
 const swaps=[];
 for(const [m,u]of usage){
  const next=converted.get(m);if(!next)continue;
  for(const mesh of u.meshes){
   if(Array.isArray(mesh.material)){const before=mesh.material;mesh.material=before.map(x=>converted.get(x)??x);swaps.push([mesh,before]);}
   else{swaps.push([mesh,mesh.material]);mesh.material=next;}
   stats.meshes++;
  }
 }
 stats.materials=converted.size;stats.textures=map?1:0;
 return {stats,dispose(){
  for(const [mesh,before]of swaps)mesh.material=before;swaps.length=0;
  for(const m of converted.values())m.dispose();converted.clear();map?.dispose();map=null;
 }};
}

/* SPDX-License-Identifier: CPAL-1.0
The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
"License"); you may not use this file except in compliance with the License. You may obtain a copy
of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
use of software over a computer network and provide for limited attribution for the Original
Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
KIND, either express or implied. See the License for the specific language governing rights and
limitations under the License.
The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
Estevo. All Rights Reserved.
*/
