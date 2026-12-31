import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {centralSurface} from './kyoto-central-ground.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {buildings,sanjusangendoPlan,sanjusangendoRoute,terrace} from './kyoto-sanjusangendo-access.mjs';
import {drawSanjusangendo,replacesSanjusangendoShell} from './kyoto-sanjusangendo.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../geography/kyoto/central/'+id+'.json',import.meta.url)));
const source=read('survey'),plan=sanjusangendoPlan(source),route=sanjusangendoRoute(source.paths);
const parcels=['5-3','6-3','6-2'].flatMap(key=>read('bldg-'+key));
const way=id=>source.paths.find(p=>p.id==='way/'+id).points.map(([x,,z])=>[x,z]);
const close=(a,b,d)=>assert.ok(Math.abs(a-b)<d,a+' differs from '+b);

function site(t){
 const group=new THREE.Group(),material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const surface=centralSurface(source),blocks=[],cover=[];
 function block(x,z,w,d){
  blocks.push({p:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]});
 }
 const app=drawSanjusangendo(group,surface,{material},block,cover,source,material);
 const keep=parcels.filter(b=>!replacesSanjusangendoShell(b.x,b.z));
 const release=surface.addWalls(blocks.concat(filterSectorBuildings(keep,surface.paths)));
 const visible=()=>{
  const meshes=[];
  group.traverseVisible(o=>{if(o.isMesh)meshes.push(o);});
  return meshes;
 };
 function visit([x,z]=route.at(-1)){
  let n=0;
  do{
   assert.ok(++n<13);
   app.update({position:{x,z}});
  }while(app.remaining);
  group.updateMatrixWorld();
  return visible();
 }
 t.after(()=>{release();app.dispose();material.dispose();});
 return {group,surface,app,cover,material,visit,visible};
}

test('exact PLATEAU replacements preserve the neighbouring properties',()=>{
 const replaced=parcels.filter(b=>replacesSanjusangendoShell(b.x,b.z));
 assert.equal(replaced.length,Object.keys(buildings).length);
 assert.ok(replaced.every(b=>b.u==='422'||b.u==='461'));
 for(const [x,z] of Object.values(buildings)){
  assert.equal(replacesSanjusangendoShell(x,z+.001),false);
  assert.equal(replacesSanjusangendoShell(x+.001,z),false);
 }
});

function walk(surface,line){
 let length=0,last;
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z),n=Math.max(1,Math.ceil(d/.129));
  length+=d;
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=surface.height(a,b);
   assert.ok(surface.contains(a,b),'blocked at '+a+','+b);
   if(last!==undefined)close(y,last,.073);
   last=y;
  }
 }
 return length;
}

test('Shichijō to Fumonkaku and the garden stays open across the marked crossing and three ramps',t=>{
 const {surface,cover}=site(t);
 assert.deepEqual(route[0],[-449.024,-2458.881]);
 assert.deepEqual(route.at(-1),[-57,-2305.55]);
 close(walk(surface,route),514.588,.002);
 close(walk(surface,[...route].reverse()),514.588,.002);
 close(surface.height(...route.at(-1)),terrace,.0001);
 assert.equal(cover.length,4);
 const east=[...way(614146962),way(614146963)[0]];
 close(walk(surface,east),24.452,.002);
 for(const key of ['bell','spring','annex','hall','east','south'])assert.ok(!surface.contains(...buildings[key]),key);
 for(const [x,z] of [...plan.pond,[-49,-2271],[-92,-2306],[-64,-2398],[-75.1,-2391.5]]){
  assert.ok(!surface.contains(x,z),x+','+z);
 }
});

const pondWalk=[[-58,-2305.55],[-58.95,-2282.9],[-58.55,-2267],[-56.64,-2257.62],
 [-50.6,-2254.8],[-45.2,-2256.15],[-42.12,-2261],[-41.75,-2268.6],[-41.1,-2283.75],
 [-44.62,-2291.66],[-49.2,-2297.8],[-49.2,-2305.31]];
const westernWalk=[[-63.75,-2345],[-65.18,-2316.3],[-64.64,-2305.72],[-65.18,-2295.3],
 [-65.83,-2251.5],[-67,-2241],[-71.7,-2236.5],[-101.8,-2236.5],[-105.45,-2240],
 [-106.22,-2251],[-104.31,-2339.6]];
const exterior=[...way(510790994),...way(510790989),...way(551659828),...plan.sidewalk,
 ...way(551659826),way(551659838)[0]];

test('the pond and west veranda walks remain separate from the public street under Nandaimon',t=>{
 const {surface}=site(t);
 close(walk(surface,pondWalk),112.726,.002);
 close(walk(surface,westernWalk),245.445,.002);
 close(walk(surface,exterior),331.903,.002);
 close(walk(surface,plan.road),13.45,.002);
 assert.ok(!surface.contains(-37.074,-2305.026));
});

test('rendered surfaces follow the ramps and keep pedestrian headroom on both sides of the gate',t=>{
 const {surface,visit}=site(t);
 const ray=new THREE.Raycaster(),floor=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,.57);
 for(const line of [route.slice(-15),plan.sidewalk,plan.road]){
  const meshes=visit(line[0]);
  const paving=meshes.find(o=>o.name==='Kyoto · Visitor route and east garden');
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],len=Math.hypot(u-x,v-z),n=Math.ceil(len/.65);
   for(let j=0;j<=n;j++){
    const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=surface.height(a,b);
    floor.ray.origin.set(a,y+.28,b);
    const hit=floor.intersectObject(paving,false)[0];
    assert.ok(hit,'missing support at '+a+','+b);close(hit.point.y,y,.051);
   }
   for(const height of [.17,1.7,1.95])for(const r of [-.22,.22]){
    const dx=r*(v-z)/len,dz=-r*(u-x)/len;
    ray.ray.origin.set(x+dx,surface.height(x,z)+height,z+dz);
    ray.ray.direction.set(u-x,surface.height(u,v)-surface.height(x,z),v-z);
    ray.far=ray.ray.direction.length();ray.ray.direction.normalize();
    const hit=ray.intersectObjects(meshes,false)[0];
    assert.ok(!hit,hit?.object.name+' at '+hit?.point.toArray());
   }
  }
 }
});

test('hall, level pond, atlas lighting and local GPU budgets survive a visit in either direction',t=>{
 const {group,app,material,visit,visible}=site(t);
 assert.equal(visible().length,0);
 const count=list=>list.reduce((n,o)=>n+o.geometry.index.count/3,0);
 app.setLight(1);
 const far=visit([-201,-2451]);assert.ok(far.length<=3&&count(far)<10000);
 const front=visit();assert.ok(count(front)<45000);
 const hall=front.find(m=>m.name==='Kyoto · Sanjūsangen-dō');
 const bounds=new THREE.Box3().setFromObject(hall);
 close(bounds.max.y-terrace,16,.6);
 close(bounds.max.z-bounds.min.z,127.3,1.1);
 const pond=front.find(m=>m.name==='Kyoto · Rengeō-in east garden pool');
 const edge=pond.geometry.attributes.position;
 assert.equal(edge.count,plan.pond.length);
 for(let i=0;i<edge.count;i++)close(edge.getY(i),terrace-.176,.0001);
 for(const pos of [[-57,-2305.55],[-98,-2413],[-33,-2228],[-42,-2273],[-126,-2439]]){
  const meshes=visit(pos);assert.ok(meshes.length<=8&&count(meshes)<49500);
  for(const mesh of meshes){
   assert.equal(mesh.castShadow,false);
   assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
   const weights=mesh.geometry.attributes.honganjiLight;
   if(weights){assert.ok(weights.array instanceof Uint16Array);assert.ok(weights.normalized);}
  }
 }
 visit();assert.equal(visible().find(m=>m.name===hall.name),hall);
 let disposed=false;material.addEventListener('dispose',()=>{disposed=true;});
 app.setLight(0);assert.equal(visit([-449,-2458]).length,0);
 app.dispose();assert.equal(disposed,false);assert.equal(group.children.length,0);
 assert.equal(app.remaining,0);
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
