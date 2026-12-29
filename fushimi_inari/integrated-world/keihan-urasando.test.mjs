import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {buildShopStock,collectShopStock} from './shop-stock.mjs';
import {printBounds} from './keihan-merchant-print.mjs';
import {entranceNeighborhoodLayout} from './entrance-neighborhood-layout.mjs';
import {buildKeihanUrasando,keihanUrasandoLayout,URASANDO_TORII_SOURCES,videoOpenBays} from './keihan-urasando.mjs';
const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url))),terrain=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url))),surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const make=()=>{const root=new THREE.Group(),colliders=[],result=buildKeihanUrasando(root,features,surfaces,{},colliders),world=new SpatialCollisionWorld();for(const c of colliders)c.type==='box'?world.addBox(...c.args):world.addCylinder(...c.args);root.updateMatrixWorld(true);return {root,colliders,result,world};};

test('video-era display bays replace visible shutters without changing established collision ownership',()=>{
 const {root,result:r,colliders}=make(),layout=keihanUrasandoLayout(features,surfaces);
 assert.equal(createHash('sha256').update(JSON.stringify(colliders)).digest('hex'),'e26a2fe7ebc43157490218ac740f569e2b39caafbd766007375b5c601046cf31');
 for(const s of layout.frontages.filter(s=>s.kind==='shutter-row'||s.kind==='entry-south')){
  const bays=Math.max(2,Math.round(s.width/2.7)),bw=s.width/bays;
  for(let i=0;i<bays;i++){
   const [x,z]=s.at((i+.5)*bw,1),height=s.kind==='entry-south'?.5:1.4;
   const hit=new THREE.Raycaster(new THREE.Vector3(x,s.floor+height,z),new THREE.Vector3(-s.n[0],0,-s.n[1]),0,2).intersectObject(root,true)[0];assert.ok(hit);
   if(videoOpenBays[s.id]?.includes(i))assert.ok(hit.distance>1.7,'display must reach dark back, not a shutter/fence');
   else if(s.kind==='shutter-row')assert.ok(hit.distance<1.1,'unselected shutter stays closed');
  }
 }
 assert.ok(r.videoFacades.length>=5);assert.ok(r.videoFacades.every(s=>s.source.includes('inferred')));
 assert.equal(r.drawBatches,8);assert.ok(r.triangles-17634<5000,'added facade geometry budget');
});

test('sloped awnings descend toward the street and meet their front valance',()=>{
 const {root,result:r}=make(),cloth=root.getObjectByName('Urasando cloth'),layout=keihanUrasandoLayout(features,surfaces);
 for(const record of r.videoFacades){
  const s=layout.frontages.find(s=>s.id===record.id),sample=v=>{
   const [x,z]=s.at(s.width/2,v),hit=new THREE.Raycaster(new THREE.Vector3(x,s.floor+3.2,z),new THREE.Vector3(0,-1,0),0,.5).intersectObject(cloth)[0];assert.ok(hit);return hit.point.y-s.floor;
  };
  const rear=sample(-.16),front=sample(.64);
  assert.ok(rear-front>.18&&rear-front<.24,'roof must slope down toward outward-positive frontage axis');
  assert.ok(Math.abs(front-(2.79+.14/2))<.03,'front canopy seats against existing valance top');
 }
});

test('Urasando owns registered street rows through the stone torii, preserving specialized shrine owners',()=>{
 const {result:r}=make(),old=entranceNeighborhoodLayout(features);assert.equal(r.built,true);assert.equal(r.builtIds.length,14);assert.ok(r.builtIds.every(id=>old.records.some(b=>b.id===id)));assert.ok(!r.builtIds.includes('way/223276575'));assert.ok(!r.builtIds.includes('way/260121332'));assert.ok(!r.builtIds.includes('way/305213644'));assert.ok(!r.builtIds.includes('way/305214372'));
 for(const s of r.frontages)assert.deepEqual(s.points,features.buildings.find(b=>b.id===s.id).points.slice(0,-1));assert.deepEqual(r.frontages.filter(s=>s.name).map(s=>s.name),['Sando Chaya']);
});
test('corridor centre and player shoulder offsets stay clear in both directions through both torii',()=>{
 const {world}=make();let count=0;for(const s of surfaces.segments.filter(s=>['way/297888106','way/105449676'].includes(s.id))){const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],length=Math.hypot(dx,dz),steps=Math.ceil(length/.06);for(const offset of [-.5,-.25,0,.25,.5])for(let i=0;i<=steps;i++){const x=s.a[0]+dx*i/steps-dz/length*offset,z=s.a[2]+dz*i/steps+dx/length*offset,y=s.ya+(s.yb-s.ya)*i/steps,c=world.resolvePlayer(x,y+1.7,z);assert.ok(Math.hypot(c.x-x,c.z-z)<1e-7,'public route narrowed '+[x,z]);count++;}}assert.ok(count>10000);
});
test('Sando public recess has a real floor while closed shutter interiors remain unowned',()=>{
 const {root,result:r}=make(),layout=keihanUrasandoLayout(features,surfaces),tea=layout.frontages.find(s=>s.kind==='sando-chaya');for(const [u,v]of [[tea.width*.45,-.30],[tea.width*.42,-1.20]]){const [x,z]=tea.at(u,v),y=r.surfaceHeight(x,z);assert.ok(Number.isFinite(y));const hits=new THREE.Raycaster(new THREE.Vector3(x,y+.02,z),new THREE.Vector3(0,-1,0),0,.04).intersectObject(root,true);assert.ok(hits.some(h=>Math.abs(h.point.y-y)<1e-5));}
 for(const s of layout.frontages.filter(s=>s.kind==='shutter-row')){const [x,z]=s.at(s.width/2,-.3);assert.equal(r.surfaceHeight(x,z),null);}assert.equal(r.surfaceHeight(0,0),null);
});
test('mapped torii are emitted once, keep their exact axes, and have physical posts',()=>{
 const {result:r,world}=make();assert.equal(r.torii.length,2);assert.equal(r.torii.filter(t=>t.duplicateNode).length,1);for(let i=0;i<2;i++){assert.deepEqual(r.torii[i].a,URASANDO_TORII_SOURCES[i].a);assert.deepEqual(r.torii[i].b,URASANDO_TORII_SOURCES[i].b);for(const p of [r.torii[i].a,r.torii[i].b]){const c=world.resolvePlayer(p[0]+.01,r.torii[i].base+1.7,p[1]);assert.ok(Math.hypot(c.x-p[0]-.01,c.z-p[1])>.3);}}
});
test('rows stay within a fixed static budget and do not add seasonal festival decorations',()=>{
 const {root,result:r}=make();assert.equal(r.drawBatches,8);assert.ok(r.triangles<20000);assert.ok(r.collidersAdded<200);let lights=0;root.traverse(o=>{if(o.isLight)lights++;if(o.isMesh)for(const n of o.geometry.attributes.position.array)assert.ok(Number.isFinite(n));});assert.equal(lights,0);assert.equal(root.getObjectByName('festival lantern strings'),undefined);
});
test('missing source fails closed and repeated calls do not duplicate shells or colliders',()=>{
 const {root,result:r,colliders}=make();assert.equal(buildKeihanUrasando(root,features,surfaces,{},colliders).group,r.group);assert.equal(root.children.length,1);assert.equal(colliders.length,r.collidersAdded);const empty=new THREE.Group(),bad=buildKeihanUrasando(empty,{...features,buildings:features.buildings.filter(b=>b.id!=='way/295577541')},surfaces);assert.equal(bad.built,false);assert.deepEqual(bad.builtIds,[]);assert.equal(empty.children.length,0);assert.equal(keihanUrasandoLayout(features,{height:()=>2}),null);
 const moved={...features,buildings:features.buildings.map(b=>b.id==='way/295577541'?{...b,points:b.points.map(p=>[p[0]+5,p[1],p[2]])}:b)};assert.equal(keihanUrasandoLayout(moved,surfaces),null,'changed photographic frontage registration must be reviewed');
});

test('both mapped Urasando routes leave paving joints to the textured path owner',()=>{
 const {root}=make(),dark=root.getObjectByName('Urasando dark').geometry.attributes.position;
 for(const id of ['way/297888106','way/105449676']){
  const segments=surfaces.segments.filter(s=>s.id===id);assert.ok(segments.length);
  let overlayTriangles=0;
  for(let i=0;i<dark.count;i+=3){
   const vertices=[0,1,2].map(j=>[dark.getX(i+j),dark.getY(i+j),dark.getZ(i+j)]);
   if(segments.some(s=>{
    const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],length=Math.hypot(dx,dz);
    return vertices.every(([x,y,z])=>{const t=((x-s.a[0])*dx+(z-s.a[2])*dz)/(length*length),v=((z-s.a[2])*dx-(x-s.a[0])*dz)/length;
     return t>=-1e-5&&t<=1+1e-5&&Math.abs(v)<s.width/2&&Math.abs(y-(s.ya+(s.yb-s.ya)*t+.003))<1e-4;
    });
   }))overlayTriangles++;
  }
  assert.equal(overlayTriangles,0,id+' must not have a second geometric joint grid above its paving');
 }
});

test('the coping is continuous over both gates and turns upward at either tip',()=>{
 const {root,result}=make();
 for(const {a,b,center,span,base,height}of result.torii){
  const dx=(b[0]-a[0])/span,dz=(b[1]-a[1])/span;
  const top=u=>{
   const x=center[0]+dx*u,z=center[1]+dz*u;
   const hit=new THREE.Raycaster(new THREE.Vector3(x,base+height+.15,z),new THREE.Vector3(0,-1,0),0,.35).intersectObject(root,true)[0];
   assert.ok(hit,'no sky gap in the cap');
   return hit.point.y;
  };
  for(const side of [-1,1]){
   let y=top(0);
   for(let i=1;i<=12;i++){
    const next=top((i-.04)*side*(span*.5+.61)/12);
    assert.ok(next>=y,'smooth rise from the centre');
    y=next;
   }
   assert.ok(y-top(0)>.10);
  }
 }
});

test('both entry lanterns have openings through the stone and a solid frame',()=>{
 const {root,colliders,result}=make();
 const {a,b,span}=result.torii[0],dx=(b[0]-a[0])/span,dz=(b[1]-a[1])/span;
 const lamps=colliders.filter(c=>c.args.at(-1)==='urasando_entry_stone_lantern');
 assert.equal(lamps.length,2);
 for(const {args:[x,z,,base]}of lamps){
  for(const [nx,nz]of [[dx,dz],[-dz,dx],[-dx,-dz],[dz,-dx]]){
   const ray=new THREE.Raycaster(new THREE.Vector3(x+nx*.36,base+1.52,z+nz*.36),new THREE.Vector3(-nx,0,-nz),0,.72);
   assert.equal(ray.intersectObject(root,true).length,0);
   ray.ray.origin.y+=.145;
   const hit=ray.intersectObject(root,true)[0];assert.ok(hit&&hit.distance<.23);
   // An oblique view through the near opening must see the inner stone
   // surface at the far corner, not just the bevel of a floating ring.
   ray.ray.origin.set(x+nx*.36-nz*.09,base+1.57,z+nz*.36+nx*.09);
   ray.ray.direction.set(-nx+nz*.41,0,-nz-nx*.41).normalize();
   const inside=ray.intersectObject(root,true)[0];
   assert.ok(inside&&inside.distance>.49&&inside.distance<.53);
  }
 }
});

test('the assembled street keeps all stock and the mochi signs clear of the fabric',()=>{
 collectShopStock();
 const {root,result}=make(),stock=buildShopStock(root);
 assert.ok(stock.count>=168);
 assert.equal(result.drawBatches+stock.group.children.length,10);
 // Existing whole-corridor budget with modelled gifts and filled shelving.
 assert.ok(result.triangles+stock.triangles<=94269);
 const s=keihanUrasandoLayout(features,surfaces).frontages.find(s=>s.id==='way/305214369');
 const bw=s.width/4,[u,v,r,t]=printBounds('mochiSide');
 for(let i=0;i<2;i++){
  const [x,z]=s.at(bw*(i+.5)-(bw-.17)*.32,1);
  const ray=new THREE.Raycaster(new THREE.Vector3(x,0,z),new THREE.Vector3(-s.n[0],0,-s.n[1]),0,1.5);
  for(const y of [1.32,1.73,2.09]){
   ray.ray.origin.y=s.floor+y;
   const hit=ray.intersectObject(root,true)[0];
   assert.ok(hit?.uv&&hit.uv.x>u&&hit.uv.x<r&&hit.uv.y>v&&hit.uv.y<t);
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
