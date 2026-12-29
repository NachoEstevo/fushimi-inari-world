import test from 'node:test';import assert from 'node:assert/strict';import {PerspectiveCamera} from 'three';import {createZenSeatedCamera} from './zen-seated-camera.mjs';
test('seat owns one camera, pauses during overlays and restores exact standing pose once',()=>{
 const camera=new PerspectiveCamera();camera.position.set(2,3,4);camera.lookAt(2,3,0);const p=camera.position.clone(),q=camera.quaternion.clone(),calls=[],controls={enabled:true};let leaves=0;
 const seat=createZenSeatedCamera({camera,controls,walker:{pause:v=>calls.push(v)}});assert.equal(seat.sit({position:[3,2,5],target:[3,2,0],onLeave:()=>leaves++}),true);assert.equal(seat.sit({position:[4,2,6],target:[3,2,0]}),false);
 seat.update(.2,{paused:true});assert.deepEqual(camera.position.toArray(),p.toArray());seat.update(1,{paused:false});assert.ok(camera.position.distanceTo(p)>.1);assert.equal(controls.enabled,false);
 seat.stand();assert.deepEqual(camera.position.toArray(),p.toArray());assert.ok(camera.quaternion.angleTo(q)<1e-6);seat.stand();assert.equal(leaves,1);assert.equal(calls.at(-1),false);seat.dispose();assert.equal(seat.active,false);
});
test('invalid poses never take camera ownership and disposal restores an active seat',()=>{const camera=new PerspectiveCamera(),controls={enabled:false},walker={pause(){}};const seat=createZenSeatedCamera({camera,controls,walker});assert.equal(seat.sit({position:[NaN,0,0],target:[0,0,0]}),false);assert.equal(seat.active,false);seat.sit({position:[1,2,3],target:[0,1,0]});seat.dispose();assert.deepEqual(camera.position.toArray(),[0,0,0]);assert.equal(seat.sit({position:[1,2,3],target:[0,1,0]}),false);});
test('reduced motion uses the supported seat pose without a travelling camera',()=>{const camera=new PerspectiveCamera(),seat=createZenSeatedCamera({camera,walker:{pause(){}},controls:{enabled:true},reducedMotion:()=>true});seat.sit({position:[2,1.3,4],target:[2,1.3,0]});seat.update(0);assert.deepEqual(camera.position.toArray(),[2,1.3,4]);seat.dispose();});
test('head look is bounded, smooth, paused, reset between seats and restores the original rotation',()=>{
 const camera=new PerspectiveCamera(),controls={enabled:true},seat=createZenSeatedCamera({camera,controls,walker:{paused:true,pause(v){this.paused=v;}}});
 const original=camera.quaternion.clone();seat.sit({position:[1,2,3],target:[1,2,0]});seat.update(1);const fixed=camera.position.clone();seat.look(100,100);seat.update(.12);
 const first=camera.quaternion.clone();assert.ok(first.angleTo(original)>0);seat.update(1,{paused:true});assert.ok(camera.quaternion.angleTo(first)<1e-7);seat.update(10);
 const direction=camera.getWorldDirection(new (camera.position.constructor)());assert.ok(Math.abs(direction.x)<=Math.SQRT1_2+.001);assert.ok(Math.abs(direction.y)<=Math.sin(Math.PI/15)+.001);assert.deepEqual(camera.position.toArray(),fixed.toArray());
 seat.look(NaN,1);const clamped=camera.quaternion.clone();seat.update(1);assert.ok(camera.quaternion.angleTo(clamped)<1e-5);seat.stand();assert.ok(camera.quaternion.angleTo(original)<1e-7);seat.sit({position:[1,2,3],target:[1,2,0]});seat.update(2);assert.ok(camera.quaternion.angleTo(original)<1e-7);seat.dispose();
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
