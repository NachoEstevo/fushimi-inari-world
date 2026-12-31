import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {centralSurface} from './kyoto-central-ground.mjs';
import {gojoGrid} from './kyoto-sector-stream.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {districtGround} from './kyoto-district-ground.mjs';
import {WALKING_EYE_HEIGHT as eye} from './walking-motion.mjs';
import {drawGojoKamo} from './kyoto-gojo-kamo.mjs';
import {kamoGrade,kamoLevel,kamoPlan,kamoPlots,kamoSegment,kamoRoute,shijoRoute,pontochoRoute} from './kyoto-gojo-kamo-access.mjs';
import {lowLevel,bankData,section,points,waterY} from './kyoto-gojo-kamo-profile.mjs';
import {pontochoStreet} from './kyoto-gojo-kamo-alley.mjs';
import {pontochoWalls} from './kyoto-gojo-kamo-pontocho.mjs';

const load=id=>JSON.parse(readFileSync(new URL('../geography/kyoto/'+id+'.json',import.meta.url)));
const source=load('gojo/survey'),{paths}=source,plan=kamoPlan(source);
const street=districtGround(source,gojoGrid,{level:kamoLevel,omitPlots:kamoPlots,skipSegment:kamoSegment});
const records=new Map();
for(let y=0;y<7;y++)for(let x=4;x<7;x++){
 const lots=filterSectorBuildings(load('gojo/bldg-'+x+'-'+y),street.paths);
 records.set(x+8*y,lots);street.addWalls(lots);
}
const {ground}=street;
const guides=[kamoRoute(paths),shijoRoute(paths),pontochoRoute(paths)];
const {east,west}=bankData(source);
const sidewalks=[228073853,228073862,228073864,269438464,378872699,378872706,465066439].map(id=>points(paths,id));
function* samples(path,offset,step){
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],d=Math.hypot(u-x,v-z);
  const n=Math.ceil(d/step);
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n-offset*(v-z)/d,b=z+(v-z)*j/n+offset*(u-x)/d;
   if(b>=-2830||b< -4621.65)continue;
   yield [a,b,j];
  }
 }
}
function walk(path,width,head){
 for(const offset of [0,width,-width]){
  let last=head;
  for(const [x,z,j] of samples(path,offset,.121)){
   const h=street.height(x,z,last);
   assert.ok(street.contains(x,z,last===undefined?undefined:last+eye),'blocked at '+[x,z,h]);
   if(last!==undefined&&j)assert.ok(Math.abs(h-last)<.105,'step at '+[x,z,h,last]);
   last=h;
  }
 }
}

function view(t){
 const group=new THREE.Group(),cover=[],material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const leases=Array.from(records,([k,lots])=>pontochoStreet(k,lots,source)).filter(Boolean);
 assert.equal(leases.length,3);
 const app=drawGojoKamo(group,street,{material},null,cover,source,material,{material});
 let time=0;
 function move(x,z,mode={}){
  const camera={position:{x,z,y:street.height(x,z)+eye}};
  let n=0;
  do{
   app.update(camera,time+=.032,mode);
   assert.ok(++n<=29,'preparation stalled');
  }while(app.remaining);
  group.updateMatrixWorld(true);
 }
 function meshes(pattern,hidden=false){
  const list=[];
  group[hidden?'traverse':'traverseVisible'](m=>{if(m.isMesh&&(!pattern||pattern.test(m.name)))list.push(m);});
  return list;
 }
 t.after(()=>{app.dispose();for(const l of leases)l.dispose();material.dispose();});
 return {app,group,move,cover,meshes};
}

test('the full width of the towpath and the riverbed meet Shichijō at the district boundary',()=>{
 const old=centralSurface(load('central/survey'));
 const grade=kamoGrade(source,ground);
 for(let x=-542;x<=-435;x+=2)assert.ok(Math.abs(grade(x,-2830)-old.ground(x,-2830))<.003);
 for(const offset of [-.88,-.47,0,.47,.88]){
  const x=-457.524+offset,z=-2830;
  const start=old.height(x,z);
  assert.ok(Math.abs(street.height(x,z)-start)<.001);
  assert.ok(Math.abs(street.height(x,z-.05,start)-start)<.01);
 }
 assert.deepEqual(guides[0].at(-1),guides[1][0]);
 assert.deepEqual(guides[1].at(-1),guides[2][0]);
 assert.deepEqual(guides[2].at(-1),[-194.627,-4353.839]);
});

test('all nine flights and both public lower paths remain continuous against the retained PLATEAU footprints',()=>{
 assert.equal(plan.stairs.length,9);
 for(const path of [guides[0],east.slice().reverse(),west,...plan.stairs.map(a=>a.line)]){
  walk(path,.74);walk(path.slice().reverse(),.74);
 }
 for(const path of sidewalks)walk(path,.74,ground(...path[0])+.09);
 walk(guides[2],.41);
 walk(points(paths,542888416),.41);
 for(const z of [-3060,-3484,-3640,-4325,-4480]){
  const {l,r,channel}=section(plan.rows,z);
  assert.ok(!street.contains((l+r)/2,z));
  if(z< -3221)assert.ok(!street.contains(channel,z));
 }
});

test('the four crossings are supported at street level and have clear underpasses on each open bank',t=>{
 const {cover,move,meshes}=view(t);
 assert.deepEqual(plan.bridges.map(b=>b.name),['Gojō','Matsubara','Donguri','Shijō']);
 assert.equal(cover.length,4);
 const ray=new THREE.Raycaster();
 const vertical=(x,z,y,sign,list)=>{
  ray.ray.origin.set(x,y,z);ray.ray.direction.set(0,sign,0);
  return ray.intersectObjects(list,false)[0]?.point.y;
 };
 for(const b of plan.bridges){
  move(...b.pt(.5*b.d,0));
  const deck=meshes().filter(m=>m.name==='Kamo · '+b.name+' Bridge'),bank=meshes(/river walk/);
  for(const side of b.index?[true,false]:[true]){
   let z=side?b.v:b.z;
   const pathX=z=>section(plan.rows,z)[side?'e':'w'];
   for(let j=0;j<6;j++)z-=b.axes(pathX(z),z,{}).t/b.dx;
   const x=pathX(z),low=lowLevel(z,side),high=street.height(x,z);
   assert.ok(high-low>3.4);
   assert.ok(street.contains(x,z,low+eye)&&street.contains(x,z,high+eye));
   assert.equal(street.height(x,z,low),low);
   assert.ok(Math.abs(vertical(x,z,low+.5,-1,bank)-low)<.024);
   assert.ok(vertical(x,z,low+.5,1,deck)-low>2.43);
   assert.ok(Math.abs(vertical(x,z,high+.51,-1,deck)-high)<.036);
   // Leaving a bridge without taking a stair cannot drop onto a path 4 m below.
   const outside=z-b.lo+2;
   assert.equal(kamoLevel(pathX(outside),outside,ground,source,high),null);
  }
  for(const t of [b.lo+.1,b.hi-.1])assert.ok(!street.contains(...b.pt(b.d*.5,t)));
 }
});

test('the summer decks terminate at retained river walls and do not block the public lanes',t=>{
 const {move,meshes}=view(t);
 const lots=[38,46,54].flatMap(k=>records.get(k));
 assert.equal(pontochoWalls.length,53);
 for(const [x,z,u,v]of pontochoWalls){
  assert.ok(lots.some(({p})=>p.some(([a,b],j)=>a===x&&b===z&&p[(j+1)%p.length][0]===u&&p[(j+1)%p.length][1]===v||
   a===u&&b===v&&p[(j+1)%p.length][0]===x&&p[(j+1)%p.length][1]===z)));
 }
 const ray=new THREE.Raycaster();
 for(const path of [guides[2],points(paths,542888416)]){
  let last;
  for(const [x,z,j]of samples(path,0,2.17)){
   if(!last||Math.abs(z-last.vis)>37){move(x,z);last={x,z,y:street.height(x,z),vis:z};}
   const h=street.height(x,z);
   if(j&&(last.x!==x||last.z!==z)){
    for(const y of [.312,eye]){
     ray.ray.origin.set(last.x,last.y+y,last.z);
     ray.ray.direction.set(x-last.x,h-last.y,z-last.z);
     ray.far=ray.ray.direction.length();ray.ray.direction.normalize();
     assert.equal(ray.intersectObjects(meshes(/Ponto/),false).length,0,'obstacle at '+[x,z]);
    }
   }
   last={x,z,y:h,vis:last.vis};
  }
 }
});

test('one nearby duck family animates on the wet side of the shore and respects reduced motion',t=>{
 const {move,meshes}=view(t);
 const z=-4035,x=section(plan.rows,z).e;
 move(x,z);
 const [flock]=meshes(/ducks/);
 const start=flock.position.clone();
 move(x,z);assert.ok(flock.position.distanceTo(start)>.001);
 const paused=flock.position.clone();
 move(x,z,{reducedMotion:true});move(x,z,{blocked:true});
 assert.deepEqual(flock.position,paused);
 for(let j=0;j<12;j++){
  move(x,z);
  const row=section(plan.rows,flock.position.z);
  assert.ok(flock.position.x>row.l+1&&flock.position.x<row.r-1);
  assert.ok(Math.abs(flock.position.y-waterY(row.z))<.015);
 }
 move(x,z,{light:'night'});assert.equal(meshes(/ducks/).length,0);
});

test('the whole walk stays incremental and distant river batches release their resources',t=>{
 const {app,group,move,meshes}=view(t);
 assert.equal(meshes(null,true).length,0);
 let peak=0,draws=0;
 for(let z=-2831;z>-4621;z-=11){
  const row=section(plan.rows,z);
  for(const x of [row.w,row.e]){
   move(x,z);
   const list=meshes();
   peak=Math.max(peak,list.reduce((n,m)=>n+m.geometry.index.count/3,0));
   draws=Math.max(draws,list.length);
  }
 }
 assert.ok(peak<75500,peak);assert.ok(draws<=25,draws);
 move(-144,-4190);app.setLight(1,.62);
 const [m]=meshes(/Ponto-chō · lane/);let cleared=0;
 m.material.addEventListener('dispose',()=>cleared++);
 for(let i=0;i<180;i++)move(178,-2802);
 assert.equal(meshes().length,0);assert.equal(cleared,1);
 assert.ok(meshes(null,true).length<=4);
 app.dispose();app.dispose();assert.equal(group.children.length,0);
});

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
