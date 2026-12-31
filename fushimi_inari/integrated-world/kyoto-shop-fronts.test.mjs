import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {centralSurface} from './kyoto-central-ground.mjs';
import {templeRoute} from './kyoto-honganji-access.mjs';
import {useShell} from './kyoto-central-world.mjs';
import {centralGrid,sectorFile} from './kyoto-sector-stream.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {shopSigns,signAspect,streetUV} from './kyoto-avenue-prints.mjs';
import {dressBlock} from './kyoto-avenues.mjs';
import {stalls} from './kyoto-shop-stalls.mjs';
import {sujinFloat} from './kyoto-sujin.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/kyoto/'+name+'.json',import.meta.url)));
const survey=read('central/survey');
const original=[9,10,18,19,21,27,28,29],karasuma=[25,26,34];
const blocks=[...original,...karasuma];

test('shop prints stay on separate padded rectangles of the same square sheet',()=>{
 const tiles=Object.entries(streetUV);
 for(const [i,[id,[x,y,w,h]]]of tiles.entries()){
  assert.ok(0<x&&x<=w&&w<1&&0<y&&y<=h&&h<1,id);
  for(const [other,[u,v,r,s]]of tiles.slice(i+1)){
   assert.ok(w<u||h<v||x>r||y>s,id+' overlaps '+other);
  }
 }
 for(const [name]of shopSigns){
  const [x,y,w,h]=streetUV[name];
  assert.equal((w-x)/(h-y),signAspect(name),name);
 }
});

function triangleCount(mesh){
 const {attributes,index}=mesh.geometry;
 for(const attribute of Object.values(attributes))assert.ok(attribute.array.every(Number.isFinite),mesh.name);
 assert.ok(attributes.uv.array.every(v=>v>=0&&v<=1),mesh.name);
 assert.ok(index.count>0&&index.array.every(v=>v<attributes.position.count));
 const n=attributes.normal;
 for(let i=0;i<n.count;i++)assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.99,mesh.name);
 return index.count/3;
}

test('the canal trees and south frontage fit the old six-block budget with Karasuma capped separately',t=>{
 const {ground}=centralSurface(survey);
 let triangles=0,vertices=0,extension=0;
 const material=new THREE.MeshBasicMaterial();
 t.after(()=>material.dispose());
 for(const k of blocks){
  const sites=survey.avenues[k],group=new THREE.Group();
  // Isolate the original street and canal batches. The new leaf meshes
  // now share the district's single garden budget, checked separately.
  const plants=dressBlock(group,{...sites,gardens:[]},ground,material,[],k,survey.paths);
  if(k===28){
   assert.ok(sites.gardens.length&&plants.stats.trees>0);
   assert.equal(plants.group.children.length,1);
   triangles+=plants.stats.triangles;
   vertices+=plants.group.children[0].geometry.attributes.position.count;
  }else if(k===18||k===26||k===34){
   const trees=k===18?4:k===26?19:5;
   assert.equal(plants.stats.trees,trees);
   assert.ok(plants.stats.triangles>0&&plants.stats.triangles<=156*trees);
  }else assert.equal(plants.stats.triangles,0);
  const meshes=group.children.filter(o=>o.isMesh);
  assert.equal(meshes.length,1);
  const [mesh]=meshes,count=triangleCount(mesh);
  assert.equal(mesh.material,material);
  assert.equal(mesh.castShadow,false);
  assert.ok(count<=9634,'largest previous batch');
  if(karasuma.includes(k))extension+=count;
  else{
   vertices+=mesh.geometry.attributes.position.count;
   triangles+=count;
  }
  mesh.geometry.dispose();plants.dispose();
 }
 assert.ok(triangles<=29586&&vertices<=61078);
 // Three additional cells share one budget for Yodobashi, the
 // junction and the eastern verge. Four trees belong to block 18.
 assert.ok(extension>0&&extension<=10000);
 const p=railParts(cityUV),group=new THREE.Group();
 const footprint=sujinFloat(p,ground);
 const ship=p.flush(group,material,'Sujin festival ship');
 assert.ok(triangleCount(ship)<=6023);
 assert.equal(footprint.p.length,4);
 ship.geometry.dispose();
});

test('Karasuma crowns share one leaf atlas within the original full district budget',t=>{
 const {ground}=centralSurface(survey),material=new THREE.MeshBasicMaterial();
 t.after(()=>material.dispose());
 let foliage,triangles=0;
 for(const k of blocks){
  const group=new THREE.Group();
  const plants=dressBlock(group,survey.avenues[k],ground,material,[],k,survey.paths);
  const street=group.children.find(o=>o.isMesh);
  t.after(()=>{street.geometry.dispose();plants.dispose();});
  triangles+=triangleCount(street);
  const draws=plants.group.children;
  const planted=survey.avenues[k]?.gardens.length||k===26||k===34;
  assert.equal(draws.length,planted?1:0);
  if(!draws.length)continue;
  const [mesh]=draws;
  foliage??=mesh.material;
  assert.equal(mesh.material,foliage);
  assert.ok(foliage.alphaTest>0);
  assert.ok(foliage.map.image.width<=128);
  triangles+=triangleCount(mesh);
 }
 // Historical totals: six-block streets, Karasuma, existing gardens.
 assert.ok(triangles<=29586+10000+47300);
});

test('street fixtures clear both Hachijō crossings and the Karasuma walk to the temple',t=>{
 const {ground,paths,contains,addWalls}=centralSurface(survey);
 const faces=[];
 const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 t.after(()=>material.dispose());
 const walls=blocks.flatMap(k=>filterSectorBuildings(read(sectorFile(k,centralGrid)).filter(useShell),paths));
 t.after(addWalls(walls));
 for(const k of blocks){
  const group=new THREE.Group(),solids=[];
  const plants=dressBlock(group,survey.avenues[k],ground,material,solids,k,survey.paths);
  const mesh=group.children.find(o=>o.isMesh),positions=mesh.geometry.attributes.position;
  t.after(addWalls(solids));
  if(karasuma.includes(k)||k===18)faces.push(mesh,...plants.group.children);
  t.after(()=>{mesh.geometry.dispose();plants.dispose();});
  for(let i=0;i<positions.count;i++){
   const x=positions.getX(i),z=positions.getZ(i),h=positions.getY(i)-ground(x,z);
   if(h>.135&&h<2.25&&contains(x,z))assert.fail('Block '+k+' intrudes on the walk at '+[x,z]);
  }
 }
 for(let j=0;j<=241;j++)assert.ok(contains(-1327.5+j*.1,-1865.3));
 const route=templeRoute(survey.paths);
 let count=0;
 for(let i=1;i<route.length&&route[i-1][1]>=-2491;i++){
  const [x,z]=route[i-1],[a,b]=route[i];
  const dist=Math.hypot(a-x,b-z);
  for(let j=0;j<=Math.ceil(dist*10);j++){
   const f=j/Math.ceil(dist*10),u=x+(a-x)*f,v=z+(b-z)*f;
   if(v>=-2491){
    assert.ok(contains(u,v),'Karasuma blocked at '+[u,v]);
    count++;
   }
  }
  // A panel above a narrow sidewalk can intrude even when both of
  // its corners lie outside the route. Test whole segments at eye level.
  const direction=new THREE.Vector3(a-x,ground(a,b)-ground(x,z),b-z);
  const ray=new THREE.Raycaster(new THREE.Vector3(),direction.normalize(),0,dist);
  for(const r of [-.75,0,.75]){
   ray.ray.origin.set(x+r*direction.z,ground(x,z)+1.7,z-r*direction.x);
   assert.equal(ray.intersectObjects(faces).length,0,'Panel obstruction from '+[x,z,r]);
  }
 }
 assert.ok(count>2400);
});

test('signals, canopies and tree crowns clear vehicle lanes, bike lanes and both pavements',t=>{
 const {ground}=centralSurface(survey),faces=[];
 const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 t.after(()=>material.dispose());
 for(const k of [18,...karasuma]){
  const group=new THREE.Group();
  const plants=dressBlock(group,survey.avenues[k],ground,material,[],k,survey.paths);
  const mesh=group.children.find(o=>o.isMesh);
  faces.push(mesh,...plants.group.children);
  t.after(()=>{mesh.geometry.dispose();plants.dispose();});
 }
 const paths=[27524670,27524725,46699200,273924610,711986122,46699201,296688029,
  1315625391,1315625392,1315625393,891757263,891757264,891757283,891757284,
  891757285,370684029,370684041,891757282,536429011,891757277,891757287,1119299574,
  891757278,891757279,891757280,891757281];
 for(const id of paths){
  const {points,tags}=survey.paths.find(r=>r.id==='way/'+id);
  const road=+tags.lanes>=2,margin=road?(+tags.lanes===4?5.35:2.55):.75;
  for(let i=1;i<points.length;i++){
   const [x,,z]=points[i-1],[u,,v]=points[i];
   const axis=new THREE.Vector3(u-x,ground(u,v)-ground(x,z),v-z);
   const ray=new THREE.Raycaster(new THREE.Vector3(),axis,0,axis.length());
   axis.normalize();
   for(const d of [-margin,0,margin])for(const h of (road?[.42,1.42,3.35]:[.42,1.42,2.08])){
    ray.ray.origin.set(x+d*axis.z,ground(x,z)+h,z-d*axis.x);
    const hit=ray.intersectObjects(faces).find(({point:{x,z}})=>x<=-1118&&x>=-1254&&z<=-2250&&z>=-2667);
    assert.ok(!hit,'Obstruction on way/'+id+' near '+[x,z,d,h]);
   }
  }
 }
});

test('both attendants stand on a floor, behind a reachable counter with clear sight lines',t=>{
 const {ground,height,contains,addWalls}=centralSurface(survey);
 const group=new THREE.Group(),solids=[];
 const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const plants=dressBlock(group,survey.avenues[19],ground,material,solids,19);
 const clear=addWalls(solids);
 const mesh=group.children.find(o=>o.isMesh);
 t.after(()=>{clear();plants.dispose();mesh.geometry.dispose();material.dispose();});
 const down=new THREE.Vector3(0,-1,0);
 assert.equal(stalls.length,2);
 for(const {id,point,yaw,counter,approach}of stalls){
  for(const floor of [point,counter]){
   const origin=new THREE.Vector3(...floor);
   origin.y+=.28;
   const hit=new THREE.Raycaster(origin,down,0,.32).intersectObject(mesh)[0];
   assert.ok(hit&&Math.abs(hit.distance-.28)<.01,id+' floor or counter');
  }
  const [x,y,z]=approach;
  assert.ok(Math.abs(height(x,z)-y)<.03,id+' approach elevation');
  assert.ok(!contains(point[0],point[2]),id+' behind the counter');
  const body=new THREE.Vector3(...point);
  const guest=new THREE.Vector3(...approach);
  assert.ok(guest.clone().sub(body).normalize().dot(new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)))>.99);
  for(const offset of [-.58,0,.58]){
   const eye=new THREE.Vector3(x+offset*Math.cos(yaw),y+1.65,z-offset*Math.sin(yaw));
   assert.ok(contains(eye.x,eye.z),id+' approach');
   for(const aim of [body.clone().setY(point[1]+1.21),body.clone().setY(point[1]+1.6),new THREE.Vector3(...counter).addScaledVector(down,-.08)]){
    const direction=aim.sub(eye),distance=direction.length();
    const ray=new THREE.Raycaster(eye,direction.normalize(),.01,distance);
    assert.equal(ray.intersectObject(mesh).length,0,id+' obstructed at '+offset);
   }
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
