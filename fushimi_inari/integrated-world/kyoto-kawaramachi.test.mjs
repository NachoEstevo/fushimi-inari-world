import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {insideRing} from './forest-floor.mjs';
import {gojoGrid,sectorFile} from './kyoto-sector-stream.mjs';
import {districtGround} from './kyoto-district-ground.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {kamoPlots,kamoSegment} from './kyoto-gojo-kamo-access.mjs';
import {downtownLevel} from './kyoto-gion-access.mjs';
import {eastLine} from './kyoto-east-walks.mjs';
import {fitNishiki,replacesNishiki} from './kyoto-nishiki-plan.mjs';
import {drawKawaramachi,fitKawaramachi,replacesKawaramachi} from './kyoto-kawaramachi.mjs';
import {westUV,shoppingPaint} from './kyoto-kawaramachi-prints.mjs';
import {westCurbs} from './kyoto-kawaramachi-plan.mjs';
import {units,arcadeLanes,laneX} from './kyoto-kawaramachi-lots.mjs';
import {otabisho} from './kyoto-kawaramachi-otabisho.mjs';
import {WALKING_EYE_HEIGHT} from './walking-motion.mjs';

const read=file=>JSON.parse(readFileSync(new URL('../geography/kyoto/'+file+'.json',import.meta.url)));
const survey=read('gojo/survey');
const rows=[36,37,38,44,45,46].flatMap(k=>read(sectorFile(k,gojoGrid)))
 .filter(o=>!replacesNishiki(o.x,o.z)).map(fitNishiki);
const normal=o=>!replacesKawaramachi(o.x,o.z);
const route=eastLine('kawaramachi',{gojo:survey.paths});
const way=id=>survey.paths.find(o=>o.id==='way/'+id).points.map(([x,,z])=>[x,z]);

function build(t){
 const group=new THREE.Group(),cover=[];
 const surface=districtGround(survey,gojoGrid,{level:downtownLevel,omitPlots:kamoPlots,skipSegment:kamoSegment});
 const walls=filterSectorBuildings(rows.filter(normal).map(fitKawaramachi),surface.paths);
 const active=drawKawaramachi(group,surface,{},(x,z,w,d)=>{
  walls.push({p:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]});
 },cover,survey);
 const clear=surface.addWalls(walls);
 t.after(()=>{active.dispose();clear();});
 const meshes=()=>group.children[0].children;
 function visit(x,z){
  let steps=0;
  do{
   const before=meshes().length;
   active.update({position:{x,z}});
   assert.ok(meshes().length<=before+1);
   assert.ok(++steps<=18);
  }while(active.remaining);
 }
 return {surface,group,active,meshes,cover,visit};
}

test('Koto Cross clears the ticket gate, raised terraces stay intact and only the replaced footprints leave the survey',()=>{
 const original=JSON.stringify(rows);
 const paths=districtGround(survey,gojoGrid).paths;
 const old=filterSectorBuildings(rows.filter(normal),paths);
 const fitted=rows.filter(normal).map(fitKawaramachi);
 const current=filterSectorBuildings(fitted,paths);
 assert.equal(rows.length-fitted.length,4);
 assert.ok(old.every(o=>current.some(b=>o.x===b.x&&o.z===b.z)));
 assert.ok(!old.some(o=>o.x===-277.08&&o.z===-4102.68));
 assert.ok(current.some(o=>o.x===-277.08&&o.z===-4102.68));
 for(const row of fitted){
  assert.ok(row.p.flat().every(Number.isFinite));
  if(!row.r)continue;
  const before=rows.find(q=>q.x===row.x&&q.z===row.z);
  assert.equal(row.r.length,before.r.length);
  for(let i=1;i<row.r.length;i+=3)assert.equal(row.r[i],before.r[i]);
 }
 assert.equal(JSON.stringify(rows),original);
});

test('local street artwork separates the shop and department store signs on one releasable 1K map',()=>{
 const doc=globalThis.document,labels=new Set();
 const ctx={save(){},restore(){},translate(){},beginPath(){},rect(){},clip(){},fillRect(){},
  ellipse(){},fill(){},rotate(){},moveTo(){},lineTo(){},createLinearGradient(){return {addColorStop(){}};},
  measureText(s){return {width:s.length*17};},fillText(s){labels.add(s);}};
 try{
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  const paint=shoppingPaint(),map=paint.material.map;
  assert.equal(map.image.width,1024);assert.equal(map.image.height,1024);
  for(const {name}of [...units,...otabisho,...arcadeLanes])assert.ok(labels.has(name),name);
  for(const name of ['Takashimaya','T8','EDION','Koto','四条河原町','京都河原町駅'])assert.ok(labels.has(name));
  const cells=Object.entries(westUV);
  for(const [i,[id,[l,t,r,b]]]of cells.entries()){
   assert.ok(l>0&&t>0&&r<1&&b<1&&l<=r&&t<=b,id);
   for(const [tag,[x,y,u,v]]of cells.slice(0,i))assert.ok(x>=r||u<=l||y>=b||v<=t,id+' intrudes into '+tag);
  }
  let count=0;
  map.addEventListener('dispose',()=>count++);
  paint.material.addEventListener('dispose',()=>count++);
  paint.setLight(.98,.7);paint.dispose();
  assert.equal(count,2);
 }finally{
  if(doc===undefined)delete globalThis.document;else globalThis.document=doc;
 }
});

test('the busiest junction and both arcades remain local, staged and within the geometry budget',t=>{
 const {active,visit,meshes}=build(t);
 let max=0,calls=0,bytes=0,released=0;
 assert.equal(meshes().length,0);
 const check=(x,z)=>{
  visit(x,z);
  const shown=meshes().filter(m=>m.visible);
  const tris=shown.reduce((n,m)=>n+m.geometry.index.count/3,0);
  max=Math.max(max,tris);calls=Math.max(calls,shown.length);
 };
 for(const s of [1,-1]){
  for(let j=0;j<103;j++)check(-540+(s>0?j:102-j)*3.85,-4077-s*8);
  for(const lane of arcadeLanes)for(let j=0;j<25;j++)check(lane.axis,-4181+j*4.01);
 }
 const list=meshes(),count=list.length;
 for(const m of list){
  const {attributes,index}=m.geometry;
  assert.equal(m.castShadow,false);assert.equal(m.material,list[0].material);
  for(const attr of Object.values(attributes)){
   bytes+=attr.array.byteLength;
   assert.ok(attr.array.every(Number.isFinite));
  }
  const {normal}=attributes;
  for(let i=0;i<normal.count;i++)assert.ok(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.99);
  bytes+=index.array.byteLength;
  m.geometry.addEventListener('dispose',()=>released++);
 }
 assert.ok(calls<=12&&max<=18200,'draws '+calls+', triangles '+max);
 assert.ok(bytes<4500000,'retained bytes '+bytes);
 visit(-864,-4257);
 assert.ok(list.every(m=>!m.visible));
 active.dispose();assert.equal(count,released);
});

test('Tenmangū to Shijō Bridge, both walkways, alleys and station approaches are clear in plan and eye height',t=>{
 const {group,cover,visit,surface}=build(t);
 const {ground}=surface;
 const ray=new THREE.Raycaster();
 let samples=0;
 function inspect(line){
  assert.ok(line.length>=2);
  for(let j=1;j<line.length;j++){
   const [x,z]=line[j-1],[u,v]=line[j],dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
   for(const offset of [-.75,0,.75]){
    const a=x+dz*offset/len,b=z-dx*offset/len;
    for(let k=0;k<len;k+=.169){
     const px=a+k*dx/len,pz=b+k*dz/len;
     assert.ok(surface.contains(px,pz),'blocked at '+[px,pz]);samples++;
    }
    for(let k=0;k<len;k+=7){
     const l=a+k*dx/len,r=b+k*dz/len,n=Math.min(len-k,7);
     const m=l+n*dx/len,f=r+n*dz/len;
     for(const h of [.301,1.016,1.694,2.159]){
      const dir=new THREE.Vector3(m-l,ground(m,f)-ground(l,r),f-r);
      ray.far=dir.length();ray.set(new THREE.Vector3(l,ground(l,r)+h,r),dir.normalize());
      const hit=ray.intersectObject(group)[0];
      if(hit)assert.fail(hit.object.name+' at '+hit.point.toArray());
     }
    }
   }
  }
 }
 const distance=route.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-route[i][0],z-route[i][1]),0);
 assert.ok(distance>654&&distance<655);
 assert.deepEqual(route[0],eastLine('nishiki',{gojo:survey.paths}).at(-1));
 assert.deepEqual(route.at(-1),eastLine('gion',{gojo:survey.paths})[0]);
 for(const [x,z]of route)visit(x,z);
 for(let x=-539;x<=-151;x+=14)visit(x,-4078);
 for(const lane of arcadeLanes)for(const z of [-4160,-4105])visit(lane.axis,z);
 inspect(route);
 for(const row of westCurbs)inspect(row.line);
 for(const id of [481603641,1568699671,37278120,1269851726,1269868773,465069405,465069438,
  465069408,465069411,465069412,465069409,1206025705,465069407,1206025706,1580324859,
  1580325490,1456794878,1456794879,1456794882]){
  inspect(way(id).filter(([x,z])=>x> -541&&x< -152&&z>=-4185&&z< -4043));
 }
 assert.ok(samples>28000);
 const sheltered=(x,z)=>cover.some(r=>r.floor<ground(x,z)+.134&&r.roofY>ground(x,z)+2.388&&
  insideRing(x,z,r.points.map(([u,,v])=>[u,v])));
 for(const lane of arcadeLanes){
  for(let z=lane.start+.05;z<lane.end;z+=.63)assert.ok(sheltered(laneX(lane,z),z));
 }
 assert.ok(!sheltered(-305.6,-4078.7));
});

test('both suzu attach to the lintel and stay reachable from the pavement',t=>{
 const {visit,group,surface}=build(t);
 const ray=new THREE.Raycaster();
 for(const {x,y,z}of otabisho){
  const start=z-2.175;
  visit(x,start);
  assert.ok(surface.contains(x,start));
  const eye=new THREE.Vector3(x,surface.height(x,start)+WALKING_EYE_HEIGHT,start);
  const target=new THREE.Vector3(x,y+1.45,z);
  const dir=target.clone().sub(eye);
  ray.far=dir.length();ray.set(eye,dir.normalize());
  assert.equal(ray.intersectObject(group).length,0);
  ray.far=2;ray.set(target,new THREE.Vector3(0,1,0));
  const hit=ray.intersectObject(group)[0];
  assert.ok(hit&&Math.abs(hit.point.y-y-2.627)<.003);
 }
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
