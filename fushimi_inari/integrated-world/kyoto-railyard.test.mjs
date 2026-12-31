import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {drawKyotoTrack} from './kyoto-north-rail.mjs';
import {createRailyard,drawCentralTrack,replacesYardShell} from './kyoto-railyard.mjs';
import {mainLine,railTop,yardFactor} from './kyoto-railyard-survey.mjs';
import {cycle,trainCentre} from './kyoto-railyard-train.mjs';
import {distantYard} from './kyoto-railyard-distance.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {railParts} from './keihan-rail-parts.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../geography/kyoto/central/'+name+'.json',import.meta.url)));
const source=load('survey'),line=mainLine(source.rail);
const near=(a,b,tolerance=.001)=>assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b);
function scene(t){
 const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const group=new THREE.Group(),camera={position:new THREE.Vector3(-1305.6,39.17,-2020.5)};
 const yard=createRailyard(group,source,{material});
 const update=(time,opts)=>yard.update(camera,time,opts);
 const prepare=()=>{for(let i=0;i<4;i++)update(i*.016);};
 const meshes=()=>{
  const list=[];
  group.traverseVisible(o=>{if(o.isMesh)list.push(o);});
  return list;
 };
 t.after(()=>{yard.dispose();material.dispose();});
 return {yard,group,camera,material,meshes,update,prepare};
}

test('only the surveyed station sheds are removed from PLATEAU',()=>{
 const removed=[];
 for(let i=0;i<3;i++)for(let j=1;j<3;j++){
  const parcels=load('bldg-'+i+'-'+j);
  for(const p of parcels)if(replacesYardShell(p.x,p.z))removed.push(p);
 }
 assert.equal(removed.length,16);
 assert.ok(removed.every(({z})=>z<=-1922&&z>=-2065));
 assert.equal(replacesYardShell(-1433.38,-1974.45),false); // Hotel over the Kintetsu terminal
 assert.equal(replacesYardShell(-1303.47,-2008.86),true);
 assert.equal(replacesYardShell(-1303.47,-2008.87),false);
});

test('JR trains run below the passage and Shinkansen rails above, with no piers across the walk',()=>{
 const ground=(x,z)=>heightAt(source.terrain,x,z);
 const counts={piers:0,tracks:0,metres:0};
 let local=0,bullet=0;
 for(const {points,tags} of source.rail){
  if(tags.railway!=='rail'||tags.tunnel)continue;
  for(let j=1;j<points.length;j++){
   const [a,,b]=points[j-1],[u,,v]=points[j];
   if((a< -1311)===(u< -1311))continue;
   const z=x=>b+(v-b)*(x-a)/(u-a);
   if(z(-1311)< -2065||z(-1311)> -1922)continue;
   const rapid=tags.name==='東海道新幹線';
   const x=Math.max(-1321,Math.min(a,u)),end=Math.min(-1301,Math.max(a,u));
   const p={box:()=>assert.fail('pier in walkway'),quad:(a,b,c,d)=>{
    for(const [,y] of [a,b,c,d])assert.ok(rapid?y>41.70:y<36.85);
    if(Math.abs(a[1]-(railTop+(rapid?13.2:0)))<.0001)rapid?bullet++:local++;
   }};
   drawCentralTrack(p,{tags,points:[[x,0,z(x)],[end,0,z(end)]]},ground,counts,()=>true);
  }
 }
 assert.equal(bullet,8);
 assert.ok(local>=18);
 const fringe=source.rail.find(({tags,points})=>tags.railway==='rail'&&!tags.tunnel&&points.every(([x])=>x>-917));
 const trace=draw=>{
  const vertices=[],add=(...args)=>vertices.push(args);
  draw({box:add,quad:add},fringe,ground,counts,()=>true);
  return vertices;
 };
 assert.deepEqual(trace(drawCentralTrack),trace(drawKyotoTrack));
});

test('the westbound service follows the four OSM ways, brakes, waits 12 seconds and leaves without reversing',()=>{
 for(const id of ['357517726','707488208','868224646','24604186']){
  for(const [x,,z] of source.rail.find(r=>r.id==='way/'+id).points)near(line(x),z);
 }
 const dt=.05;
 let velocity=16;
 for(let i=1;i*dt<cycle;i++){
  const t=i*dt,v=(trainCentre(t-dt)-trainCentre(t))/dt;
  assert.ok(v>=0&&v<=16.001);
  assert.ok(Math.abs(v-velocity)<=.8*dt+.0001);
  velocity=v;
  if(t>=30.25&&t<=42.25)near(trainCentre(t),-1311);
 }
 assert.ok(trainCentre(cycle-.001)< -1634);
 assert.ok(trainCentre(cycle)> -988);
});

test('the loaded yard fits the draw and buffer budgets with full passage clearance',t=>{
 const {group,camera,material,meshes,update,prepare,yard}=scene(t);
 camera.position.set(-1300,32,-1853);update(0);
 assert.equal(meshes().length,1);
 camera.position.set(-1311,39.17,-2020.5);prepare();
 const all=meshes();
 assert.equal(all.length,8);
 const volume=new THREE.Box3(new THREE.Vector3(-1320.999,36.85,-2114),new THREE.Vector3(-1301.001,41.70,-1896));
 const box=new THREE.Box3(),v=new THREE.Vector3();
 let triangles=0,bytes=0,released=0,atlasDisposed=false;
 material.addEventListener('dispose',()=>{atlasDisposed=true;});
 for(const mesh of all){
  const g=mesh.geometry,{position,normal}=g.attributes;
  assert.equal(mesh.material,material);
  assert.equal(mesh.castShadow||mesh.receiveShadow,false);
  assert.ok(g.index.array instanceof Uint16Array);
  for(const a of Object.values(g.attributes)){
   assert.ok(a.array.every(Number.isFinite));
   bytes+=a.array.byteLength;
  }
  triangles+=g.index.count/3;bytes+=g.index.array.byteLength;
  for(let i=0;i<normal.count;i++)assert.ok(v.fromBufferAttribute(normal,i).lengthSq()>.99);
  for(let i=0;i<g.index.count;i+=3){
   box.makeEmpty();
   for(let j=0;j<3;j++){
    const k=g.index.getX(i+j);
    assert.ok(k<position.count);
    box.expandByPoint(v.fromBufferAttribute(position,k).applyMatrix4(mesh.matrixWorld));
   }
   assert.ok(!box.intersectsBox(volume),mesh.name+' intrudes on the elevated walk');
  }
  g.addEventListener('dispose',()=>released++);
 }
 assert.ok(triangles<25000&&bytes<2400000);
 camera.position.z=-2130;update(1);
 assert.equal(meshes().length,0);
 yard.dispose();yard.dispose();
 assert.equal(group.children.length,0);
 assert.equal(released,all.length);
 assert.equal(atlasDisposed,false);
});

test('both views have layered skylines without blocking the through line or the Nara siding',t=>{
 const {material,group}=scene(t),p=railParts(cityUV);
 distantYard(p,line);
 const mesh=p.flush(group,material,'rail horizon');
 t.after(()=>mesh.geometry.dispose());
 for(const side of [-1,1]){
  const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(side,0,0),0,130);
  let roof=0;
  for(let z=-2061;z< -1968;z+=1){
   ray.ray.origin.set(-1311,37.9,z);
   assert.ok(ray.intersectObject(mesh).length);
   ray.ray.origin.y=41;
   if(ray.intersectObject(mesh).length)roof++;
  }
  assert.ok(roof>20&&roof<83);
  for(const d of [98,116,119,122,123]){
   const x=-1311+side*d;
   for(const z of side>0?[line(x),-1987.972-(x+1228)*.0147]:[line(x)]){
    ray.far=4;
    for(const h of [31,34,35.5])for(const offset of [-1.45,0,1.45]){
     ray.ray.origin.set(x-2*side,h,z+offset);
     assert.equal(ray.intersectObject(mesh).length,0);
    }
   }
  }
 }
});

test('both trains clear the surveyed platforms along the full car width',t=>{
 const {group,prepare}=scene(t);prepare();
 const platforms=group.getObjectByName('Kyoto · JR island platforms');
 const nara=group.getObjectByName('Kyoto · Nara local');
 near(nara.position.y,railTop);
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,4.1);
 for(const [l,r,z] of [[-1403,-1098,line],[-1267,-1189,x=>nara.position.z-(x-nara.position.x)*Math.tan(nara.rotation.y)]]){
  for(let x=l;x<r;x+=2)for(const side of [-1,1]){
   ray.ray.origin.set(x,34.37,z(x)+side*1.45);
   assert.equal(ray.intersectObject(platforms,false).length,0,'platform overlaps car at x='+x);
  }
 }
});

test('each bogie follows the grade and the train respects pause, reduced motion and off-site time',t=>{
 const {meshes,camera,prepare,update}=scene(t);prepare();
 const cars=meshes().filter(m=>m.name.includes('Tōkaidō'));
 assert.equal(cars.length,4);
 const initial=cars[0].position.x;
 update(1,{blocked:true});update(400);
 near(cars[0].position.x,initial);
 camera.position.z=-1850;update(401);
 camera.position.z=-2020;update(500);
 near(cars[0].position.x,initial);
 const contact=new THREE.Vector3();
 for(let i=1;i<=400;i++){
  update(500+i*.2);
  for(const car of cars)for(const wheel of [-6.91,6.91]){
   contact.set(wheel,0,0).applyMatrix4(car.matrixWorld);
   const {x,y,z}=contact;
   const ground=heightAt(source.terrain,x,z);
   near(z,line(x),.02);
   near(y,railTop+(1-yardFactor(x))*(ground+5.8-30),.02);
  }
 }
 update(581,{reducedMotion:true});update(582,{reducedMotion:true});
 near(cars[0].position.x,-1341);near(cars[3].position.x,-1281);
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
