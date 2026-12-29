import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {SpatialCollisionWorld} from './collision.mjs';
import {MIKOSHIKO_ID,mikoshikoLayout,buildMikoshikoPrecinct} from './mikoshiko-precinct.mjs';
const f=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
test('registered footprint preserves width, depth, provenance and source data',()=>{const before=JSON.stringify(f),p=mikoshikoLayout(f);assert.equal(p.id,MIKOSHIKO_ID);assert.ok(p.width>8&&p.width<8.2);assert.ok(p.depth>16&&p.depth<16.2);assert.match(p.orientationStatus,/inferred/);assert.equal(JSON.stringify(f),before);assert.equal(mikoshikoLayout({buildings:[]}),null);});
test('finite static architecture, idempotence and actual triangle foundation',()=>{const root=new THREE.Group(),c=[],p=mikoshikoLayout(f),[x,z]=p.center;const r=buildMikoshikoPrecinct(root,{},f,{height:()=>50},c,{terrainPositions:[x-10,47,z-10,x+10,48,z-10,x,49,z+10]});assert.ok(r.built);assert.equal(r.foundationBottom,46.96);assert.ok(r.triangles<15000);root.updateMatrixWorld(true);assert.ok(Math.abs(new THREE.Box3().setFromObject(root).min.y-46.96)<.0001);root.traverse(o=>{if(o.isMesh)for(const v of o.geometry.attributes.position.array)assert.ok(Number.isFinite(v));});assert.equal(buildMikoshikoPrecinct(root,{},f,{height:()=>0},c),r);assert.equal(c.length,2);});
test('both directions and route shoulder remain open around court',()=>{const root=new THREE.Group(),c=[];buildMikoshikoPrecinct(root,{},f,{height:()=>50},c);const w=new SpatialCollisionWorld();for(const b of c)w.addBox(...b.args);for(const id of ['way/1297255919','way/751194637','way/1385037575']){const route=f.paths.find(p=>p.id===id);assert.ok(route);for(let i=1;i<route.points.length;i++){const a=route.points[i-1],b=route.points[i],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),n=Math.ceil(length/.2);for(let j=0;j<=n;j++)for(const offset of [-.4,0,.4]){const x=a[0]+dx*j/n-dz/length*offset,z=a[2]+dz*j/n+dx/length*offset,r=w.resolvePlayer(x,51.7,z);assert.ok(Math.hypot(r.x-x,r.z-z)<.001,`${id} obstructed at ${x},${z}`);}}}});
test('invalid input makes no partial architecture',()=>{for(const [features,height] of [[{buildings:[]},50],[f,NaN]]){const r=new THREE.Group(),c=[];assert.equal(buildMikoshikoPrecinct(r,{},features,{height:()=>height},c).built,false);assert.equal(r.children.length,0);assert.equal(c.length,0);}});

test('terrain cut removes only mapped building interior, preserving original exterior slopes',()=>{const p=mikoshikoLayout(f),[x,z]=p.center,root=new THREE.Group(),r=buildMikoshikoPrecinct(root,{},f,{height:()=>44},[]),h=(x,z)=>43+.02*x+.04*z;const input=[x-10,h(x-10,z-12),z-12,x-10,h(x-10,z+12),z+12,x+10,h(x+10,z-12),z-12,x+10,h(x+10,z-12),z-12,x-10,h(x-10,z+12),z+12,x+10,h(x+10,z+12),z+12],output=r.clipTerrain(input);assert.ok(output.length>0);const area=v=>{let a=0;for(let i=0;i<v.length;i+=9)a+=Math.abs((v[i+3]-v[i])*(v[i+8]-v[i+2])-(v[i+6]-v[i])*(v[i+5]-v[i+2]))/2;return a;};const ring=f.buildings.find(b=>b.id===MIKOSHIKO_ID).points;let mappedArea=0;for(let i=1;i<ring.length;i++)mappedArea+=ring[i-1][0]*ring[i][2]-ring[i][0]*ring[i-1][2];assert.ok(Math.abs(area(input)-area(output)-Math.abs(mappedArea)/2)<1e-7);for(let i=0;i<output.length;i+=3)assert.ok(Math.abs(output[i+1]-h(output[i],output[i+2]))<1e-9);assert.throws(()=>r.clipTerrain([NaN,0,0]),/finite triangle/);});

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
