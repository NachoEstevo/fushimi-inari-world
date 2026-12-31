// Local geometry probes for the castle, JR station and tram terminus.
// These import the exported walking surface and the same retained city
// shells as the player. No renderer or network is needed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {districtGround,districtPaving} from './kyoto-district-ground.mjs';
import {nijoGrid as grid,sectorAt} from './kyoto-sector-stream.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {createWaterAppearance} from './webgpu-water-appearance.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../geography/kyoto/nijo/'+name+'.json',import.meta.url)));
export const source=load('survey');
export const near=(a,b,eps)=>assert.ok(Math.abs(a-b)<eps,a+' differs from '+b);

export function districtVisit(t,draw,level,replaces,sectors,paving){
 const s=districtGround(source,grid,{level});
 const root=new THREE.Group(),cover=[],walls=[],material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const lake=createWaterAppearance({kind:'lake'}),paved=new Map();
 function block(x,z,w,d){
  walls.push({p:[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]});
 }
 const app=draw(root,s,{material},block,cover,source,lake);
 const cells=sectors.flatMap(k=>load('bldg-'+k));
 const retain=cells.filter(({x,z})=>!replaces(x,z));
 const clear=s.addWalls([...walls,...filterSectorBuildings(retain,s.paths)]);
 const {grade,inlay}=paving?.(source,s.ground)??{};
 function road(x,z){
  const k=sectorAt(x,z,grid);
  if(!paved.has(k))paved.set(k,districtPaving(grid,k,s.cells[k],s.ground,material,grade,undefined,inlay));
  return paved.get(k);
 }
 function visit(x,z){
  let n=0;
  do{app.update({position:{x,z}},0,{season:'spring'});assert.ok(++n<34);}while(app.remaining);
  const visible=[];
  root.updateMatrixWorld(true);root.traverseVisible(o=>{if(o.isMesh)visible.push(o);});
  return visible;
 }
 t.after(()=>{
  for(const mesh of paved.values())mesh.geometry.dispose();
  clear();app.dispose();lake.dispose();material.dispose();
 });
 return {s,root,visit,app,road,cover,removed:cells.length-retain.length};
}

export function walk(s,line){
 let length=0,last;
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z),n=Math.ceil(d/.09);
  assert.ok(n>0&&d<69);length+=d;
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

export function checkSpace({s,visit,road},line,support){
 const down=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,.86),side=new THREE.Raycaster();
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],len=Math.hypot(u-x,v-z),n=Math.ceil(len/.59);
  const list=visit((x+u)/2,(z+v)/2);
  const floor=list.filter(m=>support.test(m.name));
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=s.height(a,b);
   down.ray.origin.set(a,y+.413,b);
   const hit=down.intersectObjects(floor,false)[0]??down.intersectObject(road(a,b),false)[0];
   assert.ok(hit,'no support '+a+','+b);near(hit.point.y,y,.155);
  }
  const k=Math.ceil(len/2.497),dx=(u-x)/k,dz=(v-z)/k;
  for(let j=0;j<k;j++){
   const a=x+dx*j,b=z+dz*j,y=s.height(a,b);
   side.ray.direction.set(dx,s.height(a+dx,b+dz)-y,dz);
   side.far=side.ray.direction.length();side.ray.direction.normalize();
   for(const h of [.298,1.79])for(const off of [-.22,.22]){
    side.ray.origin.set(a+off*(v-z)/len,y+h,b-off*(u-x)/len);
    const hit=side.intersectObjects(list,false)[0];
    assert.ok(!hit,hit?.object.name+' at '+hit?.point.toArray());
   }
  }
 }
}

export function checkBudget({visit,root,app},line,draws,triangles,bytes){
 for(const pt of line){
  const visible=visit(...pt);
  assert.ok(visible.length<=draws);
  const faces=visible.reduce((sum,m)=>sum+(m.isInstancedMesh?m.count:1)*m.geometry.index.count/3,0);
  assert.ok(faces<=triangles,faces+' triangles');
 }
 let size=0;
 root.traverse(o=>{
  if(!o.isMesh)return;
  for(const attr of Object.values(o.geometry.attributes)){
   assert.ok(attr.array.every(Number.isFinite));size+=attr.array.byteLength;
  }
  size+=o.geometry.index.array.byteLength;
  if(o.isInstancedMesh)size+=o.instanceMatrix.array.byteLength;
 });
 assert.ok(size<=bytes,size+' bytes');
 assert.equal(visit(-210,-3400).length,0);
 app.dispose();assert.equal(root.children.length,0);
}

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
