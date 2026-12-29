import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {dressMitsurugiAltar} from './mitsurugi-altar.mjs';

function compound(){
 const root=new THREE.Group(),inner=new THREE.Group(),dark=new THREE.MeshStandardMaterial({color:0x3a281d,map:new THREE.Texture()});root.add(inner);
 const put=(g,x,y,z)=>{const m=new THREE.Mesh(g,dark);m.position.set(x,y,z);inner.add(m);return m;};
 put(new THREE.BoxGeometry(1.15,.88,.65),-1.18,1.46,-1.5);put(new THREE.BoxGeometry(1.15,.88,.65),1.18,1.46,-1.5);
 put(new THREE.BoxGeometry(1.45,.68,.82),0,1.36,-.36);const post=put(new THREE.BoxGeometry(.4,3,.4),1.8,2.7,0);
 for(const s of [-1,1])for(const x of [.86,1.18,1.5])put(new THREE.BoxGeometry(.16,.26,.16),s*x,2.03,-1.5);
 root.scale.set(.338,1,.4576);return {root,inner,dark,post};
}

test('the Mitsurugi altar replaces its nine blocks and lightens only its own timber',()=>{
 const {root,inner,dark,post}=compound(),report=dressMitsurugiAltar(root,{});
 assert.equal(report.tables,2);assert.deepEqual(inner.children,[post]);
 assert.notEqual(post.material,dark);assert.equal(post.material.map,null);assert.equal(dark.color.getHex(),0x3a281d);
 const altar=root.getObjectByName('Mitsurugi altar'),box=new THREE.Box3().setFromObject(altar);
 // Offerings stay inside the mapped shrine and stand on the original floor.
 assert.ok(box.min.x>-.72&&box.max.x<.72&&box.min.y>=1.01&&box.max.y<2.35,JSON.stringify(box));
 for(const v of altar.children[0].geometry.attributes.position.array)assert.ok(Number.isFinite(v));
});

test('an unfamiliar compound is left alone',()=>{
 const root=new THREE.Group();root.add(new THREE.Mesh(new THREE.BoxGeometry()));
 assert.equal(dressMitsurugiAltar(root,{}),null);assert.equal(root.children.length,1);
});

test('candle cupboards lose the flat brown plane and gain lit boards, shelves and a lamp each',()=>{
 const {root,inner}=compound(),house=new THREE.Group();house.position.set(-2.6,1,.3);inner.add(house);
 const back=new THREE.Mesh(new THREE.PlaneGeometry(1.25*.88,(1.6-.86)*.82),new THREE.MeshBasicMaterial());back.position.set(0,1.16,.62*.505);house.add(back);
 const {candleLamps}=dressMitsurugiAltar(root,{});
 assert.equal(candleLamps.length,1);assert.equal(back.parent,null);
 const lining=house.children.find(m=>m.material?.name==='Candlelit cupboard lining'),p=lining.geometry.attributes.position,c=lining.geometry.attributes.color;
 const at=(x,y)=>{let best=0,d=9;for(let i=0;i<p.count;i++){const e=Math.hypot(p.getX(i)-x,p.getY(i)-y);if(e<d){d=e;best=i;}}return c.getX(best);};
 assert.ok(at(0,1.04)>2*at(0,.84)&&at(0,1.32)>at(.53,1.46),'boards glow beside the flames');
 for(const v of c.array)assert.ok(v>=0&&v<=1);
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
