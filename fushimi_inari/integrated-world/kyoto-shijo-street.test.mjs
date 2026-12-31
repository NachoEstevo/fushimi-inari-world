import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {drawShijoStreet,fitShijoStreet} from './kyoto-shijo-street.mjs';
import {footway} from './kyoto-shijo-street-plan.mjs';
import {lots} from './kyoto-shijo-street-lots.mjs';
import {shijoPaint,shijoUV} from './kyoto-shijo-street-paint.mjs';
import {fanStall} from './kyoto-east-places.mjs';
import {gojoGrid,higashiyamaGrid,sectorFile} from './kyoto-sector-stream.mjs';
import {districtGround} from './kyoto-district-ground.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {insideRing} from './forest-floor.mjs';
import {WALKING_EYE_HEIGHT} from './walking-motion.mjs';

const read=file=>JSON.parse(readFileSync(new URL('../geography/kyoto/'+file+'.json',import.meta.url)));
const surveys=['gojo','higashiyama'].map(s=>read(s+'/survey'));
const grids=[gojoGrid,higashiyamaGrid];
const rows=[[38,39,46,47],[35,40]].map((list,d)=>list.flatMap(k=>read(sectorFile(k,grids[d]))));
const routes=new Set([465066440,609145329,609145330,609145333,465066434,609145332,1307758875,
 1307758874,609145331,687654563,688397722,554578398,554578400,465066433,228073870,228073871,
 228073872,228073873,228073874,465066435]);
const lines=surveys.flatMap(s=>s.paths.filter(o=>routes.has(+o.id.split('/')[1])));
const district=x=>Number(x>=324);

function build(t){
 const group=new THREE.Group(),owner={},cover=[];
 const surfaces=surveys.map((s,i)=>districtGround(s,grids[i]));
 const activities=surveys.map((s,i)=>{
  const surface=surfaces[i],walls=filterSectorBuildings(rows[i].map(fitShijoStreet),surface.paths);
  function block(x,z,w,d){
   walls.push({p:[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]});
  }
  const active=drawShijoStreet(group,surface,owner,block,cover,s,!!i);
  const clear=surface.addWalls(walls);
  t.after(()=>{active.dispose();clear();});
  return active;
 });
 function visit(x,z){
  for(const active of activities){
   let steps=0;
   do{
    const n=group.children.reduce((sum,g)=>sum+g.children.length,0);
    active.update({position:{x,z}});
    assert.ok(group.children.reduce((sum,g)=>sum+g.children.length,0)<=n+1);
    assert.ok(++steps<=24);
   }while(active.remaining);
  }
 }
 return {group,cover,activities,visit,surfaces};
}

test('Shijō keeps the district seam and improves clearances without displacing reserved or rear lots',()=>{
 let moved=0,restored=0;
 for(const [i,list]of rows.entries()){
  const before=JSON.stringify(list);
  const {paths}=districtGround(surveys[i],grids[i]);
  const old=filterSectorBuildings(list,paths);
  const fitted=list.map(fitShijoStreet);
  const current=filterSectorBuildings(fitted,paths);
  assert.ok(old.every(r=>current.some(b=>b.x===r.x&&b.z===r.z)));
  restored+=current.length-old.length;
  for(const [j,row]of list.entries()){
   const next=fitted[j];
   if(next===row)continue;
   moved++;
   const s=row.z< -4083?-1:1;
   assert.ok(row.x>=-8&&row.x<390);
   assert.ok(s>0?row.x<205||row.x>248:row.x<209||row.x>229);
   assert.equal(next.p.length,row.p.length);
   for(const [k,[x,z]]of next.p.entries()){
    assert.equal(x,row.p[k][0]);
    assert.ok(Math.abs(z-row.p[k][1])<=2.22);
    assert.ok(s*(z-footway(x,s))>=2.2599);
   }
   if(row.r)for(let k=0;k<row.r.length;k++)if(k%3!==2)assert.equal(next.r[k],row.r[k]);
  }
  assert.equal(JSON.stringify(list),before);
 }
 assert.ok(restored>=5&&moved<=55);
 assert.ok(lots.every(o=>o.side<0?o.x<210||o.x>224:o.x<206||o.x>246));
});

test('shop labels are distinct atlas cells, shared until both districts have released the last sheet',()=>{
 const owner={},doc=globalThis.document,printed=new Set();
 const ctx={save(){},restore(){},translate(){},beginPath(){},rect(){},clip(){},fillRect(){},
  ellipse(){},fill(){},rotate(){},moveTo(){},lineTo(){},createLinearGradient(){return {addColorStop(){}};},
  measureText(s){return {width:s.length*17};},fillText(s){printed.add(s);}};
 try{
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  const a=shijoPaint(owner),b=shijoPaint(owner),map=a.material.map;
  assert.equal(a.material,b.material);
  assert.equal(map.image.width,1024);assert.equal(map.image.height,1024);
  assert.equal(lots.length,115);
  for(const {name}of lots)assert.ok(printed.has(name),name);
  const cells=Object.entries(shijoUV);
  for(const [i,[id,[l,t,r,b]]]of cells.entries()){
   assert.ok(l>0&&t>0&&r<1&&b<1&&l<=r&&t<=b,id);
   for(const [tag,[x,y,u,v]]of cells.slice(0,i))assert.ok(x>=r||u<=l||y>=b||v<=t,id+' intrudes into '+tag);
  }
  let released=0;
  map.addEventListener('dispose',()=>released++);
  a.material.addEventListener('dispose',()=>released++);
  a.setLight(.95,.14);a.dispose();assert.equal(released,0);
  b.setLight(0,.93);b.dispose();assert.equal(released,2);
 }finally{
  if(doc===undefined)delete globalThis.document;else globalThis.document=doc;
 }
});

test('both ways across Gion, street bays share one material and stay within the active and retained budgets',t=>{
 const {group,activities,visit}=build(t);
 let peak=0,calls=0,bytes=0,tiles=0,disposed=0,material;
 for(const s of [1,-1])for(let j=0;j<160;j++){
  const x=s>0?-40+j*2.74:396-j*2.74;
  visit(x,footway(x,s));
  let n=0,tri=0;
  group.traverseVisible(o=>{if(o.isMesh){n++;tri+=o.geometry.index.count/3;}});
  peak=Math.max(peak,tri);calls=Math.max(calls,n);
 }
 assert.ok(calls<=15&&peak<14500,'draw calls '+calls+', visible triangles '+peak);
 group.traverse(m=>{
  if(!m.isMesh)return;
  material??=m.material;
  assert.equal(m.material,material);assert.equal(m.castShadow,false);
  const {index,attributes}=m.geometry;
  bytes+=index.array.byteLength;
  for(const a of Object.values(attributes)){
   bytes+=a.array.byteLength;
   assert.ok(a.array.every(Number.isFinite));
  }
  const {normal}=attributes;
  for(let i=0;i<normal.count;i++)assert.ok(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.99);
  m.geometry.addEventListener('dispose',()=>disposed++);tiles++;
 });
 assert.ok(bytes<5100000,'retained bytes '+bytes);
 visit(617,-3844);
 let visible=0;
 group.traverseVisible(m=>{if(m.isMesh)visible++;});
 assert.equal(visible,0);
 activities.forEach(a=>a.dispose());
 assert.equal(disposed,tiles);assert.equal(group.children.length,0);
});

test('six crossings stay free, both banks shelter the sidewalk, and storefronts leave full headroom',t=>{
 const {group,visit,cover,surfaces}=build(t);
 for(let x=-43;x<404;x+=15)for(const s of [-1,1])visit(x,footway(x,s));
 const height=(x,z)=>surfaces[district(x)].ground(x,z);
 const ray=new THREE.Raycaster();
 let cases=0;
 for(const {points}of lines){
  for(let j=1;j<points.length;j++){
   const [a,,c]=points[j-1],[d,,f]=points[j],dx=d-a,dz=f-c,length=Math.hypot(dx,dz);
   for(const offset of [-.75,0,.75]){
    const start=a+offset*dz/length,end=c-offset*dx/length;
    for(let k=0;k<length;k+=.183){
     const x=start+k*dx/length,z=end+k*dz/length;
     if(x< -40.6||x>392||z< -4100||z> -4060)continue;
     assert.ok(surfaces[district(x)].contains(x,z),'blocked at '+[x,z]);
     cases++;
    }
    for(let k=0;k<length;k+=7){
     const x=start+k*dx/length,z=end+k*dz/length,n=Math.min(length-k,7);
     const u=x+dx*n/length,v=z+dz*n/length;
     for(const h of [.307,1.032,1.678,2.141]){
      const dir=new THREE.Vector3(u-x,height(u,v)-height(x,z),v-z);
      ray.far=dir.length();ray.set(new THREE.Vector3(x,height(x,z)+h,z),dir.normalize());
      const hit=ray.intersectObject(group)[0];
      if(hit)assert.fail(hit.object.name+' at '+hit.point.toArray());
     }
    }
   }
  }
 }
 assert.ok(cases>15000);
 const sheltered=(x,z)=>cover.some(w=>height(x,z)>w.floor&&height(x,z)+2.27<w.roofY&&
  insideRing(x,z,w.points.map(([u,,v])=>[u,v])));
 for(const lot of lots)assert.ok(sheltered(lot.x,footway(lot.x,lot.side)),lot.name);
 assert.ok(!sheltered(214.349,-4075.095));
 for(let x=45;x<154;x+=.67)for(const s of [1,-1]){
  assert.ok(sheltered(x,footway(x,s)));
  assert.ok(!sheltered(x,-4084.92));
 }
});

test('the Maisendō seller, open fans and handoff line up with the outside stop',t=>{
 const {group,visit,surfaces}=build(t);
 const {approach,point,counter,yaw}=fanStall;
 const lot=lots.find(o=>o.name==='舞扇堂');
 assert.ok(Math.abs(lot.a-yaw)<.00001);
 visit(approach[0],approach[2]);
 assert.ok(surfaces[0].contains(approach[0],approach[2]));
 const eye=new THREE.Vector3(...approach);eye.y+=WALKING_EYE_HEIGHT;
 const ray=new THREE.Raycaster();
 for(const [position,h]of [[point,1.463],[counter,.08]]){
  const target=new THREE.Vector3(...position);target.y+=h;
  const dir=target.sub(eye);
  ray.far=dir.length();ray.set(eye,dir.normalize());
  assert.equal(ray.intersectObject(group).length,0);
 }
 for(const [x,y,z]of [point,counter]){
  ray.far=.43;ray.set(new THREE.Vector3(x,y+.39,z),new THREE.Vector3(0,-1,0));
  const hit=ray.intersectObject(group)[0];
  assert.ok(hit&&Math.abs(hit.point.y-y)<.018,'missing counter or seller support');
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
