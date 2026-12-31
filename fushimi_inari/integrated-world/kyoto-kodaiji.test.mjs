import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {drawKodaiji} from './kyoto-kodaiji.mjs';
import {kodaijiPlan,kodaijiLevel,kodaijiTerrain,replacesKodaijiShell,kodaijiRoute,kodaijiGarden,
 kodaijiLoop,kodaijiExit,terrace,pondY,veranda,hojoView,kodaijiStop} from './kyoto-kodaiji-access.mjs';
import {districtGround,districtPaving} from './kyoto-district-ground.mjs';
import {higashiyamaGrid as grid,sectorAt} from './kyoto-sector-stream.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {createWaterAppearance} from './webgpu-water-appearance.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../geography/kyoto/higashiyama/'+name+'.json',import.meta.url)));
const source=load('survey'),cells=['1-5','1-6','2-5','2-6'].flatMap(key=>load('bldg-'+key));
const plan=kodaijiPlan(source),terrain=kodaijiTerrain(source.terrain);
const trips=[kodaijiRoute,kodaijiGarden,kodaijiLoop,kodaijiExit].map(f=>f(source.paths));
const extra=[179116816,747033986,542345551,664761373,766479625,664762767,666214507,664761378,
 764868778,666214511].map(id=>source.paths.find(t=>t.id==='way/'+id).points.map(([x,,z])=>[x,z]));
const near=(a,b,eps)=>assert.ok(Math.abs(a-b)<eps,a+' differs from '+b);

function temple(t){
 const surface=districtGround(source,grid,{terrain,level:kodaijiLevel});
 const root=new THREE.Group(),cover=[],walls=[],material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const lake=createWaterAppearance({kind:'lake'});
 function block(x,z,w,d){
  walls.push({p:[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]});
 }
 const app=drawKodaiji(root,surface,{material},block,cover,source,lake);
 const retain=cells.filter(({x,z})=>!replacesKodaijiShell(x,z));
 const clear=surface.addWalls([...walls,...filterSectorBuildings(retain,surface.paths)]);
 function visit(x,z){
  let n=0;
  do{app.update({position:{x,z}},0,{season:'spring'});assert.ok(++n<23);}while(app.remaining);
  const visible=[];
  root.updateMatrixWorld(true);root.traverseVisible(o=>{if(o.isMesh)visible.push(o);});
  return visible;
 }
 t.after(()=>{clear();app.dispose();lake.dispose();material.dispose();});
 return {surface,root,visit,app,cover,material,removed:cells.length-retain.length};
}

test('two basins, public veranda and Ryōzen Kannon align with the surveyed plots',t=>{
 const {surface:s,visit,cover,removed}=temple(t);
 assert.equal(removed,41);assert.equal(cover.length,7);
 assert.equal(plan.plots.size,40);assert.equal(kodaijiPlan(source),plan);
 assert.equal(kodaijiTerrain(source.terrain),terrain);
 for(const pt of [[809,-3754],[833,-3750],[822.7,-3765.1],[866.4,-3761],[784,-3743],[774,-3727],[852,-3647]]){
  assert.equal(s.contains(...pt),false,pt.join(','));
 }
 near(s.height(...hojoView),veranda,.001);
 near(s.height(...kodaijiStop),terrace,.001);
 const water=visit(...kodaijiStop).find(m=>m.name.includes('Engetsu'));
 const {position:pos,normal}=water.geometry.attributes;
 for(let i=0;i<pos.count;i++){
  near(pos.getY(i),pondY,.0001);assert.ok(normal.getY(i)>.996);
  assert.ok(pondY>s.ground(pos.getX(i),pos.getZ(i))+.475);
 }
 const statue=visit(769.896,-3659.417).find(m=>m.name.includes('Kannon'));
 statue.geometry.computeBoundingBox();near(statue.geometry.boundingBox.max.y,80.84+24,.001);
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
    const p=a+sign*.419*(v-z)/d,q=b-sign*.419*(u-x)/d;
    assert.ok(s.contains(p,q),'narrow path '+p+','+q);
    near(s.height(p,q),y,.15);
   }
   if(last!==undefined)near(y,last,.068);
   last=y;
  }
 }
 return length;
}
test('Nene-no-michi, the garden circuit and the return via the memorial connect in both directions',t=>{
 const {surface:s}=temple(t);
 const [approach,garden,loop,exit]=trips;
 assert.deepEqual(approach[0],[654.461,-3576.038]);assert.deepEqual(approach.at(-1),kodaijiStop);
 assert.deepEqual(garden[0],kodaijiStop);assert.deepEqual(garden.at(-1),kodaijiStop);
 assert.deepEqual(loop[0],approach[0]);assert.deepEqual(loop.at(-1),loop[0]);
 assert.deepEqual(exit[0],kodaijiStop);assert.deepEqual(exit.at(-1),loop[0]);
 for(const line of [...trips,...extra])near(walk(s,line),walk(s,line.slice().reverse()),.0001);
 near(walk(s,approach),456.409,.002);near(walk(s,garden),654.039,.002);
 near(walk(s,loop),1174.226,.002);near(walk(s,exit),717.817,.002);
});

test('verandas, covered entries and garden paths have support, with head and shoulder clearance',t=>{
 const {surface:s,visit,material}=temple(t),streets=new Map();
 const down=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,.86),side=new THREE.Raycaster();
 t.after(()=>{for(const mesh of streets.values())mesh.geometry.dispose();});
 for(const line of [trips[2],...extra])for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],len=Math.hypot(u-x,v-z),n=Math.ceil(len/.51);
  const list=visit((x+u)/2,(z+v)/2);
  const floor=list.filter(m=>/courts and paths|Daidokoro|Hōjō|Shiguretei|Kaisandō/.test(m.name));
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=s.height(a,b),k=sectorAt(a,b,grid);
   if(!streets.has(k))streets.set(k,districtPaving(grid,k,s.cells[k],s.ground,material));
   down.ray.origin.set(a,y+.413,b);
   const hit=down.intersectObjects(floor,false)[0]??down.intersectObject(streets.get(k),false)[0];
   assert.ok(hit,'no support '+a+','+b);near(hit.point.y,y,.155);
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
 const {root,visit,app}=temple(t),camera={position:{x:782.581,z:-3735.897}};
 assert.equal(root.children[0].children.length,0);
 app.update(camera);assert.equal(root.children[0].children.length,1);
 const list=visit(camera.position.x,camera.position.z);
 const maple=list.find(m=>m.name.includes('Hashin-tei weeping')&&!m.geometry.attributes.honganjiLight);
 const {color}=maple.geometry.attributes,v=color.version,spring=color.array.slice();
 app.setLight(1);app.update(camera,1,{season:'autumn'});
 assert.equal(color.version,v+1);assert.ok(color.array.some((n,i)=>n!==spring[i]));
 app.update(camera,2,{season:'autumn',reducedMotion:true});assert.equal(color.version,v+1);
 app.setLight(0);
 for(const pt of trips[2]){
  const visible=visit(...pt);
  assert.ok(visible.length<=20);
  assert.ok(visible.reduce((sum,m)=>sum+m.geometry.index.count/3,0)<40000);
 }
 let bytes=0;
 root.traverse(o=>{
  if(!o.isMesh)return;
  for(const attr of Object.values(o.geometry.attributes)){
   assert.ok(attr.array.every(Number.isFinite));bytes+=attr.array.byteLength;
  }
  bytes+=o.geometry.index.array.byteLength;
 });
 assert.ok(bytes<7900000);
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
