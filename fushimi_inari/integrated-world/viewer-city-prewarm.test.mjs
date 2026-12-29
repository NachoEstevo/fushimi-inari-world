import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Sphere,Vector3} from 'three';
import {createWalkingPrewarm} from './walking-prewarm.mjs';

const source=readFileSync(new URL('./viewer.mjs',import.meta.url),'utf8').replaceAll('\r\n','\n');
const handler=source.split("  $('buildings').onchange=")[1].split("\n  $('aerial-canopy')")[0];
const branch=source.split('      if(object===panorama.group){')[1].split('\n      }')[0];
const makeToggle=new Function('buildingGroup','walkingPrewarm','panorama','return '+handler);
const makeCompile=new Function('$','panorama','cityHorizon','camera','yieldIdle',
  'return async function(object,{isCurrent}){'+branch+'}');

test('a stationary visitor retries city admission on enabling buildings without rewarming other scenery',async()=>{
 const position=new Vector3(795,164,-216),checkbox={checked:false},buildingGroup={visible:false};
 const tasks=[],calls=[],scenery={},camera={};
 const panorama={group:{},prewarmBounds:new Sphere(position,40),async prepare(){calls.push('geometry');}};
 const horizon={async prepare(view,{batchSize}){assert.equal(view,camera);assert.equal(batchSize,1);calls.push('shaders');}};
 const compile=makeCompile(()=>checkbox,panorama,horizon,camera,async()=>{});
 const cityEntry={object:panorama.group,bounds:panorama.prewarmBounds};
 const service=createWalkingPrewarm({
   entries:[cityEntry,{object:scenery,bounds:new Sphere(position,1)}],
   schedule:work=>tasks.push(work),
   compile:(object,ctx)=>object===scenery?calls.push('scenery'):compile(object,ctx)
 });
 const toggle=makeToggle(buildingGroup,service,panorama);
 const drain=async()=>{while(tasks.length)await tasks.shift()();};
 try{
   service.update(position,0);await drain();
   assert.deepEqual(calls,['scenery']);
   assert.equal(service.stats.compiled,1);
   checkbox.checked=true;toggle({target:checkbox});
   service.update(position,1);await drain();
   assert.equal(buildingGroup.visible,true);
   assert.deepEqual(calls,['scenery','geometry','shaders']);
   checkbox.checked=false;toggle({target:checkbox});assert.equal(buildingGroup.visible,false);
   checkbox.checked=true;toggle({target:checkbox});service.update(position,2);await drain();
   assert.deepEqual(calls,['scenery','geometry','shaders']);
 }finally{service.dispose();}
});

test('disabling buildings while geometry is prepared skips the city shader submission',async()=>{
 const checkbox={checked:true};
 const panorama={async prepare(){checkbox.checked=false;}};
 const compile=makeCompile(()=>checkbox,panorama,{prepare(){assert.fail('unexpected city shader submission');}},{},async()=>{});
 assert.equal(await compile(panorama.group,{isCurrent:()=>true}),false);
});

test('checkpoint admission respects a building toggle between geometry and shader stages',async()=>{
 const section=source.split('      const needsCity=')[1].split('\n    },\n    commit(destination)')[0];
 const checkpoint=new Function('panoramaVisible','$','panorama','cityHorizon','walkingPrewarm',
   'return async function(position,destination,stage,isCurrent,targetCamera){const needsCity='+section+'}');
 const checkbox={checked:true},stages=[];
 const prepare=checkpoint(()=>true,()=>checkbox,{prepare(){checkbox.checked=false;}},
   {prepare(){assert.fail('unexpected checkpoint shader submission');}},{markPrepared(){assert.fail('skipped skyline marked ready');}});
 await prepare({}, {},async(name,work)=>{stages.push(name);await work();},()=>true,{});
 assert.deepEqual(stages,['mapped city geometry']);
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
