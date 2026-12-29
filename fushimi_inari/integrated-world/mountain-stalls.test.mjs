import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {insideRing,segmentDistance} from './forest-floor.mjs';
import {makeEntranceGroundMask,makeEntranceGroundFinish} from './entrance-ground.mjs';
import {buildMappedRoofCanopies} from './mapped-roof-canopies.mjs';
import {buildMitsurugiCafeFrontage} from './mitsurugi-cafe-frontage.mjs';
import {buildMitsutsujiFrontages} from './mitsutsuji-frontages.mjs';
import {buildMitsuFrontageAprons} from './mitsu-frontage-aprons.mjs';
import {mountainDisplay,mountainStallFinish} from './mountain-stall-finishes.mjs';
import {entranceMarker} from './araki-offerings.mjs';
import {buildOkumuraTei} from './okumura-tei.mjs';
import {teaHouseGlazing} from './tea-house-glazing.mjs';
import {trailShopLaneExclusion} from './trail-shop-lanes.mjs';
import {appendTrailShop} from './trail-shop-frontages.mjs';
import {paintTrailShopSigns} from './trail-shop-signs.mjs';
import {pathClearance} from './spatial.mjs';
import {buildOsanbaLane} from './osanba-lane.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const terrain=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));
const ground=(x,z)=>heightAt(terrain,x,z);
const surfaces={height:ground,terrainHeight:ground};
const ring=id=>features.buildings.find(b=>b.id===id).points.slice(0,-1);

test('the two Mitsutsuji rooms and the upper stops share one opaque fittings map',()=>{
 const root=new THREE.Group(),finish=mountainStallFinish(root);
 const street=buildMitsutsujiFrontages(root,features,surfaces,{},[]);
 assert.equal(street.drawBatches,9);assert.ok(street.triangles<4100);
 const cafe=buildMitsurugiCafeFrontage(root,features,surfaces);
 const canopy=buildMappedRoofCanopies(root,features,surfaces);
 assert.ok(canopy.fittings>0&&canopy.fittings<500);
 const group=new THREE.Group(),tea=teaHouseGlazing();root.add(group);
 buildOkumuraTei(root,group,ring('way/626313685'),{floor:171.7,height:3.2},tea.material);
 assert.equal(group.children.length,1);
 const [machine]=root.userData.drinkMachines;
 assert.equal(machine.id,'okumura-drink-machine');assert.ok(machine.shell.width<1);
 assert.ok(group.getObjectByName('Okumura-tei · awning, offerings and return joinery').geometry.attributes.position.count/3<1500);
 const shared=[];
 root.traverse(o=>{if(o.material===finish)shared.push(o);});
 assert.equal(shared.length,4);assert.equal(finish.transparent,false);
 for(const o of shared){
  const attrs=o.geometry.attributes;
  assert.equal(attrs.uv.count,attrs.position.count);
  assert.ok(attrs.uv.array.every(n=>n>=0&&n<=1));
 }
 const perimeter=ring(cafe.builtIds[0]).map(([x,,z])=>[x,z]);
 const p=root.getObjectByName('Mitsurugiya · court counter and hillside screens').geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);
  assert.ok(insideRing(x,z,perimeter)||perimeter.some((a,j)=>segmentDistance(x,z,a,perimeter[(j+1)%perimeter.length])<.0002));
 }
});

function printedAtlas(root){
 const tiles=[],stack=[],old=globalThis.document;
 let x=0,y=0,scale=1;
 const context={createLinearGradient(){return {addColorStop(){}};},beginPath(){},clip(){},ellipse(){},fill(){},fillRect(){},
  rect(u,v,w,h){tiles.push({x:x+u,y:y+v,w,h,text:''});},rotate(){},
  save(){stack.push([x,y,scale]);},restore(){[x,y,scale]=stack.pop();},
  translate(u,v){x+=u;y+=v;},scale(s){scale*=s;},
  fillText(t){const tile=tiles.at(-1);tile.text+=t;tile.scale=scale;}};
 globalThis.document={createElement:()=>({getContext:()=>context})};
 try{return {finish:mountainStallFinish(root),tiles};}
 finally{
  if(old===undefined)delete globalThis.document;
  else globalThis.document=old;
 }
}

test('shop lettering and shrine banners remain in a single fixed atlas',()=>{
  const {finish:{map},tiles}=printedAtlas(new THREE.Group());
  assert.equal(map.image.width,1024);assert.equal(map.image.height,768);
  for(const [i,a] of tiles.entries()){
   assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=1024&&a.y+a.h<=768);
   for(const b of tiles.slice(i+1))assert.ok(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y,a.text+' overlaps '+b.text);
  }
  const text=tiles.map(t=>t.text).join('');
  for(const name of ['奥村亭','三玉亭','抹茶','13三劔家','毎日稲荷大神','白狐大神','口入大神','KIRIN',
                     '腰神不動神社','豊川大神','口入稲荷本宮','荒木神社'])assert.ok(text.includes(name),name);
  const glyphs=[];
  paintTrailShopSigns({fillRect(){},beginPath(){},ellipse(){},fill(){},fillText(t){glyphs.push(t);}});
  for(const name of ['3京屋','にしんそば','抹茶とおたべ'])assert.ok(glyphs.join('').includes(name),name);
});

test('glyphs stay square on the installed Araki marker, Mitama curtains and Okumura panels',()=>{
  const root=new THREE.Group(),{finish,tiles}=printedAtlas(root);
  const display=mountainDisplay([0,0],[0,1],0);entranceMarker(display);
  root.add(new THREE.Mesh(display.finish(),finish));
  buildMitsutsujiFrontages(root,features,surfaces,{},[]);
  buildOkumuraTei(root,root,ring('way/626313685'),{floor:171.7,height:3.2},teaHouseGlazing().material);
  const labels=['荒木神社','三玉亭','奥村亭','権太夫奥村亭','奉納'];
  const targets=tiles.filter(t=>labels.includes(t.text)),seen=new Set();
  root.traverse(o=>{
   if(o.material!==finish)return;
   const {uv,position:p}=o.geometry.attributes;
   const distance=(a,b)=>new THREE.Vector3().fromBufferAttribute(p,a).distanceTo(new THREE.Vector3().fromBufferAttribute(p,b));
   for(let i=0;i<uv.count;i+=3){
    // The first triangle of a panel follows its bottom and right edges.
    const x=uv.getX(i)*1024,y=(1-uv.getY(i))*768;
    const t=targets.find(t=>x>t.x&&x<t.x+t.w&&y>t.y&&y<t.y+t.h);
    if(!t||uv.getY(i)!==uv.getY(i+1))continue;
    const width=(uv.getX(i+1)-uv.getX(i))*1024,height=(uv.getY(i+2)-uv.getY(i+1))*768;
    const aspect=t.scale*distance(i,i+1)*height/(distance(i+1,i+2)*width);
    assert.ok(Math.abs(aspect-1)<.08,t.text+' printed aspect '+aspect);seen.add(t);
   }
  });
  const found=[...seen].map(t=>t.text);
  assert.equal(found.filter(text=>text==='三玉亭').length,2);
  for(const label of labels)assert.ok(found.includes(label),label);
});

test('the Mitsurugi mineral landing paints the ground without adding public walking support',()=>{
 const anchor={target:[0,42,0],source:[0,0,0],yaw:0};
 const walk=makeEntranceGroundMask(anchor,features),finish=makeEntranceGroundFinish(anchor,features);
 const without=makeEntranceGroundFinish(anchor,{...features,buildings:features.buildings.filter(b=>b.id!=='way/626313723')});
 for(const p of [[1198,-177],[1201,-173.7]]){
  assert.equal(walk(...p),0);assert.equal(without(...p),0);assert.ok(finish(...p)>.8);
 }
 for(const p of [[1192.2,-179.1],[1204,-177],[1201,-170.98]])assert.equal(finish(...p),0);
});

test('two measured shop shoulders keep the walking grade and recessed closure separate',()=>{
 const path=features.paths.find(p=>p.id==='way/1372838161');
 const a=path.points[0],b=path.points[1],ya=ground(a[0],a[2])+.13,yb=ground(b[0],b[2])+.13;
 const segment={id:path.id,a,b,ya,yb,width:2,stair:false};
 const root=new THREE.Group(),net={segments:[segment],terrainHeight:ground,height:()=>-44};
 const report=buildMitsuFrontageAprons(root,features,net,{stoneMat:new THREE.MeshStandardMaterial()});
 assert.equal(report.drawBatches,1);assert.equal(report.side,'both shop margins');
 const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;
 assert.equal(net.height(x,z),-44);
 for(const side of [-1,1])assert.equal(net.omitEarthShoulder(segment,side),true);
 assert.equal(net.omitEarthShoulder({id:'way/1372838158'},1),false);
});

test('only inferred stations centred across the photographed Kyoya edge are cleared',()=>{
 const omit=trailShopLaneExclusion(features);
 for(const [x,z] of [[586.585,-318.609],[587.816,-318.186],[589.244,-317.695],[590.527,-317.254],
                     [591.651,-316.868],[592.961,-316.418],[594.382,-315.93]])assert.match(omit({x,z}),/kyoya/);
 for(const [x,z] of [[585.41,-319],[595.58,-315.515],[590,-315],[589,-319]])assert.equal(omit({x,z}),null);
 const missing=trailShopLaneExclusion({...features,paths:features.paths.filter(p=>p.id!=='way/1372838159')});
 assert.equal(missing({x:590.527,z:-317.254}),null);
 const building=features.buildings.find(b=>b.id==='way/301527778');
 const clearance=pathClearance(features.paths.filter(p=>['way/1372838158','way/1372838159'].includes(p.id)));
 for(const points of [building.points,[...building.points].reverse()]){
  const parts=[],entry=appendTrailShop({building:{...building,points},ring:points.slice(0,-1),ground,
   approachHeight:108,append:(kind,p)=>parts.push({kind,p})});
  assert.equal(entry.ref,'３');assert.equal(entry.kind,'kyoya');assert.equal(entry.frontFloor,108.035);
  assert.ok(parts.length/3<1700);
  for(const {kind,p:[x,y,z]}of parts){
   assert.ok([x,y,z].every(Number.isFinite));
   if(kind==='shop-print'||kind==='glazing')assert.ok(clearance(x,z).distance>1.13);
  }
 }
});

test('Osanba consolidates the mapped lane and western bend outside the public paths',()=>{
 const root=new THREE.Group(),colliders=[];
 const report=buildOsanbaLane(root,features,surfaces,colliders);
 assert.equal(new Set(report.builtIds).size,35);
 assert.equal(report.batches,5);
 const bend=root.getObjectByName('Osanba descent · Toyokawa and 林亭').geometry.attributes.position.count/3;
 const araki=root.getObjectByName('Osanba descent · Araki-jinja').geometry.attributes.position.count/3;
 const lower=root.getObjectByName('Osanba descent · lower fork').geometry.attributes.position.count/3;
 assert.ok(bend<5200,bend);assert.ok(araki<9000,araki);assert.ok(lower<1400,lower);
 assert.ok(report.triangles-bend-araki-lower<9000);
 const count=colliders.length;
 assert.equal(buildOsanbaLane(root,features,surfaces,colliders),report);assert.equal(colliders.length,count);
 const pathIds=['105449699','1148288537','1372848162','626313796','105449681','342404373','196174301','626342299'];
 const path=pathClearance(features.paths.filter(p=>pathIds.includes(p.id.slice(4))||p.id.startsWith('way/127358650')));
 for(const {args:[x,z,w,d,yaw]}of colliders)for(const u of [-w,0,w])for(const v of [-d,0,d]){
  const p=path(x+Math.cos(yaw)*u+Math.sin(yaw)*v,z-Math.sin(yaw)*u+Math.cos(yaw)*v);
  if(p)assert.ok(p.distance>1.09,[x,z,u,v,p.distance].join(' '));
 }
 const normal=new THREE.Vector3();
 root.traverse(o=>{
  if(!o.isMesh)return;
  assert.equal(o.material,mountainStallFinish(root));
  const {position:p,normal:n}=o.geometry.attributes;
  for(let i=0;i<p.count;i+=3)assert.ok(normal.fromBufferAttribute(n,i).lengthSq()>.99,o.name);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),floor=ground(x,z);
   if(y<floor-.5||y>floor+2.15)continue;
   const near=path(x,z);
   if(near)assert.ok(near.distance>1.06,[o.name,x,y,z].join(' '));
  }
 });
 const moved={...features,buildings:features.buildings.map(b=>b.id==='way/626313788'?{...b,points:[[0,0,0],...b.points.slice(1)]}:b)};
 assert.deepEqual(buildOsanbaLane(new THREE.Group(),moved,surfaces,[]).builtIds,report.builtIds.filter(id=>id!=='way/626313788'));
 assert.deepEqual(buildOsanbaLane(new THREE.Group(),features,{terrainHeight:()=>NaN},[]).builtIds,[]);
});

test('Araki readings are reachable on the public footway without a new collision domain',()=>{
 const root=new THREE.Group(),targets=[],colliders=[];
 const network={...surfaces,omitEarthShoulder:(s,side)=>s.id==='prior'&&side===1};
 const report=buildOsanbaLane(root,features,network,colliders,targets);
 assert.equal(report.readings,2);assert.equal(targets.length,2);
 assert.equal(buildOsanbaLane(root,features,network,colliders,targets),report);assert.equal(targets.length,2);
 assert.equal(network.omitEarthShoulder({id:'way/105449681'},-1),true);
 assert.equal(network.omitEarthShoulder({id:'way/342404373'},1),true);
 assert.equal(network.omitEarthShoulder({id:'prior'},1),true);
 assert.equal(network.omitEarthShoulder({id:'prior'},-1),false);
 assert.equal(network.omitEarthShoulder({id:'way/105449699'},1),false);
 const camera=new THREE.PerspectiveCamera(),actions=createProximityInteractions({targets,camera});
 for(const [x,z,i,text]of [[289.479,-283.944,0,/荒木神社/],[292.503,-280.473,1,/three white foxes/]]){
  camera.position.set(x,ground(x,z)+1.72,z);
  camera.lookAt(targets[i].position.clone().add(new THREE.Vector3(0,1.1,0)));
  const read=actions.run();
  assert.equal(read?.object,targets[i]);assert.match(read.message,text);
  assert.equal(actions.run(),null);
 }
 const missing={...features,paths:features.paths.filter(p=>p.id!=='way/105449681')};
 assert.equal(buildOsanbaLane(new THREE.Group(),missing,surfaces,[],[]).readings,0);
 const anchor={target:[0,42,0],source:[0,0,0],yaw:0};
 const walking=makeEntranceGroundMask(anchor,features);
 const gravel=makeEntranceGroundFinish(anchor,features),unmapped=makeEntranceGroundFinish(anchor,missing);
 for(const p of [[292,-278],[298,-274],[305,-266]]){
  assert.equal(walking(...p),0);assert.equal(unmapped(...p),0);assert.ok(gravel(...p)>.86);
 }
 for(const p of [[291,-268],[314,-277],[298,-290]])assert.equal(gravel(...p),0);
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
