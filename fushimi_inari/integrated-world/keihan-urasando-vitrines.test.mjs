import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {giftRecess,teaService} from './keihan-urasando-vitrines.mjs';
import {mochiStand,sweetWindow} from './keihan-urasando-wagashi.mjs';

function fixture(build){
 const d=merchantDisplay([0,0],[0,1],0);
 build(d);
 const g=d.finish();
 g.computeBoundingBox();
 const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial());
 const {position:p,uv,color,normal}=g.attributes;
 assert.equal(p.count,uv.count);assert.equal(p.count,color.count);
 for(const a of [p,uv,color,normal])assert.ok(a.array.every(Number.isFinite));
 for(let i=0;i<p.count;i++){
  const length=Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i));
  assert.ok(length>.99,'degenerate face at '+i);
  assert.ok(uv.getX(i)>0&&uv.getX(i)<1&&uv.getY(i)>0&&uv.getY(i)<1);
 }
 const front=(x,y)=>{
  const ray=new THREE.Raycaster(new THREE.Vector3(x,y,1),new THREE.Vector3(0,0,-1));
  return ray.intersectObject(mesh)[0]?.point.z;
 };
 const top=(x,z)=>{
  const ray=new THREE.Raycaster(new THREE.Vector3(x,3,z),new THREE.Vector3(0,-1,0));
  return ray.intersectObject(mesh)[0]?.point.y;
 };
 return {bounds:g.boundingBox,front,top};
}

test('alternating alcoves leave the original centre ray and the front shelf clear in each entry bay',()=>{
 for(let i=0;i<5;i++){
  const {bounds,front}=fixture(d=>giftRecess(d,2.376,'entry',i));
  assert.ok(bounds.min.z>=-.777&&bounds.max.z<-.40);
  assert.ok(front(0,1.4)<-.75);
  const x=(i%2?1:-1)*.555*2.376/2;
  const y=[1.347,1.58,1.741,1.347,1.58][i];
  assert.ok(front(x,y)>-.65,'side exhibit should be in front of the shoji');
 }
});

test('cut sweets, wraps and stacked steamers fit behind the existing case and leave the signs unobstructed',()=>{
 for(const index of [0,1]){
  const {bounds,front,top}=fixture(d=>mochiStand(d,2.061,index));
  assert.ok(bounds.min.z>-.775&&bounds.max.z<-.05);
  assert.ok(bounds.min.x>-1.04&&bounds.max.x<1.04);
  assert.ok(front(0,.95)>-.22);
  assert.ok(top(0,-.19)>.995,'cut rice cake sits on the front tray');
  assert.ok(top(2.061*.36,-.46)>(index?1.3:1.19));
  assert.ok(front(.32*2.271,1.73)==null||front(.32*2.271,1.73)<-.1);
 }
 for(let i=1;i<=3;i++){
  const {bounds,top}=fixture(d=>sweetWindow(d,2.415,i));
  assert.ok(bounds.max.z<-.049); // timber lintel above the stock
  assert.ok(top(.143,-.395)>1.18);
 }
});

test('the tea service stays on the existing top by the planter, leaving the public recess free',()=>{
 const {bounds,top,front}=fixture(d=>teaService(d,0));
 assert.ok(bounds.min.x>=-.65&&bounds.max.x<.38);
 assert.ok(bounds.min.z>=-.733&&bounds.max.z<-.199);
 assert.ok(Math.abs(bounds.min.y-1.141)<1e-6);
 assert.ok(top(-.31,-.468)>1.41);
 assert.ok(front(-.49,1.286)>-.47);
 for(const sign of [-1,1])assert.ok(Math.abs(top(.117,-.468+sign*.083)-1.279)<1e-5);
});
