import * as THREE from 'three/webgpu';
import {Fn,If,attribute,modelPosition,positionGeometry,positionWorld,vec3,uniform,varying,smoothstep,select} from 'three/tsl';
import {createZenAmbientAudio} from './zen-ambient-audio.mjs';
import {roofOutline} from './keihan-platform-canopy.mjs';
import {suehiroZenShelter} from './zen-shelter-metadata.mjs';

const MAX_RAIN=1400,MASK_SLOTS=4;
const RADIUS=.70,RISE=.23;
const rectangle=(x,z,w,d)=>[[x-w/2,0,z-d/2],[x+w/2,0,z-d/2],[x+w/2,0,z+d/2],[x-w/2,0,z+d/2]];

// Only successful, known geometry owners grant cover. No building-centre or
// tree-collider guesses: a footprint without its emitted roof height is skipped.
export function zenShelters(assembly={},shop){
 const candidates=[],station=assembly.keihanStation;
 if(station?.built&&Number.isFinite(station.spec?.platformFloor)){
  const floor=station.spec.platformFloor;
  candidates.push({id:'keihan-platform-south',points:roofOutline(),floor,roofY:floor+3.175});
  for(const [id,x,z,w,d]of [['middle',-305.1,-249,3.2,96],['west',-319,-228,3.8,148]])
   candidates.push({id:'keihan-platform-'+id,points:rectangle(x,z,w-.16,d-.16),floor,roofY:floor+3.175});
  const y=station.spec.publicExit?.position?.[1];
  if(Number.isFinite(y))candidates.push({id:'keihan-entry',points:rectangle(-302.55,-142.22,5.34,19.94),floor:y-.1,roofY:y+3.27});
  const {train,track}=station.spec,center=train?.carCenters?.[train.selectedCar];
  if(station.trainGroup&&Number.isFinite(center)&&Number.isFinite(train.floor)&&Number.isFinite(train.carWidth)&&Number.isFinite(train.carLength)&&track?.origin?.length===2&&track.east?.length===2&&track.direction?.length===2){
   const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([side,end])=>{
    const u=side*(train.carWidth/2-.06),v=center+end*(train.carLength/2-.08);
    return [track.origin[0]+track.east[0]*u+track.direction[0]*v,0,track.origin[1]+track.east[1]*u+track.direction[1]*v];
   });
   candidates.push({id:'keihan-selected-car',points,floor:train.floor,roofY:train.floor+2.905,moving:station.trainGroup,origin:[track.origin[0],train.floor,track.origin[1]]});
  }
 }
 for(const s of assembly.keihanFrontages?.storefronts??[]){
  if(!s.points?.[s.edge]||!s.t||!s.n||!Number.isFinite(s.floor)||!Number.isFinite(s.width))continue;
  const a=s.points[s.edge],row=s.kind?.endsWith('-row'),front=row?.39:.60,back=row?.02:-.10;
  // The row owner emits three cloth covers of bayWidth-.18, not one roof.
  // Keep their .18m gaps open; green-row higher trim is conservatively omitted.
  const count=row?3:1,bay=s.width/count;
  for(let i=0;i<count;i++){
   const lo=row?i*bay+.09:.12,hi=row?(i+1)*bay-.09:s.width-.12;
   const points=[[lo,back],[hi,back],[hi,front],[lo,front]].map(([u,v])=>[a[0]+s.t[0]*u+s.n[0]*v,0,a[2]+s.t[1]*u+s.n[1]*v]);
   candidates.push({id:'shop-awning-'+s.id+(row?'-bay-'+i:''),points,floor:s.floor,roofY:s.floor+(row?2.62:2.80)});
  }
 }
 const summitShelter=suehiroZenShelter(shop);if(summitShelter)candidates.push(summitShelter);
 candidates.push(...(assembly.zenShelters??[]),...(shop?.shelters??[]));
 if(shop?.shelter)candidates.push(shop.shelter);
 // The market's sloped covers extend to +.645 m. Stay just inside the
 // drip edge and include only the built recess behind each awning.
 const lane=assembly.keihanUrasando;
 if(lane?.built)for(const s of lane.frontages??[]){
  if(!lane.videoFacades?.some(f=>f.id===s.id&&f.slopedAwning)||!s.a||!s.t||!s.n||!(s.width>.2))continue;
  const rear=s.kind==='sando-chaya'?-1.40:-.775;
  const points=[[0,rear],[s.width,rear],[s.width,.62],[0,.62]].map(([u,v])=>
   [s.a[0]+s.t[0]*u+s.n[0]*v,0,s.a[2]+s.t[1]*u+s.n[1]*v]);
  candidates.push({id:'urasando-'+s.id,points,floor:s.floor,roofY:s.floor+2.80});
 }
 return validShelters(candidates);
}

function validShelters(candidates){
 const result=[],ids=new Set();
 for(const c of candidates){
  const points=c.points??c.roofPoints,floor=c.floor??c.base,roofY=c.roofY??c.eave;
  if(!c.id||ids.has(c.id)||!Array.isArray(points)||points.length<4||!Number.isFinite(floor)||!Number.isFinite(roofY)||roofY-floor<1.9)continue;
  const ring=points.slice(0,4);if(ring.some(p=>!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)))continue;
  let area=0,sign=0,convex=true;
  for(let i=0;i<4;i++){
   const a=ring[i],b=ring[(i+1)%4],c=ring[(i+2)%4];area+=a[0]*b[2]-b[0]*a[2];
   const cross=(b[0]-a[0])*(c[2]-b[2])-(b[2]-a[2])*(c[0]-b[0]);
   if(Math.abs(cross)<1e-6){convex=false;break;}if(sign&&Math.sign(cross)!==sign){convex=false;break;}sign=Math.sign(cross);
  }
  if(!convex||Math.abs(area)<.02)continue;
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[2]);
  result.push({id:c.id,points:ring,floor,roofY,minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs),
   ...(c.moving?{moving:c.moving,origin:c.origin,basePoints:ring.map(p=>p.slice()),baseFloor:floor,baseRoofY:roofY,lastX:NaN,lastY:NaN,lastZ:NaN}:{})});ids.add(c.id);
  if(result.length===48)break;
 }
 return result;
}
function inside(x,z,s){
 if(x<s.minX||x>s.maxX||z<s.minZ||z>s.maxZ)return false;
 let positive=false,negative=false;
 for(let i=0;i<4;i++){
  const a=s.points[i],b=s.points[(i+1)%4],cross=(b[0]-a[0])*(z-a[2])-(b[2]-a[2])*(x-a[0]);
  positive||=cross>1e-6;negative||=cross< -1e-6;if(positive&&negative)return false;
 }
 return true;
}
export function shelterAt(position,shelters){
 for(const s of shelters)if(position.y>=s.floor-.15&&position.y<s.roofY-.04&&inside(position.x,position.z,s))return s;
 return null;
}

// Keep each falling tip anchored in the world as the walker moves. The
// tail inherits the same wrap as the tip, even at the edge of the field.
// Only the vertex shader computes the trajectory and fades each stroke.
function createDrizzle(clock,wind,strength,masks,umbrellaOn,umbrellaCenter){
 const positions=new Float32Array(MAX_RAIN*6),strokes=new Float32Array(MAX_RAIN*8);
 let seed=1028;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<MAX_RAIN;i++){
  const span=12+random()*10,x=random()*span,y=random()*10,z=random()*span;
  const size=random(),speed=3.1+size*3.8,trail=.017+random()*.019;
  const glint=.38+size*.18+random()*.19;
  positions.set([x,y,z,x,y,z],6*i);
  strokes.set([span,speed,0,glint,span,speed,trail,.055],8*i);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
 geometry.setAttribute('rainStroke',new THREE.BufferAttribute(strokes,4));
 geometry.setDrawRange(0,1400);
 const stroke=attribute('rainStroke','vec4'),span=vec3(stroke.x,10,stroke.x);
 const velocity=vec3(wind.z,stroke.y.negate(),wind.w);
 const drift=vec3(wind.x,clock.mul(stroke.y).negate(),wind.y);
 const center=vec3(0,1.5,0);
 const delta=positionGeometry.add(drift).sub(modelPosition).sub(center);
 const wrapped=delta.div(span).add(.5).fract().sub(.5);
 const tip=wrapped.mul(span).add(center);
 const material=new THREE.LineBasicNodeMaterial({color:'#dcefff',transparent:true,depthWrite:false,fog:true});
 material.positionNode=tip.sub(velocity.mul(stroke.z));
 const edge=wrapped.xz.length().max(wrapped.y.abs());
 const shade=stroke.w.mul(smoothstep(.39,.5,edge).oneMinus()).mul(smoothstep(.85,2.25,tip.length()));
 const opacity=varying(shade,'vRainOpacity');
 material.opacityNode=Fn(()=>{
  const alpha=opacity.mul(strength).toVar();
  for(const m of masks){
   If(m.on.and(positionWorld.y.lessThan(m.roof)).and(positionWorld.y.greaterThan(m.floor)),()=>{
    let positive=null,negative=null;
    for(let i=0;i<4;i++){
     const a=m.points[i],b=m.points[(i+1)%4];
     const cross=b.x.sub(a.x).mul(positionWorld.z.sub(a.y)).sub(b.y.sub(a.y).mul(positionWorld.x.sub(a.x)));
     positive=positive?positive.and(cross.greaterThanEqual(0)):cross.greaterThanEqual(0);
     negative=negative?negative.and(cross.lessThanEqual(0)):cross.lessThanEqual(0);
    }
    alpha.mulAssign(select(positive.or(negative),0,1));
   });
  }
  If(umbrellaOn,()=>{
   const radius=positionWorld.xz.sub(umbrellaCenter.xz).length();
   const under=radius.lessThan(RADIUS).and(positionWorld.y.lessThan(umbrellaCenter.y.add(RISE/2).sub(radius.mul(RISE/RADIUS))))
    .and(positionWorld.y.greaterThan(umbrellaCenter.y.sub(2.6)));
   alpha.mulAssign(select(under,0,1));
  });
  return alpha;
 })();
 const rain=new THREE.LineSegments(geometry,material);
 rain.name='Quiet drizzle';rain.userData.environmentTransient=true;
 rain.frustumCulled=false;rain.visible=false;rain.renderOrder=3;
 return rain;
}

// Indigo paper, a pale ring and bamboo ribs on the underside of a janome
// umbrella. The mask follows this same profile. All colours share one draw.
function umbrellaCloth(){
 const positions=[],colors=[],ink=new THREE.Color(),count=24;
 const bands=[[.011,'#462f27'],[.087,'#4d697e'],[.48,'#e5d4a7'],[.502,'#556f80'],
  [.542,'#f2e8c8'],[.638,'#43546d'],[.684,'#9e4332'],[RADIUS]];
 const at=(angle,r,side=0,sink=0)=>[Math.sin(angle)*r+Math.cos(angle)*side,
  RISE*(.5-r/RADIUS)-sink,Math.cos(angle)*r-Math.sin(angle)*side];
 function strip(a,b,c,d,tint,gain){
  ink.set(tint).multiplyScalar(gain);
  for(const p of [a,b,c,a,c,d]){positions.push(...p);colors.push(ink.r,ink.g,ink.b);}
 }
 for(let i=0;i<count;i++){
  const a=i*2*Math.PI/count,b=(i+1)*2*Math.PI/count;
  for(let j=1;j<bands.length;j++){
   const [r,color]=bands[j-1],s=bands[j][0];
   strip(at(a,r),at(a,s),at(b,s),at(b,r),color,i%2?.9:1.06);
  }
  strip(at(a,.019,-.002,.005),at(a,RADIUS,-.004,.005),at(a,RADIUS,.004,.005),at(a,.019,.002,.005),'#ba8950',1);
  strip(at(a,.012,-.002,.19),at(a,.371,-.003,.006),at(a,.371,.003,.006),at(a,.012,.002,.19),'#9b673b',1);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.computeVertexNormals();
 return geometry;
}

export function createZenWeather({scene,camera,assembly={},shop,enabled=true,getQuality=()=> 'balanced'}={}){
 const group=new THREE.Group();group.name='Quiet weather';group.userData.environmentTransient=true;scene.add(group);
 const fixed=zenShelters(assembly,shop),movingShelters=fixed.filter(s=>s.moving),audio=createZenAmbientAudio();
 let shelters=fixed,streamed;
 const stats={mode:'clear',umbrella:false,sheltered:false,shelter:null,particles:700,draws:0,elapsed:0,disposed:false,extraLights:0,renderTargets:0,shelterMaskSlots:MASK_SLOTS};
 const clock=uniform(0),wind=uniform(new THREE.Vector4(0,0,.62,.21)),strength=uniform(0);
 const umbrellaOn=uniform(false),umbrellaCenter=uniform(new THREE.Vector3());
 const masks=Array.from({length:MASK_SLOTS},()=>({points:Array.from({length:4},()=>uniform(new THREE.Vector2())),floor:uniform(0),roof:uniform(0),on:uniform(false)}));
 const rain=createDrizzle(clock,wind,strength,masks,umbrellaOn,umbrellaCenter);group.add(rain);
 const {geometry,material}=rain;
 const umbrella=new THREE.Group();umbrella.name='Held rain umbrella';umbrella.visible=false;group.add(umbrella);
 const canopyGeo=umbrellaCloth(),shaftGeo=new THREE.LatheGeometry([
  [.009,-.70],[.009,.52],[.019,.528],[.019,.555],[.009,.56],[.009,.704],[.023,.71],[.021,.75],[0,.76]
 ].map(([r,y])=>new THREE.Vector2(r,y)),10);
 const canopyMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.68,side:THREE.DoubleSide,forceSinglePass:true});
 const shaftMat=new THREE.MeshStandardMaterial({color:'#815432',roughness:.47,metalness:.11});
 const canopy=new THREE.Mesh(canopyGeo,canopyMat),shaft=new THREE.Mesh(shaftGeo,shaftMat);
 canopy.position.set(.30,.62,-.16);shaft.position.set(.30,0,-.16);umbrella.add(canopy,shaft);
 const view=new THREE.Vector3(),lastMaskPosition=new THREE.Vector3(Infinity,Infinity,Infinity),nearest=new Int16Array(MASK_SLOTS),distances=new Float64Array(MASK_SLOTS);
 const soundState={raining:false,sheltered:false,umbrella:false,blocked:false};
 const preference=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 let disposed=false,maskTime=1,reduced=false;
 function updateMovingShelters(){
  for(const s of movingShelters){
   const p=s.moving.position;if(p.x===s.lastX&&p.y===s.lastY&&p.z===s.lastZ)continue;
   s.lastX=p.x;s.lastY=p.y;s.lastZ=p.z;const dx=p.x-s.origin[0],dy=p.y-s.origin[1],dz=p.z-s.origin[2];
   s.minX=Infinity;s.maxX=-Infinity;s.minZ=Infinity;s.maxZ=-Infinity;
   for(let i=0;i<4;i++){const q=s.points[i],b=s.basePoints[i];q[0]=b[0]+dx;q[2]=b[2]+dz;s.minX=Math.min(s.minX,q[0]);s.maxX=Math.max(s.maxX,q[0]);s.minZ=Math.min(s.minZ,q[2]);s.maxZ=Math.max(s.maxZ,q[2]);}
   s.floor=s.baseFloor+dy;s.roofY=s.baseRoofY+dy;maskTime=1;
  }
 }
 function chooseMasks(){
  nearest.fill(-1);distances.fill(Infinity);
  for(let i=0;i<shelters.length;i++){
   const s=shelters[i],p=camera.position,dx=Math.max(s.minX-p.x,0,p.x-s.maxX),dz=Math.max(s.minZ-p.z,0,p.z-s.maxZ),d=dx*dx+dz*dz;
   if(d>225||p.y+10<s.floor||p.y-4>s.roofY)continue;
   for(let j=0;j<MASK_SLOTS;j++)if(d<distances[j]){for(let k=MASK_SLOTS-1;k>j;k--){nearest[k]=nearest[k-1];distances[k]=distances[k-1];}nearest[j]=i;distances[j]=d;break;}
  }
  for(let i=0;i<MASK_SLOTS;i++){
   const m=masks[i],s=shelters[nearest[i]];m.on.value=!!s;if(!s)continue;
   for(let j=0;j<4;j++)m.points[j].value.set(s.points[j][0],s.points[j][2]);m.floor.value=s.floor-.15;m.roof.value=s.roofY;
  }
  lastMaskPosition.copy(camera.position);maskTime=0;
 }
 return {group,stats,get sheltered(){return stats.sheltered;},get intensity(){return strength.value;},
  setReducedMotion(value){reduced=!!value;},
  setMode(value){if(disposed)return;stats.mode=enabled&&value==='drizzle'?'drizzle':'clear';},
  setUmbrella(value){if(!disposed)stats.umbrella=!!value;},setAudioEnabled(value,options){return audio.setEnabled(value,options);},setVolume(value){audio.setVolume(value);},purr:()=>audio.purr(),
  async prepare(compile){
   if(disposed)return;const rainVisible=rain.visible,umbrellaVisible=umbrella.visible;rain.visible=true;umbrella.visible=true;
   try{await compile();}finally{rain.visible=!disposed&&rainVisible;umbrella.visible=!disposed&&umbrellaVisible;}
  },
  update(dt,time,{blocked=false,animateWeather=false}={}){
   if(disposed)return;
   soundState.blocked=!!blocked;
   if(Number.isFinite(dt)&&dt>0){
    const seconds=Math.min(.1,dt),raining=stats.mode==='drizzle',target=Number(raining);
    // The menu previews the sky even while motion and audio are paused.
    if(strength.value!==target){
     strength.value=THREE.MathUtils.damp(strength.value,target,3.4,seconds);
     if(Math.abs(strength.value-target)<.002)strength.value=target;
    }
    const wet=strength.value>0;
    rain.visible=wet&&!reduced&&!preference?.matches;
    // A moving train or menu preview may show falling drops with audio paused.
    if((!blocked||animateWeather)&&rain.visible){
     stats.elapsed+=seconds;clock.value=stats.elapsed;
     const t=stats.elapsed,w=wind.value;
     w.z=.62+.32*Math.sin(t*.93)+.08*Math.sin(t*2.1);
     w.w=.21-.34*Math.sin(t*.68);
     w.x+=w.z*seconds;w.y+=w.w*seconds;
    }
    rain.position.copy(camera.position);
    maskTime+=seconds;
    // Replace only the static masks owned by streamed geometry. The
    // train's moving uniforms and the four GPU slots stay intact.
    if(streamed!==assembly.streamedShelters){
     streamed=assembly.streamedShelters;
     shelters=streamed?.length?fixed.concat(validShelters(streamed)):fixed;
     maskTime=.25;
    }
    updateMovingShelters();
    const quality=getQuality(),count=quality==='high'||quality==='ultra'?MAX_RAIN:700;
    if(count!==stats.particles){stats.particles=count;geometry.setDrawRange(0,count*2);}
    const shelter=shelterAt(camera.position,shelters);stats.sheltered=!!shelter;stats.shelter=shelter?.id??null;
    if(rain.visible&&(maskTime>=.25||lastMaskPosition.distanceToSquared(camera.position)>.25))chooseMasks();
    umbrella.visible=stats.umbrella&&wet;umbrellaOn.value=umbrella.visible;
    if(umbrella.visible){
     umbrella.position.copy(camera.position);camera.getWorldDirection(view);const yaw=Math.atan2(-view.x,-view.z);umbrella.rotation.y=yaw;
     umbrellaCenter.value.set(camera.position.x+.30*Math.cos(yaw)-.16*Math.sin(yaw),camera.position.y+.62,camera.position.z-.30*Math.sin(yaw)-.16*Math.cos(yaw));
    }
    stats.draws=Number(rain.visible)+(umbrella.visible?2:0);
    soundState.raining=raining;soundState.sheltered=stats.sheltered;soundState.umbrella=stats.umbrella;
   }
   audio.update(soundState);
  },dispose(){
   if(disposed)return;disposed=true;stats.disposed=true;stats.draws=0;group.removeFromParent();
   geometry.dispose();material.dispose();canopyGeo.dispose();shaftGeo.dispose();canopyMat.dispose();shaftMat.dispose();audio.dispose();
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
