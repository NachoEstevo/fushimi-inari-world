import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {installRouteLighting} from './route-lighting-nodes.mjs';

test('walking past the third closest lamp cannot move a lit source or flash the other two',()=>{
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
  const lighting=installRouteLighting(scene,[],()=>0,{extraEmitters:[[-4,1,0],[-1,1,0],[1,1,0],[4,1,0]]});
  const lights=scene.children.filter(o=>o.isPointLight);
  camera.position.set(-.5,1.7,0);lighting.setMode('night');lighting.update(camera,0);
  const left=lights.find(o=>o.position.x===-4),fixed=lights.filter(o=>o!==left);
  const xs=fixed.map(o=>o.position.x);
  camera.position.x=.5;
  let faded=false,moved=false;
  for(let i=0;i<55;i++){
    const x=left.position.x,strength=left.intensity;lighting.update(camera,1/60);
    assert.deepEqual(fixed.map(o=>o.position.x),xs);
    assert.ok(fixed.every(o=>o.intensity===16));
    if(x!==left.position.x){assert.equal(left.intensity,0);moved=true;}
    if(left.intensity>0&&left.intensity<16)faded=true;
    assert.ok(Math.abs(left.intensity-strength)<1.51);
  }
  assert.ok(faded&&moved);assert.equal(left.position.x,4);assert.equal(left.intensity,16);
  lighting.setMode('day');lighting.update(camera,.1);assert.ok(lights.every(o=>o.intensity===0));
});

test('the hanging lamps use the same pool and less power beside the timber',()=>{
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),lanternMaterial=new THREE.MeshStandardMaterial();
  const lighting=installRouteLighting(scene,[],()=>0,{extraEmitters:[[1,0,0]],hangingEmitters:[[2,0,0]],lanternMaterial});
  lighting.setMode('night');lighting.update(camera,0);
  const lights=scene.children.filter(o=>o.isPointLight);
  assert.equal(lights.length,3);assert.equal(lights[0].intensity,16);
  assert.ok(lights[1].intensity>1&&lights[1].intensity<2);
  assert.ok(lanternMaterial.emissiveIntensity>1);
  lighting.setMode('day');assert.ok(lanternMaterial.emissiveIntensity<.1);
});
