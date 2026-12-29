import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createKeihanStationSpec,insideKeihanPolygon} from './keihan-station-spec.mjs';
import {keihanTracks} from './keihan-rail-traces.mjs';
import {crossingFacade} from './keihan-merchant-crossing.mjs';
import {createPublicWalkDomain} from './public-walk-domain.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {buildKeihanStreetContext} from './keihan-street-context.mjs';
import {buildKeihanUrasando,keihanUrasandoLayout} from './keihan-urasando.mjs';
import {buildKeihanFrontages} from './keihan-frontages.mjs';
import {merchantPrintTexture,printBounds} from './keihan-merchant-print.mjs';
import {marketCells,paintMarket} from './keihan-market-print.mjs';
import {streetMerchant} from './keihan-merchant-street.mjs';
import {stationParcel} from './keihan-street-survey.mjs';
import {oicyAlley} from './keihan-merchant-oicy.mjs';
import {finishCrossingShoulders} from './keihan-street-ground.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain'),surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const root=new THREE.Group(),colliders=[],ura=buildKeihanUrasando(root,features,surfaces,{},colliders);
const frontages=buildKeihanFrontages(root,features,surfaces,{},colliders),street=buildKeihanStreetContext(root,features,surfaces,{},colliders);
root.updateMatrixWorld(true);

test('shop identities agree with local parcel and POI data',()=>{
 const nodes=read('sources/named-nodes').elements,{origin}=read('manifest'),rad=Math.PI/180;
 for(const [way,id,name]of [
  [305213549,14047957197,'京都翔龍'],[305213537,14047957198,'ダイコクドラッグ 伏見稲荷参道店'],
  [305213559,14047957199,'伊藤久右衛門'],[305214374,2656063064,'祢ざめ家'],
  [305213553,2656062943,'すぐきや'],[305213553,2656063074,'遊膳'],
  [305214369,2656063052,'末吉餅'],[295577541,12308812101,'Sando Chaya'],
  [305213641,2656062941,'いなりや'],[305213646,2656063045,'布遊舎'],
  [305213643,2656063044,'島田神具店'],[305213640,2656063053,'本家八ツ橋'],
  [305213639,2656063067,'伏見稲荷　そらつき'],
  [295577531,11771313438,'伏見稲荷郵便局'],[296201566,2999945110,'竹内歯科'],
  [795552039,14044966181,'伏見稲荷 土雷門'],[795552031,14045072062,'西医院'],
  [795552031,14045072063,'西眼科クリニック'],[795552032,2657629437,'宇野サイクルショップ']
 ]){
  const node=nodes.find(n=>n.id===id),record=[...ura.frontages,...street.records].find(r=>r.id==='way/'+way);
  assert.equal(node.tags.name,name);assert.ok(record);
  const x=6378137*rad*Math.cos(origin.lat*rad)*(node.lon-origin.lon),z=-6378137*rad*(node.lat-origin.lat);
  assert.ok(insideKeihanPolygon(x,z,record.points.map(p=>[p[0],p[2]])),name);
 }
 assert.match(features.buildings.find(f=>f.id==='way/305214838').tags.name,/^Vermillion/);
});

test('the sixteen measured buildings reject changed OSM outlines',()=>{
 const measured=street.records.filter(r=>stationParcel(r.id,r.points));
 assert.equal(measured.length,16);
 for(const {id,points,height,heightSource}of measured){
  assert.equal(height,stationParcel(id,points).height,id);
  assert.equal(heightSource,'PLATEAU 2025 body height',id);
  assert.equal(stationParcel(id,points.slice(1)),null,id);
  for(const at of [0,Math.floor(points.length/2)]){
   const moved=points.map(([x,y,z],i)=>[x,y,z+(i===at?.20:0)]);
   assert.equal(stationParcel(id,moved),null,id);
  }
 }
});

test('railway-facing finishes retain the registered wall and roof owners',()=>{
 for(const [id,h,edges]of [[295577531,9.7,[0,1]],[296201566,9,[1,2,3]],[162036102,13.59,[0,2,35]],[162036115,10.7,[0,3,7]],[768795455,6,[1,2]]]){
  const s=street.records.find(r=>r.id==='way/'+id);
  assert.equal(s.height,h);
  assert.deepEqual(s.crossingEdges,edges);
  assert.ok(!s.frontages.some(f=>f.merchant));
  assert.equal(colliders.filter(c=>c.args.at(-1)==='keihan_context_'+s.id.split('/')[1]).length,s.points.length);
 }
});

test('the surveyed heights and projecting eaves stay clear of the track on both sides',()=>{
 const [east,west]=keihanTracks(createKeihanStationSpec(features,surfaces));
 for(const s of street.records.filter(r=>r.railSide||r.id==='way/768795455')){
  const gap=s.railSide?(x,z)=>west.xAt(z)-x:(x,z)=>x-east.xAt(z);
  let clearance=Infinity,top=0;
  for(const [i,a]of s.points.entries()){
   const b=s.points[(i+1)%s.points.length],x=b[0]-a[0],z=b[2]-a[2],w=Math.hypot(x,z);
   const mid=[(a[0]+b[0])/2,(a[2]+b[2])/2],detail=crossingFacade(s,i,mid,[z/w,-x/w],w);
   // Include the 11 cm half-width of the cap on anonymous return faces.
   clearance=Math.min(clearance,gap(a[0],a[2])-.11);
   if(!detail)continue;
   const p=detail.attributes.position;
   for(let j=0;j<p.count;j++){
    clearance=Math.min(clearance,gap(p.getX(j),p.getZ(j)));
    top=Math.max(top,p.getY(j)-s.floor);
   }
  }
  assert.ok(clearance>4.25,s.id);
  const expected=s.railSide==='palace'?17.6:s.railSide==='workshop'?10.7:8.5;
  assert.ok(Math.abs(top-expected)<.001,s.id);
 }
});

test('the crossing recolours only existing shoulder weights and leaves path and terrain coordinates untouched',()=>{
 const points=[[-323,-131],[-317,-124],[-337,-148],[-329,-167],[-321,-138],[-297,-110],[-319,-101],[-308,-126],[-344,-172],[-300,-180]];
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(points.flatMap(([x,z])=>[x,29,z]),3));
 geometry.setAttribute('entranceGround',new THREE.Float32BufferAttribute(points.map(()=>.07),1));
 const a=geometry.attributes.entranceGround,untouched=a.array.slice(),original=geometry.attributes.position.array.slice();
 finishCrossingShoulders(geometry,{...features,paths:[]});
 assert.deepEqual(a.array,untouched);
 finishCrossingShoulders(geometry,features);
 for(let i=0;i<points.length;i++)assert.equal(a.getX(i),i<6?1:untouched[i]);
 assert.deepEqual(geometry.attributes.position.array,original);
});

test('shifted street edges lose the merchant assignment before cutting any recess',()=>{
 const merchants=street.records.flatMap(s=>s.frontages.filter(f=>f.merchant).map(f=>({s,f})));
 assert.ok(merchants.length>=21);
 for(const {s,f}of merchants){
  assert.deepEqual(streetMerchant(s,f.edge),f.merchant);
  const points=s.points.map(([x,y,z])=>[x+.5,y,z]);
  assert.equal(streetMerchant({...s,points},f.edge),null);
  assert.equal(streetMerchant({...s,finishOnly:true},f.edge),null);
  if(['mako','pharmacy','screen','uji'].includes(f.merchant.kind))assert.equal(streetMerchant({...s,height:6},f.edge),null);
 }
});

test('the same static print surface serves all three owners without malformed UVs or collapsed triangles',()=>{
 const atlas=merchantPrintTexture(root);
 assert.ok(street.northTriangles>2000&&street.northTriangles<3200);
 for(const [built,batches,limit]of [[street,6+street.jrBridge.drawBatches,32000+street.jrBridge.triangles+street.northTriangles],[frontages,10,24000],[ura,8,20000]]){
  assert.equal(built.drawBatches,batches);assert.ok(built.triangles<limit);
  const sheets=built.group.children.filter(o=>o.material.map===atlas);
  assert.ok(sheets.length>0);
  for(const mesh of sheets){
   const {uv,position,color}=mesh.geometry.attributes;
   assert.equal(uv.count,position.count);assert.equal(color.count,position.count);
   for(const value of uv.array)assert.ok(value>0&&value<1);
   const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
   for(let i=0;i<position.count;i+=3){
    a.fromBufferAttribute(position,i);b.fromBufferAttribute(position,i+1);c.fromBufferAttribute(position,i+2);
    assert.ok(b.sub(a).cross(c.sub(a)).length()>1e-8);
   }
  }
 }
});

test('the four Marumochiya characters clear all cuts and the padded print bounds',()=>{
 const [,,w,h]=marketCells.get('mochiCloth'),letters=[],cuts=[3];
 paintMarket({
  createLinearGradient(){return {addColorStop(){}};},
  fillRect(x,y,width){if(width===1)cuts.push(x);},
  fillText(ch,x,y){letters.push({ch,x,y,r:Number(this.font.match(/(\d+)px/)[1])/2});}
 },'mochiCloth',w,h);
 cuts.push(w-3);
 assert.equal(letters.map(l=>l.ch).join(''),'水まる餅');
 assert.equal(cuts.length,5);
 for(const [i,{x,y,r}]of letters.entries()){
  assert.ok(x-r>cuts[i]&&x+r<cuts[i+1]);
  assert.ok(y-r>3&&y+r<h-3);
 }
});

test('registered lettering faces the reader and the sales displays sit behind the wall line',()=>{
 for(const [id,kind,y,target,x=0,half=.51]of [
  [305213549,'ramen',3.29,'ramen'],[305213559,'uji',3.29,'tea'],
  [305214374,'sushi',3.29,'nezameya'],[305213553,'chopsticks',3.29,'chopsticks'],
  [305213544,'owl',3.751,'owl'],[305213542,'wedding',6.02,'yomeiri'],
  [305213561,'mako',3.192,'mako'],[305213545,'gou',3.054,'gou'],
  [305213540,'inari',1.627,'inariBar',-.67,.232],[305213540,'inari',1.448,'rice',1.014,.074],
  [626177640,'confections',1.983,'mochiCloth',-.48,.276],[626177640,'confections',1.304,'maru',1.22,.173],
  [305213537,'pharmacy',3.29,'pharmacy'],[305213535,'ippachi',3.29,'ippachi'],
  [305213548,'ohana',2.326,'ohanabatake'],[295577531,'post',6.044,'kanoko']
 ]){
  const record=street.records.find(r=>r.id==='way/'+id),f=record.frontages.find(f=>f.merchant?.kind===kind);
  const edge=kind==='post'?0:f.edge;
  const a=record.points[edge],b=record.points[(edge+1)%record.points.length],cx=(a[0]+b[0])/2,cz=(a[2]+b[2])/2;
  const normal=new THREE.Vector3(b[2]-a[2],0,a[0]-b[0]).normalize();
  if(f&&(f.road.x-cx)*normal.x+(f.road.z-cz)*normal.z<0)normal.negate();
  function sample(offset,height){
   const p=new THREE.Vector3(cx+normal.z*offset,record.floor+height,cz-normal.x*offset).addScaledVector(normal,2);
   return new THREE.Raycaster(p,normal.clone().negate(),0,3.1).intersectObject(street.group,true)[0];
  }
  const left=sample(x-half,y),right=sample(x+half,y),[u,v,s,t]=printBounds(target);
  assert.ok(left.uv.x>u&&right.uv.x<s&&left.uv.x<right.uv.x,kind);
  assert.ok(left.uv.y>v&&left.uv.y<t,kind);
  if(['ramen','uji','sushi','chopsticks'].includes(kind))assert.ok(sample(.81,1.52).distance>2.14,kind+' needs real display depth');
  if(kind==='inari'){
   assert.ok(sample(.418,1.421).distance>2.42,'glazing behind the scooter');
   assert.ok(sample(1.59,.81).distance<1.93,'saddle in front of the sliding door');
   assert.ok(sample(-1.27,.833).distance<2.08,'upper tier of food samples');
  }
  if(kind==='mako'){
   assert.ok(sample(.421,7.01).distance>1.89,'inset windows behind the arched reveal');
   assert.ok(sample(.421,6.803).distance<1.6,'upper railing');
  }
  if(kind==='pharmacy'){
   assert.ok(sample(.809,4.544).distance>1.84,'balcony glazing');
   assert.ok(sample(.809,3.95).distance<1.64,'stand-off rail');
   assert.ok(sample(1.202,.682).distance<1.9,'wire display');
  }
 }
});

test('OICY fixtures follow both wall tangents and share the existing bounded lighting pool',()=>{
 const lights=frontages.alleyEmitters;
 assert.equal(lights.length,3);
 const source=frontages.group.children.find(m=>m.material.isMeshBasicMaterial);
 for(const [i,[x,y,z]]of lights.entries()){
  assert.ok(Math.abs(y-surfaces.height(x,z)-1.76)<1e-6);
  if(i>0)assert.ok(lights[i-1][2]-z>=5);
  for(const sign of [-1,1]){
   const hit=new THREE.Raycaster(new THREE.Vector3(x,y,z),new THREE.Vector3(sign,0,0),0,2).intersectObject(source);
   assert.equal(hit.length,0,'clear alley centre');
  }
 }
 assert.equal(oicyAlley({buildings:features.buildings.filter(b=>b.id!=='way/305213539')},surfaces),null);
 assert.equal(oicyAlley(features,{height:()=>NaN}),null);
 assert.equal(oicyAlley(features,{}),null);
});

test('the paving joins the street, stops inside the retail court, and preserves both clear shoulders',()=>{
 const world=new SpatialCollisionWorld();
 for(const c of colliders)c.type==='box'?world.addBox(...c.args):world.addCylinder(...c.args);
 const isWalkable=(x,z)=>Number.isFinite(frontages.surfaceHeight(x,z))||!!surfaces.sample(x,z);
 const domain=createPublicWalkDomain({isWalkable}),sheet=frontages.group.children.find(o=>o.material.map===merchantPrintTexture(root)&&!o.material.isMeshBasicMaterial);
 const route=[[-255.82,-99.07],[-254.97,-106.4],[-254.01,-118.5],[-254.3,-130.3],[-254.15,-136.22]];
 for(const offset of [-.85,0,.85]){
  let last;
  for(let k=1;k<route.length;k++){
   const a=route[k-1],b=route[k],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.11);
   for(let j=0;j<=count;j++){
    const x=a[0]+offset+(b[0]-a[0])*j/count,z=a[1]+(b[1]-a[1])*j/count;
    const y=frontages.surfaceHeight(x,z)??surfaces.height(x,z),point=[x,y+1.7,z];
    assert.ok(domain.contains(x,z));
    const move=domain.resolveMove(last??point,point),resolved=world.resolvePlayer(...point);
    assert.ok(Math.hypot(move[0]-x,move[2]-z)<1e-6);
    assert.ok(Math.hypot(resolved.x-x,resolved.z-z)<1e-6);
    if(last)assert.ok(Math.abs(point[1]-last[1])<.025,'join is continuous');
    if(!surfaces.sample(x,z)&&j%7===0){
     const ray=new THREE.Raycaster(new THREE.Vector3(x,y+.15,z),new THREE.Vector3(0,-1,0),0,.32);
     const hit=ray.intersectObject(sheet)[0];assert.ok(hit&&Math.abs(hit.point.y-y)<.0001);
    }
    last=point;
   }
  }
 }
 for(const [x,z]of [[-260,-114],[-250,-118],[-254,-137.4],[-250,-128],[-258.5,-130]])assert.equal(frontages.surfaceHeight(x,z),null);
});

test('only a few overhead emitters are registered per street with no extra scene lights',()=>{
 for(const area of [street,ura]){
  assert.equal(area.merchantEmitters.length,area===street?7:4);
  for(const [x,y,z]of area.merchantEmitters)assert.ok(y-surfaces.height(x,z)>1.76&&y-surfaces.height(x,z)<2.8);
  area.group.traverse(o=>assert.ok(!o.isLight));
 }
});

test('Sando Chaya has a continuous clear approach to its existing public recess',()=>{
 const s=keihanUrasandoLayout(features,surfaces).frontages.find(f=>f.kind==='sando-chaya');
 const world=new SpatialCollisionWorld();
 for(const c of colliders)c.type==='box'?world.addBox(...c.args):world.addCylinder(...c.args);
 const sheet=ura.group.children.find(o=>o.material.map===merchantPrintTexture(root));
 for(const offset of [.392,.404,.416,.427]){
  for(let v=-1.12;v<=3.98;v+=.026){
   const [x,z]=s.at(s.width*offset,v),y=ura.surfaceHeight(x,z)??surfaces.sample(x,z)?.height;
   assert.ok(Number.isFinite(y),'missing support at '+v);
   const p=world.resolvePlayer(x,y+1.7,z);assert.ok(Math.hypot(x-p.x,z-p.z)<1e-6);
   if(v>.02&&!surfaces.sample(x,z)){
    const ray=new THREE.Raycaster(new THREE.Vector3(x,y+.12,z),new THREE.Vector3(0,-1,0),0,.24);
    const hit=ray.intersectObject(sheet)[0];assert.ok(hit&&Math.abs(hit.point.y-y)<.0001);
   }
  }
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
