// Run from the project root using Node and a C++17 compiler:
// node --loader ./scripts/webgpu-test-loader.mjs scripts/bake-shrine-ambient.mjs
import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {shrineBuildingIds} from '../fushimi_inari/integrated-world/deferred-shrine-buildings.mjs';
import {refineShrineBuilding} from '../fushimi_inari/integrated-world/shrine-building-refinements.mjs';
import {replaceRomonKitsune} from '../fushimi_inari/integrated-world/romon-kitsune.mjs';
import {refineRomonGate} from '../fushimi_inari/integrated-world/romon-gate.mjs';
import {compactShrineBuffers} from '../fushimi_inari/integrated-world/shrine-buffer-trim.mjs';
import {shrineReceivers,shrineAmbientHeader} from '../fushimi_inari/integrated-world/shrine-ambient.mjs';

const world=new URL('../fushimi_inari/integrated-world/',import.meta.url);

export async function assembleShrine(id){
  const previous=globalThis.document;
  try{
    globalThis.document??={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
    const file=await readFile(new URL(id+'.glb',world));
    const materials=new Proxy({}, {get:(target,key)=>target[key]??=new THREE.MeshStandardMaterial({name:String(key)})});
    const loader=new GLTFLoader().register(()=>({name:'geometry-bake',loadTexture:()=>Promise.resolve(new THREE.Texture())}));
    const {scene}=await loader.parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'');
    refineShrineBuilding(scene,id,materials);
    if(id==='romon'){
      replaceRomonKitsune(scene);
      await refineRomonGate(scene,materials,()=>{});
    }
    compactShrineBuffers(scene);
    scene.updateMatrixWorld(true);
    return {scene,materials};
  }finally{
    if(previous===undefined)delete globalThis.document;else globalThis.document=previous;
  }
}

function collectGeometry(scene,receivers){
  const triangles=[],probes=[],ids=[],byProbe=new Map();
  const p=new THREE.Vector3(),n=new THREE.Vector3(),normalMatrix=new THREE.Matrix3();
  scene.traverseVisible(mesh=>{
    if(!mesh.isMesh||mesh.isInstancedMesh||mesh.material.transparent)return;
    const {index,attributes:{position}}=mesh.geometry;
    for(let i=0;i<(index?.count??position.count);i++){
      p.fromBufferAttribute(position,index?.getX(i)??i).applyMatrix4(mesh.matrixWorld);
      triangles.push(p.x,p.y,p.z);
    }
  });
  for(const {mesh} of receivers){
    const {position,normal}=mesh.geometry.attributes;
    normalMatrix.getNormalMatrix(mesh.matrixWorld);
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
      n.fromBufferAttribute(normal,i).applyNormalMatrix(normalMatrix);
      const values=[p.x,p.y,p.z,n.x,n.y,n.z];
      const key=values.map(v=>Math.round(v*10000)).join(',');
      if(!byProbe.has(key)){
        byProbe.set(key,probes.length/6);
        probes.push(...values);
      }
      ids.push(byProbe.get(key));
    }
  }
  const counts=new Uint32Array([triangles.length/9,probes.length/6]);
  const bytes=Buffer.concat([Buffer.from(counts.buffer),Buffer.from(new Float32Array(triangles).buffer),Buffer.from(new Float32Array(probes).buffer)]);
  return {bytes,ids,counts};
}

async function bake(id,dir){
  const {scene,materials}=await assembleShrine(id),receivers=shrineReceivers(scene,materials);
  const {bytes,ids,counts}=collectGeometry(scene,receivers);
  const path=join(dir,id);
  await writeFile(path,bytes);
  execFileSync(join(dir,'ambient'),[path,path+'.occlusion','96']);
  const probes=await readFile(path+'.occlusion');
  if(probes.length!==counts[1])throw Error('Incomplete bake of '+id);
  const ambient=Uint8Array.from(ids,i=>probes[i]);
  const packed=gzipSync(Buffer.concat([shrineAmbientHeader(receivers),ambient]),{level:9});
  await writeFile(new URL(id+'-ambient-v1.gz',world),packed);
  console.log(id,{triangles:counts[0],rays:counts[1]*96,vertices:ids.length,compressed:packed.length});
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const dir=await mkdtemp(join(tmpdir(),'inari-ao-'));
  try{
    const source=fileURLToPath(new URL('../fushimi_inari/scripts/shrine-ambient.cpp',import.meta.url));
    execFileSync(process.env.CXX??'c++',['-std=c++17','-O3','-pthread','-ffp-contract=off',source,'-o',join(dir,'ambient')]);
    const selected=process.argv.slice(2);
    for(const id of shrineBuildingIds)if(!selected.length||selected.includes(id))await bake(id,dir);
  }finally{await rm(dir,{recursive:true,force:true});}
}

/* SPDX-License-Identifier: CPAL-1.0
The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
"License"); you may not use this file except in compliance with the License. You may obtain a copy
of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
use of software over a computer network and provide for limited attribution for the Original
Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
KIND, either express or implied. See the License for the specific language governing rights and
limitations under the License.
The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
Estevo. All Rights Reserved.
*/
