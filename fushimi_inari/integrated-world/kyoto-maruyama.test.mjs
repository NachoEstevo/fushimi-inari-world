import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {drawMaruyama} from './kyoto-maruyama.mjs';
import {maruyamaTerrain,maruyamaLevel,maruyamaPlan,replacesMaruyamaShell,maruyamaStop,
 pondStop,fallsStop,maruyamaRoute,maruyamaPond,maruyamaFalls,maruyamaNorth,maruyamaLoop,
 maruyamaCherry,cherry,channel,pondY} from './kyoto-maruyama-access.mjs';
import {parkWays} from './kyoto-maruyama-walk.mjs';
import {yasakaEast} from './kyoto-yasaka-access.mjs';
import {districtGround,districtPaving} from './kyoto-district-ground.mjs';
import {higashiyamaGrid as grid,sectorAt} from './kyoto-sector-stream.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {createWaterAppearance} from './webgpu-water-appearance.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../geography/kyoto/higashiyama/'+name+'.json',import.meta.url)));
const source=load('survey'),cells=['1-7','1-8','2-7','2-8'].flatMap(k=>load('bldg-'+k));
const plan=maruyamaPlan(source),terrain=maruyamaTerrain(source.terrain);
const trails=[maruyamaRoute,maruyamaPond,maruyamaFalls,maruyamaNorth,maruyamaLoop,maruyamaCherry].map(f=>f(source.paths));
const extra=parkWays(source).slice(-2).map(t=>t.points);
const walks=[...trails,...extra];
const near=(a,b,eps)=>assert.ok(Math.abs(a-b)<eps,a+' differs from '+b);

function park(t){
 const surface=districtGround(source,grid,{terrain,level:maruyamaLevel,omitPlots:new Set(['way/88108418'])});
 const root=new THREE.Group(),cover=[],walls=[],material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const lake=createWaterAppearance({kind:'lake'});
 function block(x,z,w,d){
  walls.push({p:[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]});
 }
 const app=drawMaruyama(root,surface,{material},block,cover,source,lake);
 const keep=cells.filter(({x,z})=>!replacesMaruyamaShell(x,z));
 const clear=surface.addWalls([...walls,...filterSectorBuildings(keep,surface.paths)]);
 function visit(x,z){
  let n=0;
  do{app.update({position:{x,z}},0,{season:'spring'});assert.ok(++n<22);}while(app.remaining);
  const visible=[];
  root.updateMatrixWorld(true);root.traverseVisible(o=>{if(o.isMesh)visible.push(o);});
  return visible;
 }
 t.after(()=>{clear();app.dispose();lake.dispose();material.dispose();});
 return {root,visit,surface,app,cover,material,removed:cells.length-keep.length};
}

test('the level pond and four OSM crossings keep the guesthouse, cherry and pools private',t=>{
 const {surface:s,visit,cover,removed}=park(t);
 assert.equal(removed,8);assert.equal(cover.length,5);
 assert.equal(maruyamaTerrain(source.terrain),terrain);
 assert.notEqual(terrain.heights,source.terrain.heights);
 assert.ok(terrain.heights.every((v,i)=>v<=source.terrain.heights[i]));
 assert.ok(terrain.heights.filter((v,i)=>v!==source.terrain.heights[i]).length<=128);
 assert.equal(plan.bridges.length,4);
 for(const b of plan.bridges){
  const [x,y,z]=b.point(.5,0);
  assert.ok(s.contains(x,z));near(s.height(x,z),y,.002);
  near(y-plan.grade(x,z),b.rise,.001);
 }
 for(const pt of [cherry,[740,-4035],[737,-4040],[678,-4002],[652,-4025],[851,-4046]]){
  assert.equal(s.contains(...pt),false,pt.join(','));
 }
 for(const pt of plan.pond)assert.ok(s.ground(...pt)<pondY-.36);
 for(const [x,z,h,w] of channel)for(let i=-4;i<=4;i++)assert.ok(s.ground(x,z+i*w/4)<h-.47);
 const mesh=visit(...pondStop).find(m=>m.name.includes('Hyōtan-ike and stream'));
 assert.ok(mesh.material.colorNode);assert.equal(mesh.material.transparent,false);
 const {position,cascade,normal}=mesh.geometry.attributes;
 for(let i=0;i<plan.pond.length;i++){
  near(position.getY(i),pondY,.0001);assert.ok(normal.getY(i)>.998);
 }
 assert.equal(position.count,cascade.count);
 assert.ok(cascade.array.includes(1));
});

function walk(s,line){
 let length=0,last;
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z),n=Math.ceil(d/.09);
  assert.ok(n>0);length+=d;
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=s.height(a,b);
   assert.ok(s.contains(a,b),'blocked '+a+','+b);
   if(last!==undefined)near(y,last,.042);
   last=y;
  }
 }
 return length;
}
test('Yasaka to Maruyama, the three bridges and onward to Chion-in are continuous in both directions',t=>{
 const {surface:s}=park(t);
 const [entry,pond,falls,north,loop]=trails;
 assert.deepEqual(entry[0],yasakaEast(source.paths).at(-1));assert.deepEqual(entry.at(-1),maruyamaStop);
 assert.deepEqual(pond[0],maruyamaStop);assert.deepEqual(pond.at(-1),pondStop);
 assert.deepEqual(falls[0],pondStop);assert.deepEqual(falls.at(-1),fallsStop);
 assert.deepEqual(north.at(-1),[738.022,-4142.543]);assert.deepEqual(loop[0],loop.at(-1));
 for(const line of walks)near(walk(s,line),walk(s,line.slice().reverse()),.0001);
 for(const {points} of parkWays(source))walk(s,points);
 near(walk(s,entry),100.848,.002);near(walk(s,loop),353.817,.002);
});

test('the bridge decks support the walker without low boughs or collisions',t=>{
 const {surface:s,visit,material}=park(t),streets=new Map();
 const down=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,.87),side=new THREE.Raycaster();
 t.after(()=>{for(const mesh of streets.values())mesh.geometry.dispose();});
 for(const line of walks)for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],len=Math.hypot(u-x,v-z),n=Math.ceil(len/.54);
  const list=visit((x+u)/2,(z+v)/2);
  const floor=list.filter(m=>/garden paths|Garden bridges/.test(m.name));
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=s.height(a,b),k=sectorAt(a,b,grid);
   if(!streets.has(k))streets.set(k,districtPaving(grid,k,s.cells[k],s.ground,material));
   down.ray.origin.set(a,y+.413,b);
   const hit=down.intersectObjects(floor,false)[0]??down.intersectObject(streets.get(k),false)[0];
   assert.ok(hit,'no support '+a+','+b);near(hit.point.y,y,.071);
  }
  const k=Math.ceil(len/2.73),dx=(u-x)/k,dz=(v-z)/k;
  for(let j=0;j<k;j++){
   const a=x+dx*j,b=z+dz*j,y=s.height(a,b);
   side.ray.direction.set(dx,s.height(a+dx,b+dz)-y,dz);
   side.far=side.ray.direction.length();side.ray.direction.normalize();
   for(const h of [.296,1.791])for(const off of [-.234,.234]){
    side.ray.origin.set(a+off*(v-z)/len,y+h,b-off*(u-x)/len);
    const hit=side.intersectObjects(list,false)[0];
    assert.ok(!hit,hit?.object.name+' at '+hit?.point.toArray());
   }
  }
 }
});

test('the 12 m cherry and cascade respect season, reduced motion, streaming and disposal',t=>{
 const {visit,root,app}=park(t),camera={position:{x:693.3,z:-4044.204}};
 assert.equal(root.children[0].children.length,0);
 app.update(camera);assert.equal(root.children[0].children.length,1);
 const list=visit(...maruyamaStop),blossom=list.find(m=>m.name.includes('trailing blossoms'));
 const leaves=list.find(m=>m.name.includes('Gion shidarezakura'));
 leaves.geometry.computeBoundingBox();near(leaves.geometry.boundingBox.max.y-plan.grade(...cherry),12,.13);
 const {color}=leaves.geometry.attributes,v=color.version,spring=color.getY(17);
 app.setLight(1,.92);app.update(camera,1,{season:'autumn'});
 assert.ok(color.getY(17)<spring);assert.equal(color.version,v+1);
 assert.notEqual(blossom.position.x,0);
 app.update(camera,2,{season:'autumn',reducedMotion:true});
 assert.equal(blossom.position.x,0);assert.equal(color.version,v+1);
 app.setLight(0);
 const spray=visit(...fallsStop).find(m=>m.name.includes('spray'));
 camera.position={x:fallsStop[0],z:fallsStop[1]};app.update(camera,1,{});
 const y=spray.position.y;assert.notEqual(y,0);
 app.update(camera,2,{blocked:true});assert.equal(spray.position.y,y);
 app.update(camera,3,{reducedMotion:true});assert.equal(spray.position.y,0);
 for(const trail of walks)for(const pt of trail){
  const visible=visit(...pt);
  assert.ok(visible.length<=18);
  assert.ok(visible.reduce((sum,m)=>sum+m.geometry.index.count/3,0)<45000);
 }
 root.traverse(o=>{if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));});
 assert.equal(visit(210,-3400).length,0);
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
