import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {higashiyamaGrid as grid,sectorAt} from './kyoto-sector-stream.mjs';
import {stoneLanes,stepWays} from './kyoto-stone-lanes.mjs';
import {districtGround,districtPaving} from './kyoto-district-ground.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {WALKING_EYE_HEIGHT as eye} from './walking-motion.mjs';
import {chioninPlan,chioninRoute,mieidoRoute,chioninBellRoute,onnazakaRoute,chioninViewRoute,
 gateAt,gateLevel,chioninLevel,pondLevel,replacesChioninShell} from './kyoto-chionin-access.mjs';
import {drawChionin} from './kyoto-chionin.mjs';

const load=id=>JSON.parse(readFileSync(new URL('../geography/kyoto/higashiyama/'+id+'.json',import.meta.url)));
const source=load('survey'),lanes=stoneLanes(source),plan=chioninPlan(source);
const routes=[chioninRoute,mieidoRoute,chioninBellRoute,onnazakaRoute,chioninViewRoute].map(f=>f(source.paths));
const records=[7,8,9].flatMap(j=>[1,2,3].flatMap(i=>load('bldg-'+i+'-'+j)));

function view(t){
 const surface=districtGround(source,grid,{terrain:lanes.terrain,level:lanes.level});
 surface.addWalls(filterSectorBuildings(records,surface.paths).filter(r=>!replacesChioninShell(r.x,r.z)));
 const root=new THREE.Group(),cover=[],boxes=[];
 const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 function block(x,z,w,d){
  boxes.push({p:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]});
 }
 const app=drawChionin(root,surface,{material},block,cover,source,material);
 surface.addWalls(boxes);
 const meshes=(all=false)=>{
  const list=[];
  root[all?'traverse':'traverseVisible'](m=>{if(m.isMesh)list.push(m);});
  return list;
 };
 const move=(x,z,season='spring')=>{
  let turns=0;
  do{
   app.update({position:{x,z,y:surface.height(x,z)+eye}},turns*.019,{season});
   assert.ok(++turns<=21,'delayed visit');
  }while(app.remaining);
  root.updateMatrixWorld(true);
 };
 t.after(()=>{app.dispose();material.dispose();});
 return {root,cover,material,app,surface,meshes,move};
}

function* sample(path,width=0,step=.157){
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],d=Math.hypot(u-x,v-z),n=Math.ceil(d/step);
  for(let j=0;j<=n;j++){
   yield [x+(u-x)*j/n-width*(v-z)/d,z+(v-z)*j/n+width*(u-x)/d,j];
  }
 }
}

test('the five OSM walks connect to Maruyama and cross all three numbered flights',t=>{
 const [entry,main,bell,descent,viewpoint]=routes;
 assert.deepEqual(entry[0],[738.022,-4142.543]);
 assert.deepEqual(entry.at(-1),main[0]);
 for(const line of [bell,descent,viewpoint])assert.deepEqual(main.at(-1),line[0]);
 assert.deepEqual(descent.at(-1),entry[0]);
 assert.deepEqual(main.at(-1),[937.301,-4183.03]);
 assert.deepEqual(bell.at(-1),[1016.785,-4126.947]);
 assert.deepEqual(viewpoint.at(-1),[1105.035,-4245.18]);
 assert.equal(plan.outlines.size,17);
 assert.equal(records.filter(r=>replacesChioninShell(r.x,r.z)).length,41);
 const counts=[429300345,179116801,788202088].map(id=>plan.stairs.reduce((s,v)=>s+(v.id===id?v.n:0),0));
 assert.deepEqual(counts,[21,51,70]);
 const {surface}=view(t);
 for(const line of routes)for(const w of [-.75,0,.75]){
  let last;
  for(const [x,z,j]of sample(line,w)){
   const y=surface.height(x,z,last);
   assert.ok(surface.contains(x,z,last===undefined?undefined:last+eye),'blocked at '+[x,z]);
   if(j)assert.ok(Math.abs(y-last)<.105,'jump at '+[x,z,last,y]);
   last=y;
  }
 }
});

test('the three passages and sheltered landings are open, the inner halls and pools are closed',t=>{
 const {surface,cover}=view(t);
 assert.equal(cover.length,5);
 for(const v of [-5.201,0,5.201]){
  for(let u=-11.8;u<11.8;u+=.32){
   const [x,z]=gateAt(u,v);
   assert.ok(surface.contains(x,z));
   assert.equal(surface.height(x,z),gateLevel);
  }
 }
 for(const [x,z]of [gateAt(0,2.71),gateAt(0,-16),gateAt(0,22),[977,-4239],[909,-4227],
  [1030,-4131],[1117,-4300],[1135,-4276],[1007,-4173],[1016,-4181]]){
  assert.equal(chioninLevel(x,z,surface.ground,source),null,[x,z].join(' '));
 }
 for(const pond of plan.ponds)for(const [x,z]of pond){
  assert.ok(Math.abs(surface.ground(x,z)+.081-pondLevel)<.0001);
 }
 for(const [x,z]of sample(plan.pondsPath))assert.ok(surface.contains(x,z),'cut causeway at '+[x,z]);
});

test('the detailed meshes leave headroom above rendered ground, stair and apron geometry',t=>{
 const {surface,material,move,meshes}=view(t);
 for(const line of routes)for(const [x,z]of sample(line,0,13))move(x,z);
 const full=new Map();
 for(const mesh of meshes(true)){
  if(!full.has(mesh.name)||mesh.geometry.index.count>full.get(mesh.name).geometry.index.count)full.set(mesh.name,mesh);
 }
 const objects=Array.from(full.values(),m=>{
  m.geometry.computeBoundingBox();
  return {m,box:m.geometry.boundingBox};
 });
 const ray=new THREE.Raycaster(),paving=new Map();
 ray.ray.direction.set(0,-1,0);ray.far=2.31;
 t.after(()=>{for(const m of paving.values())m.geometry.dispose();});
 for(const line of routes)for(const side of [-.75,0,.75]){
  for(const [x,z]of sample(line,side,.997)){
   const y=surface.height(x,z),cell=sectorAt(x,z,grid);
   if(!paving.has(cell)){
    paving.set(cell,districtPaving(grid,cell,surface.cells[cell],surface.ground,material,lanes.grade,id=>stepWays.has(id)));
   }
   ray.ray.origin.set(x,y+2.04,z);
   let top=ray.intersectObject(paving.get(cell),false)[0];
   for(const {m,box}of objects){
    if(x<box.min.x||x>box.max.x||z<box.min.z||z>box.max.z||box.max.y<y-.17||box.min.y>y+2.04)continue;
    const hit=ray.intersectObject(m,false)[0];
    if(hit&&(!top||hit.distance<top.distance))top=hit;
   }
   assert.ok(top,'no ground at '+[x,z,y]);
   assert.ok(Math.abs(top.point.y-y)<.17,top.object.name+' '+[x,z,y,top.point.y]);
  }
 }
});

test('staged geometry respects the route budget, recycles seasonal colours and releases its resources',t=>{
 const {move,meshes,app,root}=view(t);
 assert.equal(meshes().length,0);
 move(324,-4714);
 assert.equal(meshes().length,0);
 let draws=0,peak=0;
 for(const line of routes)for(const [x,z]of sample(line,0,5.137)){
  move(x,z);
  const visible=meshes();
  draws=Math.max(draws,visible.length);
  peak=Math.max(peak,visible.reduce((a,m)=>a+m.geometry.index.count/3,0));
 }
 move(799.334,-4198.481);
 const spring=meshes().find(m=>m.name.endsWith('maples 0')).geometry.attributes.color;
 const base=spring.array.slice();
 move(799.334,-4198.481,'autumn');assert.notDeepEqual(base,spring.array);
 move(799.334,-4198.481,'spring');assert.deepEqual(base,spring.array);
 const gate=meshes().find(m=>m.name.endsWith('Sanmon')).geometry;
 gate.computeBoundingBox();
 const summit=gate.boundingBox.max.y-gateLevel;
 assert.ok(summit>23.9&&summit<25.1);
 const all=meshes(true);
 let bytes=0,released=0;
 for(const {geometry}of all){
  geometry.addEventListener('dispose',()=>released++);
  for(const a of [geometry.index,...Object.values(geometry.attributes)]){
   bytes+=a.array.byteLength;
   assert.ok(a.array.every(Number.isFinite));
  }
 }
 assert.ok(draws<=19&&peak<60500&&bytes<8930000,JSON.stringify({draws,peak,bytes}));
 move(324,-4714);
 assert.equal(meshes().length,0);
 app.dispose();
 assert.equal(root.children.length,0);
 assert.equal(released,all.length);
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
