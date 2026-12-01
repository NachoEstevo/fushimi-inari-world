import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {extendForest} from './forest.mjs';
import {pathClearance} from './spatial.mjs';

test('Denboike repositions existing broadleaf sprays while preserving the rest of the forest',()=>{
  const load=file=>JSON.parse(readFileSync(new URL('../geography/'+file,import.meta.url)));
  const f=load('features.json'),terrain=load('terrain.json'),distance=pathClearance(f.paths);
  const ground=(x,z)=>x>284&&x<400&&z>-65&&z<12?heightAt(terrain,x,z):0;
  const oldDocument=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
  try{
    const run=enabled=>{
      const root=new THREE.Group(),colliders=[];
      const legacy={foliage:Array.from({length:4},()=>new THREE.Mesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshStandardMaterial()))};
      const features=enabled?f:{...f,buildings:f.buildings.map(b=>b.id==='way/626342297'?{...b,id:'control'}:b)};
      const report=extendForest(root,legacy,features,[],ground,distance,colliders);
      const meshes=[];root.traverse(o=>{if(o.isInstancedMesh)meshes.push(o);});
      return {meshes,colliders,report};
    };
    const a=run(false),b=run(true);
    assert.deepEqual(a.report.denboike,[]);
    const roots=b.report.denboike;
    assert.ok(roots.length>=2&&roots.length<=3);
    assert.equal(b.report.trees,a.report.trees);assert.equal(b.report.broadleaf,a.report.broadleaf);
    assert.deepEqual(b.colliders,a.colliders);
    assert.equal(a.meshes.length,b.meshes.length);
    const changed=[];
    for(let j=0;j<b.meshes.length;j++){
      const mesh=b.meshes[j],before=a.meshes[j];
      assert.equal(mesh.count,before.count);assert.equal(mesh.geometry.attributes.position.count,before.geometry.attributes.position.count);
      assert.deepEqual(mesh.instanceColor?.array,before.instanceColor?.array);
      for(let i=0;i<mesh.count;i++){
        const source=before.instanceMatrix.array.subarray(i*16,i*16+16),after=mesh.instanceMatrix.array.subarray(i*16,i*16+16);
        if(source.every((v,k)=>v===after[k]))continue;
        const [x,y,z]=after.subarray(12,15);
        assert.ok(roots.some(([u,v])=>Math.hypot(u-x,v-z)<5));
        assert.ok(y<source[13]-.5);
        changed.push([j,i]);
      }
    }
    // Per tree two sprays shared by three LODs plus their two supporting branches.
    assert.equal(changed.length,roots.length*8);
    for(const [x,z] of roots){
      assert.ok(distance(x,z).distance>=3.6);
      for(const b of f.buildings){
        if(!b.points.some(p=>Math.hypot(x-p[0],z-p[2])<25))continue;
        const xs=b.points.map(p=>p[0]),zs=b.points.map(p=>p[2]);
        assert.ok(x<Math.min(...xs)-2||x>Math.max(...xs)+2||z<Math.min(...zs)-2||z>Math.max(...zs)+2);
      }
    }
  }finally{globalThis.document=oldDocument;}
});
