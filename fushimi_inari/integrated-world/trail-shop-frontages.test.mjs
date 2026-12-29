import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {heightAt} from '../geography/geo-core.mjs';
import {appendTrailShop,trailShopFront} from './trail-shop-frontages.mjs';
import {clothWidth,clothHeight,shopPrints,shopPrintUv} from './trail-shop-signs.mjs';
import {appendIseya,iseyaId} from './iseya-frontage.mjs';
import {createMappedBuildingFinishes} from './mapped-building-finishes.mjs';

const read=name=>JSON.parse(fs.readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain'),ground=(x,z)=>heightAt(terrain,x,z);
const ids=['way/301527780','way/301554311','way/301554317'];
const stores=ids.map(id=>features.buildings.find(b=>b.id===id));
const observation=building=>{
 const ring=building.points.slice(0,-1),parts=[];
 const info=appendTrailShop({building,ring,ground,append:(k,p,uv)=>parts.push({k,p,uv})});
 return {parts,info};
};
const area=ring=>Math.abs(ring.reduce((t,p,i)=>{const q=ring[(i+1)%ring.length];return t+p[0]*q[2]-q[0]*p[2];},0))/2;

test('three photographed shop fronts are adjacent source corners and survive winding changes',()=>{
 for(const b of stores){
  const front=trailShopFront(b),reverse={...b,points:[...b.points].reverse()};
  assert.deepEqual(trailShopFront(reverse).a,front.a);
  assert.deepEqual(trailShopFront(reverse).b,front.b);
  assert.equal(observation(reverse).info.facadeWidth,observation(b).info.facadeWidth);
  const invalid={...b,points:b.points.map(p=>[p[0]+.5,p[1],p[2]])};
  assert.equal(trailShopFront(invalid),null);
  assert.equal(trailShopFront({...b,tags:{building:'yes'}}),null);
  assert.equal(observation(invalid).parts.length,0);
 }
});

test('roofs cover exact source footprints in two pitched halves, with space behind the post line',()=>{
 for(const b of stores){
  const {parts,info}=observation(b),{a,b:end}=trailShopFront(b);
  const tx=(end[0]-a[0])/info.facadeWidth,tz=(end[1]-a[1])/info.facadeWidth;
  const depth=p=>(p[0]-a[0])*tz-(p[2]-a[1])*tx;
  const measured=parts.filter(v=>v.k==='glazing');
  assert.ok(measured.length>0&&measured.every(v=>depth(v.p)>.20),'glazing should be recessed from path');
  const coords=parts.flatMap(v=>[...v.p,...v.uv]);assert.ok(coords.every(Number.isFinite));
  const minGrade=Math.min(...b.points.map(([x,,z])=>ground(x,z)));
  assert.ok(info.base<=minGrade);assert.ok(info.roof-info.base<8);
  let roofArea=0,falling=false,rising=false;
  for(let i=0;i<parts.length;i+=3){
   const tri=parts.slice(i,i+3);if(tri[0].k!=='roof')continue;
   const pts=tri.map(v=>v.p);if(pts.some(p=>depth(p)<-.001)||pts.some(p=>p[1]<info.frontFloor+2.35))continue;
   roofArea+=area(pts);
   const step=pts.find(p=>p[1]<info.roof-.02),top=pts.find(p=>Math.abs(p[1]-info.roof)<.001);
   if(step&&top){if(depth(step)<depth(top))rising=true;else falling=true;}
  }
  assert.ok(falling&&rising);
  assert.ok(Math.abs(roofArea-area(b.points))<.001,info.kind+' roof footprint area: '+roofArea+' vs '+area(b.points));
  assert.ok(parts.length/3<1000);
  for(const {k,p} of parts)if(depth(p)<-.005&&k!=='mineral')assert.ok(p[1]>=info.frontFloor+2.16,'low objects must stay inside the frontage');
 }
});

test('only identified shops use bounded atlas patches and the mapped finish owns the whole replacement',()=>{
 const segments=features.paths.filter(p=>['way/60272187','way/649037626'].includes(p.id)).flatMap(p=>p.points.slice(1).map((b,i)=>({a:p.points[i],b})));
 const result=createMappedBuildingFinishes({buildings:stores,segments,ground});
 assert.deepEqual([...result.detailedIds].sort(),[...ids].sort());assert.equal(result.stats.records.length,3);
 for(const record of result.stats.records){assert.ok(record.distance<2);assert.ok(record.inferredFacade);assert.ok(record.upperCafe?.source.startsWith('https://'));}
 assert.equal(result.stats.perFrameWork,false);assert.equal(result.stats.extraLights,0);
 result.group.traverse(mesh=>{if(mesh.isMesh){assert.equal(mesh.material.transparent,false);assert.equal(mesh.castShadow,false);}});
 result.dispose();
 const rects=Object.keys(shopPrints).map(name=>[shopPrintUv(name,0,0),shopPrintUv(name,1,1)]);
 for(let i=0;i<rects.length;i++){
  const [[u0,v0],[u1,v1]]=rects[i];assert.ok(u0>.25&&u1<.5&&v0>0&&v1<1&&u0<u1&&v0<v1);
  for(const [[x,y],[s,t]] of rects.slice(i+1))assert.ok(u1<x||s<u0||v1<y||t<v0);
 }
});

function silhouettes(b,{info,parts}=observation(b)){
 const {a,b:end}=trailShopFront(b);
 const ux=(end[0]-a[0])/info.facadeWidth,uz=(end[1]-a[1])/info.facadeWidth;
 return parts.map(({k,p})=>({k,h:p[1]-info.frontFloor,u:(p[0]-a[0])*ux+(p[2]-a[1])*uz,v:(p[0]-a[0])*uz-(p[2]-a[1])*ux}));
}

test('printed strips sample square texels on both tea rooms, including the narrower Iseya paper',()=>{
 const {buildings}=features,building=buildings.find(b=>b.id===iseyaId),iseya=[];
 appendIseya({building,buildings,ring:building.points.slice(0,-1),ground,append:(k,p,uv)=>iseya.push({k,p,uv})});
 const hyotei=observation(stores[0]).parts,suginoya=observation(stores[2]).parts;
 const length=(a,b)=>Math.hypot(...a.p.map((v,i)=>v-b.p[i]));
 for(const [parts,id] of [[hyotei,'amazake'],[hyotei,'udon'],[iseya,'amazake'],[suginoya,'suginoya']]){
  const [x,y,w,h]=shopPrints[id];
  const i=parts.findIndex(({k,uv:[u,v]})=>k==='shop-print'&&u*clothWidth>x&&u*clothWidth<x+w&&(1-v)*clothHeight>y&&(1-v)*clothHeight<y+h);
  assert.ok(i>=0,id);
  const [a,b,c]=parts.slice(i,i+3);
  const horizontal=(b.uv[0]-a.uv[0])*clothWidth,vertical=(c.uv[1]-b.uv[1])*clothHeight;
  assert.ok(horizontal>40&&vertical>180,id+' has enough samples for close reading');
  assert.ok(Math.abs(length(a,b)*vertical/(length(b,c)*horizontal)-1)<.025,id);
 }
 // The horizontal name is the only sideways print. Read from the public edge.
 const i=iseya.findIndex(({k,uv},i)=>k==='iseya-sign'&&uv[0]>.65&&uv[0]<.92&&uv[1]<iseya[i+1].uv[1]);
 assert.ok(i>=0);
 const [a,b,c]=iseya.slice(i,i+3);
 assert.equal(a.uv[0],b.uv[0]);assert.ok(c.uv[0]<b.uv[0]);
 assert.ok(Math.abs(length(a,b)*(b.uv[0]-c.uv[0])/(length(b,c)*(b.uv[1]-a.uv[1]))-1)<.08);
});

test('counter merchandise stays on the shop side and a registered path supplies the threshold datum',()=>{
 const ganriki=stores[1],suginoya=stores[2];
 const bales=silhouettes(ganriki).filter(p=>p.k==='shop-print'&&p.h>.72&&p.h<1.05&&p.u>2&&p.u<3&&p.v>.28&&p.v<.68);
 assert.ok(bales.length>300,'the bound bale silhouettes occupy the offering counter');
 const cups=silhouettes(suginoya).filter(p=>p.h>.78&&p.h<.88&&['glazing','plaster'].includes(p.k)&&p.v>.37&&p.v<.69);
 assert.ok(cups.some(p=>p.k==='glazing')&&cups.some(p=>p.k==='plaster'),'two distinct wares on the tray');
 assert.ok(cups.some(p=>Math.abs(p.h-.818)<.001),'the cup has a recessed interior floor');
 const path=features.paths.find(p=>p.id==='way/60272187'),segments=path.points.slice(1).map((b,i)=>({a:path.points[i],b}));
 const result=createMappedBuildingFinishes({buildings:[ganriki],segments,ground,walkHeight:()=>148.3});
 assert.equal(result.stats.records[0].upperCafe.frontFloor,148.3+.035);result.dispose();
});

test('shop galleries have seated stone returns, thick counter edges and an open room facing Ōmatsu',()=>{
 for(const building of stores){
  const view=observation(building),{info}=view,width=info.facadeWidth;
  const local=silhouettes(building,view);
  for(const edge of [0,width])assert.ok(local.some(p=>p.k==='mineral'&&Math.abs(p.u-edge)<.001&&p.v>.48&&p.h<-.10),'stone end buried below porch');
  if(info.kind==='hyotei'){
   assert.ok(local.some(p=>p.k==='glazing'&&p.v>2.8),'rear sash lies beyond the open seating area');
   assert.ok(local.some(p=>p.k==='timber'&&p.v>1.5&&Math.abs(p.h-.75)<.001),'low dining tables inside the room');
  }else{
   const top=info.kind==='ganriki'?.72:.78;
   const frontEdge=info.kind==='ganriki'?.26:.24;
   const lip=local.filter(p=>p.k==='timber'&&Math.abs(p.v-frontEdge)<.001);
   assert.ok(lip.some(p=>Math.abs(p.h-top)<.001)&&lip.some(p=>p.h>top-.09&&p.h<top-.07),'the counter has both edges of its solid fascia');
  }
 }
});

test('the Ganriki-tei return meets the plinth, carries battens and keeps the offerings on the counter',()=>{
 const building=stores[1],local=silhouettes(building);
 assert.ok(local.length/3<1000);
 const side=local.filter(p=>p.u<.13&&p.v>.85);
 assert.ok(side.every(p=>p.u>-.002),'the gable stays inside the mapped side');
 assert.ok(side.some(p=>p.k==='mineral'&&p.h<-.5),'masonry runs behind the projecting counter');
 assert.ok(side.some(p=>p.k==='timber'&&p.h>3.2),'the closed gable rises to the ridge');
 const uprights=side.filter(p=>p.k==='timber'&&p.h>.05&&p.h<2.4);
 assert.ok(new Set(uprights.map(p=>p.v.toFixed(2))).size>20);
 const offerings=local.filter(p=>p.h>.716&&p.h<1.01&&p.v>.4&&p.v<.56);
 assert.ok(offerings.some(p=>p.k==='shop-print'&&p.u<1.65),'small votive gates');
 assert.ok(offerings.some(p=>p.k==='mineral'&&p.u>2.7),'wrapped candles');
 assert.ok(offerings.every(p=>p.h>=.72-1e-5));
});

test('the central sash opens through both skins, with bounded geometry at the highest approach',()=>{
 const building=stores[0],parts=[],ring=building.points.slice(0,-1);
 const info=appendTrailShop({building,ring,approachHeight:120,ground,append:(k,p)=>parts.push({k,p})});
 const local=silhouettes(building,{info,parts});
 assert.ok(parts.length/3<1000);
 const center=info.facadeWidth*.53;
 const rear=local.filter(p=>p.v>7&&p.k==='glazing');
 assert.ok(rear.some(p=>p.u<center-2.9)&&rear.some(p=>p.u>center+2.9));
 // No triangle in the end wall may cover the view through the middle pane.
 for(let i=0;i<local.length;i+=3){
  const tri=local.slice(i,i+3);
  if(tri.every(p=>p.v>7)&&tri.some(p=>p.u<center)&&tri.some(p=>p.u>center)){
   assert.ok(tri.every(p=>p.h<1.21)||tri.every(p=>p.h>2.0));
  }
 }
 const cups=local.filter(p=>Math.abs(p.h-.875)<.001);
 assert.ok(cups.some(p=>p.v>4.5)&&cups.some(p=>p.v<2.3));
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
