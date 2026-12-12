import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {peakWaysideRoof} from './peak-wayside-roofs.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const targets=[
 ['sannomine','way/1273249158',4],
 ['ninomine','way/1271063749',2],
 ['summit','way/1271062687',2]
];

test('the three roof footprints keep their small eave extent and only the supports block movement',()=>{
 const ground=(x,z)=>212+x*.16-z*.023;
 for(const [zone,id,n] of targets){
  const {points}=features.buildings.find(o=>o.id===id);
  const colliders=[],faces=[];
  const report=peakWaysideRoof(zone,features,v=>faces.push(v),ground,()=>false,colliders);
  assert.equal(report,id);
  assert.equal(colliders.length,n);
  assert.ok(faces.length*2<240);
  for(const face of faces)for(const [x,y,z] of face){
   assert.ok(Number.isFinite(x+y+z));
   assert.ok(y-ground(x,z)<2.811);
   assert.ok(x>=Math.min(...points.map(p=>p[0]))-.01&&x<=Math.max(...points.map(p=>p[0]))+.01);
   assert.ok(z>=Math.min(...points.map(p=>p[2]))-.01&&z<=Math.max(...points.map(p=>p[2]))+.01);
  }
  for(const {type,args:[x,z,r,min,max,tag]} of colliders){
   assert.equal(type,'cylinder');assert.equal(r,.09);assert.equal(tag,'peak_roof_post');
   assert.equal(min,ground(x,z));assert.ok(max-min>1.9&&max-min<2.59);
  }
 }
});

test('Ninomine roof leaves the neighbouring mapped torii and its footing clear',()=>{
 const gate={type:'cylinder',args:[1034.266241,-1.543526,.26098,216.55,221.38,'mountain_torii']};
 const colliders=[gate],points=[];
 const face=p=>points.push(...p);
 assert.ok(peakWaysideRoof('ninomine',features,face,()=>217,()=>false,colliders));
 const [x,z,r]=gate.args;
 assert.ok(Math.min(...points.map(([u,,v])=>Math.hypot(u-x,v-z)-r))>.15);
});

test('a changed footprint, unsupported ground or incursion by a moving route cannot leave a partial roof or invisible posts',()=>{
 const f=features.buildings.find(o=>o.id==='way/1271062687');
 const blocked={type:'cylinder',args:[1163.62,16.9,.2,231,235,'mountain_torii']};
 for(const [buildings,floor,route,obstacles]of [
  [[{...f,tags:{building:'yes'}}],()=>231,()=>false,[]],
  [[{...f,points:f.points.slice(1)}],()=>231,()=>false,[]],
  [[f],()=>null,()=>false,[]],
  [[f],()=>231,()=>true,[]],
  [[f],()=>231,()=>false,[blocked]]
 ]){
  const colliders=[...obstacles];
  assert.equal(peakWaysideRoof('summit',{buildings},()=>assert.fail('roof geometry emitted'),floor,route,colliders),null);
  assert.deepEqual(colliders,obstacles);
 }
});
