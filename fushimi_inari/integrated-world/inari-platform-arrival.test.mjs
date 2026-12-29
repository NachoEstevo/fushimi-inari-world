import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildInariStationArrival} from './inari-station-arrival.mjs';
import {createKeihanJrCrossingSpec} from './keihan-jr-crossing-detail.mjs';
import {buildNaraTrack} from './nara-track.mjs';
import {buildNaraSouth} from './nara-south-track.mjs';
import {stairFace,landing,foot} from './inari-platform-bridges.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const terrain=read('terrain'),features=read('features');
const floor=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const root=new THREE.Group();
const station=buildInariStationArrival(root,{},features,floor);
const spec=station.spec,rails=createKeihanJrCrossingSpec(features,floor,spec);
root.updateMatrixWorld(true);
const mesh=root.getObjectByName('JR Inari · platforms, stair and lift crossings');
const screens=root.getObjectByName('JR Inari · illuminated boards');
const vector=(u,h,v)=>new THREE.Vector3(u,h,v);
const xz=(u,v)=>spec.track.local(u,v);
function local(x,y,z){
 const {origin,direction,east}=spec.track;
 const a=x-origin[0],b=z-origin[1];
 return vector(a*east[0]+b*east[1],y-spec.railTop,a*direction[0]+b*direction[1]);
}
function triangles(g,world=false){
 const pos=g.attributes.position,vertices=[];
 for(let i=0;i<pos.count;i++)vertices.push((world?local:vector)(pos.getX(i),pos.getY(i),pos.getZ(i)));
 const list=[],idx=g.index.array;
 for(let i=0;i<idx.length;i+=3)list.push(new THREE.Triangle(vertices[idx[i]],vertices[idx[i+1]],vertices[idx[i+2]]));
 return list;
}
const details=[...triangles(mesh.geometry),...triangles(screens.geometry)];

test('two indexed platform draws sharing one atlas and no duplicate walk surface',()=>{
 const {batches,triangles,vertices}=station.stats.platformDetails;
 assert.equal(batches,2);assert.equal(triangles,details.length);
 assert.equal(vertices,mesh.geometry.attributes.position.count+screens.geometry.attributes.position.count);
 assert.ok(triangles<=17400&&vertices<35000);
 for(const o of [mesh,screens]){
  assert.ok(o.geometry.index.array instanceof Uint16Array);
  assert.ok(Object.values(o.geometry.attributes).every(a=>a.array.every(Number.isFinite)));
  assert.equal(o.material.transparent,false);
  assert.ok(!o.userData.dynamic&&!o.userData.publicWalkSupport);
 }
 assert.ok(details.every(t=>t.getArea()>1e-9));
 assert.equal(mesh.material.map,screens.material.map);
 assert.ok(!screens.castShadow&&!screens.receiveShadow);
 assert.equal(buildInariStationArrival(root,{},features,floor),station);
 assert.doesNotThrow(()=>JSON.stringify(station.stats));
});

test('the open rail envelope extends to 6.3 m below both crossings',()=>{
 // Use the two actual, independently curving axes and the graded south bend.
 const axes=rails.tracks.map(track=>{
  const points=[];
  for(let d=46;d<=215;d+=.12)points.push(local(...track.at(d).position));
  return v=>{
   let lo=0,hi=points.length-1;
   while(hi-lo>1){const i=(lo+hi)>>1;if(points[i].z<v)lo=i;else hi=i;}
   const a=points[lo],b=points[hi];
   return a.x+(b.x-a.x)*(v-a.z)/(b.z-a.z);
  };
 });
 for(const t of details){
  const pts=[t.a,t.b,t.c];
  if(pts.every(p=>p.y>=6.3))continue;
  // The flush cladding is below the passenger deck. The registered P2
  // rim itself is 1.615 m from the stopped train centre at its closest.
  const facing=pts.every(p=>Math.abs(p.y+.295)<.001||Math.abs(p.y-1.058)<.001);
  const west=t.a.x< -1.8,axis=axes[west?0:1];
  for(let j=0;j<3;j++){
   const a=pts[j],b=pts[(j+1)%3],n=Math.ceil(a.distanceTo(b)/.29);
   for(let i=0;i<n;i++){
    const u=a.x+(b.x-a.x)*i/n,v=a.z+(b.z-a.z)*i/n;
    const delta=(west?-1:1)*(u-axis(v));
    assert.ok(delta>=(facing?1.6:1.7),'clearance '+delta+' at '+u+', '+v);
   }
  }
 }
});

// The bounding box of a long diagonal truss overlaps a sloping stair roof
// even with daylight between them. Require an actual separating plane.
function separated(wire,face){
 const edges=t=>[t.b.clone().sub(t.a),t.c.clone().sub(t.b),t.a.clone().sub(t.c)];
 const axes=[wire.getNormal(new THREE.Vector3()),face.getNormal(new THREE.Vector3())];
 for(const a of edges(wire))for(const b of edges(face))axes.push(a.clone().cross(b).normalize());
 for(const n of axes){
  const a=[wire.a.dot(n),wire.b.dot(n),wire.c.dot(n)],b=[face.a.dot(n),face.b.dot(n),face.c.dot(n)];
  if(Math.max(...a)+.07<Math.min(...b)||Math.max(...b)+.07<Math.min(...a))return true;
 }
 return false;
}

test('real overhead line, including each portal leg, clears all new architectural faces',()=>{
 const lines=new THREE.Group();
 buildNaraTrack(lines,rails,floor,null,[]);
 buildNaraSouth(lines,rails.south,null,[]);
 const bins=new Map(),box=new THREE.Box3();
 for(const face of details){
  box.setFromPoints([face.a,face.b,face.c]);
  for(let i=Math.floor(box.min.z);i<=box.max.z;i++){
   if(!bins.has(i))bins.set(i,[]);
   bins.get(i).push(face);
  }
 }
 let checked=0;
 lines.traverse(o=>{
  if(o.name!=='JR · track and catenary')return;
  for(const t of triangles(o.geometry,true)){
   box.setFromPoints([t.a,t.b,t.c]);
   if(box.max.y<1||box.max.z< -63||box.min.z>83)continue;
   box.expandByScalar(.07);
   for(let i=Math.floor(box.min.z);i<=box.max.z;i++){
    for(const face of bins.get(i)??[]){
     if(box.intersectsTriangle(face))assert.ok(separated(t,face),'wire or leg at '+t.a.toArray());
    }
   }
   checked++;
  }
 });
 assert.ok(checked>300);
});

function vertical(x,z,top,reach){
 return new THREE.Raycaster(vector(x,top,z),vector(0,-1,0),0,reach).intersectObjects([mesh,screens],false);
}
test('stairs and lift bays bear on the deck, the east lift bears on the DEM',()=>{
 const y=spec.platformFloor;
 for(const side of [-1,1]){
  for(const v of [landing-.19,landing-2.59]){
   const q=xz(stairFace(side,v)+side*.116,v);
   assert.equal(station.surfaceHeight(...q),y);
   assert.ok(vertical(...q,y+.02,.04).length>0,'unseated landing column');
  }
  for(let i=0;i<36;i++){
   const v=foot-.5*(i<18?0:2.1)-(foot-landing-1.05)*(i+.5)/36;
   const q=xz(stairFace(side,v)+side*.296,v);
   const h=spec.railTop+1.112+(7.11-1.112)*(i+1)/36;
   assert.ok(vertical(...q,h+.025,.05).length>0,'stair '+i);
  }
 }
 assert.ok(vertical(...xz(-11.9,1.79),y+.03,.06).length);
 const q=xz(6.59,9.99),h=floor.terrainHeight(...q);
 assert.ok(vertical(...q,h,5).length>0);
});

test('free passage from the selected doorway, across the yellow wayfinding and down to the hall',()=>{
 for(let i=1;i<station.routePoints.length;i++){
  const a=station.routePoints[i-1],b=station.routePoints[i];
  const dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz);
  for(let j=0;j<=d;j+=.18)for(const offset of [-.3,0,.3]){
   const x=a[0]+(j*dx-offset*dz)/d,z=a[2]+(j*dz+offset*dx)/d;
   const h=station.surfaceHeight(x,z)??spec.platformFloor;
   assert.equal(vertical(x,z,h+1.99,1.94).length,0,'blocked route at '+x+', '+z);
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
