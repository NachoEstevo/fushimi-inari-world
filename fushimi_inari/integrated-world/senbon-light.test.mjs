import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as THREE from 'three/webgpu';
import {uniform} from 'three/tsl';
import {senbonLightUV,senbonFork,senbonRibbon,SENBON_ATLAS} from './senbon-fork.mjs';
import {buildSenbon,TIMBER_ATLAS,timberOrigin} from './senbon.mjs';
import {makeSpatial} from './spatial.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {heightAt} from '../geography/geo-core.mjs';
import {toriiInkTile,toriiInkTiles,initialToriiInscriptionProfile} from './torii-inscriptions.mjs';
import {toriiMaterials} from './torii-materials-nodes.mjs';
import {illuminateSenbon} from './senbon-light-nodes.mjs';

const json=file=>JSON.parse(readFileSync(new URL(file,import.meta.url)));
const terrain=json('../geography/terrain.json'),features=json('../geography/features.json');
const spatial=makeSpatial(terrain,features,json('./anchors.json'));
const walk=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const legacy=()=>{
  const mat=()=>new THREE.MeshPhysicalMaterial({map:new THREE.Texture()});
  return {torii:{fresh:mat(),weathered:mat()},materials:{vermilionMat:mat(),blackNemakiMat:mat(),lanternGlowMat:mat()}};
};
const light=()=>({paving:new THREE.Texture(),wood:new THREE.Texture(),timber:new THREE.Texture(TIMBER_ATLAS),
  day:uniform(1),gold:uniform(0),lamps:uniform(0),rain:uniform(0)});

test('each metric strip shares its two long seams with its own aggregate after the drain',()=>{
  const fork=senbonFork(walk.segments),buckets={senbon:[],senbonGravel:[]};
  let arms=[0,0];
  for(const s of walk.segments){
    if(!['way/260121328','way/377968455'].includes(s.id))continue;
    const point=(p,y,d)=>[p[0],y,d];
    const quad=(out,...ps)=>out.push(ps.map(p=>senbonLightUV(p[3],p[4],out===buckets.senbonGravel)));
    senbonRibbon(s,point,fork,buckets,quad);
    if(!buckets.senbon.length)continue;
    const [a,b,c,d]=buckets.senbon.pop(),[[,,j,k],[l,m]]=buckets.senbonGravel.splice(0);
    const arm=Number(s.id==='way/377968455');arms[arm]++;
    for(const [left,right]of [[a,k],[b,j],[c,m],[d,l]]){
      assert.ok(left[0]>=0&&left[0]<1);
      assert.equal(Math.floor(left[1]*2),arm);
      assert.ok(Math.hypot(left[0]-right[0],left[1]-right[1])<1e-8);
    }
  }
  assert.ok(arms.every(n=>n>50));
  for(const gravel of [false,true])for(const u of [0,1,1.9])assert.deepEqual(senbonLightUV(u,45,gravel),[.04,.25]);
});

test('the fork has the short dedication facing out and the inferred pair on the reverse',()=>{
  const entry={...initialToriiInscriptionProfile(4),portal:true};
  assert.deepEqual([-1,1].map(s=>toriiInkTiles[toriiInkTile(entry,s,true)]),['奉','納']);
  for(const s of [-1,1])assert.ok([...toriiInkTiles[toriiInkTile(entry,s,false)]].length>=4);
});

test('all 415 nuki and 830 sleeves sample matching profiles after fresh/weathered regrouping',()=>{
  const previous=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
  try{
    const group=new THREE.Group(),lamps=[];
    const result=buildSenbon(group,legacy(),spatial,walk.height,[],lamps,light());
    const [a,b,beams,caps,bases]=group.children.filter(mesh=>mesh.isInstancedMesh);
    assert.equal(result.gates,415,'rebake the measured light fields after changing the gate layout');
    assert.equal(lamps.length,8);
    assert.equal(a.count+b.count,bases.count);
    assert.equal(beams.count,caps.count);
    const origins=(mesh,i)=>new THREE.Vector2().fromBufferAttribute(mesh.geometry.attributes.timberOrigin,i).toArray();
    const found=new Set();
    for(let i=0;i<beams.count;i++){
      const [x,y]=origins(beams,i),m=new THREE.Matrix4(),n=new THREE.Matrix4();
      const gate=y/28*32+x/32;
      assert.deepEqual([x,y],timberOrigin(gate));
      beams.getMatrixAt(i,m);caps.getMatrixAt(gate,n);
      assert.deepEqual(m.elements,n.elements);
      assert.ok(x+32<=TIMBER_ATLAS.width&&y+28<=TIMBER_ATLAS.height);
      for(let j=0;j<2;j++){
        const k=2*i+j;
        const origin=origins(k<a.count?a:b,k<a.count?k:k-a.count);
        assert.deepEqual(origin,[x+16*j,y]);
        assert.deepEqual(origin,origins(bases,k));found.add(origin.join());
      }
    }
    assert.equal(found.size,830);
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('data assets use the two charts and fit their combined transfer budget',()=>{
  const bytes=file=>readFileSync(new URL('../assets/textures/senbon/'+file+'-v1.webp',import.meta.url));
  let total=bytes('cedar').length;
  for(const [name,{width,height}]of [['paving',SENBON_ATLAS],['timber',TIMBER_ATLAS]]){
    const data=bytes(name);total+=data.length;
    assert.equal(data.subarray(12,16).toString(),'VP8L');
    const d=data.readUInt32LE(21);
    assert.deepEqual([(d&16383)+1,(d>>14&16383)+1],[width,height]);
  }
  assert.ok(total<768*1024);
});

test('sun, evening and lantern spill reuse materials and geometry including the ordinary offline fallback',()=>{
  const group=new THREE.Group(),original=new THREE.MeshStandardMaterial({map:new THREE.Texture(),vertexColors:true});
  original.userData.senbonFloor='senbonGravel';original.bumpMap=original.map;
  const g=new THREE.PlaneGeometry();g.setAttribute('uv1',g.attributes.uv.clone());
  const a=new THREE.Mesh(g,original),b=a.clone(),m=new THREE.Mesh(g,new THREE.MeshStandardMaterial());
  const field=light();group.add(a,b,m);
  assert.equal(illuminateSenbon(group,null),null);
  assert.equal(a.material,original);
  const system=illuminateSenbon(group,field);
  const mat=a.material;
  assert.ok(mat.isMeshStandardNodeMaterial&&mat.emissiveNode&&mat.colorNode&&mat.vertexColors);
  assert.equal(mat.bumpMap,original.map);assert.equal(mat,b.material);
  assert.notEqual(mat,m.material);assert.equal(a.geometry,g);
  for(const [mode,values]of [['night',[0,0,1]],['gold',[0,1,.36]],['day',[1,0,0]]]){
    system.setMode(mode);assert.deepEqual([field.day.value,field.gold.value,field.lamps.value],values);
    assert.equal(mat,a.material);assert.equal(group.children.length,3);
  }
  const source=legacy(),mats=toriiMaterials(source,{smallGate:true,separateInk:true,light:field});
  for(const material of [mats.fresh,mats.weathered,mats.beam,mats.sleeve]){
    assert.ok(material.colorNode&&material.emissiveNode&&material.aoNode);
    assert.ok(material.roughness>.65);
    if(material!==mats.sleeve)assert.equal(material.map,field.wood);
  }
  assert.notEqual(source.materials.vermilionMat.map,field.wood);
});

test('clouds dim the same baked sun on wood and stone without changing the lantern circuit',()=>{
  const field=light(),paths=new THREE.Group();
  for(const kind of ['senbon','senbonGravel']){
    const g=new THREE.PlaneGeometry();g.setAttribute('uv1',g.attributes.uv.clone());
    const mat=new THREE.MeshStandardMaterial();mat.userData.senbonFloor=kind;
    paths.add(new THREE.Mesh(g,mat));
  }
  // Timber is prepared before the paving by the real viewer.
  const gates=toriiMaterials(legacy(),{smallGate:true,separateInk:true,light:field});
  const system=illuminateSenbon(paths,field);
  const materials=[gates.fresh,gates.weathered,gates.beam,...paths.children.map(m=>m.material)];
  const uses=(node,uniform)=>{
    let found=false;node.traverse(part=>{if(part===uniform)found=true;});return found;
  };
  for(const mat of materials){
    assert.ok(uses(mat.emissiveNode,field.rain));
    assert.ok(uses(mat.roughnessNode,field.rain));
    assert.ok(uses(mat.emissiveNode,field.lamps));
  }
  const versions=materials.map(m=>m.version);
  system.setRain(.67);system.setMode('gold');
  assert.deepEqual([field.rain.value,field.gold.value,field.lamps.value],[.67,1,.36]);
  system.setMode('night');system.setRain(1);
  assert.deepEqual([field.rain.value,field.day.value,field.gold.value,field.lamps.value],[1,0,0,1]);
  system.setRain(0);system.setMode('day');
  assert.deepEqual([field.rain.value,field.day.value,field.lamps.value],[0,1,0]);
  assert.deepEqual(materials.map(m=>m.version),versions);
});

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
