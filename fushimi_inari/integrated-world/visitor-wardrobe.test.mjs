import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {prepareVisitorTemplate} from './visitor-appearance.mjs';
import {dressVisitor} from './visitor-wardrobe.mjs';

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
 assert.ok(hiker.parts.includes('Backpack'));
 const elder=dress('romon');
 assert.ok(elder.elder&&elder.parts.includes('Cardigan')&&elder.parts.includes('Buttons'));
 assert.equal(elder.model.getObjectByName('Maturity').scale.y,1);
 const customer=dress('west-food-street-1');
 assert.ok(customer.parts.includes('Visor')&&customer.parts.includes('Tee'));
 const aki=dress('aki',hiker.model);
 assert.ok(aki.parts.includes('Camera')&&aki.parts.includes('Shirt')&&!aki.parts.includes('Backpack'));
 assert.equal(aki.model.getObjectByName('Frames').scale.y,1);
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
