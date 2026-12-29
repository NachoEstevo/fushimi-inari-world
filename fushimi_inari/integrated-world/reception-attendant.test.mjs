import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {upgradeReceptionAttendant} from './reception-attendant.mjs';

test('the stamp stays under one palm as the other hand supports the page without crossing',async t=>{
 const bytes=readFileSync(new URL('../assets/models/visitors/Kimono_Female.glb',import.meta.url));
 const asset=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 t.mock.method(GLTFLoader.prototype,'loadAsync',async()=>asset);
 const reception=new Group(),person=new Group();
 reception.rotation.y=-1.53;reception.position.set(30,41,-20);
 person.position.set(2.2,.12,11.83);reception.add(person);
 const animate=upgradeReceptionAttendant(person);
 await new Promise(resolve=>setImmediate(resolve));
 assert.ok(person.userData.importedAttendant);
 const joint=name=>reception.worldToLocal(person.getObjectByName(name).getWorldPosition(new Vector3()));
 let skin,robe;
 person.traverse(mesh=>{if(mesh.material?.name==='Skin')skin=mesh;if(mesh.material?.name==='Clothes')robe=mesh;});
 const {position,skinIndex}=skin.geometry.attributes,hand=[];
 for(let i=0;i<position.count;i++){
  if(skin.skeleton.bones[skinIndex.getX(i)].name==='FistL')hand.push(i);
 }
 assert.ok(hand.length>30);
 const point=new Vector3(),stamp=new Vector3(),handle=new Group();reception.add(handle);
 for(let i=0;i<120;i++){
  const progress=(i%60)/60;
  person.rotation.x=.025*Math.sin(Math.PI*progress);
  animate(i*30,progress,handle);reception.updateMatrixWorld(true);
  const cloth=robe.geometry.attributes.position;
  let front=-Infinity;
  for(let j=0;j<cloth.count;j++)if(cloth.getY(j)<1.2){
   robe.getVertexPosition(j,point);point.applyMatrix4(robe.matrixWorld);reception.worldToLocal(point);
   if(point.y<1.16)front=Math.max(front,point.z);
  }
  assert.ok(Number.isFinite(front)&&front<11.645,`hem in front of the counter at ${front}`);
  const {x,y,z}=handle.position;
  assert.ok(y>=1.2575,'plate never sinks under the desk');
  if(x-.0325<2.413)assert.ok(y>=1.2819,'clear the mat and the sheet');
  if(progress===0){assert.ok(x-.0325>2.413);assert.equal(y,1.2575);}
  if(progress===.5){
   assert.equal(x,2.25);assert.ok(Math.abs(y-1.282)<1e-6);assert.ok(Math.abs(z-12.04)<1e-6);
  }
  stamp.set(x,y+.132,z);
  const left=joint('FistL'),right=joint('FistR');
  assert.ok(left.x-right.x>.17);
  assert.ok(joint('LowerArmL').x-joint('LowerArmR').x>.36);
  assert.ok(Math.abs(left.y-stamp.y)<.015);
  assert.ok(right.y>1.31&&right.y<1.36);
  let nearest=Infinity;
  for(const index of hand){
   skin.getVertexPosition(index,point);point.applyMatrix4(skin.matrixWorld);
   nearest=Math.min(nearest,reception.worldToLocal(point).distanceTo(stamp));
  }
  assert.ok(nearest<.021,'the hand reaches the top of the wooden handle');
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
