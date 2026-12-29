import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {buildApproachContextR87} from './approach-context-r87.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {buildEntranceMappedBoundaries} from './entrance-mapped-boundaries.mjs';
import {entranceNeighborhoodLayout} from './entrance-neighborhood-layout.mjs';
import {buildInariStationArrival} from './inari-station-arrival.mjs';
import {buildInariStationFrontage} from './inari-station-frontage.mjs';
import {buildInariStationRoute,inariStationRouteLayout} from './inari-station-route.mjs';
import {approachCells} from './keihan-merchant-approach-print.mjs';
import {printBounds,merchantPrintTexture} from './keihan-merchant-print.mjs';
import {approachBuilding} from './omotesando-fronts.mjs';
import {hasGateGarden} from './omotesando-garden.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url),'utf8'));
const features=read('features'),barriers=read('sources/entrance-barriers'),terrain=read('terrain');
const surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const materials={entryStoneMat:new THREE.MeshStandardMaterial()};
const group=new THREE.Group(),hall=buildInariStationArrival(group,materials,features,surfaces);
const mio=buildInariStationFrontage(group,features,surfaces);
const route=buildInariStationRoute(group,features,surfaces);
group.updateMatrixWorld(true);

test('the small signs and service boards fit disjoint padded cells below the existing merchandise',()=>{
 const cells=[...approachCells.keys()];
 for(let i=0;i<cells.length;i++){
  const [l,b,r,t]=printBounds(cells[i]);
  assert.ok(l>0&&l<r&&r<1&&b>0&&b<t&&t<printBounds('oicy')[1]);
  for(const earlier of cells.slice(0,i)){
   const [x,y,z,w]=printBounds(earlier);
   assert.ok(x>r||z<l||y>t||w<b,earlier+' overlaps '+cells[i]);
  }
 }
});

test('the 2021 fascia reads left to right from Hommachi and reuses eight compact batches',()=>{
 const station=group.getObjectByName('Mapped JR Inari east ticket hall'),atlas=merchantPrintTexture(group);
 const trim=station.children.filter(m=>m.material?.map===atlas);
 assert.equal(trim.length,1);assert.ok(hall.stats.building.triangles<5000);
 const lit=mio.group.children.find(o=>o.material.emissiveMap===atlas);
 assert.ok(lit);assert.equal(mio.drawBatches,8);assert.ok(mio.triangles<2800);
 const daylight=lit.material.emissiveIntensity;
 mio.setMode('night');assert.ok(lit.material.emissiveIntensity>daylight);
 mio.setMode('day');assert.equal(lit.material.emissiveIntensity,daylight);
 const [a,b]=mio.footprint.slice(6),x=(a[0]+b[0])/2,y=mio.floor+3.439;
 const label=z=>new THREE.Raycaster(new THREE.Vector3(x+2,y,z),new THREE.Vector3(-1,0,0),0,3).intersectObject(mio.group,true)[0];
 const l=label(9.192),r=label(8.141),[u,v,s,t]=printBounds('daily');
 assert.ok(l.object===lit&&r.object===lit);
 assert.ok(u<l.uv.x&&l.uv.x<r.uv.x&&r.uv.x<s&&v<r.uv.y&&r.uv.y<t);
 assert.equal(hall.merchantEmitters.length,1);assert.equal(mio.merchantEmitters.length,2);
 const [p,q]=mio.merchantEmitters;
 assert.ok(Math.hypot(p[0]-q[0],p[2]-q[2])>5);
 group.traverse(o=>assert.ok(!o.isLight));
});

test('station blade projects over the canopy, leaving three clear eye-level lines through the doorway',()=>{
 assert.match(hall.sign.material.userData.label,/稲荷駅/);
 const g=hall.sign.geometry.parameters,s=hall.spec,wall=s.building.halfWidth;
 assert.ok(g.width>1&&g.depth<.2&&hall.sign.position.x>wall+g.width/2);
 assert.ok(hall.sign.position.y>3.15+g.height/2);
 for(const v of [-.25,0,.25]){
  const [x,z]=s.local(wall+1.82,v);
  const ray=new THREE.Raycaster(new THREE.Vector3(x,s.publicFloor+1.66,z),new THREE.Vector3(-s.frame.east[0],0,-s.frame.east[1]),0,5.12);
  assert.equal(ray.intersectObject(hall.group,true).length,0);
 }
});

test('the phone box and post have a continuous paved service apron registered to its visible triangles',()=>{
 const layout=inariStationRouteLayout(features,surfaces);
 for(const v of [-12.97,-7.95,-4.7,-3.38,-2.25]){
  for(let i=0;i<25;i++){
   const [x,z]=layout.local(-.26+i*.078,v),y=route.surfaceHeight(x,z);
   assert.ok(Number.isFinite(y));assert.ok(Math.abs(y-layout.roadHeight(x,z))<.002);
   const ray=new THREE.Raycaster(new THREE.Vector3(x,y+.025,z),new THREE.Vector3(0,-1,0),0,.05);
   const hit=ray.intersectObject(route.group,true)[0];assert.ok(hit&&Math.abs(hit.point.y-y)<.001);
  }
 }
 assert.equal(route.drawBatches,5);assert.ok(route.triangles<4200);
});

test('the real clinic bay has a covered recess, and changed footprints retain their complete shell',()=>{
 const record=entranceNeighborhoodLayout(features).records.find(r=>r.id==='way/305215313');
 const result=approachBuilding(record,0);
 assert.equal(result.openEdge,2);
 const shifted=record.points.map(([x,y,z])=>[x,y,z+.75]);
 assert.equal(approachBuilding({...record,points:shifted},0),null);
 assert.equal(approachBuilding({...record,height:3},0),null);
 const [a,b]=record.points.slice(2),x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;
 const front=new THREE.Mesh(result.parts[0],new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
 const ray=new THREE.Raycaster(new THREE.Vector3(x,1.762,z+2),new THREE.Vector3(0,0,-1));
 const hit=ray.intersectObject(front)[0];
 assert.ok(hit.distance>2.88&&hit.distance<3.2);
});

test('a walker cannot cross either stone return at the ends of the pine garden',()=>{
 const all=[],root=new THREE.Group();
 buildApproachContextR87(root,features,barriers,surfaces,materials,all);
 const world=new SpatialCollisionWorld();
 for(const c of all)world.addBox(...c.args);
 const mesh=root.getObjectByName('Omotesando pine garden by the south stair');
 const vertices=mesh.geometry.getAttribute('position');
 const limits=new THREE.Box3().setFromBufferAttribute(vertices);
 for(const [side,z] of [[-1,limits.min.z],[1,limits.max.z]]){
  for(let x=-14.26;x<-10.17;x+=.087){
   let at={x,z:z+.84*side};
   for(let k=0;k<12;k++){
    const y=surfaces.height(at.x,at.z);
    at=world.resolvePlayer(at.x,y+1.7,at.z-side*.12);
   }
   const clearance=side*(at.z-z);
   assert.ok(clearance>.279&&clearance<.281,'cap clearance at '+x+', '+z+' is '+clearance);
  }
 }
});

test('garden beds leave the source approach and stair bypass clear and have a shared cutout edge',()=>{
 const root=new THREE.Group(),all=[];
 const court=buildApproachContextR87(root,features,barriers,surfaces,materials,all);
 buildEntranceMappedBoundaries(root,barriers,surfaces.terrainHeight,materials,all);
 const edges=all.filter(o=>['omotesando_pine_garden','omotesando_stone_bed'].includes(o.args.at(-1)));
 assert.equal(edges.length,4);assert.equal(court.planting.pines.length,2);
 assert.equal(hasGateGarden({...features,paths:[]},barriers.ways),false);
 assert.equal(hasGateGarden(features,barriers.ways.filter(w=>w.id!=='way/1133052421')),false);
 const world=new SpatialCollisionWorld();for(const e of edges)world.addBox(...e.args);
 for(const id of ['way/105449722','way/1133053712']){
  const p=features.paths.find(p=>p.id===id);
  for(let i=1;i<p.points.length;i++)for(let j=0;j<=80;j++){
   const a=p.points[i-1],b=p.points[i],t=j/80,x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t;
   const r=world.resolvePlayer(x,surfaces.height(x,z)+1.7,z);
   assert.ok(Math.hypot(r.x-x,r.z-z)<1e-6,id);
  }
 }
 const a=root.getObjectByName('Omotesando pine garden by the south stair');
 const b=root.getObjectByName('Omotesando stone-edge planting and bamboo rails');
 assert.ok(a.material.map===b.material.map);
 assert.ok(a.material.alphaTest>.3&&!a.material.transparent);
 assert.ok(court.planting.triangles<3700);
 assert.ok(a.material.map.image.data.some((v,i)=>i%4===3&&v===0));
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
