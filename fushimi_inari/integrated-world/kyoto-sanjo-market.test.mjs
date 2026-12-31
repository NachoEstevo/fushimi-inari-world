import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {insideRing} from './forest-floor.mjs';
import {gojoGrid,sanjoGrid,sectorFile} from './kyoto-sector-stream.mjs';
import {districtGround} from './kyoto-district-ground.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {sanjoLevel,annexX,annexFloor} from './kyoto-sanjo-access.mjs';
import {drawSanjoMarket,fitSanjo,replacesSanjo} from './kyoto-sanjo-market.mjs';
import {marketUV,sanjoPaint} from './kyoto-sanjo-paint.mjs';
import {fronts} from './kyoto-sanjo-lots.mjs';
import {shinkyogokuRoute,teramachiRoute,sanjoEastRoute,mangaRoute,seiganjiRoute} from './kyoto-sanjo-walks.mjs';

const read=file=>JSON.parse(readFileSync(new URL('../geography/kyoto/'+file+'.json',import.meta.url)));
const grids=[gojoGrid,sanjoGrid],surveys=[read('gojo/survey'),read('sanjo/survey')];
const cells=[[42,43,44,45,50,51,52,53],[1,2,3,4,5,9,10]];
const plots=cells.map((keys,i)=>keys.flatMap(k=>read(sectorFile(k,grids[i]))));
const [gojo,sanjo]=surveys.map(o=>o.paths);
const routes=[shinkyogokuRoute(gojo,sanjo),teramachiRoute(gojo),sanjoEastRoute(gojo,sanjo),mangaRoute(sanjo),seiganjiRoute(gojo)];
const annex=[[annexX,-4616.586],[annexX,-4642.906]];
const sites=['teramachi','sanjowest','meitengai','museumkyoto','karasumaoike'];

function fixture(t){
 const group=new THREE.Group(),cover=[],walls=[[],[]];
 const ground=grids.map((g,i)=>districtGround(surveys[i],g,{level:sanjoLevel}));
 const stages=sites.map((id,j)=>{
  const i=j<2?0:1;
  return drawSanjoMarket(group,ground[i],{},(x,z,w,d)=>{
   walls[i].push({p:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]});
  },cover,surveys[i],id);
 });
 const detach=ground.map((g,i)=>{
  const source=plots[i].filter(o=>!replacesSanjo(o.x,o.z)).map(fitSanjo);
  return g.addWalls([...filterSectorBuildings(source,g.paths),...walls[i]]);
 });
 const visit=(x,z)=>{
  for(const a of stages){
   let n=0;
   do{
    a.update({position:{x,z}});
    assert.ok(++n<32);
   }while(a.remaining);
  }
  group.updateMatrixWorld();
 };
 const dispose=()=>{for(const a of stages)a.dispose();for(const clear of detach)clear();};
 t.after(dispose);
 return {group,visit,cover,dispose,surface:z=>ground[Number(z< -4622)]};
}

test('only the old bank leaves PLATEAU, all adjusted roof heights and plots are retained',()=>{
 for(let i=0;i<2;i++){
  const before=JSON.stringify(plots[i]),paths=districtGround(surveys[i],grids[i]).paths;
  const keep=o=>!replacesSanjo(o.x,o.z);
  const old=filterSectorBuildings(plots[i].filter(keep),paths);
  const current=filterSectorBuildings(plots[i].filter(keep).map(fitSanjo),paths);
  assert.equal(plots[i].filter(o=>!keep(o)).length,i);
  const ids=new Set(current.map(o=>o.x+','+o.z));
  for(const o of old)assert.ok(ids.has(o.x+','+o.z));
  for(const original of plots[i]){
   const row=fitSanjo(original);
   if(row===original)continue;
   assert.ok(row.p.flat().every(Number.isFinite));
   assert.equal(row.r?.length,original.r?.length);
   for(let k=1;k<row.r?.length;k+=3)assert.equal(row.r[k],original.r[k]);
  }
  assert.equal(before,JSON.stringify(plots[i]));
 }
});

test('one releasable 1K sheet across the five sites, with padding around every label',()=>{
 const doc=globalThis.document,labels=new Set();
 const ctx={save(){},restore(){},translate(){},beginPath(){},rect(){},clip(){},fillRect(){},
  ellipse(){},fill(){},rotate(){},moveTo(){},lineTo(){},createLinearGradient(){return {addColorStop(){}};},
  measureText(s){return {width:s.length*17};},fillText(s){labels.add(s);}};
 try{
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  const sheets=sites.map(()=>sanjoPaint()),material=sheets[0].material;
  assert.equal(material.map.image.width,1024);
  assert.equal(material.map.image.height,1024);
  assert.ok(sheets.every(o=>o.material===material));
  for(const {name}of fronts)assert.ok(labels.has(name),name);
  for(const name of ['京都文化博物館　別館','京都国際マンガミュージアム','ろっくんプラザ','三条名店街','新京極','寺町京極'])assert.ok(labels.has(name));
  const entries=Object.entries(marketUV);
  for(const [i,[name,[l,b,r,t]]]of entries.entries()){
   assert.ok(l>0&&b>0&&r<1&&t<1&&l<=r&&b<=t,name);
   for(const [k,[x,y,u,v]]of entries.slice(0,i))assert.ok(x>=r||u<=l||y>=t||v<=b,k+' overlaps '+name);
  }
  let drops=0;
  material.map.addEventListener('dispose',()=>drops++);
  for(const s of sheets.slice(1))s.dispose();
  assert.equal(drops,0);
  sheets[0].dispose();
  assert.equal(drops,1);
 }finally{
  if(doc===undefined)delete globalThis.document;else globalThis.document=doc;
 }
});

test('detailed kiosks and the two museums have a bounded cost and unload all geometry',t=>{
 const {group,visit,dispose}=fixture(t);
 let peak=0,calls=0,bytes=0,total=0,released=0;
 function check(x,z){
  visit(x,z);
  let triangles=0,n=0;
  group.traverseVisible(o=>{if(o.isMesh){n++;triangles+=o.geometry.index.count/3;}});
  peak=Math.max(peak,triangles);calls=Math.max(calls,n);
 }
 for(const line of routes)for(let j=1;j<line.length;j++){
  const [x,z]=line[j-1],[u,v]=line[j],dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
  for(let k=0;k<len;k+=6.47)check(x+k*dx/len,z+k*dz/len);
 }
 for(const x of [-312,-278,-248])check(x,-4642);
 group.traverse(o=>{
  if(!o.isMesh)return;
  total++;
  const {index,attributes}=o.geometry;
  bytes+=index.array.byteLength;
  for(const a of Object.values(attributes)){
   bytes+=a.array.byteLength;
   assert.ok(a.array.every(Number.isFinite),o.name);
  }
  assert.equal(o.castShadow,false);
  o.geometry.addEventListener('dispose',()=>released++);
 });
 assert.ok(calls<=21&&peak<18000,'calls '+calls+', tris '+peak);
 assert.ok(bytes<9600000,'bytes '+bytes);
 visit(0,0);
 group.traverseVisible(o=>assert.ok(!o.isMesh));
 dispose();
 assert.ok(total>50);
 assert.equal(released,total);
});

test('all five walks, cross streets, entry to the bank and the school gate clear the body at three offsets',t=>{
 const {group,visit,surface,cover}=fixture(t);
 assert.deepEqual(routes[0].at(-1),routes[2][0]);
 assert.ok(routes[1].some(([x,z])=>x===routes[4][0][0]&&z===routes[4][0][1]));
 const ground=(x,z)=>surface(z).height(x,z);
 const ray=new THREE.Raycaster();
 let samples=0;
 function inspect(line,step=6.4){
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
   if(len<.001)continue;
   for(const offset of [-.765,0,.765]){
    const a=x+offset*dz/len,b=z-offset*dx/len;
    for(let k=0;k<len;k+=.176){
     const l=a+k*dx/len,h=b+k*dz/len;
     assert.ok(surface(h).contains(l,h),'blocked at '+[l,h]);
     samples++;
    }
    for(let k=0;k<len;k+=step){
     const l=a+k*dx/len,h=b+k*dz/len,n=Math.min(step,len-k);
     const m=l+n*dx/len,f=h+n*dz/len;
     const dir=new THREE.Vector3(m-l,ground(m,f)-ground(l,h),f-h);
     ray.far=dir.length();dir.normalize();
     for(const height of [.294,1.015,1.688,2.112]){
      ray.set(new THREE.Vector3(l,ground(l,h)+height,h),dir);
      const hit=ray.intersectObject(group).find(o=>step>.5||o.object.visible);
      if(hit)assert.fail(hit.object.name+' at '+hit.point.toArray());
     }
    }
   }
  }
 }
 for(const o of fronts)visit(o.x,o.z);
 for(const [x,z]of routes[3])visit(x,z);
 for(const line of routes)inspect(line,line===routes[4]?.372:6.4);
 for(const id of [33047423,37278123,37278124,37278125,37278126,37278127,37278128,66705749,481603639]){
  inspect(gojo.find(o=>o.id==='way/'+id).points.map(([x,,z])=>[x,z]));
 }
 visit(...annex[1]);inspect(annex,.392);
 assert.ok(samples>36000);
 assert.equal(ground(...annex[1]),annexFloor);
 const sheltered=(x,z)=>cover.some(r=>r.floor<ground(x,z)+.26&&r.roofY>ground(x,z)+2.214&&
  insideRing(x,z,r.points.map(([u,,v])=>[u,v])));
 for(const pos of [annex[1],[-524.85,-4452],[-475.72,-4550],[-401,-4632.58],[-1201.38,-4974.285]])assert.ok(sheltered(...pos),pos);
 assert.ok(!sheltered(-496.9,-4472.31));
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
