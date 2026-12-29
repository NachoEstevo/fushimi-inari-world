import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {openVisitorModels} from './visitor-models.mjs';
import {visitorFiles,dressVisitor} from './visitor-wardrobe.mjs';
import {upgradeReceptionAttendant} from './reception-attendant.mjs';

async function load(url){
 const b=readFileSync(new URL(url,import.meta.url));
 return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
}
function garment(root){
 let mesh;
 root.traverse(o=>{if(o.material?.name==='Clothes')mesh=o;});
 return mesh;
}
const settled=()=>new Promise(resolve=>setImmediate(resolve));

test('the desk and crowds share one source per file and keep separate colors and hems',async t=>{
 const root=new Group(),person=new Group(),requests=[];
 root.add(person);
 let original,cut,dye;
 t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
  requests.push(url);
  const asset=await load(url);
  if(url.includes('Kimono_Female')){
   original=garment(asset.scene);
   dye=original.material.color.getHex();
   cut=original.geometry.attributes.position.array.slice();
  }
  return asset;
 });
 upgradeReceptionAttendant(person,root);
 await settled();
 assert.ok(person.userData.importedAttendant);
 assert.equal(requests.length,1);
 const desk=garment(person),precinct=openVisitorModels(root),street=openVisitorModels(root);
 const [a,b]=await Promise.all([precinct,street].map(team=>Promise.all(visitorFiles.map(team.load))));
 assert.equal(requests.length,3);
 assert.equal(new Set(requests).size,3);
 for(let i=0;i<a.length;i++){
  assert.equal(a[i],b[i]);
  assert.equal(precinct.fit(a[i]),street.fit(b[i]));
 }
 assert.notEqual(street.fit(b[2],1),street.fit(b[2]),'the counter keeps full-length arms');
 const visitor=clone(precinct.fit(a[2]).scene),other=clone(street.fit(b[2]).scene),colors=new Set();
 dressVisitor(visitor,'entrance',colors);
 dressVisitor(other,'gehaiden',colors);
 const red=garment(visitor),blue=garment(other);
 assert.notEqual(red.material,blue.material);
 assert.equal(red.material.map,blue.material.map);
 assert.notEqual(red.material.color.getHex(),blue.material.color.getHex());
 assert.equal(desk.material.color.getHex(),0xeee9df);
 assert.notEqual(desk.material,original.material);
 assert.notEqual(desk.geometry,original.geometry);
 assert.notDeepEqual(desk.geometry.attributes.position.array,cut);
 assert.deepEqual(original.geometry.attributes.position.array,cut);
 assert.equal(original.material.color.getHex(),dye);
 const released=[];
 for(const resource of [original.geometry,original.material,red.material.map,red.geometry,desk.geometry]){
  resource.addEventListener('dispose',()=>released.push(resource));
 }
 precinct.dispose();precinct.dispose();
 await settled();assert.equal(released.length,0);
 street.dispose();street.dispose();
 await settled();
 assert.equal(released.length,4);
 assert.equal(new Set(released).size,4);
 assert.ok(!released.includes(desk.geometry));
 for(const m of colors)m.dispose();
});

test('a pending load is released once without invalidating the next visit or another world',async t=>{
 const root=new Group(),first=openVisitorModels(root),requests=[];
 let resume,releases=0;
 const suspended=new Promise(resolve=>{resume=resolve;});
 t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
  requests.push(url);
  const asset=await load(url);
  if(requests.length===1){
   garment(asset.scene).geometry.addEventListener('dispose',()=>releases++);
   await suspended;
  }
  return asset;
 });
 const pending=first.load('Kimono_Female');
 await settled();first.dispose();
 const second=openVisitorModels(root),separate=openVisitorModels(new Group());
 const current=await second.load('Kimono_Female'),third=await separate.load('Kimono_Female');
 assert.notEqual(current,third);assert.equal(requests.length,3);
 resume();
 const old=await pending;
 await settled();
 assert.notEqual(old,current);
 assert.equal(releases,1);
 assert.equal(await second.load('Kimono_Female'),current);
 second.dispose();separate.dispose();await settled();
 assert.equal(releases,1);
});

test('a failed source can be retried without another download on successful reuse',async t=>{
 const models=openVisitorModels(new Group());
 let calls=0;
 t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
  if(++calls===1)throw Error('offline');
  return load(url);
 });
 await assert.rejects(models.load('Casual_Female'),/offline/);
 const file=await models.load('Casual_Female');
 assert.equal(await models.load('Casual_Female'),file);
 assert.equal(calls,2);
 models.dispose();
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
