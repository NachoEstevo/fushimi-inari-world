import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {okazakiGrid as grid} from './kyoto-sector-stream.mjs';
import {districtGround,districtPaving} from './kyoto-district-ground.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {WALKING_EYE_HEIGHT as eye} from './walking-motion.mjs';
import {toriiRoute,heianRoute,heianCourtRoute,keageRoute,nanzenjiRoute,suirokakuRoute,
 okazakiSteps,okazakiPlots,okazakiTerrain,okazakiGrade,okazakiLevel,replacesOkazakiShell} from './kyoto-okazaki-access.mjs';
import {aqueduct,pierAxis,incline,inclineLevel,okazakiPlan} from './kyoto-okazaki-profile.mjs';
import {drawOkazaki,okazakiSites,okazakiInlay} from './kyoto-okazaki-sites.mjs';

const load=id=>JSON.parse(readFileSync(new URL('../geography/kyoto/okazaki/'+id+'.json',import.meta.url)));
const source=load('survey'),plan=okazakiPlan(source);
const routes=[toriiRoute,heianRoute,heianCourtRoute,keageRoute,nanzenjiRoute,suirokakuRoute].map(f=>f(source.paths));
const paths=source.rail.filter(w=>!['way/378872665','way/378872666'].includes(w.id));
const skip=id=>okazakiSteps.has(id);

function view(t){
 const surface=districtGround(source,grid,{terrain:okazakiTerrain(source.terrain),omitPlots:okazakiPlots,
  skipSegment:skip,level:okazakiLevel,rail:paths});
 const walls=[],cover=[],group=new THREE.Group(),material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 function block(x,z,w,d){
  walls.push({p:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]});
 }
 const paint={material};
 const apps=okazakiSites.map(([id])=>drawOkazaki(id,group,surface,paint,block,cover,source,material));
 surface.addWalls(walls);
 const move=(x,z)=>{
  const camera={position:{x,y:surface.height(x,z)+eye,z}};
  for(const app of apps){
   let n=0;
   do{
    app.update(camera,.033,{reducedMotion:true});
    assert.ok(++n<16,'preload failed to settle');
   }while(app.remaining);
  }
  group.updateMatrixWorld(true);
 };
 t.after(()=>{for(const app of apps)app.dispose();material.dispose();});
 return {group,material,surface,move,cover,apps};
}

test('six walks join at the surveyed gates with usable shoulders past PLATEAU shells',t=>{
 const {surface}=view(t);
 const records=[0,1,2,3].flatMap(j=>[0,1,2,3,4,5,6,7].flatMap(i=>load('bldg-'+i+'-'+j)));
 surface.addWalls(filterSectorBuildings(records,surface.paths).filter(r=>!replacesOkazakiShell(r.x,r.z)));
 assert.equal(plan.outlines.size,30);
 assert.deepEqual(routes[0][0],[324,-4714.361]);
 assert.deepEqual(routes[5].at(-1),[1912.433,-4835.941]);
 for(const [i,path]of routes.entries()){
  if(i)assert.deepEqual(path[0],routes[i-1].at(-1));
  for(let j=1;j<path.length;j++){
   const [a,b]=path[j-1],[x,z]=path[j],d=Math.hypot(x-a,z-b),n=Math.ceil(d/.16);
   if(!n)continue;
   for(const w of [0,-.75,.75]){
    let last;
    for(let k=0;k<=n;k++){
     const u=a+(x-a)*k/n-(z-b)*w/d,v=b+(z-b)*k/n+(x-a)*w/d;
     if(u<grid.west)continue;
     const y=surface.height(u,v,last);
     assert.ok(surface.contains(u,v,y+eye),'closed at '+[u,v]);
     if(last!=null)assert.ok(Math.abs(y-last)<.109,'rise at '+[u,v,last,y]);
     last=y;
    }
   }
  }
 }
});

test('underpass stays below street and water, piers and closed halls stop pedestrians',t=>{
 const {surface}=view(t);
 const [x,z]=incline.at(20);
 assert.ok(surface.height(x,z)>inclineLevel(20)+3.8);
 assert.ok(Math.abs(surface.height(x,z,inclineLevel(20))-inclineLevel(20))<1e-8);
 for(const pt of [[889.6,-5498],[1926,-4910],[1020,-4996],aqueduct.at(pierAxis(2))]){
  assert.equal(surface.contains(...pt),false,'closed '+pt);
 }
 const [,middle]=plan.bridges.filter(b=>b.id===28382579||b.id===28382582);
 assert.equal(surface.contains(...middle.at(middle.d/2)),true);
 assert.equal(surface.contains(1912.433,-4835.941),true);
});

test('finite, streamed structures and dry margins respect camera budgets',t=>{
 const {group,move,surface,material,apps,cover}=view(t);
 assert.ok(cover.length>=5);
 const grade=okazakiGrade(source,surface.ground),inlay=okazakiInlay(source);
 const cell=surface.cells[1];
 const street=districtPaving(grid,1,cell,surface.ground,material,grade,skip,inlay);
 assert.ok(street.geometry.attributes.position.array.every(Number.isFinite));
 street.geometry.dispose();
 let peak=0,draws=0;
 for(const path of routes)for(const [x,z]of path){
  move(x,z);
  let n=0,count=0;
  group.traverseVisible(m=>{if(m.isMesh){n+=m.geometry.index.count/3;count++;}});
  peak=Math.max(n,peak);draws=Math.max(draws,count);
 }
 assert.ok(peak>20000&&peak<70000,'peak geometry '+peak);
 assert.ok(draws<18,'peak batches '+draws);
 let gates=0;
 group.traverse(m=>{
  if(!m.isMesh)return;
  if(m.name.includes('Ōtenmon')||m.name.includes('Sanmon'))gates++;
  for(const a of Object.values(m.geometry.attributes))assert.ok(a.array.every(Number.isFinite),m.name);
 });
 assert.ok(gates>=2);
 move(1000,0);
 let visible=0;
 group.traverseVisible(m=>{if(m.isMesh)visible++;});
 assert.equal(visible,0);
 for(const app of apps)app.dispose();
 assert.equal(group.children.length,0);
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
