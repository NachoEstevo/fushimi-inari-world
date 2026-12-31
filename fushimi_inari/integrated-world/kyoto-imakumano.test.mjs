import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {centralSurface,centralPaving} from './kyoto-central-ground.mjs';
import {useShell} from './kyoto-central-world.mjs';
import {buildNorthGround} from './kyoto-north-ground.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {sectorAt,centralGrid} from './kyoto-sector-stream.mjs';
import {drawImakumano} from './kyoto-imakumano.mjs';
import {westDeck,railLevel,northEdge,southEdge,railCrossing} from './kyoto-imakumano-cut.mjs';
import {imakumanoRoute,prayer,rearWay,westWay,replacesImakumanoShell} from './kyoto-imakumano-access.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../geography/kyoto/'+id+'.json',import.meta.url)));
const north=read('north'),source=read('central/survey');
const parcels=['bldg-3-1','bldg-2-1'].flatMap(read);
const central=['5-3','6-3','6-2','7-2'].flatMap(k=>read('central/bldg-'+k));
const route=imakumanoRoute(source.paths);
const xy=(survey,id)=>survey.paths.find(t=>t.id==='way/'+id).points.map(([x,,z])=>[x,z]);
const way=id=>xy(source,id),path=id=>xy(north,id);
const close=(a,b,d)=>assert.ok(Math.abs(a-b)<d,a+' differs from '+b);
const loop=[prayer,...rearWay,...westWay.slice(2)];
const foot=[...way(585334314).slice(0,6),...way(551659979).slice(1),way(285033498)[1],...westDeck,
 ...path(543717426).slice(1),...path(561034573).slice(1),...path(551659962).slice(1)];

async function site(t){
 const root=new THREE.Group(),material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const surface=centralSurface(source),walls=[],cover=[];
 const terrain=await buildNorthGround({source:north,ground:(x,z)=>heightAt(north.terrain,x,z),aggregate:null,yieldFrame:()=>{}});
 function block(x,z,w,d){
  walls.push({p:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]});
 }
 const app=drawImakumano(root,surface,{material},block,cover,source);
 const purge=surface.addWalls(walls.concat(filterSectorBuildings(central.filter(useShell),surface.paths)));
 const keep=parcels.filter(b=>!replacesImakumanoShell(b.x,b.z));
 const remove=terrain.addWalls(filterSectorBuildings(keep,north.paths));
 const supports=(x,z)=>z< -2062?surface.contains(x,z):terrain.contains(x,z);
 const height=(x,z)=>z< -2062?surface.height(x,z):heightAt(north.terrain,x,z)+.09;
 function visible(){
  const meshes=[];root.traverseVisible(o=>{if(o.isMesh)meshes.push(o);});return meshes;
 }
 function visit([x,z]=prayer,options={reducedMotion:true}){
  let i=0;
  do{
   assert.ok(++i<=11);
   app.update({position:{x,z}},0,options);
  }while(app.remaining);
  root.updateMatrixWorld();
  return visible();
 }
 t.after(()=>{purge();remove();app.dispose();terrain.dispose();material.dispose();});
 return {root,material,supports,height,cover,app,surface,terrain,visit,visible};
}

test('three shrine shells only, preserving the neighbourhood and surveyed landings',()=>{
 const replaced=parcels.filter(b=>replacesImakumanoShell(b.x,b.z));
 assert.equal(replaced.length,3);
 for(const {x,z,u} of replaced){
  assert.equal(u,'422');assert.equal(replacesImakumanoShell(x+.001,z),false);
 }
 const deck=[...way(285033500),...path(285033500).slice(1)];
 assert.deepEqual(deck.filter(([,z])=>z!==-2062),westDeck);
 for(const [x,z] of [...deck,...route.slice(-11),...loop])if(z>=-2070){
  close(heightAt(north.terrain,x,z),heightAt(source.terrain,x,z),.00001);
 }
});

function walk(world,line){
 let l=0,last;
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],dist=Math.hypot(u-x,v-z),n=Math.ceil(dist/.101);
  l+=dist;
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=world.height(a,b);
   assert.ok(world.supports(a,b),'blocked at '+a+','+b);
   if(last!==undefined)close(last,y,.069);
   last=y;
  }
 }
 return l;
}

test('walk both ways from Sanjūsangen-dō through the south gate, over the railway and round the grove',async t=>{
 const world=await site(t);
 assert.deepEqual(route[0],[-57,-2305.55]);assert.deepEqual(route.at(-1),prayer);
 close(world.height(...prayer),42.729,.001);
 for(const [line,d] of [[route,880.62],[loop,108.57],[foot,204.09],[westWay,34.72],[path(580084382),5.53]]){
  close(walk(world,line),d,.012);close(walk(world,line.slice().reverse()),d,.012);
 }
 for(const line of [way(285033501),way(585334324),path(580084485)])walk(world,line);
 for(const [x,z] of [[92.38,-1945.02],[108.64,-1938.11],[114.19,-1928.58],
  [36,-2065],[44,-2065],[118,-2074],[145,-2075]]){
  assert.equal(world.supports(x,z),false,x+','+z);
 }
});

test('the DEM is actually open above the track bed across the two survey boundaries',async t=>{
 const {surface,terrain}=await site(t);
 const meshes=[terrain.terrain,terrain.paths];
 for(const x of [-75,108]){
  const k=sectorAt(x,-2070,centralGrid);
  const street=centralPaving(k,surface.cells[k],surface.ground,terrain.terrain.material,surface.underground);
  meshes.push(street);t.after(()=>street.geometry.dispose());
 }
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,18);
 for(const x of [-92,-21,3,22,41,59,77,111,122,132,141,165,193,289,315]){
  for(let z=northEdge(x)+1;z<southEdge(x)-1;z+=1.03){
   const y=surface.ground(x,z);
   ray.ray.origin.set(x,y+1,z);
   const hit=ray.intersectObjects(meshes,false)[0];
   assert.ok(hit);close(hit.point.y,railLevel(x)-.097,.05);
   if(railCrossing(x,z))assert.ok(y-railLevel(x)>6.01);
  }
 }
});

test('both decks, shrine gates and grove walk have rendered support and unobstructed headroom',async t=>{
 const {visit,height}=await site(t);
 const ray=new THREE.Raycaster(),support=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,.59);
 for(const line of [route.slice(-3),loop,path(580084382),westWay.slice(1),route.slice(-13,-10),
  way(285033501),way(585334324),westDeck]){
  const meshes=visit(line[0]),floor=meshes.filter(m=>/precinct|Bridge|footbridge/.test(m.name));
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z),n=Math.ceil(d/.48);
   for(let j=0;j<=n;j++){
    const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=height(a,b);
    support.ray.origin.set(a,y+.29,b);
    const hit=support.intersectObjects(floor,false)[0];
    assert.ok(hit,'no support at '+a+','+b);close(hit.point.y,y,.052);
   }
   for(const h of [.17,1.7,1.97])for(const r of [-.21,.21]){
    ray.ray.origin.set(x+r*(v-z)/d,height(x,z)+h,z-r*(u-x)/d);
    ray.ray.direction.set(u-x,height(u,v)-height(x,z),v-z);
    ray.far=ray.ray.direction.length();ray.ray.direction.normalize();
    const hit=ray.intersectObjects(meshes,false)[0];
    assert.ok(!hit,hit?.object.name+' at '+hit?.point.toArray());
   }
  }
 }
});

test('the local follows the JR grade in one draw and respects motion preferences and disposal',async t=>{
 const {root,app,visit,visible,material}=await site(t);
 assert.equal(visible().length,0);
 const count=list=>list.reduce((n,m)=>n+m.geometry.index.count/3*(m.isInstancedMesh?m.count:1),0);
 const shrine=visit();assert.ok(count(shrine)<27000&&shrine.length<=7);
 const camera={position:{x:122.2,z:-2074}};
 app.setLight(1);
 const bridge=visit([122.2,-2074],{}),train=bridge.find(m=>m.isInstancedMesh),matrix=new THREE.Matrix4();
 assert.ok(train&&train.count===4);
 assert.ok(count(bridge)<17600);
 for(let i=0;i<108;i++)app.update(camera,i*.1,{});
 train.getMatrixAt(0,matrix);
 const [x,y]=new THREE.Vector3().setFromMatrixPosition(matrix).toArray();
 close(x,122.78,.012);close(y,railLevel(x)+.332,.0001);
 const copy=matrix.clone();app.update(camera,22,{blocked:true});train.getMatrixAt(0,matrix);
 assert.ok(copy.equals(matrix));app.update(camera,23,{reducedMotion:true});assert.equal(train.visible,false);
 for(const p of [[41,-2062],[92,-1990],[118,-1925.8],[93,-1963]]){
  const meshes=visit(p,{});
  assert.ok(meshes.length<=10&&count(meshes)<34500,count(meshes));
  for(const o of meshes)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
 }
 app.setLight(0);assert.equal(visit([-57,-2305.55]).length,0);
 let disposed=false;material.addEventListener('dispose',()=>{disposed=true;});
 app.dispose();assert.equal(app.remaining,0);assert.equal(root.children.length,0);assert.equal(disposed,false);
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
