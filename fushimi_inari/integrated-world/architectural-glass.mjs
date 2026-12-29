import * as THREE from 'three';
import {Fn,If,cameraPosition,exp,float,fract,materialColor,materialEmissive,materialOpacity,materialRoughness,max,min,mix,normalWorld,positionWorld,sin,smoothstep,step,uniform,uv,vec2,vec3,vec4,vertexColor} from 'three/tsl';
import {rainLight} from './rain-light.mjs';
import {LIGHT_PRESETS} from './route-lighting.mjs';
import {SKY_SUN_DIRECTIONS,skyPalette} from './sky-nodes.mjs';

// One shared glass response for every window, shop front, train and booth.
// The mirrored sky is evaluated from the painted sky's own palette, so there
// is no probe, render target, transmission pass, texture or extra draw call.
// Below the sky line the mirror shows a soft, generic far side of the street
// (or a canopy line on the mountain). That silhouette is interpretive: it only
// stands for "something opposite" and never depicts a particular building.
export const GLASS_F0=.075;          // Two air-glass interfaces per pane.
export const GLASS_SKY_GAIN=1.1;     // Dome is not tone mapped; panes are.
export const GLASS_CLEAR_GAIN=2.2;   // Sunlit against shaded facades.
export const GLASS_MIRROR_METRES=8;  // Assumed distance to the opposite side.
export const GLASS_FOREST_LEVEL=Object.freeze([40,47]); // World metres.
export const GLASS_DAYLIGHT=Object.freeze({day:1,gold:.62,night:.045});
const CLEAR='clear';

export const fresnel=(cosine,f0=GLASS_F0)=>f0+(1-f0)*(1-Math.min(1,Math.abs(cosine)))**5;
// Coverage that keeps the pane's tint while the mirror stays at full strength.
export const glassCoverage=(opacity,reflectance)=>1-(1-opacity)*(1-reflectance);

const hash=n=>fract(sin(n.mul(12.9898).add(4.137)).mul(43758.5453));

export function createArchitecturalGlass(){
 const zenith=uniform(new THREE.Color()),middle=uniform(new THREE.Color()),horizon=uniform(new THREE.Color()),cloud=uniform(new THREE.Color());
 const street=uniform(new THREE.Color()),forest=uniform(new THREE.Color()),sunColor=uniform(new THREE.Color()),sunDirection=uniform(new THREE.Vector3(0,1,0));
 const daylight=uniform(1),cloudAmount=uniform(.8);
 const incident=positionWorld.sub(cameraPosition).normalize();

 const skyMirror=Fn(([ray])=>{
  // Stops follow the dome canvas: zenith at 90, middle at 36, horizon at 0 deg.
  const y=ray.y.clamp(0,1);
  const base=mix(mix(horizon,middle,smoothstep(-.05,.3,y)),zenith,smoothstep(.3,.95,y));
  // Broad clouds share the dome's tint. Two folded waves, no texture sample.
  const q=ray.xz.div(y.add(.22)).mul(1.35);
  const bank=sin(q.x.add(sin(q.y.mul(1.7)).mul(1.1))).mul(sin(q.y.mul(1.23).add(sin(q.x.mul(2.1)).mul(.8))));
  const puff=smoothstep(-.12,.62,bank.add(sin(q.x.mul(5.3).add(q.y.mul(3.1))).mul(.13)));
  const lit=mix(base,cloud,puff.mul(cloudAmount).mul(smoothstep(.02,.2,y)));
  return lit.add(sunColor.mul(exp(ray.dot(sunDirection).sub(1).mul(9)).mul(.35)));
 });

 // Far side of the street as seen in the pane. A plane parallel to the glass
 // gives it true parallax, so the mirrored roof line slides as you walk.
 const reflection=Fn(()=>{
  const n=normalWorld;
  // Millimetric waviness of real sheets bends the mirrored edges.
  const wave=vec3(sin(positionWorld.y.mul(3.1).add(positionWorld.x.mul(1.7))),0,sin(positionWorld.y.mul(2.3).sub(positionWorld.z.mul(1.9)))).mul(.0045);
  const normal=n.add(wave).normalize(),ray=incident.reflect(normal);
  const tangent=vec3(n.z,0,n.x.negate()).add(vec3(1e-4,0,0)).normalize();
  const travel=float(GLASS_MIRROR_METRES).div(max(ray.dot(n),.04)).min(160);
  const hit=positionWorld.add(ray.mul(travel));
  const along=hit.dot(tangent),height=hit.y.sub(cameraPosition.y).add(1.6);
  const wooded=smoothstep(GLASS_FOREST_LEVEL[0],GLASS_FOREST_LEVEL[1],positionWorld.y);
  const lot=along.div(5.7),bay=lot.floor(),far=smoothstep(26,90,travel);
  const roof=mix(hash(bay).mul(3.1).add(5),6.1,far);
  const crown=sin(along.mul(.61)).mul(1.3).add(sin(along.mul(1.73).add(.7)).mul(.7)).add(8.2);
  const line=mix(roof,crown,wooded),soft=mix(float(.09),float(1.1),max(far,wooded.mul(.6)));
  const open=smoothstep(line.sub(soft),line.add(soft),height);
  const tone=mix(hash(bay.add(31)).mul(.75).add(.55),.92,far);
  const cell=vec2(along.div(1.9),height.div(2.9)).fract();
  const opening=step(.24,cell.x).mul(step(cell.x,.78)).mul(step(.32,cell.y)).mul(step(cell.y,.74)).mul(float(1).sub(far));
  const wall=street.mul(tone).mul(float(1).sub(opening.mul(.52)));
  const ground=street.mul(.5);
  const built=mix(ground,wall,smoothstep(-.1,.2,height));
  const leaves=forest.mul(sin(along.mul(2.9).add(height.mul(2.1))).mul(sin(height.mul(3.7).sub(along))).mul(.22).add(.95));
  const opposite=mix(built,leaves,wooded);
  // Roof lights and windscreens face up: they only ever mirror the sky.
  const upright=float(1).sub(smoothstep(.35,.7,n.y.abs()));
  return mix(opposite,skyMirror(ray),max(open,float(1).sub(upright))).mul(GLASS_SKY_GAIN);
 });
 const reflectance=Fn(()=>{
  const c=float(1).sub(incident.dot(normalWorld).abs()).clamp(0,1),c2=c.mul(c);
  return c2.mul(c2).mul(c).mul(1-GLASS_F0).add(GLASS_F0);
 });
 // A dim room behind the pane. The far wall lies 2.4 m back and shifts with
 // the viewpoint; soft unlit masses avoid claiming any furnishing.
 const room=Fn(([tint])=>{
  const n=normalWorld,tangent=vec3(n.z,0,n.x.negate()).add(vec3(1e-4,0,0)).normalize();
  const back=positionWorld.add(incident.mul(float(2.4).div(max(incident.dot(n).abs(),.28))));
  const u=back.dot(tangent),v=back.y;
  const mass=sin(u.mul(1.9)).mul(sin(u.mul(.83).add(v.mul(.6)))).mul(.5).add(.5);
  const fall=smoothstep(-1.4,1.2,sin(v.mul(1.3).add(u.mul(.17))));
  return tint.mul(mass.mul(fall).mul(.12).add(.034));
 });
 // Sheer curtain 9 cm behind the pane, for sashes whose print shows one.
 const curtain=Fn(([across])=>{
  const n=normalWorld,tangent=vec3(n.z,0,n.x.negate()).add(vec3(1e-4,0,0)).normalize();
  const u=positionWorld.add(incident.mul(float(.09).div(max(incident.dot(n).abs(),.2)))).dot(tangent);
  const fold=sin(u.mul(47)).mul(.5).add(sin(u.mul(19).add(1.3)).mul(.3)).mul(.5).add(.5);
  const drawn=smoothstep(.07,.115,across.sub(.55).abs());
  return vec2(fold.mul(.12).add(.055),drawn.mul(.62));
 });

 function facade(material){
  const plain=!material.map;
  // Direct light barely shades a pane: its look is the room and the mirror.
  if(plain)material.colorNode=vec4(materialColor.rgb.mul(.1),1);
  const behind=plain?room(materialColor.rgb).mul(daylight):vec3(0);
  const f=reflectance();
  material.emissiveNode=materialEmissive.add(behind).mul(float(1).sub(f)).add(reflection().mul(f));
  material.roughness=.07;material.metalness=0;
 }
 // A sheet can store each pane's film in its vertex alpha. The renderer
 // multiplies that in last, so without this it would dim the mirror as well.
 function clear(material,filmed){
  const film=filmed?max(vertexColor().a,.02):float(1);
  const f=reflectance(),alpha=materialOpacity.mul(film).oneMinus().mul(f.oneMinus()).oneMinus();
  // Blending multiplies by coverage, so divide the mirror by it once.
  material.opacityNode=alpha.div(film);
  // Clear glass absorbs; lit at full albedo its tint would read as fog.
  material.colorNode=vec4(materialColor.rgb.mul(materialOpacity.mul(film).div(max(alpha,.02)).mul(.3)),materialColor.a);
  // Behind see-through panes there is a lit room, not darkness, so the mirror
  // needs the brighter, sunlit part of the street to register at all.
  material.emissiveNode=materialEmissive.add(reflection().mul(f).mul(GLASS_CLEAR_GAIN).div(max(alpha,.02)));
  material.roughness=Math.min(material.roughness,.09);material.metalness=0;
 }
 // Atlas shop fronts mix printed boards and glazing in a single draw. Only
 // texels inside the listed cells respond as glass; the print is unchanged.
 function atlas(material,cells){
  const p=uv(),inside=([u,v,s,t])=>step(u,p.x).mul(step(p.x,s)).mul(step(v,p.y)).mul(step(p.y,t));
  const cover=key=>cells.filter(c=>c.kind===key).map(c=>inside(c.box)).reduce((a,b)=>max(a,b),float(0));
  const bare=cover('glass'),sheer=cover('curtain'),slats=cover('blinds');
  const dressed=cells.find(c=>c.kind==='curtain')?.box;
  const pane=min(bare.add(sheer).add(slats),1),painted=min(bare.add(sheer),1);
  material.colorNode=vec4(mix(materialColor.rgb,vec3(.018,.02,.02),painted),materialColor.a);
  material.roughnessNode=mix(materialRoughness,float(.07),pane);
  const glow=Fn(()=>{
   const light=vec3(0).toVar();
   If(pane.greaterThan(.5),()=>{
    const f=reflectance().toVar(),inner=room(vec3(.42,.47,.46)).toVar();
    if(dressed){
     const veil=curtain(p.x.sub(dressed[0]).div(dressed[2]-dressed[0]));
     inner.assign(mix(inner,vec3(.98,.96,.9).mul(veil.x),veil.y.mul(sheer)));
    }
    light.assign(inner.mul(painted).mul(daylight).mul(f.oneMinus()).add(reflection().mul(f)));
   });
   return light;
  })();
  material.emissiveNode=materialEmissive.add(glow);
 }

 const treated=new Map(),stats={facade:0,clear:0,atlas:0,materials:0,extraDraws:0,extraTargets:0,textures:0,names:[]};
 let disposed=false;
 function treat(material,kind,cells,filmed=false){
  if(disposed||!material?.isMeshStandardMaterial||treated.has(material))return false;
  treated.set(material,{colorNode:material.colorNode,emissiveNode:material.emissiveNode,opacityNode:material.opacityNode,roughnessNode:material.roughnessNode,
   roughness:material.roughness,metalness:material.metalness,alphaMap:material.alphaMap,key:Object.hasOwn(material,'customProgramCacheKey')?material.customProgramCacheKey:null});
  if(kind==='atlas')atlas(material,cells);
  else if(kind===CLEAR){material.alphaMap=null;clear(material,filmed);}
  else facade(material);
  const key=`architectural-glass:${kind}:${cells?.map(c=>c.kind+c.box.join()).join('|')??(material.map?'mapped':'plain')}${filmed?':film':''}`;
  material.customProgramCacheKey=()=>key;
  material.needsUpdate=true;
  stats[kind]++;stats.materials++;stats.names.push(material.name||kind);
  return true;
 }
 // `sheets` maps a shared atlas texture to the glass cells printed on it.
 // An owner of its own atlas lists them in userData.glassCells instead.
 function applyTo(root,sheets=new Map()){
  root.traverse(object=>{
   if(!object.isMesh)return;
   for(const material of [object.material].flat()){
    if(!material||treated.has(material))continue;
    const kind=material.userData?.architecturalGlass??(material.userData?.stationMaterialStudy==='glass'?CLEAR:null);
    if(kind)treat(material,kind,undefined,material.vertexColors&&object.geometry.attributes.color?.itemSize===4);
    else{const cells=material.map&&(material.userData?.glassCells??sheets.get(material.map));if(cells)treat(material,'atlas',cells);}
   }
  });
 }
 function setAppearance({mode='day',look='natural',rain=0}={}){
  const sky=skyPalette(mode,look),key=sky.mode,preset=LIGHT_PRESETS[key],energy=GLASS_DAYLIGHT[key];
  zenith.value.set(sky.zenith);middle.value.set(sky.middle);horizon.value.set(sky.horizon);cloud.value.set(sky.lit);
  if(rain){
   const wet=rainLight(key);
   zenith.value.lerp(wet.underside,rain);middle.value.lerp(wet.ceiling,rain);
   horizon.value.lerp(wet.horizon,rain);cloud.value.lerp(wet.horizon,rain);
  }
  // Opposite walls stand in open shade and carry the ground and sky tints.
  street.value.set('#a59d90').multiplyScalar(.17*energy+.008).lerp(horizon.value,.03);
  forest.value.set('#566b48').multiplyScalar(.75*energy+.012).lerp(horizon.value,.02);
  sunColor.value.set(preset.color).multiplyScalar((1-rain)*(key==='night'?0:key==='gold'?1.1:.55));
  sunDirection.value.fromArray(SKY_SUN_DIRECTIONS[key]).normalize();
  daylight.value=energy;cloudAmount.value=key==='night'?.35:.8;
 }
 setAppearance();
 return {applyTo,treat,setAppearance,stats,uniforms:{zenith,middle,horizon,cloud,street,forest,sunColor,sunDirection,daylight},dispose(){
  if(disposed)return;disposed=true;
  for(const [material,{key,...state}] of treated){
   for(const [property,value]of Object.entries(state)){if(value===undefined)delete material[property];else material[property]=value;}
   if(key)material.customProgramCacheKey=key;else delete material.customProgramCacheKey;
   material.needsUpdate=true;
  }
  treated.clear();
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
