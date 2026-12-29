import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture,SRGBColorSpace,RepeatWrapping,ClampToEdgeWrapping} from 'three';
import {sharePrecinctImageSources} from './shared-precinct-images.mjs';
const uri=`../assets/textures/precinct-shared/${'a'.repeat(64)}.png`;
test('concurrent parsers decode once with independent sampler/color-space textures',async()=>{
 let loads=0;const original=new Texture({width:1,height:1});
 const parser=()=>({json:{images:[{uri}]},options:{path:'https://example.com/integrated-world/'},loadImageSource:async()=>{loads++;return original;}});
 const a=parser(),b=parser();sharePrecinctImageSources(a);sharePrecinctImageSources(b);
 const [x,y]=await Promise.all([a.loadImageSource(0,{}),b.loadImageSource(0,{})]);assert.equal(loads,1);assert.notEqual(x,y);assert.equal(x.source,y.source);
 x.colorSpace=SRGBColorSpace;x.wrapS=RepeatWrapping;y.wrapS=ClampToEdgeWrapping;
 assert.notEqual(x.colorSpace,y.colorSpace);assert.notEqual(x.wrapS,y.wrapS);
});
test('failed source loads can be retried',async()=>{
 let loads=0;const parser={json:{images:[{uri}]},options:{path:'https://retry.example/integrated-world/'},loadImageSource:async()=>{if(++loads===1)throw Error('offline');return new Texture();}};
 sharePrecinctImageSources(parser);await assert.rejects(parser.loadImageSource(0,{}));assert.ok(await parser.loadImageSource(0,{}));assert.equal(loads,2);
});
test('all four generated GLBs parse through Three and load only the three roof maps they keep',async()=>{
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
 const {readFile}=await import('node:fs/promises');const {gunzipSync}=await import('node:zlib');
 const previousSelf=globalThis.self;globalThis.self=globalThis;let loads=0;
 try{
  const imageLoader={load(url,resolve,_progress,reject){loads++;readFile(new URL(url)).then(data=>resolve(new Texture({byteLength:data.length})),reject);}};
  for(const [id,expected] of [['romon',15],['gehaiden',10],['naihaiden',8],['honden',7]]){
   const loader=new GLTFLoader();loader.manager.addHandler(/precinct-shared/,imageLoader);loader.register(sharePrecinctImageSources);
   const bytes=gunzipSync(await readFile(new URL(`${id}.glb.gz`,import.meta.url)));
   const asset=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',import.meta.url).href);
   let meshes=0;asset.scene.traverse(object=>{if(object.isMesh){meshes++;for(const material of [].concat(object.material)){if(/Hiwadabuki/.test(material.name))assert.ok(material.map.image.byteLength>0&&material.normalMap&&material.roughnessMap);else assert.ok(!material.map,material.name);}}});assert.equal(meshes,expected);
  }
  assert.equal(loads,3);
 }finally{if(previousSelf===undefined)delete globalThis.self;else globalThis.self=previousSelf;}
});

test('only matching finished shrine roof views share GPU storage across buildings',async()=>{
 const {reuseRoofTextures}=await import('./shared-precinct-images.mjs');
 const {Group,Mesh,MeshStandardMaterial}=await import('three');
 const cache=new WeakMap(),wood=new Texture(),packed=new Texture(),normal=new Texture();
 const make=(map,normalMap,name='MAT_Hiwadabuki_Bark_Roof')=>{
  const m=new MeshStandardMaterial({map,normalMap,metalnessMap:packed.clone(),roughnessMap:packed.clone(),name});
  const scene=new Group();scene.add(new Mesh(undefined,m));reuseRoofTextures(scene,cache);
  return m;
 };
 const a=make(wood,normal),b=make(wood.clone(),normal.clone());
 assert.notEqual(a,b);assert.equal(a.map,b.map);assert.equal(a.normalMap,b.normalMap);
 assert.equal(a.roughnessMap,b.metalnessMap);assert.equal(a.roughnessMap,b.roughnessMap);
 const linear=wood.clone(),shift=normal.clone(),scaled=normal.clone(),other=wood.clone();
 linear.colorSpace=SRGBColorSpace;shift.offset.x=.5;scaled.repeat.y=3;other.channel=1;
 const c=make(linear,shift);assert.equal(c.map,linear);assert.equal(c.normalMap,shift);
 const d=make(other,scaled);assert.equal(d.map,other);assert.equal(d.normalMap,scaled);
 assert.notEqual(make(wood.clone(),normal,'other').map,a.map);
 assert.notEqual(make(wood.clone(),normal).map,make(new Texture(),normal).map);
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
