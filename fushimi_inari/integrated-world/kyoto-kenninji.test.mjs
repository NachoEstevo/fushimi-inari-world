import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {drawKenninji} from './kyoto-kenninji.mjs';
import {kenninjiPlan,kenninjiLevel,replacesKenninjiShell,kenninjiRoute,kenninjiGarden,
 kenninjiLoop,deck,position,local} from './kyoto-kenninji-access.mjs';
import {districtGround,districtPaving} from './kyoto-district-ground.mjs';
import {gojoGrid as grid,sectorAt} from './kyoto-sector-stream.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {createWaterAppearance} from './webgpu-water-appearance.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../geography/kyoto/gojo/'+name+'.json',import.meta.url)));
const source=load('survey'),cells=['6-2','7-2','6-3','7-3'].flatMap(key=>load('bldg-'+key));
const plan=kenninjiPlan(source);
const trips=[kenninjiRoute,kenninjiGarden,kenninjiLoop].map(f=>f(source.paths));
const extra=[850063634,850127500,850042438,850063637,222910399,760892268,760892797,542781931,
 542781932,542781935,542781936,760893631,848918846,761025893,931975828].map(id=>
 source.paths.find(t=>t.id==='way/'+id).points.map(([x,,z])=>[x,z]));
const near=(a,b,eps)=>assert.ok(Math.abs(a-b)<eps,a+' differs from '+b);

function temple(t){
 const surface=districtGround(source,grid,{level:kenninjiLevel});
 const root=new THREE.Group(),cover=[],walls=[],material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const lake=createWaterAppearance({kind:'lake'});
 function block(x,z,w,d){
  walls.push({p:[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]});
 }
 const app=drawKenninji(root,surface,{material},block,cover,source,lake);
 const retain=cells.filter(({x,z})=>!replacesKenninjiShell(x,z));
 const clear=surface.addWalls([...walls,...filterSectorBuildings(retain,surface.paths)]);
 function visit(x,z){
  let n=0;
  do{app.update({position:{x,z}},0,{season:'spring'});assert.ok(++n<22);}while(app.remaining);
  const visible=[];
  root.updateMatrixWorld(true);root.traverseVisible(o=>{if(o.isMesh)visible.push(o);});
  return visible;
 }
 t.after(()=>{clear();app.dispose();lake.dispose();material.dispose();});
 return {surface,root,visit,app,cover,material,removed:cells.length-retain.length};
}

test('Kennin-ji retains neighbouring houses and the OSM orientation of the public halls',t=>{
 const {surface:s,visit,cover,removed}=temple(t);
 assert.equal(removed,16);assert.equal(cover.length,7);
 assert.equal(plan.plots.size,25);assert.equal(kenninjiPlan(source),plan);
 for(const id of [356056329,338084496,356056565,356056650]){
  const {u,v}=plan.plots.get(id),[x,z]=position(u,v);
  near(u,0,.401);near(local(x,z)[1],v,.001);
  assert.equal(s.contains(x,z),false);
 }
 for(const pt of [[20,-46],[16,-66],[-5,-17],[10,31],[12,144],[0,131],[0,76],[0,180]]){
  assert.equal(s.contains(...position(...pt)),false,pt.join(','));
 }
 for(const pt of [[20,-73.05],[12.88,-67.7],[20,-50.55],[-2,-24.77],[34.304,-25.63]]){
  const p=position(...pt);
  assert.ok(s.contains(...p));near(s.height(...p),deck,.001);
 }
 const pond=visit(...position(0,120)).find(m=>m.name.includes('Senpatsu'));
 const {position:pos,normal}=pond.geometry.attributes;
 for(let i=0;i<pos.count;i++){
  assert.ok(pos.getY(i)>s.ground(pos.getX(i),pos.getZ(i))+.111);
  assert.ok(normal.getY(i)>.996);
 }
});

function walk(s,line){
 let length=0,last;
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z),n=Math.ceil(d/.09);
  assert.ok(n>0);length+=d;
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=s.height(a,b);
   assert.ok(s.contains(a,b),'blocked '+a+','+b);
   if(j%5===0)for(const sign of [-1,1]){
    const p=a+sign*.517*(v-z)/d,q=b-sign*.517*(u-x)/d;
    assert.ok(s.contains(p,q),'narrow path '+p+','+q);
    near(s.height(p,q),y,.125);
   }
   if(last!==undefined)near(y,last,.068);
   last=y;
  }
 }
 return length;
}
test('from Hanamikoji the verandas, Hattō and two ponds connect in both directions',t=>{
 const {surface:s}=temple(t);
 const [gate,garden,loop]=trips;
 assert.deepEqual(gate[0],[169.859,-3755.419]);assert.deepEqual(gate.at(-1),[125.743,-3732.854]);
 for(const trail of [garden,loop]){
  assert.deepEqual(trail[0],gate[0]);assert.deepEqual(trail.at(-1),gate[0]);
 }
 for(const line of [...trips,...extra])near(walk(s,line),walk(s,line.slice().reverse()),.0001);
 near(walk(s,gate),62.74,.002);near(walk(s,garden),567.15,.002);near(walk(s,loop),978.053,.002);
});

test('verandas, covered entries and garden paths have support, with head and shoulder clearance',t=>{
 const {surface:s,visit,material}=temple(t),streets=new Map();
 const down=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,.86),side=new THREE.Raycaster();
 t.after(()=>{for(const mesh of streets.values())mesh.geometry.dispose();});
 for(const line of [trips[2],...extra])for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],len=Math.hypot(u-x,v-z),n=Math.ceil(len/.51);
  const list=visit((x+u)/2,(z+v)/2);
  const floor=list.filter(m=>/sand and granite|Zen verandas/.test(m.name));
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=s.height(a,b),k=sectorAt(a,b,grid);
   if(!streets.has(k))streets.set(k,districtPaving(grid,k,s.cells[k],s.ground,material));
   down.ray.origin.set(a,y+.413,b);
   const hit=down.intersectObjects(floor,false)[0]??down.intersectObject(streets.get(k),false)[0];
   assert.ok(hit,'no support '+a+','+b);near(hit.point.y,y,.091);
  }
  const k=Math.ceil(len/2.73),dx=(u-x)/k,dz=(v-z)/k;
  for(let j=0;j<k;j++){
   const a=x+dx*j,b=z+dz*j,y=s.height(a,b);
   side.ray.direction.set(dx,s.height(a+dx,b+dz)-y,dz);
   side.far=side.ray.direction.length();side.ray.direction.normalize();
   for(const h of [.301,1.791])for(const off of [-.23,.23]){
    side.ray.origin.set(a+off*(v-z)/len,y+h,b-off*(u-x)/len);
    const hit=side.intersectObjects(list,false)[0];
    assert.ok(!hit,hit?.object.name+' at '+hit?.point.toArray());
   }
  }
 }
});

test('the gate, seasonal maples and hall stream in stages and stay inside the site budget',t=>{
 const {root,visit,app}=temple(t),camera={position:{x:117.175,z:-3802.611}};
 assert.equal(root.children[0].children.length,0);
 app.update(camera);assert.equal(root.children[0].children.length,1);
 const list=visit(camera.position.x,camera.position.z);
 const maple=list.find(m=>m.name.includes('Zen trees')&&!m.geometry.attributes.honganjiLight);
 const {color}=maple.geometry.attributes,v=color.version,spring=color.array.slice();
 app.setLight(1);app.update(camera,1,{season:'autumn'});
 assert.equal(color.version,v+1);assert.ok(color.array.some((n,i)=>n!==spring[i]));
 app.update(camera,2,{season:'autumn',reducedMotion:true});assert.equal(color.version,v+1);
 app.setLight(0);
 for(const pt of trips[2]){
  const visible=visit(...pt);
  assert.ok(visible.length<=15);
  assert.ok(visible.reduce((sum,m)=>sum+m.geometry.index.count/3,0)<33000);
 }
 let bytes=0;
 root.traverse(o=>{
  if(!o.isMesh)return;
  for(const attr of Object.values(o.geometry.attributes)){
   assert.ok(attr.array.every(Number.isFinite));bytes+=attr.array.byteLength;
  }
  bytes+=o.geometry.index.array.byteLength;
 });
 assert.ok(bytes<6400000);
 assert.equal(visit(-210,-3400).length,0);
 app.dispose();assert.equal(root.children.length,0);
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
