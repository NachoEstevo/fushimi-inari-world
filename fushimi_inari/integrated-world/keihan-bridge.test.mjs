import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {polygonArea} from './entrance-area-surfaces-layout.mjs';
import {buildEntranceNeighborhood} from './entrance-neighborhood.mjs';
import {buildKeihanStreetContext} from './keihan-street-context.mjs';
import {buildKeihanApproach} from './keihan-approach.mjs';
import {buildInariStationFrontage} from './inari-station-frontage.mjs';
import {bridgeParcel} from './keihan-bridge.mjs';
import {inariStreetParcel} from './inari-street-survey.mjs';
import {approachCells,bridgeCells} from './keihan-merchant-approach-print.mjs';
import {inariStreetCells} from './inari-street-print.mjs';
import {marketCells} from './keihan-market-print.mjs';
import {merchantPrintTexture,printBounds} from './keihan-merchant-print.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {parkedCycles} from './keihan-parked-cycles.mjs';
import {inariStreetFacade} from './inari-street-facades.mjs';
import {entranceNeighborhoodLayout} from './entrance-neighborhood-layout.mjs';
import {hasDistantGravel,makeEntranceGroundFinish,makeEntranceGroundMask} from './entrance-ground.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain'),surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const root=new THREE.Group(),colliders=[],stone=new THREE.MeshStandardMaterial();
const east=buildEntranceNeighborhood(root,features,surfaces.terrainHeight,{entryStoneMat:stone},colliders,surfaces);
const mio=buildInariStationFrontage(root,features,surfaces);
const approach=buildKeihanApproach(root,features,surfaces,{},colliders);
const street=buildKeihanStreetContext(root,features,surfaces,{},colliders);
root.updateMatrixWorld(true);

test('JR crossing and station finishes retain separate mapped owners and reject moved corners',()=>{
 const ids=street.jrBridge.ids;
 assert.equal(ids.length,27);assert.equal(new Set(ids).size,27);
 for(const id of ids){
  const {points}=street.records.find(s=>s.id===id);
  assert.ok(bridgeParcel(id,points));assert.ok(!east.builtIds.includes(id));
  assert.equal(bridgeParcel(id,points.slice(1)),null);
  const moved=points.map(([x,y,z],i)=>[x+(i?0:.2),y,z]);
  assert.equal(bridgeParcel(id,moved),null);
 }
 const details=east.group.userData.facadeDetails.filter(d=>d.reference==='docs/omotesando-approach.md');
 assert.equal(details.length,10);
 for(const {id}of details){
  const points=features.buildings.find(b=>b.id===id).points.slice(0,-1);
  assert.ok(inariStreetParcel(id,points));
  assert.equal(inariStreetParcel(id,points.map(([x,y,z])=>[x,y,z+.3])),null);
  assert.ok(!street.builtIds.includes(id));
 }
});

test('bridge and station panels share a single atlas with disjoint text and pattern bounds',()=>{
 const atlas=merchantPrintTexture(root),mesh=root.getObjectByName('Inari bridge · shopfronts and canal returns');
 assert.strictEqual(mesh.material.map,atlas);assert.ok(mesh.geometry.attributes.position.count/3<6500);
 assert.ok(east.group.children.some(m=>m.material.map===atlas));
 const patterns=['slats','screen','glass','brick','floral','shelf','lattice','teaWrap','window','board','berries','tile','wall',
  'paving','bottles','kitchen','wrappers','foxPack','oicy','linen','shutter','paper','reed','lantern'];
 const all=[...approachCells.keys(),...bridgeCells.keys(),...inariStreetCells.keys(),...marketCells.keys(),...patterns];
 for(const [i,id]of all.entries()){
  const [x,y,u,v]=printBounds(id);
  assert.ok(x>0&&y>0&&u<1&&v<1&&x<u&&y<v);
  for(const other of all.slice(i+1)){
   const [l,b,r,t]=printBounds(other);
   assert.ok(l>u||r<x||b>v||t<y,id+' overlaps '+other);
  }
 }
});

test('the path on the opposite bank sees a solid fence post between the rails',()=>{
 // Path 790920573, looking toward the second upright north of the bridge.
 const eye=new THREE.Vector3(-230.98,surfaces.height(-230.98,-96.737)+1.7,-96.737);
 const x=-211.6303,z=-96.9471,y=surfaces.terrainHeight(x,z)+.79;
 const mesh=root.getObjectByName('Inari bridge · shopfronts and canal returns');
 for(const dz of [-.014,0,.014]){
  const direction=new THREE.Vector3(x,y,z+dz).sub(eye),distance=direction.length();
  const ray=new THREE.Raycaster(eye,direction.normalize(),0,distance+.04);
  const hit=ray.intersectObject(root,true)[0];
  assert.ok(hit?.object===mesh&&Math.abs(hit.distance-distance)<.04);
 }
});

test('the first visible sign hits read left to right from the street and remain clear of their frames',()=>{
 for(const [way,edge,x,y,text]of [
  [305213546,2,-2.174,5.858,'honkeWall'],[305213551,4,-1.61,3.17,'picoPoster'],
  [305213551,3,.72,2.134,'picoBar'],[305213557,2,-.262,3.263,'omiya'],
  [776238684,3,1.44,3.12,'hto'],[305215308,3,-.319,3.403,'salmon'],
  [1325603036,0,0,3.198,'kamiya'],[305215287,5,.834,2.544,'matsui'],
  [305215290,3,0,2.727,'kirin'],[305215298,1,0,3.056,'cosmo']
 ]){
  const id='way/'+way,p=features.buildings.find(b=>b.id===id).points,a=p[edge],b=p[edge+1];
  const n=new THREE.Vector3(b[2]-a[2],0,a[0]-b[0]).normalize();
  if(polygonArea(p.map(([x,,z])=>[x,z]))<0)n.negate();
  const floor=street.records.find(s=>s.id===id)?.floor??(surfaces.terrainHeight(a[0],a[2])+surfaces.terrainHeight(b[0],b[2]))/2;
  function hit(u){
   const origin=new THREE.Vector3((a[0]+b[0])/2+n.z*u,floor+y,(a[2]+b[2])/2-n.x*u).addScaledVector(n,1.92);
   const ray=new THREE.Raycaster(origin,n.clone().negate(),0,2.2);
   return ray.intersectObjects([east.group,street.group],true)[0];
  }
  const left=hit(x-.24),right=hit(x+.24),[l,v,r,t]=printBounds(text);
  assert.ok(left?.uv&&right?.uv,text);
  assert.ok(left.uv.x>l&&left.uv.x<right.uv.x&&right.uv.x<r,text);
  assert.ok(left.uv.y>v&&left.uv.y<t,text);
  assert.ok(left.face.normal.dot(n)>.98,text);
 }
});

test('four tyres touch the HTO step, with unobstructed pavement beside both parked bicycles',()=>{
 const site=street.records.find(s=>s.id==='way/776238684'),a=site.points[2],b=site.points[3];
 const left=(a[0]+b[0])/2,z=(a[2]+b[2])/2;
 const n=new THREE.Vector3(b[2]-a[2],0,a[0]-b[0]).normalize();
 const d=merchantDisplay([0,0],[0,1],0);
 parkedCycles(d);
 const g=d.finish(),p=g.attributes.position;
 assert.ok(p.count/3<550);
 const contacts=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),v=p.getZ(i);
  if(x<.09||x>3.1||Math.abs(y+.26)>.001)continue;
  const worldX=left+n.z*x+n.x*v,worldZ=z-n.x*x+n.z*v;
  assert.ok(!surfaces.sample(worldX,worldZ));
  assert.ok(surfaces.terrainHeight(worldX,worldZ)<=site.floor+y+.018);
  if(!contacts.some(([u,w])=>Math.hypot(u-x,w-v)<.06))contacts.push([x,v]);
 }
 assert.equal(contacts.length,4);
 g.dispose();
});

test('the three reconstructed roofs preserve their PLATEAU crown and their original closed frontage',()=>{
 const {records}=entranceNeighborhoodLayout(features);
 for(const [id,h] of [[305215320,16.4],[305286270,5],[305286245,2.9]]){
  const spec=records.find(s=>s.id==='way/'+id),detail=inariStreetFacade(spec,0);
  assert.equal(spec.height,h);
  assert.equal(detail.openEdge,null);
  assert.ok(detail.eaveHeight>2&&detail.eaveHeight<h);
  let max=-Infinity;
  for(const g of detail.parts){
   const p=g.attributes.position,n=g.attributes.normal;
   for(let i=0;i<p.count;i+=3){
    max=Math.max(max,p.getY(i),p.getY(i+1),p.getY(i+2));
    assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.98,id+' '+i);
   }
   g.dispose();
  }
  assert.ok(Math.abs(h-max)<.001,id+' '+max);
  assert.equal(inariStreetFacade({...spec,height:h+.5},0),null);
 }
});

test('the staggered vents are open along the railway and the wall clears the track and its mast',()=>{
 const gate=entranceNeighborhoodLayout(features).records.find(s=>s.id==='way/305286245');
 const study=inariStreetFacade(gate,0);
 const wall=study.parts.at(-1),p=wall.attributes.position;
 const [x,,z]=gate.points[1],dx=-135.487-x,dz=152.96-z,w=Math.hypot(dx,dz);
 const n=new THREE.Vector3(-dz/w,0,dx/w);
 const mesh=new THREE.Mesh(wall,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
 function closed(u,y){
  const at=new THREE.Vector3(x+u*n.z,y,z-u*n.x).addScaledVector(n,.42);
  return new THREE.Raycaster(at,n.clone().negate(),0,.59).intersectObject(mesh).length>0;
 }
 assert.ok(p.count/3<850);
 for(let i=0;i<p.count;i++){
  const a=p.getX(i),b=p.getZ(i);
  assert.ok((a+145.22-.465*(b-141.209))/1.103>3.3);
  assert.ok(Math.hypot(a+137.88,b-150.75)>.82);
  assert.ok(!surfaces.sample(a,b));
 }
 for(const [u,y,other] of [[w/12,.561,1.384],[w/6,1.384,.561]]){
  assert.ok(closed(u,y));
  for(const side of [-1,1]){
   assert.ok(!closed(u+side*.204,y));
   assert.ok(closed(u+side*.204,other));
  }
 }
 mesh.material.dispose();
 for(const part of study.parts)part.dispose();
});

test('the chapel exposes the downward inscription and the lantern paper to the street',()=>{
 const a=features.buildings.find(b=>b.id==='way/305286270').points;
 const n=new THREE.Vector3(a[0][2]-a[3][2],0,a[3][0]-a[0][0]).normalize();
 const y=(surfaces.terrainHeight(a[0][0],a[0][2])+surfaces.terrainHeight(a[3][0],a[3][2]))/2;
 function hit(u,h){
  const p=new THREE.Vector3((a[0][0]+a[3][0])/2+n.z*u,y+h,(a[0][2]+a[3][2])/2-n.x*u);
  return new THREE.Raycaster(p.addScaledVector(n,4.1),n.clone().negate(),0,4.15).intersectObject(east.group,true)[0];
 }
 for(const [id,h] of [['jizoTop',.867],['jizoBase',.48]]){
  const top=hit(.269,h+.09),bottom=hit(.269,h-.09),[l,b,r,t]=printBounds(id);
  assert.ok(top&&bottom&&top.uv.x>l&&bottom.uv.x<r&&top.uv.x<bottom.uv.x,id);
  assert.ok(top.uv.y>b&&top.uv.y<t);
 }
 const pane=hit(-1.577,1.002),[l,b,r,t]=printBounds('lantern');
 assert.ok(pane?.uv.x>l&&pane.uv.x<r&&pane.uv.y>b&&pane.uv.y<t);
});

test('the south shoulder stops on surveyed property, outside the railway and the public floor',()=>{
 const anchor={target:[0,0,0],source:[0,0,0],yaw:0},mask=makeEntranceGroundMask(anchor,features);
 const finish=makeEntranceGroundFinish(anchor,features);
 const absent=makeEntranceGroundFinish(anchor,{...features,buildings:features.buildings.filter(b=>b.id!=='way/305286270')});
 for(const [x,z] of [[-150,110],[-140,130],[-140,140],[-130,150]]){
  assert.ok(hasDistantGravel(x,z));
  assert.ok(finish(x,z)>.96);
  assert.equal(mask(x,z),0);assert.equal(absent(x,z),0);
 }
 for(const [x,z] of [[-156,112],[-150,130],[-150,140],[-130,161]])assert.equal(finish(x,z),0);
});

test('Sujikaibashi shoulders follow the road west of the railway up to the last shop returns',()=>{
 const anchor={target:[0,0,0],source:[0,0,0],yaw:0};
 const finish=makeEntranceGroundFinish(anchor,features);
 const missing=makeEntranceGroundFinish(anchor,{...features,paths:features.paths.filter(p=>p.id!=='way/58060491')});
 for(const [x,z] of [[-160,160],[-150,160],[-140,170],[-150,180],[-150,200]]){
  assert.ok(hasDistantGravel(x,z));
  assert.ok(finish(x,z)>.91);
  assert.equal(missing(x,z),0);
 }
 for(const [x,z] of [[-150,150],[-140,160],[-137,170],[-150,205],[-165,160],[-134,181]]){
  assert.equal(finish(x,z),0);
 }
});

test('night sources are seated outside the shop wall and share the route light budget',()=>{
 const {x,y,z}=east.inaKiosk;
 assert.equal(street.merchantEmitters.length,9+1);
 assert.ok(street.merchantEmitters.some(([a,b,c])=>a===x-.754&&b===y+2.307&&c===z+1.465));
 for(const [i,[x,y,z]]of street.merchantEmitters.entries()){
  assert.ok(y-surfaces.height(x,z)>1.76&&y-surfaces.height(x,z)<2.8);
  for(const [u,,v]of street.merchantEmitters.slice(0,i))assert.ok(Math.hypot(x-u,z-v)>5);
 }
 root.traverse(m=>assert.ok(!m.isLight));
 const luminous=o=>o.material?.emissiveMap===merchantPrintTexture(root);
 const print=east.group.children.find(luminous).material;
 assert.equal(print,mio.group.children.find(luminous).material);
 assert.equal(print.emissiveIntensity,.12);
 mio.setMode('night');assert.equal(print.emissiveIntensity,.46);
 mio.setMode('day');assert.equal(print.emissiveIntensity,.12);
});

test('both mapped walking axes remain clear of static storefront blockers at adult eye height',()=>{
 const world=new SpatialCollisionWorld();
 for(const {type,args}of colliders){
  if(type==='box')world.addBox(...args);
  else world.addCylinder(...args);
 }
 for(const points of [approach.routePoints,features.paths.find(p=>p.id==='way/944841272').points]){
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],count=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.1);
   for(let j=0;j<count;j++){
    const x=a[0]+(b[0]-a[0])*j/count,z=a[2]+(b[2]-a[2])*j/count;
    if(x< -247||x> -179&&z<0)continue;
    const y=approach.surfaceHeight(x,z)??surfaces.sample(x,z)?.height;
    assert.ok(Number.isFinite(y));
    const r=world.resolvePlayer(x,y+1.7,z);
    assert.ok(Math.hypot(x-r.x,z-r.z)<.001,x+' '+z);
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
