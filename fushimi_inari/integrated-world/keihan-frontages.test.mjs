import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {buildKeihanFrontages,keihanFrontageIds} from './keihan-frontages.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const terrain=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));
const surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const at=(s,u,v)=>{const a=s.points[s.edge];return [a[0]+s.t[0]*u+s.n[0]*v,a[2]+s.t[1]*u+s.n[1]*v];};

test('named shops and observed anonymous facades retain source footprints and bounded static detail',()=>{
 const before=JSON.stringify(features),root=new THREE.Group(),colliders=[],built=buildKeihanFrontages(root,features,surfaces,{},colliders);
 assert.equal(built.built,true);assert.deepEqual(built.builtIds,keihanFrontageIds);
 assert.equal(built.materialBatches,10);assert.equal(built.drawBatches,10);assert.ok(built.triangles<24000);assert.ok(built.collidersAdded<55);
 for(const store of built.storefronts){assert.deepEqual(store.points,features.buildings.find(b=>b.id===store.id).points.slice(0,-1));assert.ok(store.width>store.widthRange[0]&&store.width<store.widthRange[1]);assert.equal(store.height,6);}
 let lights=0;root.traverse(o=>{if(o.isLight)lights++;if(o.isMesh)for(const value of o.geometry.attributes.position.array)assert.ok(Number.isFinite(value));});assert.equal(lights,0);
 assert.equal(buildKeihanFrontages(root,features,surfaces,{},colliders).group,built.group);assert.equal(root.children.length,1);assert.equal(colliders.length,built.collidersAdded);assert.equal(JSON.stringify(features),before);
});

test('shop floors derive from the paved street, independently of off-road DEM fallback',()=>{
 const a=buildKeihanFrontages(new THREE.Group(),features,surfaces),b=buildKeihanFrontages(new THREE.Group(),features,{...surfaces,height:()=>9999});
 assert.deepEqual(a.storefronts.map(s=>s.floor),b.storefronts.map(s=>s.floor));
 assert.ok(a.storefronts.every(s=>s.floor>29&&s.floor<35));
});

test('the clear central entries have one physical floor and the sampler is bounded',()=>{
 const root=new THREE.Group(),built=buildKeihanFrontages(root,features,surfaces);root.updateMatrixWorld(true);
 for(const s of built.storefronts.filter(s=>s.publicRecess)){
  for(const v of [-.18,-.54,-1.16]){const [x,z]=at(s,s.width/2,v),ray=new THREE.Raycaster(new THREE.Vector3(x,s.floor+.04,z),new THREE.Vector3(0,-1,0),0,.10),hits=ray.intersectObject(root,true).filter(h=>Math.abs(h.point.y-s.floor)<1e-5);assert.equal(hits.length,1,`${s.name} floor ${v}`);assert.equal(built.surfaceHeight(x,z),s.floor);}
  for(const v of [.01,-1.8]){const [x,z]=at(s,s.width/2,v);assert.equal(built.surfaceHeight(x,z),null);}
 }
 assert.equal(built.surfaceHeight(0,0),null);
});

test('frontage cases block entry into display volumes while the street route remains clear',()=>{
 const root=new THREE.Group(),colliders=[],built=buildKeihanFrontages(root,features,surfaces,{},colliders),world=new SpatialCollisionWorld();
 for(const c of colliders)world.addBox(...c.args);
 let samples=0;
 for(const road of features.paths.filter(p=>['way/946510942','way/79699849'].includes(p.id))){
 for(let i=1;i<road.points.length;i++){const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),steps=Math.ceil(length/.15);
  for(let j=0;j<=steps;j++)for(const side of [-1,0,1]){const x=a[0]+dx*j/steps-dz/length*side,z=a[2]+dz*j/steps+dx/length*side,y=surfaces.height(x,z),r=world.resolvePlayer(x,y+1.7,z);assert.ok(Math.hypot(r.x-x,r.z-z)<1e-7);samples++;}
 }
 }
 assert.ok(samples>2000);
 for(const s of built.storefronts.filter(s=>!s.kind.endsWith('-row'))){const [x,z]=at(s,.9,-.43),r=world.resolvePlayer(x,s.floor+1.7,z);assert.ok(Math.hypot(r.x-x,r.z-z)>.1,`${s.name} display collider`);}
});

test('the counters have physical fronts and the remaining anonymous shutters block entry',()=>{
 const root=new THREE.Group(),built=buildKeihanFrontages(root,features,surfaces);root.updateMatrixWorld(true);
 for(const s of built.storefronts){
  const [x,z]=at(s,s.kind.endsWith('-row')?s.width/2:.9,.12),ray=new THREE.Raycaster(new THREE.Vector3(x,s.floor+.45,z),new THREE.Vector3(-s.n[0],0,-s.n[1]),0,1),hit=ray.intersectObject(root,true)[0];assert.ok(hit,`${s.name} case must have a solid front`);assert.ok(hit.distance<.5);
 }
 for(const s of built.storefronts.filter(s=>!s.publicRecess)){const [x,z]=at(s,s.width/2,-.4);assert.equal(built.surfaceHeight(x,z),null,'closed counters and shutters must not advertise walkable interiors');}
});

test('unnamed counter and row registrations carry dated provenance without invented identities',()=>{
 const built=buildKeihanFrontages(new THREE.Group(),features,surfaces),unnamed=built.storefronts.filter(s=>!s.sourceName);
 assert.equal(unnamed.length,3);assert.ok(unnamed.every(s=>s.registration.includes('Photo-inferred')));
 assert.ok(built.sources.some(s=>s.includes('October 2024')));assert.ok(built.sources.some(s=>s.includes('November 2020')));
 const closed=built.storefronts.filter(s=>s.kind.endsWith('-row')),colliders=[];buildKeihanFrontages(new THREE.Group(),features,surfaces,{},colliders);
 const world=new SpatialCollisionWorld();for(const c of colliders)world.addBox(...c.args);
 for(const s of closed){const [x,z]=at(s,s.width*(s.kind==='green-awning-row'?5/6:1/6),-.05),r=world.resolvePlayer(x,s.floor+1.7,z);assert.ok(Math.hypot(r.x-x,r.z-z)>.15);}
});

test('the observed soft-serve model has a physical plinth touching its shop floor',()=>{
 const root=new THREE.Group(),built=buildKeihanFrontages(root,features,surfaces),s=built.storefronts.find(s=>s.kind==='soft-serve');root.updateMatrixWorld(true);
 const [x,z]=at(s,.35,-.29),ray=new THREE.Raycaster(new THREE.Vector3(x,s.floor+.125,z),new THREE.Vector3(0,-1,0),0,.13),hits=ray.intersectObject(root,true);
 assert.ok(hits.some(h=>Math.abs(h.point.y-s.floor-.12)<1e-5),'a plinth top supports the cone base');
 assert.ok(hits.some(h=>Math.abs(h.point.y-s.floor)<1e-5),'the plinth reaches the single real shop floor');
});

test('the exposed sides of the food cases have neither floating rails nor overlapping trim',()=>{
 const root=new THREE.Group(),built=buildKeihanFrontages(root,features,surfaces);
 root.updateMatrixWorld(true);
 for(const s of built.storefronts.filter(shop=>['soft-serve','senbei'].includes(shop.kind))){
  const edge=s.kind==='senbei'?.90+1.35/2:.94+1.4/2;
  const [x,z]=at(s,edge+.09,-.43);
  const inward=new THREE.Vector3(-s.t[0],0,-s.t[1]);
  for(const height of [.669,.689,.74,.77,1.16,1.18,1.205,1.224]){
   const ray=new THREE.Raycaster(new THREE.Vector3(x,s.floor+height,z),inward,0,.096);
   const hits=ray.intersectObject(root,true).filter(h=>Math.abs(h.distance-.09)<.001);
   assert.equal(hits.length,1,s.kind+' at '+height);
  }
 }
});

test('Kyozuan pull handles extend from their valves with cup clearance over the drip tray',()=>{
 const root=new THREE.Group(),built=buildKeihanFrontages(root,features,surfaces);
 const s=built.storefronts.find(store=>store.kind==='soft-serve');
 root.updateMatrixWorld(true);
 const inward=new THREE.Vector3(-s.n[0],0,-s.n[1]);
 for(const u of [s.width-.96,s.width-.74]){
  const [x,z]=at(s,u,-.705);
  function face(y){
   const [hit]=new THREE.Raycaster(new THREE.Vector3(x,s.floor+y,z),inward,0,.2).intersectObject(root,true);
   assert.ok(hit,'dispenser is backed');
   return hit.distance+.705;
  }
  const valve=face(1.27),grip=face(1.38),outlet=face(1.19);
  assert.ok(grip>.72&&grip<valve&&valve<outlet&&outlet<.81);
  for(let y=1.211;y<1.36;y+=.004)assert.ok(face(y)<.81,'the tap has no floating sections');
  assert.ok(face(1.09)>.87,'clear space for a cup');
  const [a,b]=at(s,u,-.808);
  const [tray]=new THREE.Raycaster(new THREE.Vector3(a,s.floor+1.15,b),new THREE.Vector3(0,-1,0),0,.18).intersectObject(root,true);
  assert.ok(tray&&Math.abs(tray.point.y-s.floor-.997)<.003);
 }
 assert.equal(built.drawBatches,10);
});

test('missing or changed registration withholds replacements without mutating scene or colliders',()=>{
 const variants=[
  {...features,buildings:features.buildings.filter(b=>b.id!==keihanFrontageIds[0])},
  {...features,buildings:features.buildings.map(b=>b.id===keihanFrontageIds[1]?{...b,tags:{...b.tags,name:'different owner'}}:b)},
  {...features,buildings:features.buildings.map(b=>b.id===keihanFrontageIds[0]?{...b,points:b.points.map(p=>[p[0]+20,p[1],p[2]])}:b)}
 ];
 for(const f of variants){const root=new THREE.Group(),colliders=[],result=buildKeihanFrontages(root,f,surfaces,{},colliders);assert.equal(result.built,false);assert.deepEqual(result.builtIds,[]);assert.equal(root.children.length,0);assert.equal(colliders.length,0);}
 for(const bad of [{}, {...surfaces,segments:[]}, {...surfaces,segments:surfaces.segments.map(s=>({...s,ya:NaN,yb:NaN}))}]){const root=new THREE.Group(),colliders=[],result=buildKeihanFrontages(root,features,bad,{},colliders);assert.equal(result.built,false);assert.equal(root.children.length,0);assert.equal(colliders.length,0);}
});


test('fabric canopies slope toward the street and preserve head clearance in one static batch',()=>{
 const root=new THREE.Group(),built=buildKeihanFrontages(root,features,surfaces);root.updateMatrixWorld(true);
 const fabric=built.group.children.filter(m=>m.material.vertexColors&&m.material.color.getHex()===0xffffff);
 assert.equal(fabric.length,1);
 for(const s of built.storefronts.filter(s=>s.kind!=='senbei')){
  const u=s.kind.endsWith('-row')?s.width/6:s.width/2;
  const height=v=>{const [x,z]=at(s,u,v);const hits=new THREE.Raycaster(new THREE.Vector3(x,s.floor+3.4,z),new THREE.Vector3(0,-1,0),0,1.1).intersectObject(fabric[0]);assert.ok(hits.length,`${s.kind}: cloth at ${v}`);return hits[0].point.y-s.floor;};
  const back=height(.02),front=height(s.kind.endsWith('-row')?.40:.60);
  assert.ok(back-front>.10,`${s.kind}: visibly sloped canopy`);assert.ok(front>2.60,`${s.kind}: head clearance`);
 }
 assert.equal(built.collidersAdded,54);
});

test('two extra anonymous counters add four registered light emitters without adding scene lights',()=>{
 const built=buildKeihanFrontages(new THREE.Group(),features,surfaces);
 assert.equal(built.openServiceBays,4);assert.equal(built.lightPositions.length,4);
 for(const p of built.lightPositions){assert.ok(p.every(Number.isFinite));assert.ok(built.storefronts.some(s=>Math.hypot(p[0]-s.center[0],p[2]-s.center[1])<12&&Math.abs(p[1]-s.floor-2.35)<1e-6));}
});

test('Kyozuan product boards are visible beside the shop name and use distinct shared atlas cells',()=>{
 const root=new THREE.Group(),built=buildKeihanFrontages(root,features,surfaces),s=built.storefronts.find(s=>s.kind==='soft-serve');root.updateMatrixWorld(true);
 assert.deepEqual(built.productDetails.categories,['tofu-soft-serve','matcha-tofu-soft-serve']);
 assert.equal(built.productDetails.source,'https://inari-kyoto.com/kyozuan');
 const labelMesh=built.group.children.find(m=>m.material.map&&m.material.color.getHex()===0xffffff&&!m.material.vertexColors);
 assert.ok(labelMesh);
 for(const [u,min,max]of [[s.width-.83,.50,.75],[.94,.75,1]]){
  const [x,z]=at(s,u,.10),hits=new THREE.Raycaster(new THREE.Vector3(x,s.floor+3.54,z),new THREE.Vector3(-s.n[0],0,-s.n[1]),0,1.6).intersectObject(root,true);
  assert.ok(hits[0]?.object===labelMesh,'category board must face the street without shelf occlusion: '+hits[0]?.distance);
  assert.ok(hits[0].uv.x>min&&hits[0].uv.x<max,'board selects its own product cell');
 }
 const uv=labelMesh.geometry.attributes.uv;
 assert.ok([...uv.array].every(Number.isFinite));
 assert.equal(built.drawBatches,10,'category boards reuse the name atlas material');
});


test('Hogyokudo has the rigid lower eave shown in the association photograph',()=>{
 const root=new THREE.Group(),built=buildKeihanFrontages(root,features,surfaces),s=built.storefronts.find(s=>s.kind==='senbei');root.updateMatrixWorld(true);
 const [x,z]=at(s,s.width/2,.60),ray=new THREE.Raycaster(new THREE.Vector3(x,s.floor+3.1,z),new THREE.Vector3(0,-1,0),0,.5);
 const hit=ray.intersectObject(root,true)[0];assert.ok(hit,'the projected eave covers the front');
 assert.equal(hit.object.material.color.getHexString(),'272e2b','Hogyokudo has dark rigid roofing here, not fabric');
 assert.ok(hit.point.y-s.floor>2.6,'the eave remains above walking height');
});

test('storefront wood and plaster use shared architectural surfaces with metre-scale UVs',()=>{
 const timber={map:new THREE.Texture(),bumpMap:new THREE.Texture(),roughnessMap:new THREE.Texture()};
 const plaster={map:new THREE.Texture(),bumpMap:new THREE.Texture(),roughnessMap:new THREE.Texture()};
 const materials={};Object.defineProperty(materials,'architecturalSurfaceLibrary',{value:{getMaps:kind=>({timber,plaster})[kind]}});
 const built=buildKeihanFrontages(new THREE.Group(),features,surfaces,materials);
 const wood=built.group.children.find(mesh=>mesh.material.map===timber.map);
 const wall=built.group.children.find(mesh=>mesh.material.bumpMap===plaster.bumpMap);
 assert.ok(wood&&wall,'shared library can be non-enumerable');
 assert.equal(wood.material.bumpMap,timber.bumpMap);assert.equal(wood.material.roughnessMap,timber.roughnessMap);
 assert.equal(wall.material.roughnessMap,plaster.roughnessMap);assert.equal(built.drawBatches,10);
 const p=wood.geometry.attributes.position,uv=wood.geometry.attributes.uv;let metric=false;
 for(let i=0;i<p.count;i+=3)for(let a=0;a<3;a++)for(let b=a+1;b<3;b++){
  const j=i+a,k=i+b,dy=p.getY(j)-p.getY(k);
  if(Math.abs(dy)>.2&&Math.abs(p.getX(j)-p.getX(k))<1e-4&&Math.abs(p.getZ(j)-p.getZ(k))<1e-4&&Math.abs(Math.abs(uv.getY(j)-uv.getY(k))-Math.abs(dy))<1e-3)metric=true;
 }
 assert.ok(metric,'vertical timber uses one UV unit per metre');
});


test('Hogyokudo wooden recess is on the photographed right-hand side',()=>{
 const root=new THREE.Group(),built=buildKeihanFrontages(root,features,surfaces),s=built.storefronts.find(s=>s.kind==='senbei');root.updateMatrixWorld(true);
 const point=(u,v)=>{const [x,z]=at(s,u,v);return new THREE.Vector3(x,s.floor+1.85,z);};
 const camera=new THREE.PerspectiveCamera(55,1,.1,100);camera.position.copy(point(s.width/2,5));camera.lookAt(point(s.width/2,0));camera.updateMatrixWorld(true);
 assert.ok(point(s.width*.20,0).project(camera).x>0,'low u is screen-right from the public street');
 const hit=u=>new THREE.Raycaster(point(s.width*u,-1.30),new THREE.Vector3(-s.n[0],0,-s.n[1]),0,.3).intersectObject(root,true)[0];
 assert.equal(hit(.20)?.object.material.color.getHexString(),'70503a','the right-hand half has the wooden panel');
 assert.equal(hit(.80)?.object.material.color.getHexString(),'272e2b','the left-hand recess remains dark');
});

test('the two showcases keep their actual products inside the glass, with baked colour and a pierced doughnut',async()=>{
 const {stockFoodCase}=await import('./keihan-case-stock.mjs');
 const stock=(kind,slot)=>{
  const solids=[],placed=[],palette={food:new THREE.MeshStandardMaterial({vertexColors:true})};
  stockFoodCase(kind,.90,1.35,slot,{palette,fb:(...args)=>solids.push(args),
   shaped:(g,x,y,v,m)=>{assert.equal(m,palette.food);assert.ok(v<=-.30&&y>=.79&&y<1.16);placed.push(g);}});
  return {solids,placed};
 };
 const senbei=stock('senbei',0),soy=stock('soft-serve',0);
 assert.ok(senbei.placed.some(g=>g.type==='LatheGeometry'&&g.attributes.color),'bell-shaped fortune wafer');
 const fox=senbei.placed.find(g=>g.type==='BufferGeometry'&&g.attributes.color);
 assert.ok(fox);fox.computeBoundingBox();assert.ok(fox.boundingBox.max.y>.125);
 const mesh=new THREE.Mesh(fox,new THREE.MeshBasicMaterial());
 assert.ok(new THREE.Raycaster(new THREE.Vector3(0,.06,-.2),new THREE.Vector3(0,0,1)).intersectObject(mesh).length,'wafer faces through the glass');
 const ring=soy.placed.find(g=>g.type==='TorusGeometry');
 assert.ok(ring?.attributes.color);assert.ok(new Set(ring.attributes.color.array).size>20);
 const shape=new THREE.Mesh(ring,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})),normal=new THREE.Vector3(0,0,1).applyAxisAngle(new THREE.Vector3(1,0,0),-.55);
 assert.equal(new THREE.Raycaster(normal.clone(),normal.negate()).intersectObject(shape).length,0,'the central hole is open');
 assert.ok(soy.placed.some(g=>g.type==='CylinderGeometry'&&g.parameters.radiusTop>.05),'lidded soy pudding');
});

test('Hogyokudo carries closed gift packs and open cases on opposite counters with their own print',async()=>{
 const {menuPrintU,stockGiftBoxes}=await import('./keihan-case-stock.mjs');
 const palette={labels:{},food:{}},sides=[[],[]];
 for(const [index,side] of sides.entries()){
  stockGiftBoxes(index,.90,1.35,{palette,fb(){},shaped:(g,x,y,v,mat)=>{
   assert.ok(y>=1.23&&v<-.35&&v>-.68);
   if(mat===palette.labels){
    const uv=g.attributes.uv;
    for(let j=0;j<uv.count;j++)assert.ok(uv.getX(j)>menuPrintU(7,1)&&uv.getY(j)<.18);
   }
   side.push(g);
  }});
 }
 assert.equal(sides[1].filter(g=>g.type==='TubeGeometry').length,3);
 const wares=sides[0].filter(g=>g.type==='BufferGeometry'&&g.hasAttribute('color'));
 assert.equal(wares.length,4);
 assert.equal(sides[0].filter(g=>g.type==='LatheGeometry').length,2);
 for(const g of wares){
  const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial());
  assert.ok(new THREE.Raycaster(new THREE.Vector3(0,.20,.05),new THREE.Vector3(0,-1,0)).intersectObject(mesh).length);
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
