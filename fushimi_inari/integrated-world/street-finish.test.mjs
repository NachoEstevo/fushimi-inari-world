import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {finishRoadSurface,streetSignature,roadField,loadStreetFinish} from './street-finish.mjs';
import {makeKeihanStreetGroundMask} from './keihan-street-ground.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
function patch(){
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute([-300,30,-121,-296,30.5,-121,-296,30,-117],3));
 return g;
}

test('atlas covers the entire Keihan street mask within a neutral border and rejects drift',()=>{
 const mask=makeKeihanStreetGroundMask(features);
 const {x,z,width,depth}=roadField;
 const [w,e,n,s]=mask.bounds;
 assert.ok(w>x+3&&n>z+3&&e<x+width-3&&s<z+depth-3);
 assert.equal(streetSignature(mask),'91398a07');
 const north=features.paths.find(p=>p.id==='way/57832384').points[6];
 assert.ok(north[2]>z+4&&north[0]>x+4&&north[0]<x+width-4);
 const changed=structuredClone(mask.segments);
 changed[0].a[0]+=.05;
 assert.notEqual(streetSignature({segments:changed}),streetSignature(mask));
 assert.equal(streetSignature(null),null);
});

test('street and bridge share albedo, roughness and occlusion across different original UVs',()=>{
 const field=new THREE.Texture(),aggregate=new THREE.Texture();
 field.channel=1;
 const first=patch(),second=patch(),before=first.attributes.position.array.slice();
 second.setAttribute('uv',new THREE.Float32BufferAttribute([.2,.75,0,0,0,1],2));
 for(const g of [first,second]){
  const m=new THREE.MeshStandardMaterial();
  finishRoadSurface(g,m,{field,aggregate});
  assert.equal(m.aoMap,field);
  assert.equal(m.roughnessMap,field);
  assert.equal(m.map,aggregate);
  assert.deepEqual(g.attributes.position.array,before);
  const {uv,uv1}=g.attributes;
  assert.equal(uv.getX(1)-uv.getX(0),1);
  assert.equal(uv.getY(2)-uv.getY(1),1);
  assert.ok(Math.abs(uv1.getX(0)-.2)<.000001);
  assert.ok(Math.abs(uv1.getY(2)-(-117-roadField.z)/roadField.depth)<.000001);
 }
 assert.deepEqual(first.attributes.uv.array,second.attributes.uv.array);
 assert.deepEqual(first.attributes.uv1.array,second.attributes.uv1.array);
});

test('missing maps preserve geometry and the fallback road finish',async()=>{
 const g=patch(),m=new THREE.MeshStandardMaterial({color:0x636862});
 assert.equal(await loadStreetFinish(features),null);
 finishRoadSurface(g,m,null);
 assert.equal(m.map,null);assert.equal(m.aoMap,null);
 assert.equal(m.color.getHex(),0x636862);
 assert.deepEqual(Object.keys(g.attributes),['position']);
 finishRoadSurface(g,m,{aggregate:new THREE.Texture()});
 assert.equal(m.aoMap,null);
 assert.equal(g.attributes.uv1,undefined);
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
