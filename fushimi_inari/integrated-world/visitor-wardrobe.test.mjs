import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {prepareVisitorTemplate} from './visitor-appearance.mjs';
import {dressVisitor,visitorFiles,visitorTemplate} from './visitor-wardrobe.mjs';

test('one prepared rig serves the hikers, the older visitor and Aki with independent clothing and controls',async()=>{
 const b=readFileSync(new URL('../assets/models/visitors/Casual_Male.glb',import.meta.url));
 const source=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const asset=prepareVisitorTemplate(source),owned=new Set();
 const rigs=new Set();
 function dress(site,template=asset.scene){
  const model=clone(template),elder=dressVisitor(model,site,owned),parts=[],skins=new Set();
  model.traverseVisible(o=>{
   if(!o.isSkinnedMesh)return;
   parts.push(o.material.name);skins.add(o.skeleton);
   if(o.material.userData.visitorCloth)assert.equal(o.material.map,o.material.bumpMap);
  });
  assert.equal(skins.size,1);
  assert.ok(parts.length<=6);
  const [skin]=skins;
  assert.ok(!rigs.has(skin));rigs.add(skin);
  return {model,parts,elder};
 }
 const hiker=dress('reception');
 assert.ok(hiker.parts.includes('Backpack')&&hiker.parts.includes('Tee')&&!hiker.parts.includes('Thread'));
 const elder=dress('romon');
 assert.ok(elder.elder&&elder.parts.includes('Cardigan')&&elder.parts.includes('Buttons'));
 assert.equal(elder.model.getObjectByName('Maturity').scale.y,1);
 const customer=dress('west-food-street-1');
 assert.ok(customer.parts.includes('Visor')&&customer.parts.includes('Shirt')&&!customer.parts.includes('Thread'));
 const aki=dress('aki',hiker.model);
 assert.ok(aki.parts.includes('Camera')&&aki.parts.includes('Shirt')&&!aki.parts.includes('Backpack'));
 assert.equal(aki.model.getObjectByName('Frames').scale.y,1);
 const thumb=aki.model.getObjectByName('BookThumb');
 assert.ok(thumb.quaternion.angleTo(asset.scene.getObjectByName('BookThumb').quaternion)<1e-6);
 assert.ok(thumb.quaternion.angleTo(hiker.model.getObjectByName('BookThumb').quaternion)>.55);
 assert.ok(hiker.model.getObjectByName('Frames').scale.y<.01&&hiker.model.getObjectByName('Maturity').scale.y<.01);
 assert.equal(owned.size,12,'each actor owns just the hair, top and trousers');
 for(const material of owned)material.dispose();
 for(const rig of rigs)rig.dispose();
 asset.dispose();
});

test('a long-haired visitor, a walker in a scarf and the older woman have distinct silhouettes on one skin',async()=>{
 const b=readFileSync(new URL('../assets/models/visitors/Casual_Female.glb',import.meta.url));
 const source=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const asset=prepareVisitorTemplate(source),owned=new Set();
 function wear(site){
  const model=clone(asset.scene),elder=dressVisitor(model,site,owned);
  const parts=new Set(),skins=new Set();
  model.traverseVisible(o=>{
   if(!o.isSkinnedMesh)return;
   parts.add(o.material.name);skins.add(o.skeleton);
  });
  const feature=name=>model.getObjectByName(name).scale.y;
  assert.ok(parts.size<=6&&skins.size===1);
  for(const skin of skins)skin.dispose();
  return {elder,parts,locks:feature('Locks'),pin:feature('Pin'),maturity:feature('Maturity')};
 }
 const water=wear('temizuya'),street=wear('hommachi-north'),elder=wear('omotesando-west');
 assert.ok(water.pin===1&&water.parts.has('Satchel')&&!water.elder);
 assert.ok(street.pin<.01&&street.parts.has('Scarf')&&!street.elder);
 assert.ok(elder.pin<.01&&elder.elder&&elder.parts.has('Cardigan')&&elder.parts.has('Buttons'));
 assert.ok(water.locks>street.locks&&street.locks>elder.locks);
 assert.ok(elder.maturity===1&&water.maturity<.01&&street.maturity<.01);
 for(const material of owned)material.dispose();
 asset.dispose();
});

test('the same roles keep the right hat, apron and hand even when a path or another stall is omitted',()=>{
 const file=site=>visitorFiles[visitorTemplate(site)];
 for(const site of ['reception','soft-serve','aki','romon'])assert.equal(file(site),'Casual_Male');
 for(const site of ['grill','west-food-street-arrival','hommachi-south-rest'])assert.equal(file(site),'Casual_Female');
 for(const site of ['senbei','entrance','gehaiden'])assert.equal(file(site),'Kimono_Female');
});

test('stall embroidery and folds keep the source clothing intact and add no material batches',async()=>{
 let bytes=0;
 for(const [site,count,tailored] of [['ina',5,['Apron']],['senbei',4,['Clothes','Hair']]]){
  const file=visitorFiles[visitorTemplate(site)];
  const b=readFileSync(new URL('../assets/models/visitors/'+file+'.glb',import.meta.url));
  const source=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
  const asset=prepareVisitorTemplate(source,{armFactor:1}),model=clone(asset.scene),owned=new Set();
  const donors=new Map();
  asset.scene.traverse(o=>{
   if(!o.isMesh||!tailored.includes(o.material.name))return;
   const {position,color}=o.geometry.attributes;
   donors.set(o.material.name,{mesh:o,positions:position.array.slice(),colors:color.array.slice()});
  });
  dressVisitor(model,site,owned);
  let meshes=0;
  const skins=new Set();
  model.traverseVisible(o=>{
   if(!o.isSkinnedMesh)return;
   meshes++;
   skins.add(o.skeleton);
   const name=o.material.name,donor=donors.get(name);
   if(!donor)return;
   const {mesh,positions,colors}=donor,g=o.geometry;
   assert.deepEqual(mesh.geometry.attributes.position.array,positions);
   assert.deepEqual(mesh.geometry.attributes.color.array,colors);
   assert.notEqual(g,mesh.geometry);
   assert.ok(owned.has(g));
   assert.equal(o.material.map,mesh.material.map);
   if(name==='Apron')assert.equal(o.material,mesh.material);
   else assert.equal(g.index.count,mesh.geometry.index.count);
   bytes+=Object.values(g.attributes).reduce((sum,a)=>sum+a.array.byteLength,g.index.array.byteLength);
   donors.delete(name);
  });
  assert.equal(meshes,count);
  assert.equal(donors.size,0);
  assert.equal(skins.size,1);
  for(const resource of owned)resource.dispose();
  for(const skin of skins)skin.dispose();
  asset.dispose();
 }
 assert.ok(bytes<104*1024,'includes the complete tea apron, cap, kimono and hair');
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
