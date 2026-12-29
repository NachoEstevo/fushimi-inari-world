import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {LIGHT_PRESETS,installRouteLighting} from './route-lighting-nodes.mjs';
import {SKY_SUN_DIRECTIONS} from './sky-nodes.mjs';

test('golden lighting is warm red-orange without adding energy or disconnecting the visible sun',()=>{
 const gold=LIGHT_PRESETS.gold,red=gold.color>>16&255,green=gold.color>>8&255,blue=gold.color&255;
 assert.ok(green/red<.6&&blue/red<.5,'golden direct light must lean red-orange');
 assert.equal(gold.sun,2.5);assert.equal(gold.exposure,1.15);
 assert.deepEqual(gold.offset,SKY_SUN_DIRECTIONS.gold);
 const elevation=Math.atan2(gold.offset[1],Math.hypot(gold.offset[0],gold.offset[2]))*180/Math.PI;
 assert.ok(elevation>=3&&elevation<=4);
});

test('warmth changes retain three nearby shadow-free route lights and fixed marker geometry',()=>{
 const scene=new THREE.Scene(),route=Array.from({length:101},(_,i)=>[i,0,0]),lighting=installRouteLighting(scene,route,()=>0),camera=new THREE.PerspectiveCamera();
 const lights=scene.children.filter(object=>object.isPointLight),group=scene.getObjectByName('Interpretive trail light markers'),matrices=group.children.filter(object=>object.instanceMatrix).map(object=>object.instanceMatrix.array.slice());
 for(const mode of ['gold','night','day']){
  lighting.setMode(mode);camera.position.set(28,1.7,0);lighting.update(camera,1);
  assert.equal(lights.length,3);assert.ok(lights.every(light=>!light.castShadow));assert.equal(lighting.stats.shadows,0);
  group.children.filter(object=>object.instanceMatrix).forEach((object,i)=>assert.deepEqual(object.instanceMatrix.array,matrices[i]));
 }
});

test('Neutral-calibrated exposures keep night readable without lighting it as day',()=>{
 const {day,gold,night}=LIGHT_PRESETS;
 assert.deepEqual([day.exposure,gold.exposure,night.exposure],[1,1.15,1.45]);
 assert.ok(day.exposure<gold.exposure&&gold.exposure<night.exposure,'darker presets open exposure rather than adding light energy');
 // Shade is carried by a darker sky, never by a brighter sunlit surface: pale
 // paving and plaster keep the output of the original 2.15 / 1.55 preset.
 const height=day.offset[1]/Math.hypot(...day.offset);
 assert.ok(day.sun*height+day.fill<=2.15*height+1.55,'sunlit paving and plaster stay below the clip point');
 assert.ok(day.fill/(day.sun*height+day.fill)<.42,'open shade is clearly darker than sun');
 assert.ok((night.sun+night.fill)*night.exposure<(day.sun+day.fill)*day.exposure*.6,'night remains far below daylight output');
});

test('evening spill at a low column uses an existing slot below full lantern power',()=>{
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),post=[0,.8,0],lantern=[2,.8,0];
 const route=Array.from({length:90},(_,i)=>[60+i,0,0]);
 const lighting=installRouteLighting(scene,route,()=>0,{bollardEmitters:[post],extraEmitters:[lantern]});
 const lights=scene.children.filter(o=>o.isPointLight);
 camera.position.set(1,1.65,0);lighting.setMode('night');lighting.update(camera,1);
 const at=xyz=>lights.find(o=>o.position.equals(new THREE.Vector3(...xyz)))?.intensity;
 assert.equal(lights.length,3);assert.ok(at(post)>0&&at(post)<at(lantern)*.3);
 lighting.setMode('day');lighting.update(camera,1);
 assert.ok(lights.every(light=>light.intensity===0&&!light.castShadow));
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
