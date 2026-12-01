import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {buildInariLampHut} from './inari-lamp-hut.mjs';
import {textureTierURL} from './texture-streaming.mjs';

const features = JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
test('the surveyed station hut keeps its masonry footprint, recessed openings and shared tier texture', () => {
  const root = new THREE.Group(), colliders = [], mat = new THREE.MeshStandardMaterial();
  const materials = {blackNemakiMat:mat,entryStoneMat:mat,plasterMat:mat};
  const build = ground => buildInariLampHut(root,features,materials,ground,colliders);
  assert.deepEqual(build(()=>NaN).builtIds, []);
  const result = build(()=>33.5);
  assert.deepEqual(result.builtIds,['way/360055803']);
  assert.equal(build(()=>33.5),result);
  assert.equal(colliders.length,1);
  const g = root.children[0], brick = g.children.find(m=>m.material.name==='Fired brick in English bond');
  g.updateWorldMatrix(true,true);
  // Look through each actual masonry reveal and strike the brick just beside it.
  for(const side of [-1,1]) for(const [z,shouldHit] of [[0,false],[1,true]]){
    const direction=new THREE.Vector3(-side,0,0).applyQuaternion(g.quaternion);
    const origin=g.localToWorld(new THREE.Vector3(side*2,1.5,z));
    assert.equal(new THREE.Raycaster(origin,direction,0,.9).intersectObject(brick).length>0,shouldHit);
  }
  for(const tier of ['high','balanced']){
    const image=textureTierURL(new URL('../assets/textures/inari-lamp-hut-brick.webp',import.meta.url).href,tier);
    assert.equal(fs.readFileSync(new URL(image)).toString('ascii',8,12),'WEBP');
  }
  assert.ok(result.estimatedHeight<3.7 && result.triangles<4400);
  assert.ok(g.children.every(o=>!o.castShadow&&o.material.isMeshStandardMaterial));
});
