import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {printBounds} from './keihan-merchant-print.mjs';
import {dessertCounter,coaster} from './keihan-dessert-counter.mjs';
import {dangoCounter,sauceBottles} from './keihan-grill-counter.mjs';

function fixtures(draw,width){
 const d=merchantDisplay([0,0],[0,1],0);
 draw(d,width);
 return new THREE.Mesh(d.finish());
}

test('the ice cream shop has a backed staff opening and a readable pair of printed cup stacks',()=>{
 const width=4.32,center=width/2-.94;
 const mesh=fixtures(dessertCounter,width);
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,0,-1));
 function sample(x,y,id){
  ray.ray.origin.set(x,y,0);
  const hit=ray.intersectObject(mesh)[0];
  assert.ok(hit,id);
  const [u,v,s,t]=printBounds(id);
  assert.ok(hit.uv.x>u&&hit.uv.x<s&&hit.uv.y>v&&hit.uv.y<t,id);
  return hit.distance;
 }
 assert.ok(sample(0,1.47,'screen')>1.33,'the staff strip remains open');
 assert.ok(sample(center-.0185,1.671,'teaCup')>1);
 assert.ok(sample(center+.1425,1.671,'soyCup')>1);
 assert.ok(sample(center+.08,1.85,'tile')>1.34);
});

test('the two flavours rest on coloured coasters at the same height',()=>{
 const matcha=coaster('matcha'),tofu=coaster('tofu');
 assert.notDeepEqual(matcha.attributes.color.array,tofu.attributes.color.array);
 for(const g of [matcha,tofu]){
  g.computeBoundingBox();assert.equal(g.boundingBox.min.y,0);
  assert.ok(g.index.count/3<90);
  const ray=new THREE.Raycaster(new THREE.Vector3(.013,.18,.01),new THREE.Vector3(0,-1,0));
  const hits=ray.intersectObject(new THREE.Mesh(g));
  assert.equal(hits.length,1);
  assert.ok(Math.abs(hits[0].point.y-.016)<1e-6);
 }
});

test('the grates support the existing skewers, and each condiment faces the customer',()=>{
 const w=3.43,grates=fixtures(dangoCounter,w);
 for(const x of [w*.18,-w*.17]){
  const ray=new THREE.Raycaster(new THREE.Vector3(x,1.18,-.43),new THREE.Vector3(0,-1,0),0,.13);
  const hit=ray.intersectObject(grates)[0];
  assert.ok(hit&&Math.abs(hit.point.y-1.111)<1e-6);
 }
 const labels=[];
 sauceBottles({cylinder(){},put(g,key){
  assert.equal(key,'print');
  labels.push(new THREE.Mesh(g));
 }},w,1.02);
 const regions=new Set();
 for(let i=0;i<3;i++){
  const ray=new THREE.Raycaster(new THREE.Vector3(w-.27-i*.09,1.085,0),new THREE.Vector3(0,0,1));
  const hit=ray.intersectObjects(labels)[0];
  assert.ok(hit&&hit.distance<.332);
  assert.ok(hit.uv.x>.95&&hit.uv.x<1&&hit.uv.y>.13&&hit.uv.y<.5);
  regions.add(hit.uv.y);
 }
 assert.equal(regions.size,3);
});
