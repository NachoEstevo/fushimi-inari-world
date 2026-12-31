import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {drawSeiryuen} from './kyoto-seiryuen.mjs';
import {seiryuenLevel,seiryuenRoute,seiryuenStop,replacesSeiryuenShell} from './kyoto-seiryuen-access.mjs';
import {districtGround} from './kyoto-district-ground.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {higashiyamaGrid} from './kyoto-sector-stream.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../geography/kyoto/higashiyama/'+name+'.json',import.meta.url)));
const source=load('survey'),cells=['1-4','1-5'].flatMap(k=>load('bldg-'+k));
function scene(t){
 const surface=districtGround(source,higashiyamaGrid,{level:seiryuenLevel});
 const root=new THREE.Group(),cover=[],walls=[],material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 function block(x,z,w,d){
  walls.push({p:[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]});
 }
 const app=drawSeiryuen(root,surface,{material},block,cover,source,material);
 const keep=cells.filter(({x,z})=>!replacesSeiryuenShell(x,z));
 assert.equal(cells.length-keep.length,5);assert.equal(cover.length,1);
 const clear=surface.addWalls([...walls,...filterSectorBuildings(keep,surface.paths)]);
 function visit(x,z){
  let n=0;
  do{app.update({position:{x,z}});assert.ok(++n<=4);}while(app.remaining);
  const visible=[];
  root.updateMatrixWorld(true);root.traverseVisible(o=>{if(o.isMesh)visible.push(o);});
  return visible;
 }
 t.after(()=>{clear();app.dispose();material.dispose();});
 return {surface,visit};
}

test('Seiryūen branches off Sannenzaka, preserving the street and keeping the pond private',t=>{
 const {surface:s,visit}=scene(t);
 const route=seiryuenRoute(),meshes=visit(...seiryuenStop),ray=new THREE.Raycaster();
 const street=source.paths.find(w=>w.id==='way/526198271').points.slice(0,2).map(([x,,z])=>[x,z]);
 for(const line of [route,street,[seiryuenStop,[794.01,-3339.8]]]){
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],n=Math.ceil(Math.hypot(u-x,v-z)/.09);
   let last=s.height(x,z);
   for(let j=0;j<=n;j++){
    const a=x+(u-x)*j/n,b=z+(v-z)*j/n,h=s.height(a,b);
    assert.ok(s.contains(a,b));assert.ok(Math.abs(h-last)<.024);last=h;
    if(line!==street&&a>=765.12){
     ray.ray.origin.set(a,h+.4,b);ray.ray.direction.set(0,-1,0);ray.far=.74;
     const hit=ray.intersectObjects(meshes,false)[0];assert.ok(hit&&Math.abs(hit.point.y-h)<.043);
    }
   }
   for(const h of [.33,1.71]){
    ray.ray.origin.set(x,s.height(x,z)+h,z);
    ray.ray.direction.set(u-x,s.height(u,v)-s.height(x,z),v-z);
    ray.far=ray.ray.direction.length();ray.ray.direction.normalize();
    assert.equal(ray.intersectObjects(meshes,false).length,0);
   }
  }
 }
 assert.equal(s.contains(800,-3344),false);
 assert.equal(replacesSeiryuenShell(781.92,-3369.05),false);
});

test('the garden, shopfronts and water only render near the arcade',t=>{
 const {visit}=scene(t);
 const list=visit(...seiryuenStop);
 assert.equal(list.length,5);
 assert.ok(list.reduce((sum,m)=>sum+m.geometry.index.count/3,0)<16500);
 assert.ok(list.every(m=>m.geometry.attributes.position.array.every(Number.isFinite)));
 assert.equal(visit(684,-3341).length,1);
 assert.equal(visit(631,-3419).length,0);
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
