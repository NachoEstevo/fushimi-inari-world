import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import * as THREE from 'three';
import {buildTamayamaAuxiliaries} from './tamayama-auxiliaries.mjs';

const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
const height=(x,z)=>46+x*.032-z*.018;
const materials=Object.fromEntries(['vermilionMat','plasterMat','woodMat','blackNemakiMat','copperRoofMat','roofMat','entryStoneMat'].map(key=>[key,new THREE.MeshStandardMaterial()]));
const timber=materials.woodMat;delete materials.woodMat;
Object.defineProperty(materials,'architecturalSurfaceLibrary',{value:{get:kind=>kind==='timber'?timber:null}});
const ids=['way/305214598','way/305214601'];

test('offering house faces the actual spur and the subordinate roof fits its distinct rear footprint',()=>{
  const root=new THREE.Group(),solids=[];
  const build=()=>buildTamayamaAuxiliaries(root,features,{height},materials,solids);
  const result=build();assert.deepEqual(result.builtIds,ids);
  assert.deepEqual(result.records.map(r=>Math.round(r.w*r.d)),[4,8]);
  const approach=features.paths.find(f=>f.id==='way/1274410498').points.at(-1);
  const house=root.getObjectByName('Kumotsusho offering house');
  root.updateMatrixWorld(true);
  const front=house.worldToLocal(new THREE.Vector3(...approach));
  assert.ok(front.z>1.4&&Math.abs(front.x)<.16);
  for(const record of result.records){
    const unit=root.children[0].children.find(g=>g.userData.sourceFeature===record.id);
    const box=new THREE.Box3().setFromObject(unit);
    assert.ok(box.max.y-record.floor<3.3,'no inferred six-metre walls');
    assert.ok(box.min.y<=record.toe+.002);
    assert.ok(record.triangles<1500);
    assert.ok(unit.children.every(o=>o.material.isMeshStandardMaterial));
    for(const o of unit.children)assert.ok(Array.from(o.geometry.attributes.position.array).every(Number.isFinite));
  }
  const feet=solids.filter(c=>c.args.at(-1)==='tamayama_offering_torii');
  assert.equal(feet.length,2);
  const [cx,,cz]=result.records[0].gate;
  for(const [px,pz,r] of feet.map(c=>c.args))assert.ok(Math.hypot(px-cx,pz-cz)-r>1.20);
  assert.equal(build(),result);assert.equal(solids.length,4);
});

test('omit only successfully seated mapped structures and keep the named oratory independent',()=>{
  const root=new THREE.Group(),solids=[];
  const result=buildTamayamaAuxiliaries(root,features,{height:(x,z)=>z< -38?height(x,z):NaN},materials,solids);
  assert.deepEqual(result.builtIds,[ids[0]]);
  assert.equal(root.getObjectByName('Tamayama rear enclosure'),undefined);
  assert.ok(!result.builtIds.includes('way/305214602'));
});
