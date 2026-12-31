import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {centralSurface} from './kyoto-central-ground.mjs';
import {cityWalkers} from './kyoto-central-visitors.mjs';
import {passageUV} from './kyoto-passage-prints.mjs';
import {drawPassageArt} from './kyoto-passage-art.mjs';
import {meals} from './kyoto-passage-food.mjs';
import {ekibenStall} from './kyoto-shop-stalls.mjs';
import {stationHall} from './kyoto-station.mjs';
import {stationRoute,returnRoute,axisAt} from './kyoto-passage.mjs';
import {stationPassage} from './kyoto-concourse.mjs';
import {hachijoStreet} from './kyoto-hachijo-street.mjs';
import {hachijoTerrace} from './kyoto-hachijo.mjs';
import {southShelters} from './kyoto-hachijo-waiting.mjs';
import {WALKING_EYE_HEIGHT} from './walking-motion.mjs';

const survey=JSON.parse(readFileSync(new URL('../geography/kyoto/central/survey.json',import.meta.url)));

function build(t){
 const surface=centralSurface(survey),{ground}=surface;
 const walls=[],cover=[],group=new THREE.Group();
 const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const shapes={},meshes={};
 function block(x,z,w,d){
  walls.push({p:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]});
 }
 const floor=railParts(cityUV),bridge=railParts(passageUV),south=railParts(passageUV);
 const glass=railParts(passageUV),street=railParts(cityUV);
 stationHall(floor,block,{riser(){}});
 stationPassage(bridge,ground,cover);
 hachijoTerrace(south,ground,cover,block,glass);
 hachijoStreet(street,ground,block,cover,[]);
 for(const [id,p]of Object.entries({floor,bridge,south,glass,street})){
  const mesh=p.flush(group,material,id);
  meshes[id]=mesh;
  shapes[id]=mesh.geometry.index.count/3;
 }
 const clear=surface.addWalls(walls);
 t.after(()=>{
  for(const m of group.children)m.geometry.dispose();
  clear();material.dispose();
 });
 return {surface,meshes,shapes,group,cover};
}

test('Kyō Navi, lockers and the three ekiben use distinct padded cells on the existing two sheets',()=>{
 for(const atlas of [cityUV,passageUV]){
  const cells=Object.entries(atlas);
  for(const [i,[name,[u,v,x,y]]]of cells.entries()){
   assert.ok(0<u&&u<=x&&x<1&&0<v&&v<=y&&y<1,name);
   for(const [other,[a,b,c,d]]of cells.slice(i+1)){
    assert.ok(x<a||y<b||u>c||v>d,name+' overlaps '+other);
   }
  }
 }
 const printed=new Set();
 const ctx={save(){},restore(){},beginPath(){},fillRect(){},fill(){},arc(){},lineTo(){},moveTo(){},
  ellipse(){},translate(){},rotate(){},stroke(){},bezierCurveTo(){},quadraticCurveTo(){},
  fillText(s){printed.add(s);},measureText(s){return {width:s.length*20};}};
 drawPassageArt(ctx,(id,_,draw)=>{
  const [u,v,x,y]=passageUV[id];
  draw((x-u)*2048+4,(y-v)*1024+4);
 });
 for(const [key,ja,en]of meals){
  assert.ok(printed.has(ja)&&printed.has(en),key);
  const [u,v,x,y]=passageUV[key];
  assert.ok(Math.abs((x-u)*2/(y-v)-.228/.16)<.018);
 }
 for(const text of ['京なび   観光案内所','Coin lockers','Rail lines'])assert.ok(printed.has(text));
});

test('the station interior and both decks retain one opaque batch each with fewer triangles than before',t=>{
 const {shapes,meshes,group}=build(t);
 assert.equal(group.children.length,5);
 assert.ok(shapes.floor<20000);
 assert.ok(shapes.bridge<14800);
 assert.ok(shapes.south<8300);
 assert.ok(shapes.floor+shapes.bridge+shapes.south<=26756+12866+7278);
 for(const {geometry:g,name}of Object.values(meshes)){
  for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite),name);
  assert.ok(g.attributes.uv.array.every(n=>n>=0&&n<=1));
  assert.ok(g.index.array.every(n=>n<g.attributes.position.count));
 }
});

test('the free passage can reach the seller, with the counter at the handoff height and no object in the way',t=>{
 const {surface,meshes:{bridge}}=build(t);
 const {point,counter,approach}=ekibenStall;
 const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0);
 assert.equal(surface.height(approach[0],approach[2],37.5),approach[1]);
 assert.ok(!surface.contains(point[0],point[2],37.5+WALKING_EYE_HEIGHT));
 for(let step=0;step<=35;step++){
  const x=approach[0]+(axisAt(approach[2])-approach[0])*step/35;
  for(const d of [-.75,0,.75])assert.ok(surface.contains(x,approach[2]+d,approach[1]+WALKING_EYE_HEIGHT));
 }
 ray.set(new THREE.Vector3(counter[0]-.027,counter[1]+.331,counter[2]),down);
 assert.ok(Math.abs(ray.intersectObject(bridge)[0].distance-.331)<.002);
 const center=new THREE.Vector3(...approach);center.y+=WALKING_EYE_HEIGHT;
 for(const [p,h]of [[point,1.43],[counter,.031]]){
  const target=new THREE.Vector3(...p);target.y+=h;
  const dir=target.clone().sub(center);
  ray.far=dir.length();ray.set(center,dir.normalize());
  assert.equal(ray.intersectObject(bridge).length,0);
 }
});

test('both through walks, new waiting areas and resting passengers are clear at body height',t=>{
 const {surface,group,cover}=build(t),ray=new THREE.Raycaster();
 let samples=0;
 function walk(points,offset=0){
  let floor;
  for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],[u,v]=points[j],dx=u-x,dz=v-z,length=Math.hypot(dx,dz);
   if(length<.001)continue;
   const at=s=>[x+(s*dx+offset*dz)/length,z+(s*dz-offset*dx)/length];
   let a;
   for(let i=0;i<=Math.ceil(length/.14);i++){
    const s=Math.min(length,i*.14),[px,pz]=at(s);
    floor=surface.height(px,pz,floor);
    assert.ok(surface.contains(px,pz,floor+WALKING_EYE_HEIGHT),'blocked at '+[px,floor,pz]);
    samples++;
    if(a&&(s===length||s-a.s>4.21)){
     for(const h of [.738,1.684,2.076]){
      const dir=new THREE.Vector3(px-a.x,floor-a.y,pz-a.z);
      ray.far=dir.length();ray.set(new THREE.Vector3(a.x,a.y+h,a.z),dir.normalize());
      const hit=ray.intersectObject(group)[0];
      if(hit)assert.fail(hit.object.name+' at '+hit.point.toArray());
     }
     a=null;
    }
    a??={x:px,y:floor,z:pz,s};
   }
  }
 }
 for(const route of [stationRoute,returnRoute])for(const d of [-.61,0,.61])walk(route,d);
 for(const {x,z,bay}of southShelters)if(bay){
  const u=x-3.832;
  for(const d of [-.363,0,.363]){
   walk([[u,bay==='g3'?-1866.32:-1865.72],[u,z],[u,bay==='g3'?-1872.23:-1871.44]],d);
  }
  assert.ok(cover.some(c=>c.id==='hachijo-bus-'+Math.abs(x)));
 }
 for(const kind of ['station','passage','south'])for(const {points,rest}of cityWalkers(kind,surface.height)){
  if(rest===undefined)continue;
  for(const [x,y,z]of points)assert.ok(surface.contains(x,z,y+WALKING_EYE_HEIGHT),kind+' '+[x,y,z]);
 }
 assert.ok(samples>14500);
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
