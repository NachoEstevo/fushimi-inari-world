import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';
import {WALKING_EYE_HEIGHT} from './walking-motion.mjs';
import {buildWaysideShrines} from './wayside-shrines.mjs';

const data=file=>JSON.parse(readFileSync(new URL('../geography/'+file+'.json',import.meta.url)));
const terrain=data('terrain'),features=data('features');
const surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));

test('two small votives face their trails and never occupy the path',()=>{
 const root=new THREE.Group(),targets=[],sounds=[];
 const stats=buildWaysideShrines(root,features,surfaces,{},targets,e=>sounds.push(e));
 root.updateMatrixWorld();
 assert.equal(stats.builtIds.length,2);
 assert.equal(targets.length,2);
 assert.equal(root.children.length,2);
 assert.ok(stats.triangles<3400,stats.triangles);
 const eye=new THREE.PerspectiveCamera(54,16/9,.05,200);
 const proximity=createProximityInteractions({targets,camera:eye});
 for(const [i,[x,z,label]] of [[596.36,-315.254,'Dedicate a torii'],[388.29,141.13,'Offer sake']].entries()){
  const mesh=targets[i],g=mesh.geometry,p=g.attributes.position;
  assert.equal(mesh.userData.interactable.prompt,label);
  assert.ok(g.drawRange.count<p.count);
  assert.equal(mesh.castShadow,false);
  const v=new THREE.Vector3();
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j).applyMatrix4(mesh.matrixWorld);
   assert.ok(Number.isFinite(v.x+v.y+v.z));
   assert.ok(!surfaces.sample(v.x,v.z));
  }
  const y=surfaces.height(x,z)+WALKING_EYE_HEIGHT;
  for(const side of [-1,1]){
   eye.position.lerpVectors(mesh.position,new THREE.Vector3(x,y,z),side);
   eye.position.y=y;
   eye.lookAt(mesh.position.x,mesh.position.y+.55,mesh.position.z);
   eye.updateMatrixWorld();
   assert.equal(proximity.find(),side===1?mesh:null);
  }
  assert.ok(proximity.run().message.length>10);
  assert.equal(g.drawRange.count,p.count);
  assert.equal(proximity.find(),null);
  assert.equal(mesh.userData.interactable.directAction(),undefined);
 }
 assert.deepEqual(sounds,['seal','porcelain']);
 assert.equal(buildWaysideShrines(root,features,surfaces,{},targets).builtIds.length,0);
 assert.equal(targets.length,2);
});

test('do not place an altar without mapped ground or with a moved point',()=>{
 const root=new THREE.Group();
 buildWaysideShrines(root,features,{height:()=>NaN},{},[]);
 buildWaysideShrines(root,{pois:[{id:'node/3494102016',point:[595.7,110,-315.48]}]},surfaces,{},[]);
 assert.equal(root.children.length,0);
});
