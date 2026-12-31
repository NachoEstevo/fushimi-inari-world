import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {gojoGrid} from './kyoto-sector-stream.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {districtGround,districtPaving} from './kyoto-district-ground.mjs';
import {WALKING_EYE_HEIGHT as eye} from './walking-motion.mjs';
import {drawTakase} from './kyoto-takase.mjs';
import {takasePlan,takaseRoute,takaseGrade} from './kyoto-takase-access.mjs';
import {takaseStreet} from './kyoto-takase-street.mjs';
import {gojoLevel,kamoGrade,kamoPlots,kamoSegment,pontochoRoute} from './kyoto-gojo-kamo-access.mjs';
import {points} from './kyoto-gojo-kamo-profile.mjs';

const load=id=>JSON.parse(readFileSync(new URL('../geography/kyoto/gojo/'+id+'.json',import.meta.url)));
const source=load('survey'),{paths}=source,plan=takasePlan(source),route=takaseRoute(paths);
const options={level:gojoLevel,omitPlots:kamoPlots,skipSegment:kamoSegment};
const records=new Map();
const approach=[571525880,879654083,879654087,879654090,879654091,879654088].map(id=>points(paths,id));
const lines=[route,...approach,...plan.bridges.map(b=>points(paths,b.id))];
function scene(t){
 const street=districtGround(source,gojoGrid,options),group=new THREE.Group();
 const cover=[],solids=[],material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const block=(x,z,w,d)=>solids.push({p:[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[x+w*a*.5,z+d*b*.5])});
 const leases=[];
 for(let j=4;j<7;j++)for(let i=5;i<7;i++){
  const k=j*8+i;
  if(!records.has(k))records.set(k,filterSectorBuildings(load('bldg-'+i+'-'+j),street.paths));
  const lots=records.get(k);
  street.addWalls(lots);leases.push(takaseStreet(k,lots,source));
 }
 const app=drawTakase(group,street,{material},block,cover,source,material,{material});
 street.addWalls(solids);
 let time=0;
 function move(x,z,opts){
  const camera={position:{x,z,y:street.height(x,z)+eye}};
  let n=0;
  do{
   app.update(camera,time+=.042,opts);
   assert.ok(++n<=18,'canal preparation stalled');
  }while(app.remaining);
  group.updateMatrixWorld(true);
 }
 function meshes(pattern,all=false){
  const out=[];
  group[all?'traverse':'traverseVisible'](m=>{if(m.isMesh&&(!pattern||pattern.test(m.name)))out.push(m);});
  return out;
 }
 t.after(()=>{app.dispose();for(const lease of leases)lease?.dispose();material.dispose();});
 return {street,move,meshes,group,app,cover,material};
}

function* trace(line,w=0,step=.137){
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z),n=Math.ceil(d/step);
  for(let j=0;j<=n;j++)yield [x+(u-x)*j/n-w*(v-z)/d,z+(v-z)*j/n+w*(u-x)/d,j];
 }
}

test('the Ponto-chō guide continues across Kamiya and all twelve public crossings stay open',t=>{
 const {street,cover}=scene(t);
 assert.deepEqual(route[0],pontochoRoute(paths).at(-1));
 assert.deepEqual(route.at(-1),[-312.06,-4242.364]);
 assert.equal(plan.bridges.length,12);assert.equal(cover.length,2);
 for(const path of lines)for(const w of [0,-.67,.67]){
  let prev;
  for(const [x,z,j]of trace(path,w)){
   if(z< -4621.65)continue;
   const h=street.height(x,z,prev);
   assert.ok(street.contains(x,z,prev===undefined?undefined:prev+eye),'closed at '+[x,z]);
   if(j)assert.ok(Math.abs(h-prev)<.105,'step at '+[x,z,prev,h]);
   prev=h;
  }
 }
 for(const p of [[-211.193,-4323.438],[-212.042,-4298.758],[-218,-4267],[-242.583,-4255.7]]){
  assert.ok(street.contains(...p));
 }
 for(const p of [[-212,-4330],[-243,-4260],[-200,-4268],[-217.47,-4255.06]])assert.ok(!street.contains(...p));
});

test('the terrain stays below the water and each bridge deck supports the walker',t=>{
 const {street,move,meshes,material}=scene(t),{ground}=street;
 const grade=takaseGrade(source,kamoGrade(source,ground));
 const cells=Array.from(records.keys(),k=>districtPaving(gojoGrid,k,street.cells[k],ground,material,grade,kamoSegment));
 t.after(()=>{for(const m of cells)m.geometry.dispose();});
 for(let z=-4100;z> -4622;z-=118)move(-195,z);
 const targets=meshes(/Rissei|embankment/,true).concat(cells),ray=new THREE.Raycaster();
 ray.far=3;
 function top(x,z){
  ray.ray.origin.set(x,ground(x,z)+.32,z);ray.ray.direction.set(0,-1,0);
  return ray.intersectObjects(targets,false)[0]?.point.y;
 }
 for(const b of plan.bridges){
  for(const side of [0,.55,-.55]){
   const [x,z]=b.at(b.d*.5,side);
   assert.ok(Math.abs(top(x,z)-street.height(x,z))<.025);
  }
  assert.ok(!street.contains(...b.at(b.d*.5,b.width*.5)));
 }
 for(let z=-4100;z> -4622;z-=7.812){
  if(plan.bridges.some(b=>Math.abs(z-b.z)<b.width*.5+1))continue;
  const x=plan.axis(z);
  assert.ok(!street.contains(x,z));
  for(const u of [x,plan.west(z)+.17,plan.east(z)-.17]){
   assert.ok(top(u,z)<ground(x,z)-.838,'dry bed at '+[u,z]);
  }
 }
});

test('trunks, lamps and shop dressing leave room at shin and eye height',t=>{
 const {street,move,meshes}=scene(t);
 for(let z=-4100;z> -4622;z-=118)move(-195,z);
 const targets=meshes(/Rissei|Kiyamachi|embankment|boughs/,true),ray=new THREE.Raycaster();
 for(const line of lines)for(const w of [.67,-.67]){
  let prev;
  for(const [x,z,j] of trace(line,w,2.89)){
   const y=street.height(x,z);
   if(j)for(const h of [.312,eye]){
    ray.ray.origin.set(prev.x,prev.y+h,prev.z);
    ray.ray.direction.set(x-prev.x,y-prev.y,z-prev.z);
    ray.far=ray.ray.direction.length();ray.ray.direction.normalize();
    assert.equal(ray.intersectObjects(targets,false).length,0,'obstruction at '+[x,z]);
   }
   prev={x,y,z};
  }
 }
});

test('Bizenjima has a clear view of the spring boat and the autumn control recolours existing geometry',t=>{
 const {street,move,meshes}=scene(t);
 const x=-198.78,z=-4298.495;
 move(x,z,{season:'spring'});
 assert.ok(street.contains(x,z));
 const [boat]=meshes(/festival boat/),[leaf]=meshes(/cherry/);
 const targets=meshes(/embankment|boughs/);
 const ray=new THREE.Raycaster();ray.ray.origin.set(x,street.height(x,z)+eye,z);
 for(let i=-3;i<=3;i+=.5){
  ray.ray.direction.copy(boat.position).add(new THREE.Vector3(0,.331,i)).sub(ray.ray.origin);
  ray.far=ray.ray.direction.length()-.01;ray.ray.direction.normalize();
  assert.equal(ray.intersectObjects(targets,false).length,0);
 }
 const y=boat.position.y;
 move(x,z);assert.notEqual(boat.position.y,y);
 const paused=boat.position.clone();
 move(x,z,{reducedMotion:true});move(x,z,{blocked:true});
 assert.deepEqual(boat.position,paused);
 const {color}=leaf.geometry.attributes,blue=color.getZ(0),version=color.version;
 move(x,z,{season:'autumn'});assert.equal(meshes(/festival boat/).length,0);
 assert.ok(color.getZ(0)<blue*.13);
 move(x,z,{season:'autumn'});assert.equal(color.version,version+1);
 move(x,z,{season:'spring'});assert.equal(color.getZ(0),blue);
 assert.equal(meshes(/festival boat/)[0],boat);
});

test('canal assets stay lazy, bounded and disposable without invalidating shared street materials',t=>{
 const {move,meshes,app,group,material}=scene(t);
 assert.equal(meshes(null,true).length,0);
 let triangles=0,draws=0,disposed=0;
 material.addEventListener('dispose',()=>disposed++);
 for(let z=-4100;z> -4622;z-=4){
  move(-196,z);
  const list=meshes();
  triangles=Math.max(triangles,list.reduce((sum,m)=>sum+m.geometry.index.count/3,0));
  draws=Math.max(draws,list.length);
 }
 assert.ok(triangles<37400,triangles);
 assert.ok(draws<=14,draws);
 app.setLight(1,.8);app.dispose();app.dispose();
 assert.equal(group.children.length,0);assert.equal(disposed,0);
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
