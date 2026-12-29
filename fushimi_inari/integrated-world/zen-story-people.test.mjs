import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {animateAki} from './zen-story-people-motion.mjs';
import {createAkiConversation,createZenStoryPeople} from './zen-story-people.mjs';
import {prepareVisitorTemplate} from './visitor-appearance.mjs';

test('Aki remembers each completed conversation and offers an additional reply only on revisiting',()=>{
 const events=[],story=createAkiConversation(event=>events.push(event));
 for(const site of ['station','view','return']){
  assert.ok(story.open(site));
  const first=story.intro,lines=story.choices;
  assert.equal(story.finish(),false);
  story.open(site);assert.equal(story.intro,first);
  story.respond(0);assert.equal(story.finish(),true);
  story.open(site);assert.notEqual(story.intro,first);
  assert.equal(story.choices.length,lines.length+1);
  assert.ok(!lines.includes(story.choices[0]));
  story.respond(0);assert.equal(story.finish(),false);
 }
 assert.deepEqual(events.map(e=>e.site),['station','view','return']);
});

test('a quick reply eases out of the first gesture before the other arm lifts, then Aki waves',async()=>{
 const b=readFileSync(new URL('../assets/models/visitors/Casual_Male.glb',import.meta.url));
 const source=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const asset=prepareVisitorTemplate(source),root=new Group(),model=asset.scene;
 root.add(model);model.scale.setScalar(1.76/(asset.bounds.max.y-asset.bounds.min.y));
 const motion=animateAki(root,model,asset.animations[0]),camera={position:new Vector3(-1.7,1.54,-.9)};
 const step=(n=1,talking=true)=>{for(let i=0;i<n;i++)motion.update(1/60,camera,'station',talking);};
 const hand=side=>model.getObjectByName('Fist'+side).getWorldPosition(new Vector3());
 step(1,false);const base=hand('R');
 motion.react('greet');step(35);const middle=hand('R');
 assert.ok(middle.y>base.y+.07);
 motion.react('reply');step(1);assert.ok(hand('R').distanceTo(middle)<.09);
 step(45);assert.ok(hand('L').y>hand('R').y+.12);
 motion.react('wave');step(55,false);assert.ok(hand('R').y>base.y+.2);
 step(90,false);assert.ok(hand('R').distanceTo(base)<.06);
 motion.dispose();asset.dispose();
});

test('Aki remembers the agreed framing for one return and preserves the encounter count',()=>{
 for(const frame of [/rooftops/,/hills/]){
  const events=[],story=createAkiConversation(e=>events.push(e));
  const choose=()=>{
   story.open('view');
   const i=story.choices.findIndex(([label])=>frame.test(label));
   assert.ok(story.respond(i));
  };
  choose();
  story.open('return');assert.doesNotMatch(story.intro,frame,'closing without a farewell discards a suggestion');
  choose();assert.equal(story.finish(),true);
  choose();assert.equal(story.finish(),false);
  story.open('return');assert.match(story.intro,frame);
  story.open('return');assert.match(story.intro,frame);
  story.respond(0);assert.equal(story.finish(),true);
  story.open('return');assert.doesNotMatch(story.intro,frame);
  assert.deepEqual(events.map(e=>e.site),['view','return']);
  const resumed=createAkiConversation();
  resumed.seedJourney({moments:{aki:12},photoPrompts:{'kyoto-view':22}});
  resumed.open('return');assert.doesNotMatch(resumed.intro,frame);
 }
});

test('Aki checks the camera in both hands without pointing at the visitor and releases it smoothly',async()=>{
 const b=readFileSync(new URL('../assets/models/visitors/Casual_Male.glb',import.meta.url));
 const source=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const asset=prepareVisitorTemplate(source),root=new Group(),model=asset.scene;
 root.position.set(801.7,164,-212.9);root.add(model);
 const scale=1.76/(asset.bounds.max.y-asset.bounds.min.y);
 model.scale.setScalar(scale);model.position.y=-asset.bounds.min.y*scale;
 const motion=animateAki(root,model,asset.animations[0]);
 const camera={position:root.position.clone().add(new Vector3(-1.58,1.7,0))};
 const body=model.getObjectByName('Rangefinder'),eyes=model.getObjectByName('Gaze');
 const wrists=['FistL','FistR'].map(name=>model.getObjectByName(name));
 const position=node=>node.getWorldPosition(new Vector3());
 const home=body.position.clone(),p=new Vector3();
 let skin;
 model.traverse(m=>{if(m.material?.name==='Skin')skin=m;});
 const index=skin.geometry.attributes.skinIndex;
 const vertices=wrists.map(wrist=>{
  const id=skin.skeleton.bones.indexOf(wrist);
  return Array.from({length:index.count},(_,i)=>i).filter(i=>index.getX(i)===id);
 });
 const step=(count,talking=true)=>{
  for(let i=0;i<count;i++)motion.update(1/60,camera,'view',talking);
  root.updateMatrixWorld(true);skin.skeleton.update();
 };
 step(1,false);motion.react('greet');step(42);
 const height=position(body).y;
 motion.react('camera');step(60);
 for(let i=0;i<6;i++){
  step(7);
  assert.ok(position(body).y>height+.2);
  assert.ok(body.getWorldDirection(p).y<-.3,'lens faces the ground');
  assert.ok(eyes.getWorldDirection(p).angleTo(position(body).sub(position(eyes)))<.21);
  for(const points of vertices){
   let gap=Infinity;
   for(const index of points){
    skin.getVertexPosition(index,p).applyMatrix4(skin.matrixWorld);
    body.worldToLocal(p);
    const distance=Math.max(Math.abs(p.x)-.136,Math.abs(p.y)-.085,Math.abs(p.z)-.055);
    gap=Math.min(gap,distance*scale);
   }
   assert.ok(Math.abs(gap)<.005,'palm meets the case within 5 mm');
  }
 }
 motion.react('wave');
 for(let i=0;i<60;i++){
  const before=wrists.map(position);step(1,false);
  for(const [j,wrist]of wrists.entries())assert.ok(position(wrist).distanceTo(before[j])<.055);
 }
 assert.ok(body.position.equals(home));
 motion.dispose();asset.dispose();
});

test('Aki adapts to evening light without losing the field note or the framing choice',()=>{
 const story=createAkiConversation(),note=['Show a note','I remember.'];
 story.open('station');story.respond(0);story.finish();
 for(const [light,phrase] of [['night',/lantern/],['gold',/last streak/],['day',/patch of sun/]]){
  story.open('station',[],light);
  assert.match(story.choices[0][1],phrase);
 }
 story.open('view',[],'night');assert.match(story.intro,/dark/);
 assert.match(story.choices[2][1],/lights/);
 story.respond(2);story.finish();
 story.open('return',[note],'night');
 assert.match(story.intro,/hills/);assert.ok(story.choices.includes(note));
 assert.doesNotMatch(JSON.stringify(story.choices),/tea/);
});

test('Aki keeps the same spot when a player approaches at the station or lookout',async t=>{
 const b=readFileSync(new URL('../assets/models/visitors/Casual_Male.glb',import.meta.url));
 const source=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const asset=prepareVisitorTemplate(source),root=new Group();
 root.add(asset.scene);
 const assembly={root:new Group(),colliders:[],legacy:{interactables:[]},walkHeight:()=>1,isWalkable:()=>true,
  keihanStation:{spec:{route:{turn:[10,1,3]}}},spatial:{byId:{yotsu:{target:[100,1,50]}}}};
 const camera={position:new Vector3()},visitors={people:[{root,idle:asset.animations[0]}]};
 const actor=createZenStoryPeople({assembly,camera,visitors});
 t.after(()=>{actor.dispose();asset.dispose();});
 await actor.ready;
 for(const site of ['station','view']){
  const [x,y,z]=actor.stats.positions[site];
  for(let i=0;i<42;i++){
   camera.position.set(x-5+i*.2,y+1.7,z);actor.update(.04,i);
   assert.ok(actor.group.visible);
   assert.deepEqual(actor.group.position.toArray(),[x,y,z]);
  }
 }
});

test('passing the lookout without a photo or reply leaves Aki at the station on return',async()=>{
 const assembly={root:new Group(),colliders:[],legacy:{interactables:[]},walkHeight:()=>1,isWalkable:()=>true,
  keihanStation:{spec:{route:{turn:[10,1,3]}}},spatial:{byId:{yotsu:{target:[100,1,50]}}}};
 for(const remembered of [false,true]){
  const camera={position:new Vector3()},actions=[];
  const journey={snapshot:()=>({moments:remembered?{aki:12}:{}})};
  const actor=createZenStoryPeople({assembly,camera,journey,onAction:e=>actions.push(e)});
  await actor.ready;
  const sites=actor.stats.positions;
  camera.position.fromArray(sites.view);actor.update(.04,1);assert.equal(actor.stats.stage,'view');
  camera.position.fromArray(sites.station);actor.update(.04,2);assert.equal(actor.stats.stage,'station');
  assert.equal(actions.length,0);
  actor.dispose();assert.equal(assembly.legacy.interactables.length,0);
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
