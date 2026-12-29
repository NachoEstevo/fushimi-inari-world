import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {createTextureStreaming} from './texture-streaming.mjs';

// The viewer owns DOM/bootstrap side effects. Execute its actual preparation
// callbacks with controlled dependencies rather than importing the whole app.
// Windows checkouts carry CRLF; the excerpt markers below are written with LF.
const source=readFileSync(new URL('./viewer.mjs',import.meta.url),'utf8').replace(/\r\n/g,'\n');
const expression=(start,end)=>source.slice(source.indexOf(start)+start.length,source.indexOf(end,source.indexOf(start))).trim();
const deferredExpression=expression('const compileGroup=',';\n    await (renderPreparation');
const deferredQueueExpression=expression('await (renderPreparation',');\n    group.updateWorldMatrix');
const qualityExpression=expression('onRenderQuality:',',\n    onDetailDistance:');
const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};};
const tick=()=>new Promise(resolve=>setImmediate(resolve));

function fixture({stream,compile=async()=>{},applyQuality}={}){
 const events=[],camera={position:new THREE.Vector3()},controls={enabled:false},pauses=[];
 const quality={mode:'balanced',async setMode(value){events.push('quality');await applyQuality?.(value);quality.mode=value;}};
 const preset={setAttribute(key,value){this[key]=value;},removeAttribute(key){delete this[key];}};
 const dependencies={
  camera,quality,controls,textureStreaming:stream,scene:{},group:{},query:new URLSearchParams(),
  walkingPrewarm:{setBlocked:()=>events.push('block'),awaitIdle:async()=>events.push('idle'),setRadius(){},invalidate:()=>events.push('invalidate')},
  compileAddedGroup:async()=>{events.push('compile');await compile();},compilationLights:{getLights(){}},
  renderPreparation:{run:async work=>work()},viewingDistance:{setQuality(){}},sunShadows:{setQuality(){}},prewarmViewRadius:()=>100,
  walkingPreparationBounds:new Map(),yieldPreparation:async()=>{},renderBuildAudit:null,reportWalkingNeighborhood(){},
  prepareWalkingNeighborhood:async options=>{events.push('neighborhood');assert.equal(options.camera,camera);assert.equal(options.position,camera.position);},
  leafLight:{setEnabled(){},stats:{}},sunShafts:{setQuality(){},update(){},mesh:{}},
  appearance:{prepare:async()=>events.push('appearance'),stats:{}},zen:{prepare:async()=>events.push('zen')},compileZen(){},assembly:{keihanStation:{group:{}}},
  photo:{active:false},menu:{active:false},journal:{active:false},arrival:null,sectorPreparation:{busy:false},
  document:{body:{dataset:{},classList:{contains:()=>false}}},walker:{active:false,pause:value=>pauses.push(value)},allowDebugCamera:true,$:id=>id==='render-quality'?preset:{disabled:true}
 };
 const make=new Function(...Object.keys(dependencies),`let qualityPending=0;return {deferred:${deferredExpression},changeQuality:${qualityExpression},get pending(){return qualityPending;}};`);
 return Object.assign(make(...Object.values(dependencies)),{events,camera,quality,controls,pauses,preset});
}

test('quality preparation waits for actual final-tier images before configuring/render preparation',async()=>{
 const image=deferred(),stream=createTextureStreaming({loadImage:()=>image.promise}),scene=new THREE.Scene();
 const texture=stream.load('../assets/textures/readiness.png'),clone=texture.clone();
 scene.add(new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial({map:texture})),new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial({map:clone})));stream.index(scene);
 const f=fixture({stream,applyQuality(){assert.equal(texture.image.width,256);assert.equal(clone.image.width,256);}});
 const work=f.changeQuality('high');await tick();
 assert.equal(f.pending,1);assert.equal(f.preset['aria-busy'],'true');assert.equal(f.quality.mode,'balanced');assert.equal(texture.image.width,1);assert.ok(!f.events.includes('compile'));
 image.resolve({width:256,height:256});await work;
 assert.equal(f.pending,0);assert.equal(f.preset['aria-busy'],undefined);assert.equal(f.preset.value,'high');assert.equal(f.quality.mode,'high');assert.ok(f.events.indexOf('quality')<f.events.indexOf('compile'));assert.deepEqual(f.pauses,[false]);
 assert.ok(f.events.indexOf('invalidate')<f.events.indexOf('neighborhood'));assert.equal(f.events.at(-1),'neighborhood','prepared owner generation is not invalidated after readiness');
});

test('failed image readiness restores the active texture tier and releases the transition owner',async()=>{
 const gate=deferred(),modes=[],stream={setMode:value=>modes.push(value),prepareAt:()=>gate.promise};
 const f=fixture({stream}),work=f.changeQuality('high');await tick();gate.reject(Error('Image preparation timed out'));
 await assert.rejects(work,/timed out/);assert.deepEqual(modes,['high','balanced']);assert.equal(f.quality.mode,'balanced');
 assert.equal(f.pending,0);assert.deepEqual(f.pauses,[false]);assert.equal(f.controls.enabled,true);assert.ok(!f.events.includes('compile'));
});

test('failed quality configuration also restores streaming to the active renderer tier',async()=>{
 const modes=[],stream={setMode:value=>modes.push(value),prepareAt:async()=>{}},f=fixture({stream,applyQuality(){throw Error('Quality unavailable');}});
 await assert.rejects(f.changeQuality('high'),/Quality unavailable/);assert.deepEqual(modes,['high','balanced']);assert.equal(f.pending,0);assert.ok(!f.events.includes('compile'));
});

test('deferred building shaders wait for texture readiness and never compile failed preparation',async()=>{
 for(const failed of [false,true]){
  const gate=deferred(),f=fixture({stream:{prepareAt:()=>gate.promise}}),work=f.deferred();await tick();
  assert.deepEqual(f.events,['block','idle']);
  if(failed){gate.reject(Error('No destination images'));await assert.rejects(work,/destination images/);assert.ok(!f.events.includes('compile'));}
  else{gate.resolve();await work;assert.deepEqual(f.events,['block','idle','compile']);}
 }
});

test('the viewer keeps frames flowing for detached groups and reserves exclusive work for the shared renderer',async()=>{
 const runGroup=new Function('renderPreparation','compileGroup',`return (renderPreparation${deferredQueueExpression});`);
 const frameGate=expression('const captureOwnsCamera=(shadowRouteAudit?.update(time)??false)||(showcase?.update(time)??false);','if(showcase?.preparing)return;');
 const frame=new Function('renderPreparation',`${frameGate}\nreturn true;`);
 const events=[];
 const queue={busy:true,blocksRendering:false,runDetached:async compile=>{events.push('detached');return compile();}};
 const compile=async()=>{events.push('compile');assert.equal(frame(queue),true);};
 await runGroup(queue,compile);await runGroup(null,compile);
 assert.deepEqual(events,['detached','compile','compile']);
 queue.blocksRendering=true;
 assert.equal(frame(queue),undefined);
});

test('startup awaits the platform neighborhood with the real camera before it can release the welcome sheet',async()=>{
 const start=source.indexOf("loadingStage('Preparing nearby walking details…'"),end=source.indexOf('\n  if(arrivalPrepared){',start);
 const startup=source.slice(start,end),camera=new THREE.PerspectiveCamera();camera.position.set(20,2,30);
 for(const arrivalPrepared of [true,false]){
  const ready=deferred(),calls=[],expected=arrivalPrepared?[1,2,3]:camera.position.toArray();let finished=false;
  const dependencies={THREE,camera,arrivalPrepared,assembly:{keihanStation:{spec:{arrival:{platformPose:{position:[1,2,3]}}}}},
   loadingStage:()=>{},walkingPreparationBounds:new Map(),scene:{},quality:{},textureStreaming:{},walkingPrewarm:{},yieldPreparation:async()=>{},
   compilationLights:{getLights(){}},renderBuildAudit:null,reportWalkingNeighborhood(){},prewarmViewRadius:()=>100,
   prepareWalkingNeighborhood:async options=>{calls.push(options);await ready.promise;}};
  const run=new Function(...Object.keys(dependencies),`return async()=>{${startup}};`)(...Object.values(dependencies));
  const work=run().then(()=>finished=true);await tick();assert.equal(finished,false);assert.equal(calls.length,1);
  assert.equal(calls[0].camera,camera);assert.deepEqual(calls[0].position.toArray(),expected);assert.equal(calls[0].radius,164);
  ready.resolve();await work;assert.equal(finished,true);assert.deepEqual(camera.position.toArray(),[20,2,30]);
 }
});

test('High waits for volume preparation before releasing the transition or compiling other content',async()=>{
 const gate=deferred(),f=fixture({stream:{setMode(){},prepareAt:async()=>{}}});
 f.quality.shaftDepth={};f.quality.prepareShafts=async()=>{f.events.push('volume');await gate.promise;};
 const work=f.changeQuality('high');await tick();
 assert.equal(f.pending,1);assert.ok(f.events.includes('volume'));assert.ok(!f.events.includes('appearance'));
 gate.resolve();await work;assert.equal(f.pending,0);
 assert.ok(f.events.indexOf('quality')<f.events.indexOf('volume'));
 assert.ok(f.events.indexOf('volume')<f.events.indexOf('appearance'));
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
