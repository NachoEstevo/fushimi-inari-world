import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import * as THREE from 'three';
import {float} from 'three/tsl';
import {paintLampField,LAMP_REACH,SKY_COVER_GRID,SKY_COVER_FILE,encodeSkyCover,decodeSkyCover,createSkyCover} from './sky-cover.mjs';
import {createSkyCoverBake} from './sky-cover-bake.mjs';
import {SkyFillLight,SkyFillLightNode} from './sky-fill-light.mjs';

const grid={x:-10,z:-10,step:1,width:20,height:20};
const read=(bytes,x,z,g)=>{
  const out=new Uint16Array(4*g.width*g.height);assert.ok(decodeSkyCover(bytes,out,g));
  const i=Math.floor((z-g.z)/g.step)*g.width+Math.floor((x-g.x)/g.step);
  return [0,1].map(k=>THREE.DataUtils.fromHalfFloat(out[4*i+k]));
};

test('height and cover survive the transport, and a truncated file is refused',()=>{
  const small={width:3,height:2},heights=[0,12.25,230.5,64,3.5,0],cover=[0,.5,1,.25,0,1];
  const bytes=encodeSkyCover(heights,cover,small),out=new Uint16Array(24);
  assert.ok(decodeSkyCover(bytes,out,small));
  heights.forEach((v,i)=>{
    assert.ok(Math.abs(THREE.DataUtils.fromHalfFloat(out[4*i])-v)<=.0625);
    assert.ok(Math.abs(THREE.DataUtils.fromHalfFloat(out[4*i+1])-cover[i])<.003);
  });
  assert.equal(decodeSkyCover(bytes.subarray(1),out,small),false);
});

test('a roof covers the ground beneath it, while benches, moving trains and hidden models do not',()=>{
  const scene=new THREE.Scene(),material=new THREE.MeshStandardMaterial();
  const box=(x,y,z,w=6,d=6,name='')=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,.2,d),material);m.position.set(x,y,z);m.name=name;scene.add(m);return m;};
  box(-5,4,-5);box(5,.5,-5);box(5,4,5,6,6,'Keihan train');box(-5,4,5).visible=false;
  const bake=createSkyCoverBake({scene,ground:()=>0,grid});bake.collect();
  const once=bake.layers.solid.slice();bake.collect();
  assert.deepEqual(bake.layers.solid,once,'a second visit does not count a model twice');
  const bytes=bake.finish(),[y,cover]=read(bytes,-5,-5,grid);
  assert.ok(cover>.6&&Math.abs(y-4)<.3);
  const edge=read(bytes,-2,-5,grid)[1];assert.ok(edge<cover&&edge>.1,'the eave has a soft edge');
  for(const [x,z]of [[7,-7],[7,7],[-7,7]])assert.ok(read(bytes,x,z,grid)[1]<.05);
});

test('every lamp lights its own surroundings, overlaps stay bounded, and the cover channels survive',()=>{
  const data=new Uint16Array(4*400).fill(7),at=(x,z,k)=>THREE.DataUtils.fromHalfFloat(data[4*((z+10)*20+x+10)+k]);
  const row=Array.from({length:6},()=>({position:[-4.5,3,-4.5],gain:.8}));
  const stats=paintLampField(data,[...row,{position:[8.5,6,8.5],gain:.4},{position:[500,0,0],gain:1}],grid);
  assert.equal(stats.lamps,7);assert.ok(at(-5,-5,3)<=1&&at(-5,-5,3)>.8);assert.ok(Math.abs(at(-5,-5,2)-3)<.01);
  assert.ok(at(-2,-5,3)<at(-5,-5,3));assert.ok(at(8,8,3)>.3&&at(8,8,3)<=.4);
  assert.equal(data[4*((-5+10+Math.ceil(LAMP_REACH)+2)*20+5)+3],7,'texels out of reach are untouched');
  assert.ok(data.every((v,i)=>i%4>1||v===7));
});

test('the shipped field covers Okusha and Senbon and leaves the Yotsutsuji forecourt open',async()=>{
  const g=SKY_COVER_GRID,bytes=gunzipSync(await readFile(new URL('./'+SKY_COVER_FILE,import.meta.url)));
  assert.equal(bytes.length,3*g.width*g.height);
  assert.ok(read(bytes,258,71,g).every(Number.isFinite));
  assert.ok(read(bytes,-302,-176,g)[1]>.4,'Keihan platform roof');
  assert.ok(read(bytes,-240,-130,g).every(Number.isFinite));
  assert.ok(createSkyCover().stats.bytes<=10.5*1024*1024,'fixed texture budget');
});

test('the sky fill is one hemisphere light, scaled with its intensity, and respects baked fields',()=>{
  const cover={sample(){cover.calls++;return {closed:float(0),open:float(1),lamp:float(0)};},calls:0},light=new SkyFillLight(0xffffff,0,2,cover);
  assert.ok(light.isHemisphereLight&&light._lightNode===SkyFillLightNode&&!light.castShadow);
  light.setHorizon({color:0xff0000,strength:.5},[-65,4.5,35]);
  assert.equal(light.horizonDirection.y,0);assert.ok(Math.abs(light.horizonDirection.length()-1)<1e-9);
  const node=new SkyFillLightNode(light);node.update({});
  assert.deepEqual(node.horizonColorNode.value.toArray(),[1,0,0]);
  const sink=()=>({addAssign(){},mulAssign(){}});
  const build=material=>{cover.calls=0;node.setup({material,context:{irradiance:sink(),ambientOcclusion:sink()}});return cover.calls;};
  assert.equal(build({}),1);
  for(const material of [{aoNode:{}},{userData:{skyCoverBaked:true}}])assert.equal(build(material),0);
  assert.equal(build({aoMap:{},lightMap:{}}),1,'street contact maps do not know about eaves');
});

test('lamps can change with the hour without leaving the previous set lit',()=>{
  const cover=createSkyCover({grid}),day=[{position:[-4.5,3,-4.5],gain:.8}],evening=[{position:[4.5,3,4.5],gain:.8}];
  const lit=(x,z)=>THREE.DataUtils.fromHalfFloat(cover.map.image.data[4*((z+10)*20+x+10)+3]);
  cover.setLamps(day);assert.ok(lit(-5,-5)>.6&&lit(4,4)<.05);
  const version=cover.map.version;cover.setLamps(day);assert.equal(cover.map.version,version,'no upload when nothing changed');
  cover.setLamps(evening);assert.ok(lit(-5,-5)<.05&&lit(4,4)>.6);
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
