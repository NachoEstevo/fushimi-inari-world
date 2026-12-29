import * as THREE from 'three';
import {forestFloor} from './forest-floor.mjs';
import {outlookLeaves} from './yotsutsuji-planting.mjs';
import {teaPanelUV} from './tea-house-glazing.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {yotsutsujiContextPlanR95} from './yotsutsuji-context-r95.mjs';

const NAME='Yotsutsuji sitting court and outlook context R96';
export function routeClearR96(x,z,radius,segments){
 return segments.every(s=>{
  const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],d=dx*dx+dz*dz;
  const t=d?Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[2])*dz)/d)):0;
  return Math.hypot(x-s.a[0]-t*dx,z-s.a[2]-t*dz)>s.width/2+radius+.18;
 });
}

/** Photo-informed furniture and planting; actual route envelopes reject
 * candidates instead of moving routes or introducing walking floors. */
export function buildYotsutsujiContextR96(root,features,ground,surfaces,{terrainPositions,materials={},glazing}={}){
 const old=root.getObjectByName(NAME);if(old)return old.userData;
 const frames=yotsutsujiContextPlanR95(features);
 if(!root.getObjectByName('Yotsutsuji mapped tea houses')||!frames||!Array.isArray(surfaces?.segments)||!surfaces.segments.length)return {built:false,reason:'Existing owner and surface network required'};
 const group=new THREE.Group();group.name=NAME;const parts=staticParts(group);
 const floor=forestFloor(terrainPositions,ground),leaves=outlookLeaves(parts);
 const material=color=>new THREE.MeshStandardMaterial({color,roughness:.96});
 const wood=material('#715741'),red=material('#b83440'),cream=material('#d6c6a2'),pale=material('#e9e8de'),glass=glazing?.material??material('#35443e'),green=material('#28482f'),stone=materials.stoneMat?.clone()??material('#827e70');
 const records=[],skipped=[];
 const safe=(label,x,z,r)=>{if(!routeClearR96(x,z,r,surfaces.segments)){skipped.push(label);return false;}return Number.isFinite(ground(x,z));};
 // These seats already own their footprint, floor and collision. Both 2013
 // references establish red sitting covers; their use here is inferred.
 for(const x of [797,803]){
  const z=-219.75,y=ground(x,z)+.10;if(!Number.isFinite(y))return {built:false,reason:'Invalid existing bench terrain'};
  parts.box(2.32,.026,.46,x,y+.493,z,red);
  records.push({kind:'existing-bench-pad',x,z,radius:0,base:y+.48});
 }
 const [main,annex]=frames;
 const framedBox=(frame,u,v,h,w,height,depth,m)=>{
  const p=frame.world(u,v,h),g=new THREE.BoxGeometry(w,height,depth);
  const a=frame.world(0,0,0),b=frame.world(1,0,0),yaw=-Math.atan2(b[2]-a[2],b[0]-a[0]);
  g.rotateY(yaw).translate(...p);
  if(m===glass)teaPanelUV(g,7);
  parts.put(g,m,m!==glass);
 };
 for(const u of [1.15,4.35]){
  const p=annex.world(u,.64,0),r=.70,label='annex sitting platform '+u;
  if(!safe(label,p[0],p[2],r))continue;
  const feet=[[-.43,-.29],[.43,-.29],[-.43,.29],[.43,.29]].map(([du,dv])=>annex.world(u+du,.64+dv,0));
  const base=Math.max(...feet.map(q=>ground(q[0],q[2])+.10));if(!Number.isFinite(base))continue;
  // Stepped mineral plinths close the slope under each platform. Stay clear
  // of the existing curb and keep these private supports out of walking.
  const bottom=Math.min(...feet.map(([x,,z])=>floor(x,z)??ground(x,z)))-.32;
  framedBox(annex,u,.69,(bottom+base)/2-annex.floor,1.39,base-bottom,.99,stone);
  const h=base-annex.floor;
  framedBox(annex,u,.64,h+.43,1.08,.10,.82,wood);
  framedBox(annex,u,.64,h+.49,1.03,.026,.77,red);
  for(const q of feet)parts.box(.085,.38,.085,q[0],base+.19,q[2],wood);
  framedBox(annex,u,.58,h+.78,.65,.055,.40,cream);
  for(const du of [-.24,.24])framedBox(annex,u+du,.58,h+.63,.055,.26,.055,wood);
  for(const du of [-.26,.26])framedBox(annex,u+du,.88,h+.525,.34,.044,.27,pale);
  framedBox(annex,u,.58,h+.813,.37,.01,.25,wood);
  for(const du of [-.085,.085]){
    const q=annex.world(u+du,.58,h+.819);
    parts.beam(q,[q[0],q[1]+.08,q[2]],.038,pale,.052,10);
    parts.beam([q[0],q[1]+.08,q[2]],[q[0],q[1]+.081,q[2]],.044,green,.044,10);
  }
  records.push({kind:'annex-platform-table',x:p[0],z:p[2],radius:r,base});
 }
 // Pale beverage cabinet seen under the main awning.
 {
  const u=3.1,v=.40,p=main.world(u,v,0),r=.66;
  if(safe('main display cabinet',p[0],p[2],r)){
   const feet=[[-.45,-.2],[-.45,.2],[.45,-.2],[.45,.2]].map(([du,dv])=>main.world(u+du,v+dv,0));
   const bottoms=feet.map(([x,,z])=>(floor(x,z)??ground(x,z))-.045);
   const base=Math.max(...bottoms)+.1,h=base-main.floor;
   const toe=Math.min(...bottoms)-.25;
   framedBox(main,u,v,(base+toe-.09)/2-main.floor,1.19,base-toe-.09,.62,stone);
   // The shared drink machine stands on this plinth, facing the court.
   const front=main.world(u,v+1,0);
   framedBox(main,u,v,h-.045,1.19,.09,.62,stone);
   (root.userData.drinkMachines??=[]).push({id:'yotsutsuji-drink-machine',position:[p[0],base,p[2]],yaw:Math.atan2(front[0]-p[0],front[2]-p[2]),existingCollider:false,color:'#e4dfd2'});
   records.push({kind:'main-display-cabinet',x:p[0],z:p[2],radius:r,base});
  }
 }
 // Low bank clumps frame west descent; do not fill its city-view aperture.
 for(const [i,x,z,r] of [[0,787.8,-208.9,.43],[1,789.2,-209,.48],[2,790.7,-209,.42],[3,792.1,-209,.45],[4,784.4,-215,.68],[5,786,-215.5,.60]]){
  if(!safe('bank planting '+i,x,z,r*1.1))continue;
  const base=floor(x,z)??ground(x,z),height=i<4?.65:.87;
  const rock=new THREE.DodecahedronGeometry(r*.74,0);rock.scale(1,.68,.87).translate(x,base+.16,z);parts.put(rock,stone);
  for(let j=0;j<3;j++){
   const a=j*2.399+i,px=x+Math.cos(a)*r*.29,py=base+height*.49+j*.087,pz=z+Math.sin(a)*r*.29;
   const core=new THREE.IcosahedronGeometry(r*.37,0);
   core.scale(1,.79,1.09).rotateY(a).translate(px,py,pz);
   parts.put(core,green);leaves.clump(px,py,pz,r*.71,true);
  }
  for(let j=0;j<7;j++){
   const a=j*Math.PI*2/7,tip=[x+Math.cos(a)*r,base+.38,z+Math.sin(a)*r];
   parts.beam([x,base+.08,z],tip,.013,green,.006,4);
   for(let k=1;k<4;k++){
    const t=k/4,c=[x+(tip[0]-x)*t,base+.08+.30*t,z+(tip[2]-z)*t],w=.11*(1-t*.5);
    parts.sheet([...c,c[0]+Math.sin(a)*w,c[1]+.025,c[2]-Math.cos(a)*w,...tip],green);
   }
  }
  records.push({kind:'bank-hedge-rock-fern',x,z,radius:r*1.1,base});
 }
 // Two lower-slope crowns flank the photographed westward aperture. Entire
 // crown envelopes, rather than just trunk radii, must clear mapped routes.
 for(const [x,z] of [[781.32,-205.8],[783.5,-218.2]]){
  const radius=1.55;if(!safe('outlook side tree',x,z,radius))continue;
  const base=floor(x,z)??ground(x,z);
  parts.beam([x,base-.08,z],[x+.22,base+3.1,z+.10],.15,wood,.075,7);
  for(let j=0;j<5;j++){
   const a=j*2.399,q=[x+Math.cos(a)*.75,base+3.1+(j%3)*.38,z+Math.sin(a)*.75];
   parts.beam([x+.17,base+2,z+.08],q,.065,wood,.022,5);
   leaves.clump(...q,.78,false);
   const tip=[q[0]-.32*Math.sin(a),q[1]+.23,q[2]+.32*Math.cos(a)];
   parts.beam([q[0]-.19*Math.cos(a),q[1]-.32,q[2]-.19*Math.sin(a)],tip,.016,wood,.007,4);
  }
  records.push({kind:'outlook-side-tree',x,z,radius,base});
 }
 leaves.flush();
 const stats=parts.flush();
 group.userData={built:true,stats,records,skipped,collidersAdded:0,terrainChanged:false,
  sources:['https://zekkeikana.com/kyoto/fusimiku/fushimiinari/yotsutsuji12.jpg','https://zekkeikana.com/kyoto/fusimiku/fushimiinari/yotsutsuji13.jpg','https://zekkeikana.com/kyoto/fusimiku/fushimiinari/yotsutsuji14.jpg','https://cdn.japan-travel-note.com/images/00523/26.jpg'],
  limits:'2013 red sitting platforms, pale tables and beverage cabinet; downhill hedge, rocks, fern forms and flanking trees. Dimensions, counts, species and placement inferred. Existing benches decorated; route envelopes reject new furniture/planting. No skyline reconstruction.'};
 root.add(group);return group.userData;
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
