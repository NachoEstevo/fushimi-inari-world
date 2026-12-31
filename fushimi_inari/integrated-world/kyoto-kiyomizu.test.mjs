import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {drawKiyomizu} from './kyoto-kiyomizu.mjs';
import {kiyomizuTerrain,kiyomizuLevel,replacesKiyomizuShell,stagePoint} from './kyoto-kiyomizu-access.mjs';
import {courses,stageHeight,kiyomizuStop,okunoinStop,otowaStop} from './kyoto-kiyomizu-route.mjs';
import {districtGround,districtPaving} from './kyoto-district-ground.mjs';
import {higashiyamaGrid as grid,sectorAt} from './kyoto-sector-stream.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../geography/kyoto/higashiyama/'+name+'.json',import.meta.url)));
const source=load('survey'),routes=courses(source.paths);
const cells=['2-3','2-4','3-3','3-4','2-2','3-2'].flatMap(k=>load('bldg-'+k));
const terrain=kiyomizuTerrain(source.terrain);
const walks=[routes.whole,routes.short,routes.spur,[[929,-3158.4],routes.up[0]],
 [okunoinStop,[1170,-3051.1]],[otowaStop,[1139,-3039]]];
const near=(u,v,eps)=>assert.ok(Math.abs(u-v)<eps,u+' differs from '+v);

function site(t){
 const root=new THREE.Group(),surface=districtGround(source,grid,{terrain,level:kiyomizuLevel,
  omitPlots:new Set(['way/339184169','way/340393741','way/573208504','way/573208498'])});
 const cover=[],walls=[],material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 function block(x,z,w,d){
  walls.push({p:[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]});
 }
 const app=drawKiyomizu(root,surface,{material},block,cover,source,material);
 const keep=cells.filter(({x,z})=>!replacesKiyomizuShell(x,z));
 const clear=surface.addWalls([...walls,...filterSectorBuildings(keep,surface.paths)]);
 function visit(x,z){
  let batches=0;
  do{
   app.update({position:{x,z}},0,{reducedMotion:true});
   assert.ok(++batches<24);
  }while(app.remaining);
  root.updateMatrixWorld(true);
  const visible=[];
  root.traverseVisible(o=>{if(o.isMesh)visible.push(o);});
  return visible;
 }
 t.after(()=>{clear();app.dispose();material.dispose();});
 return {root,surface,app,cover,visit,material};
}

test('Kiyomizu keeps the 13 m drop of the stage, the 30 m pagoda and unrelated buildings',t=>{
 const {surface,cover,visit}=site(t);
 assert.equal(kiyomizuTerrain(source.terrain),terrain);
 assert.notEqual(source.terrain.heights,terrain.heights);
 assert.ok(terrain.heights.every((h,i)=>h<=source.terrain.heights[i]));
 assert.equal(cells.filter(({x,z})=>replacesKiyomizuShell(x,z)).length,40);
 assert.equal(replacesKiyomizuShell(1124,-3082.56),false);
 assert.equal(cover.length,6);
 for(const u of [-7.39,0,7.39])near(stageHeight-surface.ground(...stagePoint(u,-.54)),13,.62);
 assert.equal(surface.height(...kiyomizuStop),stageHeight);
 assert.equal(surface.height(...okunoinStop),115.12);
 assert.equal(surface.height(...otowaStop),99.73);
 for(const pt of [stagePoint(0,0),stagePoint(10,-2),stagePoint(1,-21),[1145.83,-3037],[1160,-3054]]){
  assert.equal(surface.contains(...pt),false,pt.join(','));
 }
 const {geometry}=visit(1013,-3110).find(m=>m.name==='Kyoto · Sanjū-no-tō');
 geometry.computeBoundingBox();near(geometry.boundingBox.max.y-112.239,30,.052);
});

function walk(surface,line){
 let total=0,last;
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z),n=Math.ceil(d/.09);
  assert.ok(n>0);total+=d;
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,h=surface.height(a,b);
   assert.ok(surface.contains(a,b),'blocked '+a+','+b);
   if(last!==undefined)near(h,last,.059);
   last=h;
  }
 }
 return total;
}

test('both directions of the full pilgrimage, stair shortcut and Koyasu side path have continuous footing',t=>{
 const {surface}=site(t);
 assert.deepEqual(routes.up.at(-1),kiyomizuStop);assert.deepEqual(routes.ridge.at(-1),okunoinStop);
 assert.deepEqual(routes.down.at(-1),otowaStop);assert.deepEqual(routes.whole[0],routes.whole.at(-1));
 for(const line of walks)near(walk(surface,line),walk(surface,line.slice().reverse()),.0001);
 near(walk(surface,routes.whole),1033.271,.001);
 near(walk(surface,routes.short),121.019,.001);
 near(walk(surface,routes.spur),142.694,.001);
});

test('deck, stair and street geometry supports the walker without head or shoulder collisions',t=>{
 const {surface,visit,material}=site(t),streets=new Map();
 const ray=new THREE.Raycaster(),down=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,.81);
 t.after(()=>{for(const mesh of streets.values())mesh.geometry.dispose();});
 for(const line of walks)for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],l=Math.hypot(u-x,v-z),n=Math.ceil(l/.62);
  const meshes=visit((x+u)/2,(z+v)/2);
  const floor=meshes.filter(o=>!/trees|maples/.test(o.name));
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=surface.height(a,b),k=sectorAt(a,b,grid);
   if(!streets.has(k))streets.set(k,districtPaving(grid,k,surface.cells[k],surface.ground,material));
   down.ray.origin.set(a,y+.374,b);
   const hit=down.intersectObjects(floor,false)[0]??down.intersectObject(streets.get(k),false)[0];
   assert.ok(hit,'no support '+a+','+b);near(hit.point.y,y,.129);
  }
  for(const h of [.29,1.81])for(const off of [-.22,.22]){
   ray.ray.origin.set(x+off*(v-z)/l,surface.height(x,z)+h,z-off*(u-x)/l);
   ray.ray.direction.set(u-x,surface.height(u,v)-surface.height(x,z),v-z);
   ray.far=ray.ray.direction.length();ray.ray.direction.normalize();
   const hit=ray.intersectObjects(meshes,false)[0];
   assert.ok(!hit,hit?.object.name+' at '+hit?.point.toArray());
  }
 }
});

test('Kiyomizu streams one stage per update and pauses the spray for reduced motion',t=>{
 const {root,app,visit}=site(t);
 assert.equal(root.children[0].children.length,0);
 app.update({position:{x:1139,z:-3039}});
 assert.equal(root.children[0].children.length,1);
 const camera={position:{x:1139,z:-3039}};
 const spray=visit(1139,-3039).find(m=>m.name.includes('spray'));
 app.update(camera,1,{});assert.notEqual(spray.position.y,0);
 const prev=spray.position.y;app.update(camera,2,{blocked:true});assert.equal(spray.position.y,prev);
 app.update(camera,3,{reducedMotion:true});assert.equal(spray.position.y,0);
 for(const route of walks)for(const pt of route){
  const meshes=visit(...pt);
  assert.ok(meshes.length<=22);
  assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<=69000);
 }
 root.traverse(o=>{
  if(!o.isMesh)return;
  const {position,honganjiLight}=o.geometry.attributes;
  assert.ok(position.array.every(Number.isFinite));
  if(honganjiLight)assert.equal(honganjiLight.count,position.count);
 });
 assert.equal(visit(381,-3750).length,0);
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
