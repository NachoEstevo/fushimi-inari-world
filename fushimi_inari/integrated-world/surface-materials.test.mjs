import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {fineGranite,senbonPaving,precinctPaving} from './surface-materials.mjs';
function fixture(){
 const previous=globalThis.document;
 const canvases=[];globalThis.document={};globalThis.document.createElement=()=>{const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData(){return this.image;},putImageData(image){this.image=image;},fillRect(x,y,w,h){
   for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){const i=(yy*512+xx)*4;this.image.data.set([102,104,95,255],i);}
  }};
  const canvas={getContext:()=>ctx,ctx};canvases.push(canvas);return canvas;};
 return {canvases,restore(){globalThis.document=previous;}};
}
test('granite retains one shared-size color tile with clustered mineral variation',()=>{
 const f=fixture();try{
  const a=fineGranite(),b=fineGranite(),pixels=f.canvases[0].ctx.image.data;
  assert.equal(a.map.image.width,512);assert.equal(a.map.image.height,256);
  assert.equal(a.map.colorSpace,THREE.SRGBColorSpace);assert.equal(a.map.wrapS,THREE.RepeatWrapping);
  assert.equal(a.roughness,.96);assert.equal(a.normalMap,null);assert.equal(a.roughnessMap,null);
  assert.deepEqual(pixels,f.canvases[1].ctx.image.data,'repeatable bake');
  let adjacent=0,distant=0,seam=0,min=255,max=0;
  for(let y=0;y<256;y++)for(let x=0;x<480;x++){
   const n=pixels[(y*512+x)*4];min=Math.min(min,n);max=Math.max(max,n);
   adjacent+=Math.abs(n-pixels[(y*512+x+1)*4]);distant+=Math.abs(n-pixels[(y*512+x+24)*4]);
  }
  for(let y=0;y<256;y++)seam+=Math.abs(pixels[y*512*4]-pixels[(y*512+511)*4]);
  assert.ok(seam/256<adjacent/(256*480)*1.5,'wrap seam stays within normal grain variation');
  assert.ok(distant>adjacent*1.3,'aggregate varies across clusters instead of only independent pixel noise');
  assert.ok(min>=115&&max<=180,'dry mineral stays in a bounded neutral midtone');
  a.map.dispose();a.dispose();b.map.dispose();b.dispose();
 }finally{f.restore();}
});

test('Senbon shares its mineral tile for shallow bump without changing slab scale',()=>{
 const f=fixture();try{
  const material=senbonPaving(),map=material.map,pixels=f.canvases[0].ctx.image.data;
  assert.equal(material.bumpMap,map);assert.equal(material.bumpScale,.0015);assert.equal(material.roughness,.96);
  assert.equal(map.image.width,512);assert.equal(map.image.height,256);
  assert.equal(material.normalMap,null);assert.equal(material.roughnessMap,null);
  const color=(x,y)=>Array.from(pixels.slice((y*512+x)*4,(y*512+x)*4+3));
  assert.deepEqual(color(102,100),[102,104,95]);assert.deepEqual(color(409,100),[102,104,95]);
  assert.deepEqual(color(250,0),[102,104,95]);assert.deepEqual(color(250,255),[102,104,95]);
  assert.notDeepEqual(color(250,100),[102,104,95],'central slab has no dividing seam');
  assert.notDeepEqual(color(50,0),[102,104,95],'border joints are staggered');
  assert.deepEqual(color(50,128),[102,104,95]);assert.deepEqual(color(450,128),[102,104,95]);
  map.dispose();material.dispose();
 }finally{f.restore();}
});


test('gatehouse paving keeps a single mineral field with recessed joints and distinct stones',()=>{
 const f=fixture();try{
  for(const cobbles of [false,true]){
    const material=precinctPaving(cobbles),map=material.map;
    const d=map.image.ctx.image.data,w=cobbles?64:256;
    assert.equal(map.image.width,1024);assert.equal(map.image.height,1024);
    assert.equal(material.bumpMap,map);assert.equal(map.wrapS,THREE.RepeatWrapping);
    let joint=0,face=0;
    for(let y=10;y<33;y++){joint+=d[(y*1024+w)*4];face+=d[(y*1024+w+26)*4];}
    assert.ok(face/23>joint/23+24);
    material.dispose();map.dispose();
  }
 }finally{f.restore();}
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
