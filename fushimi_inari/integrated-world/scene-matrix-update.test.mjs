import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/webgpu';
import {createSceneMatrixUpdate} from './scene-matrix-update.mjs';

function random(seed){return()=>{seed=Math.imul(seed^(seed>>>15),2246822519)+0x9e3779b9|0;return ((seed^(seed>>>13))>>>0)/2**32;};}
// Two identical trees: one advanced by Three, the other by the scene pass.
function trees(count=160){
 const build=()=>{
  const next=random(7),scene=new THREE.Scene(),nodes=[scene];
  for(let i=1;i<count;i++){
   const type=i%23===0?'skinned':i%4===0?'mesh':'group';
   const node=type==='skinned'?new THREE.SkinnedMesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial()):type==='mesh'?new THREE.Mesh():new THREE.Group();
   node.position.set(next()*9,next()*9,next()*9);node.rotation.set(next(),next(),next());node.scale.setScalar(.5+next());
   nodes[Math.floor(next()*nodes.length)].add(node);nodes.push(node);
  }
  return {scene,nodes};
 };
 return [build(),build()];
}
const shown=node=>{for(let o=node;o;o=o.parent)if(!o.visible)return false;return true;};

test('visible world matrices equal the stock pass through movement, visibility, freezing and reparenting',()=>{
 const [stock,fast]=trees(),pass=createSceneMatrixUpdate(fast.scene,{hiddenRefreshFrames:9}),next=random(41);
 let compared=0;const frozenAt=new Map();
 for(let frame=0;frame<240;frame++){
  for(let k=0;k<6;k++){
   const i=1+Math.floor(next()*(stock.nodes.length-1)),action=Math.floor(next()*7),x=next()*5,y=next();
   const parent=Math.floor(next()*i);
   // Documented contract: a hand-written matrix is drawn before it is released.
   if(action===5&&!stock.nodes[i].matrixAutoUpdate&&!(frozenAt.get(i)<frame&&shown(stock.nodes[i])))continue;
   if(action===5&&stock.nodes[i].matrixAutoUpdate){if(!shown(stock.nodes[i]))continue;frozenAt.set(i,frame+1);}
   for(const {nodes}of [stock,fast]){
    const node=nodes[i];
    if(action===0)node.position.x=x;
    else if(action===1)node.rotation.y=x;
    else if(action===2)node.scale.y=.3+y;
    else if(action===3)node.visible=!node.visible;
    else if(action===4)nodes[parent].add(node);
    else if(action===5){node.matrixAutoUpdate=!node.matrixAutoUpdate;if(!node.matrixAutoUpdate){node.matrix.makeTranslation(x,y,1);node.matrixWorldNeedsUpdate=true;}}
    else node.quaternion.setFromAxisAngle(new THREE.Vector3(0,1,0),y);
   }
  }
  stock.scene.updateMatrixWorld();pass.update();
  stock.nodes.forEach((node,i)=>{
   if(!shown(node))return;compared++;
   assert.deepEqual(fast.nodes[i].matrixWorld.elements,node.matrixWorld.elements,`frame ${frame}, node ${i}`);
   if(node.isSkinnedMesh)assert.deepEqual(fast.nodes[i].bindMatrixInverse.elements,node.bindMatrixInverse.elements);
  });
 }
 assert.ok(compared>5000,`compared ${compared}`);
});

test('a still world is not recomposed and hidden branches catch up on reappearing and on full passes',()=>{
 const scene=new THREE.Scene(),owner=new THREE.Group(),hidden=new THREE.Group(),leaf=new THREE.Mesh();
 scene.add(owner);owner.add(hidden);hidden.add(leaf);leaf.position.x=2;
 let composed=0;for(const o of [scene,owner,hidden,leaf]){const update=o.updateMatrix;o.updateMatrix=function(){composed++;return update.call(this);};}
 const pass=createSceneMatrixUpdate(scene,{hiddenRefreshFrames:4});
 pass.update();assert.equal(composed,4);assert.equal(leaf.matrixWorld.elements[12],2);
 pass.update();assert.equal(composed,4,'nothing moved');
 hidden.visible=false;owner.position.x=10;pass.update();assert.equal(composed,5);assert.equal(leaf.matrixWorld.elements[12],2,'waits while hidden');
 hidden.visible=true;pass.update();assert.equal(leaf.matrixWorld.elements[12],12,'owner movement survived being hidden');
 pass.update();hidden.visible=false;leaf.position.x=5;pass.update();pass.update();pass.update();
 assert.equal(leaf.matrixWorld.elements[12],12);pass.update();assert.equal(leaf.matrixWorld.elements[12],15,'full pass refreshes hidden objects');
});

test('an explicit scene override keeps ownership of its update',()=>{
 const scene=new THREE.Scene();let calls=0;scene.updateMatrixWorld=()=>{calls++;};
 createSceneMatrixUpdate(scene).update();assert.equal(calls,1);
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
