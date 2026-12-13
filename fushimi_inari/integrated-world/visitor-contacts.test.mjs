import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Object3D,Vector3} from 'three';
import {plantVisitorSteps} from './visitor-footwork.mjs';
import {installVisitorContacts,visitorContacts} from './visitor-contacts.mjs';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' / '+b);

test('one transparent batch serves the bench and both groups and needs no upload while resting',()=>{
 const root=new Group(),batch=installVisitorContacts(root),camera={position:new Vector3(0,2,2)};
 const cat={root:new Group(),cat:true},precinct=[{root:new Group()}],street=[{root:new Group()}];
 const unwatch=batch.watch(cat),mesh=root.children[0],g=mesh.geometry;
 assert.equal(visitorContacts(root),batch);assert.equal(root.children.length,1);
 assert.equal(mesh.material.depthWrite,false);assert.equal(mesh.material.map,null);
 const {position:p,color}=g.attributes;
 assert.ok(p.array.byteLength+color.array.byteLength+g.index.array.byteLength<13*1024);
 batch.update(camera,0,precinct);batch.update(camera,0,street);
 assert.equal(g.drawRange.count/3,150);
 const versions=[p.version,color.version];
 batch.update(camera,1,precinct);batch.update(camera,1,street);
 assert.deepEqual([p.version,color.version],versions);
 // Held animation clock. A second visit to the same group starts a new frame.
 unwatch();precinct[0].root.visible=false;batch.update(camera,1,precinct);batch.update(camera,1,street);
 assert.equal(g.drawRange.count/3,30);
 camera.position.z=15;batch.update(camera,2,precinct);batch.update(camera,2,street);
 assert.equal(mesh.visible,false);assert.equal(g.drawRange.count,0);
 let disposed=0;
 for(const obj of [g,mesh.material])obj.addEventListener('dispose',()=>disposed++);
 batch.dispose();assert.equal(disposed,2);assert.equal(root.children.length,0);assert.equal(visitorContacts(root),undefined);
});

test('a lifted foot fades over the actual grade and never carries its contact into the air',()=>{
 const paving=(x,z)=>.03*x+.049*z;
 const leg=x=>({bone:new Object3D(),position:new Vector3(x,0,0)});
 const root=new Group(),batch=installVisitorContacts(root);
 const camera={position:new Vector3(0,1.7,1)};
 const p={root:new Group(),paving,index:0,state:{x:0,y:0,z:0,yaw:0},mixer:{getRoot:()=>({scale:{y:.55}})},
  bones:{'Foot.L':leg(.167),'Foot.R':leg(-.167)}};
 const people=[p],mesh=root.children[0],g=mesh.geometry,{position,color}=g.attributes;
 let fades=0;
 for(let i=0;i<90;i++){
  p.state.z=i*.023;p.state.y=paving(0,p.state.z);
  p.root.position.set(0,p.state.y,p.state.z);
  p.steps=plantVisitorSteps(p,1/30,.225);batch.update(camera,i,people);
  assert.equal(g.drawRange.count/3,60);
  for(let j=0;j<42;j++)near(position.getY(j),paving(position.getX(j),position.getZ(j))+.004);
  for(const [side,{pose}]of p.steps.feet.entries()){
   if(pose.y-pose.floor>.052){assert.ok(color.getW(side*21)<.39);fades++;}
   if(Math.abs(pose.y-pose.floor)<.0001)assert.ok(color.getW(side*21)>.54);
   assert.equal(color.getW(side*21+20),0);
  }
 }
 assert.ok(fades>10);batch.dispose();
});
