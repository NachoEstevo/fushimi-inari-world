import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {drawYasaka} from './kyoto-yasaka.mjs';
import {hallLevel,yasakaLevel,replacesYasakaShell,yasakaStop,yasakaLanterns,yasakaRoute,
 yasakaSouth,yasakaEast,yasakaLoop,yasakaHonden} from './kyoto-yasaka-access.mjs';
import {yasakaUV} from './kyoto-yasaka-finish.mjs';
import {districtGround,districtPaving} from './kyoto-district-ground.mjs';
import {higashiyamaGrid as grid,sectorAt} from './kyoto-sector-stream.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../geography/kyoto/higashiyama/'+name+'.json',import.meta.url)));
const source=load('survey'),cells=['0-7','1-7','0-8','1-8'].flatMap(k=>load('bldg-'+k));
const path=id=>source.paths.find(p=>p.id==='way/'+id).points.map(([x,,z])=>[x,z]);
const [west,south,east,loop,honden]=[yasakaRoute,yasakaSouth,yasakaEast,yasakaLoop,yasakaHonden].map(f=>f(source.paths));
const branches=[466400435,328731628,328731576,455316045,579785036,579785039,466400437,328903343].map(path);
const walks=[loop,honden,south,east,path(465066431),path(328731632).slice(5,10),...branches];
const near=(a,b,eps)=>assert.ok(Math.abs(a-b)<eps,a+' differs from '+b);
function scene(t){
 const root=new THREE.Group(),surface=districtGround(source,grid,{level:yasakaLevel});
 const walls=[],cover=[],material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 function block(x,z,w,d){
  walls.push({p:[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]});
 }
 const app=drawYasaka(root,surface,{material},block,cover,source);
 const keep=cells.filter(({x,z})=>!replacesYasakaShell(x,z));
 const clear=surface.addWalls([...walls,...filterSectorBuildings(keep,surface.paths)]);
 function visit(x,z){
  let n=0;
  do{app.update({position:{x,z}});assert.ok(++n<=14);}while(app.remaining);
  const visible=[];
  root.updateMatrixWorld(true);root.traverseVisible(o=>{if(o.isMesh)visible.push(o);});
  return visible;
 }
 t.after(()=>{clear();app.dispose();material.dispose();});
 return {root,surface,app,visit,cover,material,removed:cells.length-keep.length};
}

test('Yasaka keeps the surveyed entrances, aligned gatehouses and national treasure height',t=>{
 const {surface,cover,removed,visit}=scene(t);
 assert.equal(removed,44);
 assert.equal(replacesYasakaShell(453.07,-4073.13),false);
 assert.equal(cover.length,6);
 assert.deepEqual(west[0],path(465066431)[4]);assert.deepEqual(west.at(-1),yasakaStop);
 assert.deepEqual(south[0],yasakaStop);assert.deepEqual(east[0],yasakaStop);
 assert.deepEqual(east.at(-1),path(328731585).at(-1));assert.deepEqual(south.at(-1),path(328731632)[7]);
 assert.deepEqual(loop.at(-1),loop[0]);assert.deepEqual(honden.at(-1),honden[0]);
 for(const pt of [yasakaStop,yasakaLanterns]){
  assert.equal(surface.contains(...pt),true);near(surface.height(...pt),hallLevel,.003);
 }
 for(const pt of [[535,-4035],[538,-4065],[442,-4070],[528,-4001],[523.82,-4013.28]]){
  assert.equal(surface.contains(...pt),false);
 }
 const {geometry}=visit(...yasakaStop).find(m=>m.name==='Kyoto · Gion-zukuri');
 geometry.computeBoundingBox();near(geometry.boundingBox.max.y-hallLevel,15.53,.021);
 for(let j=0;j<12;j++){
  const key='chochin'+j;
  const [l,a,r,b]=yasakaUV[key];
  assert.ok((r-l)*512===37&&(b-a)*512===78);
  near(yasakaUV[key+'-0'][0],l,1e-7);near(yasakaUV[key+'-2'][2],r,1e-7);
 }
});

function follow(surface,line){
 let total=0,last;
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z),n=Math.ceil(d/.09);
  assert.ok(n>0);total+=d;
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=surface.height(a,b);
   assert.ok(surface.contains(a,b),'blocked '+a+','+b);
   if(last!==undefined)near(y,last,.045);
   last=y;
  }
 }
 return total;
}

test('north circuit, inner court, southern and eastern approaches connect in both directions',t=>{
 const {surface}=scene(t);
 for(const line of walks)near(follow(surface,line),follow(surface,line.slice().reverse()),.0001);
 near(follow(surface,loop),411.807,.002);near(follow(surface,honden),188.985,.002);
});

test('the built stairs and public ways support the walker and leave room under each gate',t=>{
 const {surface,visit,material}=scene(t),streets=new Map();
 t.after(()=>{for(const mesh of streets.values())mesh.geometry.dispose();});
 const side=new THREE.Raycaster(),down=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,.81);
 for(const line of walks)for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],len=Math.hypot(u-x,v-z);
  const list=visit((x+u)*.5,(z+v)*.5),floor=list.filter(m=>!m.name.includes('trees'));
  const n=Math.ceil(len/.45),k=Math.ceil(len/2.49);
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=surface.height(a,b),tile=sectorAt(a,b,grid);
   if(!streets.has(tile))streets.set(tile,districtPaving(grid,tile,surface.cells[tile],surface.ground,material));
   down.ray.origin.set(a,y+.417,b);
   const hit=down.intersectObjects(floor,false)[0]??down.intersectObject(streets.get(tile),false)[0];
   assert.ok(hit,'no support '+a+','+b);near(hit.point.y,y,.117);
  }
  // Follow the curved grade of the embankment along each OSM segment.
  for(let j=0;j<k;j++){
   const dx=(u-x)/k,dz=(v-z)/k,a=x+j*dx,b=z+j*dz,y=surface.height(a,b);
   side.ray.direction.set(dx,surface.height(a+dx,b+dz)-y,dz);
   side.far=side.ray.direction.length();side.ray.direction.normalize();
   for(const h of [.28,1.79])for(const off of [-.22,.22]){
    side.ray.origin.set(a+off*(v-z)/len,y+h,b-off*(u-x)/len);
    const hit=side.intersectObjects(list,false)[0];
    assert.ok(!hit,hit?.object.name+' at '+hit?.point.toArray());
   }
  }
 }
});

test('one batch per update with local geometry and a single shared lantern sheet',t=>{
 const {app,root,visit}=scene(t);
 assert.equal(root.children[0].children.length,0);
 app.update({position:{x:535,z:-4044}});assert.equal(root.children[0].children.length,1);
 app.setLight(1);visit(...yasakaLanterns);app.setLight(0);
 for(const trail of walks)for(const pt of trail){
  const visible=visit(...pt);
  assert.ok(visible.length<=12);
  assert.ok(visible.reduce((sum,m)=>sum+m.geometry.index.count/3,0)<38000);
 }
 const materials=new Set();
 root.traverse(o=>{
  if(!o.isMesh)return;
  const {position,honganjiLight,uv}=o.geometry.attributes;
  assert.ok(position.array.every(Number.isFinite)&&uv.array.every(Number.isFinite));
  if(honganjiLight){
   assert.equal(honganjiLight.count,position.count);
   assert.equal(honganjiLight.normalized,true);
   materials.add(o.material);
  }
 });
 assert.equal(materials.size,1);
 assert.equal(visit(819,-3626).length,0);
 app.dispose();assert.equal(root.children.length,0);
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
