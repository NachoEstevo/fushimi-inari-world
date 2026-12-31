import {WALKING_EYE_HEIGHT} from './walking-motion.mjs';

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {gojoGrid,sectorFile} from './kyoto-sector-stream.mjs';
import {marketLots,marketZ,offerings} from './kyoto-nishiki-plan.mjs';
import {drawNishiki,fitNishiki,replacesNishiki} from './kyoto-nishiki.mjs';
import {marketUV,marketPaint} from './kyoto-nishiki-paint.mjs';
import {districtGround} from './kyoto-district-ground.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {nishikiStall} from './kyoto-east-places.mjs';
import {insideRing} from './forest-floor.mjs';

const read=s=>JSON.parse(readFileSync(new URL('../geography/kyoto/'+s+'.json',import.meta.url)));
const source=read('gojo/survey');
const records=[42,43,44,45].flatMap(k=>read(sectorFile(k,gojoGrid)));
const path=id=>source.paths.find(w=>w.id==='way/'+id).points.map(([x,,z])=>[x,z]);
const line=[66703315,66703316,537428265,537428266,537428264].flatMap((id,i)=>path(id).slice(i?1:0));
const usable=row=>!replacesNishiki(row.x,row.z);

function build(t){
 const surface=districtGround(source,gojoGrid);
 const group=new THREE.Group(),cover=[],walls=[];
 function block(x,z,w,d){
  walls.push({p:[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]});
 }
 const active=drawNishiki(group,surface,null,block,cover,source);
 const clear=surface.addWalls(walls.concat(filterSectorBuildings(records.filter(usable).map(fitNishiki),surface.paths)));
 t.after(()=>{active.dispose();clear();});
 function visit(x,z=marketZ(x)){
  let steps=0;
  do{
   const n=group.children[0].children.length;
   active.update({position:{x,z}});
   assert.ok(group.children[0].children.length<=n+1);
   assert.ok(++steps<=25);
  }while(active.remaining);
 }
 return {group,active,surface,visit,cover};
}

test('Nishiki preserves the PLATEAU lots and leaves its two shrine buildings to the site',()=>{
 const before=JSON.stringify(records);
 let touched=0;
 for(const row of records.filter(usable)){
  const fit=fitNishiki(row);
  if(row===fit)continue;
  touched++;
  assert.equal(fit.p.length,row.p.length);
  assert.equal(fit.r?.length,row.r?.length);
  assert.ok(fit.p.every(([x,z])=>Math.abs(z-marketZ(x))>=2.23));
  if(fit.r)for(let j=0;j<fit.r.length;j++)if(j%3!==2)assert.equal(fit.r[j],row.r[j]);
 }
 assert.ok(touched>0&&touched<=20);
 assert.equal(records.filter(b=>!usable(b)).length,2);
 assert.equal(JSON.stringify(records),before);
 for(const [x,z] of line.slice(0,11))assert.ok(Math.abs(z-marketZ(x))<.001);
});

test('market plates and food drawings use one local 1K sheet with separate, guarded UV rectangles',()=>{
 const doc=globalThis.document,text=new Set();
 const ctx={
  save(){},restore(){},translate(){},beginPath(){},rect(){},clip(){},fillRect(){},
  ellipse(){},fill(){},rotate(){},moveTo(){},lineTo(){},createLinearGradient(){return {addColorStop(){}};},
  measureText(s){return {width:s.length*17};},fillText(s){text.add(s);}
 };
 try{
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  const ink=marketPaint(),map=ink.material.map;
  assert.equal(map.image.width,1024);assert.equal(map.image.height,1024);
  assert.ok(text.has('錦 市 場')&&text.has('錦 天 満 宮')&&text.has('だし巻'));
  for(const [s] of Object.values(offerings))assert.ok(text.has(s));
  const cells=Object.entries(marketUV);
  for(let j=0;j<cells.length;j++){
   const [key,v]=cells[j],[l,t,r,b]=v;
   assert.ok(v.every(q=>q>0&&q<1),key);
   for(const [name,[x,y,u,h]]of cells.slice(0,j)){
    assert.ok(l>=u||x>=r||t>=h||y>=b,key+' overlaps '+name);
   }
  }
  let released=0;
  map.addEventListener('dispose',()=>released++);
  ink.material.addEventListener('dispose',()=>released++);
  ink.setLight(.9,.6);ink.dispose();assert.equal(released,2);
 }finally{
  if(doc===undefined)delete globalThis.document;else globalThis.document=doc;
 }
});

test('all stalls stage by distance, share one finish and release both detail levels',t=>{
 const {visit,group,active,surface}=build(t);
 const lots=marketLots(surface.ground).flatMap(b=>b.lots);
 assert.equal(lots.length,120);
 const egg=lots.find(s=>s.key==='dashimaki');
 assert.ok(Math.abs(egg.x-nishikiStall.point[0])<.05);
 assert.ok(Math.abs(egg.a-nishikiStall.yaw)<.0001);
 let peak=0,calls=0;
 for(let x=-923;x<=-484;x+=3){
  visit(x);
  let n=0,tri=0;
  group.traverseVisible(o=>{if(o.isMesh){n++;tri+=o.geometry.index.count/3;}});
  peak=Math.max(peak,tri);calls=Math.max(calls,n);
 }
 let total=0,count=0,disposed=0,material;
 group.traverse(o=>{
  if(!o.isMesh)return;
  material??=o.material;
  assert.equal(o.material,material);assert.equal(o.castShadow,false);
  const {index,attributes:a}=o.geometry;
  for(const attr of Object.values(a))assert.ok(attr.array.every(Number.isFinite));
  for(let j=0;j<a.normal.count;j++)assert.ok(Math.hypot(a.normal.getX(j),a.normal.getY(j),a.normal.getZ(j))>.99);
  total+=index.count/3;count++;
  o.geometry.addEventListener('dispose',()=>disposed++);
 });
 assert.ok(peak<=14500&&calls<=12,'active triangles '+peak+', calls '+calls);
 assert.ok(total<=40000,'retained '+total);
 visit(-1098,-4124);
 let visible=0;group.traverseVisible(o=>{if(o.isMesh)visible++;});
 assert.equal(visible,0);
 active.dispose();
 assert.equal(disposed,count);assert.equal(group.children.length,0);
});


test('both arcades and the five sidestreets stay clear through the booths and shrine gate',t=>{
 const {visit,group,surface,cover}=build(t);
 for(let x=-928;x<=-480;x+=9)visit(x);
 const ray=new THREE.Raycaster(),{ground}=surface;
 function clear(path,width,top=2.153){
  assert.ok(path.length>1);
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i],d=Math.hypot(u-x,v-z);
   if(d<.005)continue;
   for(const off of [-width,0,width]){
    const l=x+off*(v-z)/d,r=z-off*(u-x)/d;
    const n=Math.ceil(d*6);
    for(let j=0;j<=n;j++){
     const a=l+(u-x)*j/n,b=r+(v-z)*j/n;
     assert.ok(surface.contains(a,b),'blocked at '+[a,b]);
    }
    for(const h of [.308,1.072,1.733,2.136,top]){
     const dir=new THREE.Vector3(u-x,ground(l+u-x,r+v-z)-ground(l,r),v-z);
     ray.far=dir.length();
     ray.set(new THREE.Vector3(l,ground(l,r)+h,r),dir.normalize());
     const hit=ray.intersectObject(group)[0];
     if(hit)assert.fail(hit.object.name+' intrudes at '+hit.point.toArray());
    }
   }
  }
 }
 clear(line,.75);
 clear(path(66703315),1.018);
 for(const id of [772134674,772134676,772134678,772134679,772134682])clear(path(id),1.527,3.711);
 for(const id of [481603641,1568699671]){
  const a=path(id).filter(([,z])=>z> -4289&&z< -4154);
  clear(a,1.032);
 }
 clear(path(37278121),.85);
 const covered=(x,z)=>cover.some(w=>w.floor<=ground(x,z)+.09&&w.roofY>ground(x,z)+2.13&&
  insideRing(x,z,w.points.map(([u,,v])=>[u,v])));
 for(let x=-915;x<=-535;x+=.814)assert.ok(covered(x,marketZ(x)),'shelter at '+x);
 assert.ok(covered(-493.67,-4216.621));
 assert.ok(!covered(-519.871,-4217.324));
 assert.ok(covered(-529.84,-4206.32));
});

test('the roll counter follows the handoff point and leaves the seller in view',t=>{
 const {visit,group,surface}=build(t);
 const {approach,point,counter}=nishikiStall;
 visit(approach[0],approach[2]);
 assert.ok(surface.contains(approach[0],approach[2]));
 const eye=new THREE.Vector3(...approach);eye.y+=WALKING_EYE_HEIGHT;
 const face=new THREE.Vector3(...point);face.y+=1.454;
 const dir=face.clone().sub(eye);
 const ray=new THREE.Raycaster(eye,dir.clone().normalize(),0,dir.length());
 assert.equal(ray.intersectObject(group).length,0);
 for(const [pos,offset]of [[point,.39],[counter,.4]]){
  const [x,y,z]=pos;
  ray.set(new THREE.Vector3(x,y+offset,z),new THREE.Vector3(0,-1,0));
  const hit=ray.intersectObject(group)[0];
  assert.ok(hit&&Math.abs(hit.point.y-y)<.018,'wrong support at '+[x,y,z]);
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
