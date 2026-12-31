import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {centralSurface} from './kyoto-central-ground.mjs';
import {useShell} from './kyoto-central-world.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {basin,museumBuildings,museumRoute,replacesMuseumShell} from './kyoto-museum-access.mjs';
import {drawMuseum} from './kyoto-museum.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../geography/kyoto/central/'+id+'.json',import.meta.url)));
const source=read('survey'),route=museumRoute(source.paths);
const parcels=['5-3','6-3','6-4','7-3','7-4'].flatMap(key=>read('bldg-'+key));
const way=id=>source.paths.find(p=>p.id==='way/'+id).points.map(([x,,z])=>[x,z]);
const close=(a,b,d)=>assert.ok(Math.abs(a-b)<d,a+' differs from '+b);
const loops=[
 [way(379631488),97.621],
 [[...way(457378519),...way(576731591).slice(1),...way(379631484).slice(1),...way(576731594).slice(1)],197.837],
 [way(1456671942),154.842],
 [[[11,-2542.95],[-31.325,-2545.1]],42.38],
 [[[-46.23,-2575.2],[-46.54,-2583.42],[-9.73,-2582.77],[-9.99,-2573.2],[-11.37,-2543.69]],84.157]
];

function site(t){
 const root=new THREE.Group(),material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const surface=centralSurface(source),walls=[],cover=[];
 function block(x,z,w,d){
  walls.push({p:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]});
 }
 const app=drawMuseum(root,surface,{material},block,cover,source,material);
 const release=surface.addWalls(walls.concat(filterSectorBuildings(parcels.filter(useShell),surface.paths)));
 function visible(){
  const list=[];root.traverseVisible(o=>{if(o.isMesh)list.push(o);});return list;
 }
 function visit([x,z]=route.at(-1)){
  let uploads=0;
  do{
   assert.ok(++uploads<=10);app.update({position:{x,z}},0,{reducedMotion:true});
  }while(app.remaining);
  root.updateMatrixWorld();return visible();
 }
 t.after(()=>{release();app.dispose();material.dispose();});
 return {root,material,surface,cover,app,visit,visible};
}

test('museum substitutes the two gatehouses and gallery footprints only',()=>{
 const replaced=parcels.filter(b=>replacesMuseumShell(b.x,b.z));
 assert.equal(replaced.length,museumBuildings.length);
 for(const b of replaced){
  assert.equal(useShell(b),false);
  assert.equal(replacesMuseumShell(b.x,b.z+.01),false);
 }
 for(const x of [3.63,70.53,94.12])assert.ok(useShell(parcels.find(b=>b.x===x)));
});

function walk(surface,line){
 let dist=0,last;
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i];
  const d=Math.hypot(u-x,v-z),n=Math.max(1,Math.ceil(d/.11));
  dist+=d;
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=surface.height(a,b,last);
   assert.ok(surface.contains(a,b,last+1.7),'blocked at '+a+','+b);
   if(Number.isFinite(last))close(y,last,.069);
   last=y;
  }
 }
 return dist;
}

test('temple to South Gate, exhibition court and fountain loops stay connected',t=>{
 const {surface,cover}=site(t);
 assert.deepEqual(route[0],[-57,-2305.55]);assert.deepEqual(route.at(-1),[-52.764,-2560.348]);
 close(surface.height(...route.at(-1)),41.4277,.0001);
 assert.equal(cover[0].id,'museum-south-gate');
 for(const [line,d] of [[route,450.154],...loops,[way(493193140).slice(0,5),108.708]]){
  close(walk(surface,line),d,.002);
  close(walk(surface,line.slice().reverse()),d,.002);
 }
 for(const point of [[basin.x,basin.z],[-32.239,-2545.031],[-47.71,-2467.1],[-92.79,-2548.54],
  [18.765,-2542.582],[42,-2564],[-45.9,-2595.39]])assert.ok(!surface.contains(...point),point.join(','));
});

test('paving and headroom match the walk domain, including the statue and tree beds',t=>{
 const {surface,visit}=site(t);
 const meshes=visit([-53,-2548]),floor=meshes.find(m=>m.name==='Kyoto · sculpture garden');
 const ray=new THREE.Raycaster(),support=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,.56);
 for(const line of [route.slice(43),...loops.map(([line])=>line)]){
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z),n=Math.ceil(d/.71);
   for(let j=0;j<=n;j++){
    const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=surface.height(a,b);
    if(b> -2458.8)continue; // public Shichijō sidewalk
    support.ray.origin.set(a,y+.28,b);
    const hit=support.intersectObject(floor,false)[0];
    assert.ok(hit,'missing support at '+a+','+b);close(hit.point.y,y,.029);
   }
   for(const h of [.16,1.7,2])for(const r of [-.19,.19]){
    const dx=r*(v-z)/d,dz=-r*(u-x)/d;
    ray.ray.origin.set(x+dx,surface.height(x,z)+h,z+dz);
    ray.ray.direction.set(u-x,surface.height(u,v)-surface.height(x,z),v-z);
    ray.far=ray.ray.direction.length();ray.ray.direction.normalize();
    const hit=ray.intersectObjects(meshes,false)[0];
    assert.ok(!hit,hit?.object.name+' at '+hit?.point.toArray());
   }
  }
 }
});

test('local mesh budget, water plane, motion preferences and release',t=>{
 const {root,material,app,visit,visible}=site(t);
 const count=list=>list.reduce((n,m)=>n+m.geometry.index.count/3,0);
 assert.equal(visible().length,0);app.setLight(1);
 const far=visit([-189,-2457]);
 assert.ok(far.length<=2&&count(far)<2400);
 const court=visit();
 const pool=court.find(m=>m.name==='Kyoto · museum fountain water').geometry.attributes.position;
 assert.equal(pool.count,21);
 for(let i=0;i<pool.count;i++)close(pool.getY(i),basin.y,.0001);
 const spray=court.find(m=>m.name==='Kyoto · Fountain spray'),camera={position:{x:-52.764,z:-2560.348}};
 app.update(camera,1);const moving=spray.matrix.clone();
 app.update(camera,2,{blocked:true});assert.ok(spray.matrix.equals(moving));
 app.update(camera,3,{reducedMotion:true});assert.ok(spray.matrix.equals(moving));
 app.update(camera,4);assert.ok(!spray.matrix.equals(moving));
 for(const p of [[11,-2543],[-45,-2581],[-51,-2518],[-38,-2468],[-91,-2548]]){
  const list=visit(p);assert.ok(list.length<=9&&count(list)<30800);
  for(const m of list){
   assert.equal(m.castShadow,false);
   for(const a of Object.values(m.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
  }
 }
 app.setLight(0);assert.equal(visit([-57,-2305.55]).length,0);
 let disposed=false;material.addEventListener('dispose',()=>{disposed=true;});
 app.dispose();assert.equal(app.remaining,0);assert.equal(disposed,false);assert.equal(root.children.length,0);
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
