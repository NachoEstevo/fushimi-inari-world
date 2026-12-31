import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {dressBlock} from './kyoto-avenues.mjs';
import {dressWest,onTojiApron,replacesTojiStation} from './kyoto-shop-west.mjs';
import {centralSurface} from './kyoto-central-ground.mjs';
import {westSurface} from './kyoto-west-ground.mjs';
import {aeonWalk,tojiPavement} from './kyoto-aeon-walk.mjs';
import {westLine} from './kyoto-west-walks.mjs';
import {sectorFile,westGrid} from './kyoto-sector-stream.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/kyoto/'+name+'.json',import.meta.url)));
const west=read('west/survey'),central=read('central/survey');
const south=[0,8],toji=[12,13,21,22];

function street(t,source,keys){
 const isWest=source===west;
 const surface=isWest?westSurface(source):centralSurface(source);
 const scene=new THREE.Group(),walls=[],material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 t.after(()=>material.dispose());
 const batches=keys.map(k=>{
  const group=new THREE.Group();
  const plants=isWest?dressWest(group,k,surface.ground,material,walls,source.paths,source.rail):
   dressBlock(group,source.avenues[k],surface.ground,material,walls,k,source.paths);
  scene.add(group);
  t.after(()=>{
   for(const mesh of group.children)if(mesh.isMesh)mesh.geometry.dispose();
   plants?.dispose();
  });
  return {k,group,plants};
 });
 const remove=surface.addWalls(walls);
 t.after(remove);
 return {surface,batches,scene,material,remove};
}

test('station, mall and two west streets stay in local solid and foliage batches',t=>{
 for(const [source,keys]of [[central,south],[west,toji]]){
  const {batches,material}=street(t,source,keys);
  let total=0,leaf;
  for(const {k,group,plants} of batches){
   const count=group.children.filter(o=>o.isMesh);
   assert.equal(count.length,1);
   assert.equal(count[0].material,material);
   assert.equal(count[0].castShadow,false);
   assert.equal(plants.group.children.length,1);
   leaf??=plants.group.children[0].material;
   assert.equal(plants.group.children[0].material,leaf);
   let tris=0;
   group.traverse(o=>{
    if(!o.isMesh)return;
    const {attributes:a,index}=o.geometry;
    for(const attr of Object.values(a))assert.ok(attr.array.every(Number.isFinite));
    assert.ok(a.uv.array.every(q=>q>=0&&q<=1));
    assert.ok(index.array.every(q=>q<a.position.count));
    for(let j=0;j<a.normal.count;j++)assert.ok(Math.hypot(a.normal.getX(j),a.normal.getY(j),a.normal.getZ(j))>.99);
    tris+=index.count/3;
   });
   assert.ok(tris>2000&&tris<=8000,'street cell '+k+' has '+tris+' triangles');
   total+=tris;
  }
  assert.ok(total<=(source===west?19500:13500),'street block total '+total);
 }
 const group=new THREE.Group(),solids=[];
 assert.equal(dressWest(group,0,()=>0,null,solids,[],[]),undefined);
 assert.equal(solids.length+group.children.length,0);
});

function clearance(scene,ground,points,r,heights,label){
 const ray=new THREE.Raycaster();
 for(let j=1;j<points.length;j++){
  const [x,z]=points[j-1],[u,v]=points[j];
  const a=ground(x,z),b=ground(u,v),d=Math.hypot(u-x,b-a,v-z);
  if(d<.001)continue;
  const dir=new THREE.Vector3(u-x,b-a,v-z).normalize();
  ray.far=d;
  for(const off of [-r,0,r])for(const h of heights){
   ray.set(new THREE.Vector3(x+off*dir.z,a+h,z-off*dir.x),dir);
   const hit=ray.intersectObject(scene)[0];
   if(hit)assert.fail(label+' caught '+hit.object.name+' at '+hit.point.toArray()+' offset '+off);
  }
 }
}

test('both sidewalks clear the eaves and shop displays. The hall opens only to its ticket line',t=>{
 const c=street(t,central,south),w=street(t,west,toji);
 const steps=[.31,1.143,1.756,2.128];
 const routes=[aeonWalk(central.paths,west.paths),tojiPavement(west.paths),tojiPavement(west.paths,true),
  westLine('toji',west.paths,central.paths).filter(([x])=>x>=-2110),
  [[-1833.46,-1374.462],[-1833.46,-1377.523],[-1833.46,-1379.91]]];
 for(const route of routes){
  assert.ok(route.length>1);
  for(const [world,east]of [[c,true],[w,false]]){
   const pts=route.filter(([x])=>east?x>=-1724:x<=-1724);
   clearance(world.scene,world.surface.ground,pts,.75,steps,'path');
  }
  for(let j=1;j<route.length;j++){
   const [x,z]=route[j-1],[u,v]=route[j];
   const count=Math.ceil(Math.hypot(x-u,z-v)*5);
   for(let i=1;i<=count;i++){
    const a=x+(u-x)*i/count,b=z+(v-z)*i/count;
    assert.ok((a>=-1724?c:w).surface.contains(a,b),'blocked '+[a,b]);
   }
  }
 }
 assert.ok(onTojiApron(-1833.46,-1379.91));
 assert.equal(w.surface.contains(-1833.46,-1381.08),false);
 w.remove();
 assert.ok(w.surface.contains(-1833.46,-1381.08));
});

test('the mall underpass and median leave traffic and service drives clear',t=>{
 for(const [source,keys]of [[central,south],[west,toji]]){
  const {surface,scene}=street(t,source,keys);
  let roads=0;
  for(const way of source.paths){
   const {id,points,tags}=way;
   if(tags.bridge||tags.tunnel)continue;
   const main=['trunk','tertiary'].includes(tags.highway);
   if(!main&&!['service','unclassified','residential'].includes(tags.highway))continue;
   const active=points.some(([x,,z])=>source===central?
    x>=-1724&&x<=-1370&&z<=-1645&&z>=-1910:x< -1724&&x>=-2125&&z>=-1660&&z<=-1300);
   if(!active)continue;
   roads++;
   clearance(scene,surface.ground,points.map(([x,,z])=>[x,z]),main?2.72:1.05,[.299,1.516,3.625],id);
  }
  assert.ok(roads>8);
 }
});

test('Kintetsu retains both train envelopes between the platform roofs and over Kujō',t=>{
 const {scene,surface}=street(t,west,[13]);
 const shells=read(sectorFile(13,westGrid)).filter(b=>replacesTojiStation(b.x,b.z));
 assert.equal(shells.length,3);
 for(const id of [27211402,445218720]){
  const way=west.rail.find(q=>q.id==='way/'+id);
  const points=[];
  for(let i=0;i<=81;i++){
   const z=-1543+i*2.5;
   const j=way.points.findIndex((q,n,a)=>n&&(z-q[2])*(z-a[n-1][2])<=0);
   const [x,,a]=way.points[j-1],[u,,b]=way.points[j];
   points.push([x+(u-x)*(z-a)/(b-a),z]);
  }
  clearance(scene,surface.ground,points,1.55,[6.35,7.239,8.578,10.502],'track '+id);
  clearance(scene,surface.ground,points,.489,[11.155],'pantograph '+id);
 }
});

test('Shiokōji keeps the aquarium route, Iwagami gates and the stone court open',t=>{
 const way=id=>west.paths.find(w=>w.id==='way/'+id).points.map(([x,,z])=>[x,z]);
 const c=street(t,central,[16,17]),w=street(t,west,[39,40]);
 for(const {group,k}of [...c.batches,...w.batches]){
  let calls=0,count=0;
  group.traverse(o=>{
   if(!o.isMesh)return;
   calls++;
   const {index,attributes:a}=o.geometry;
   for(const attr of Object.values(a))assert.ok(attr.array.every(Number.isFinite));
   assert.ok(a.uv.array.every(q=>q>=0&&q<=1));
   for(let j=0;j<a.normal.count;j++)assert.ok(Math.hypot(a.normal.getX(j),a.normal.getY(j),a.normal.getZ(j))>.99);
   count+=index.count/3;
  });
  assert.ok(count>=2000&&count<=8000,'cell '+k+': '+count);
  assert.equal(calls,2);
 }
 const path=westLine('umekoji',west.paths,central.paths);
 for(const [city,pts]of [[c,path.filter(([x])=>x>=-1724)],[w,path.filter(([x])=>x< -1724&&x>=-2145)],
  ...[529136037,529136038,529136039,529136040,529136043,529136044,529136049,529131506,529296257].map(id=>[w,way(id)])]){
  assert.ok(pts.length>1);
  clearance(city.scene,city.surface.ground,pts,.75,[.296,1.516,2.14],'entrance');
  for(let j=1;j<pts.length;j++){
   const [x,z]=pts[j-1],[u,v]=pts[j];
   const n=Math.ceil(Math.hypot(u-x,v-z)*5);
   for(let i=0;i<=n;i++){
    const a=x+(u-x)*i/n,b=z+(v-z)*i/n;
    assert.ok(city.surface.contains(a,b),'blocked '+[a,b]);
   }
  }
 }
 assert.ok(w.surface.contains(-1941.92,-2202.03));
 assert.ok(!w.surface.contains(-1934.86,-2196.514));
 assert.ok(!w.surface.contains(-1947.01,-2204.103));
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
