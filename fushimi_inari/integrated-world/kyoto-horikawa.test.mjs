import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {westSurface} from './kyoto-west-ground.mjs';
import {westLine} from './kyoto-west-walks.mjs';
import {westGrid,sectorFile} from './kyoto-sector-stream.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {horikawaPlan,horikawaLevel} from './kyoto-horikawa-access.mjs';
import {drawHorikawa} from './kyoto-shop-bridge.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {streetUV} from './kyoto-avenue-prints.mjs';
import {WALKING_EYE_HEIGHT} from './walking-motion.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/kyoto/'+name+'.json',import.meta.url)));
const west=read('west/survey'),central=read('central/survey');

test('the six access stairs, both middle splits and grade crossing stay independent',t=>{
 const surface=westSurface(west),{ground}=surface;
 t.after(surface.addWalls(filterSectorBuildings(read(sectorFile(40,westGrid)),surface.paths)));
 const plan=horikawaPlan(west,ground),{south,north,full,side,neSide,deck}=plan;
 assert.equal(horikawaPlan(west.paths,ground),plan);
 assert.equal(horikawaPlan([],ground),undefined);
 const road=westLine('umekoji',west.paths,central.paths).filter(([x])=>x< -1751&&x> -1808);
 const east=[...south.slice(0,2),north[2],north[1],...neSide.slice().reverse()];
 const fork=[...south.slice(0,3),...side.slice().reverse(),south.at(-2),south.at(-1)];
 const p=railParts(streetUV);
 drawHorikawa(p,ground,west.paths);
 const mesh=p.flush(new THREE.Group(),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),'bridge');
 t.after(()=>{mesh.material.dispose();mesh.geometry.dispose();});
 assert.ok(mesh.geometry.index.count/3<=2600);
 const ray=new THREE.Raycaster(),up=new THREE.Vector3(0,1,0),down=new THREE.Vector3(0,-1,0);
 for(const route of [south,north,full,east,fork,road]){
  assert.ok(route.length>3);
  const width=route===road?.75:.51;
  for(const path of [route,route.slice().reverse()])for(const off of [-width,0,width]){
   let y=ground(...path[0])+.09,peak=y;
   for(let j=1;j<path.length;j++){
    const [x,z]=path[j-1],[u,v]=path[j],d=Math.hypot(u-x,v-z);
    const n=Math.ceil(d/.123);
    for(let i=0;i<=n;i++){
     const a=x+(u-x)*i/n+(v-z)*off/d,b=z+(v-z)*i/n-(u-x)*off/d;
     const h=surface.height(a,b,y);
     const name=[a,b,y,h,off].map(v=>v.toFixed(3)).join(' ');
     assert.ok(surface.contains(a,b,y+WALKING_EYE_HEIGHT),'blocked '+name);
     assert.ok(Math.abs(h-y)<.37,'jump '+name);
     if(route===road)assert.ok(Math.abs(h-ground(a,b)-.09)<.016,'grade '+name);
     y=h;peak=Math.max(peak,h);
     if(i%4&&i<n)continue;
     ray.set(new THREE.Vector3(a,h+.3,b),up);
     ray.far=1.79;
     assert.equal(ray.intersectObject(mesh).length,0,'headroom '+name);
     if(h-ground(a,b)<.24)continue;
     ray.set(new THREE.Vector3(a,h+.24,b),down);
     ray.far=.464;
     assert.ok(ray.intersectObject(mesh).length,'no tread '+name);
    }
   }
   if(route!==road)assert.ok(peak>=deck-.009);
   assert.ok(Math.abs(y-ground(...path.at(-1))-.09)<.1);
  }
 }
 // Do not allow stepping off the middle of the deck onto the road below.
 assert.equal(horikawaLevel(-1770.9,-2228,ground,west,deck),null);
 assert.ok(surface.height(-1768,-2228,deck)>ground(-1768,-2228)+5);
 assert.ok(surface.height(-1768,-2228)<ground(-1768,-2228)+.1);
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
