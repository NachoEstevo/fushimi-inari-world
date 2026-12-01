import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {buildOmatsuAltar,omatsuAltarId} from './omatsu-altar.mjs';

const json=file=>JSON.parse(readFileSync(new URL('../geography/'+file,import.meta.url)));
const features=json('features.json'),terrain=json('terrain.json');
const surfaces={height:(x,z)=>heightAt(terrain,x,z)};
const materials=Object.fromEntries(['entryStoneMat','stoneMat','vermilionMat','blackNemakiMat']
 .map(key=>[key,new THREE.MeshStandardMaterial()]));
const site=features.buildings.find(b=>b.id===omatsuAltarId);
function inFootprint(x,z){
 let inside=false;
 for(let i=1;i<site.points.length;i++){
  const a=site.points[i-1],b=site.points[i];
  if((a[2]>z)!==(b[2]>z)&&x<a[0]+(b[0]-a[0])*(z-a[2])/(b[2]-a[2]))inside=!inside;
 }
 return inside;
}

test('the gourd altar and all of its solids stay inside the Ōmatsu footprint opposite Hyōtei',()=>{
 const root=new THREE.Group(),colliders=[];
 const result=buildOmatsuAltar(root,features,surfaces,materials,colliders);
 assert.equal(result.osm,site.id);
 assert.ok(result.batches<=5&&result.triangles<5250);
 assert.equal(result.offerings,9);assert.equal(result.guardians,2);
 const model=root.children[0],local=new THREE.Vector3();
 model.updateMatrixWorld(true);
 model.traverse(o=>{
  if(!o.isMesh)return;
  const pos=o.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
   local.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
   assert.ok(inFootprint(local.x,local.z));
  }
 });
 const gate=colliders.filter(c=>c.args.at(-1)==='omatsu_stone_gate');assert.equal(gate.length,2);
 for(const c of colliders){
  const [x,z]=c.args;
  assert.ok(inFootprint(x,z));
  assert.ok(Math.hypot(x-result.road[0],z-result.road[1])>2.6);
 }
 for(const {args:[x,z,r,lo,hi]} of gate)assert.ok(lo<surfaces.height(x,z)&&hi>surfaces.height(x,z)+1.75&&r<.13);
 const before=colliders.length;
 assert.equal(buildOmatsuAltar(root,features,surfaces,materials,colliders),result);assert.equal(colliders.length,before);
});

test('the altar uses the same facing for either winding and declines a missing site or road',()=>{
 const build=f=>buildOmatsuAltar(new THREE.Group(),f,surfaces,materials,[]);
 const reversed={...site,points:[...site.points].reverse()};
 assert.ok(Math.abs(build({...features,buildings:[reversed]}).gateYaw-build(features).gateYaw)<.002);
 assert.equal(build({...features,paths:[]}),null);assert.equal(build({...features,buildings:[]}),null);
});
