import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {partitionOkushaPathTrianglesR95} from './okusha-path-junction-r95.mjs';
import {clipConvex,polygonArea} from './entrance-area-surfaces-layout.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {pathOffset} from './path-frame.mjs';
import {outsideArrival} from './okusha-arrival.mjs';
const triangles=v=>Array.from({length:v.length/9},(_,i)=>[0,1,2].map(j=>[v[i*9+j*3],v[i*9+j*3+2]]));
const area=v=>triangles(v).reduce((s,t)=>s+Math.abs(polygonArea(t)),0);
test('coplanar path union has deterministic single ownership while distinct heights and remote surfaces remain',()=>{
  const a=[250,62.5,60,250,62.5,64,254,62.5,60],b=[251,62.5,61,251,62.5,65,255,62.5,61],upper=a.map((n,i)=>i%3===1?n+.3:n),remote=a.map((n,i)=>i%3===0?n-100:n);
  const output=partitionOkushaPathTrianglesR95([...a,...b,...upper,...remote]);
  const overlap=Math.abs(polygonArea(clipConvex(triangles(a)[0],triangles(b)[0])));
  assert.ok(Math.abs(area(output)-(area(a)+area(b)-overlap+area(upper)+area(remote)))<1e-7);
  assert.deepEqual(partitionOkushaPathTrianglesR95(output),output);
  const source=[...a,...b],uv=[];for(let i=0;i<source.length;i+=3)uv.push(source[i]/2,source[i+2]/3);
  const mapped=partitionOkushaPathTrianglesR95(source,uv);assert.equal(mapped.uv.length,mapped.vertices.length/3*2);
  for(let i=0;i<mapped.vertices.length/3;i++){assert.ok(Math.abs(mapped.uv[i*2]-mapped.vertices[i*3]/2)<1e-7);assert.ok(Math.abs(mapped.uv[i*2+1]-mapped.vertices[i*3+2]/3)<1e-7);}
});
test('actual Okusha mapped way junction and arrival clipping no longer emit overlapping top triangles',()=>{
  const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url))),network=makePathSurfaces(features,()=>62.394978),vertices=[];
  const all=network.segments;
  for(let i=0;i<all.length;i++){
    const s=all[i];if(!['way/301527759','way/301527762'].includes(s.id))continue;
    const adjacent=(candidate,end)=>candidate?.id===s.id&&Math.hypot(candidate[end][0]-(end==='b'?s.a:s.b)[0],candidate[end][2]-(end==='b'?s.a:s.b)[2])<.001?candidate:null;
    const n0=pathOffset(s.a,s.b,adjacent(all[i-1],'b')),n1=pathOffset(s.a,s.b,adjacent(all[i+1],'a'),true),point=(p,n,side)=>[p[0]+n[0]*side*s.width/2,62.534978,p[2]+n[1]*side*s.width/2];
    const quad=[point(s.a,n0,-1),point(s.b,n1,-1),point(s.b,n1,1),point(s.a,n0,1)];
    for(const polygon of outsideArrival(quad))for(let j=1;j<polygon.length-1;j++)for(const p of [polygon[0],polygon[j+1],polygon[j]])vertices.push(...p);
  }
  const output=partitionOkushaPathTrianglesR95(vertices),tops=triangles(output);
  assert.ok(area(output)<area(vertices)-1);assert.ok(output.every(Number.isFinite));
  for(let i=0;i<tops.length;i++)for(let j=0;j<i;j++)assert.ok(Math.abs(polygonArea(clipConvex(tops[i],tops[j])))<1e-6,`overlap ${i}/${j}`);
  // The exact pixels identified by the integrated camera each retain one face.
  const inside=(t,x,z)=>Math.abs(polygonArea(t))-Math.abs(polygonArea([t[0],t[1],[x,z]]))-Math.abs(polygonArea([t[1],t[2],[x,z]]))-Math.abs(polygonArea([t[2],t[0],[x,z]]));
  for(const [x,z]of [[256.995932,64.225534],[257.80701,70.72704]])assert.equal(tops.filter(t=>Math.abs(inside(t,x,z))<1e-7).length,1);
});
test('actual junction curb cap pair keeps its raised lip union once',()=>{
  const first=[256.1720886230469,62.55997848510742,70.00220489501953,256.1966552734375,62.55997848510742,70.14186096191406,256.4523620605469,62.55997848510742,70.20353698730469];
  const second=[256.222900390625,62.55997848510742,70.43205261230469,256.3564758300781,62.55997848510742,70.44755554199219,256.27569580078125,62.55997848510742,69.8871841430664];
  const overlap=Math.abs(polygonArea(clipConvex(triangles(first)[0],triangles(second)[0])));assert.ok(overlap>.004);
  const output=partitionOkushaPathTrianglesR95([...first,...second]);assert.ok(Math.abs(area(output)-(area(first)+area(second)-overlap))<1e-8);
  const t=triangles(output);for(let i=0;i<t.length;i++)for(let j=0;j<i;j++)assert.ok(Math.abs(polygonArea(clipConvex(t[i],t[j])))<1e-8);
});

test('bounded path partition preserves original complete vertex and interpolated UV bytes',()=>{
 const a=[250,62.5,60,250,62.5,64,254,62.5,60],b=[251,62.5,61,251,62.5,65,255,62.5,61];
 const input=[...a,...b,...a.map((v,i)=>i%3===1?v+.3:v),...a.map((v,i)=>i%3===0?v-100:v),237,60,54,237,60,55,238,60,54,281,60,83,282,60,84,282,60,83,250,60,60,250,60.000011,62,252,60,60,250,60,60,251,60,61,252,60,62];
 const uv=[];for(let i=0;i<input.length;i+=3)uv.push(input[i]/2,input[i+2]/3);
 const hash=values=>createHash('sha256').update(Buffer.from(new Float64Array(values).buffer)).digest('hex');
 const plain=partitionOkushaPathTrianglesR95(input),mapped=partitionOkushaPathTrianglesR95(new Float64Array(input),new Float64Array(uv));
 // Golden complete arrays captured before replacing the allocating broad phase.
 assert.equal(hash(plain),'dcbd534380bd736ed41f63fc676e32de812aed8fa43dfb4bb1893f6fbe6649a1');
 assert.equal(hash(mapped.vertices),hash(plain));assert.equal(hash(mapped.uv),'4f3f30f839066b85ad3872ace948183335571e35bad323ca8cc7bc9e8bb7e30c');
});

test('remote and sloped path triangles bypass vertex and UV slice allocation',()=>{
 const vertices=new Float64Array([0,1,0,1,1,0,0,1,1,250,60,60,250,60.000011,62,252,60,60,236,60,60,238,60,62,238,60,60]);
 const uv=new Float64Array(vertices.length/3*2);for(let i=0;i<uv.length;i++)uv[i]=i/3;
 const expectedVertices=Array.from(vertices),expectedUV=Array.from(uv);
 vertices.slice=()=>{throw Error('broad phase allocated triangle');};uv.slice=()=>{throw Error('broad phase allocated UV slice');};
 assert.deepEqual(partitionOkushaPathTrianglesR95(vertices),expectedVertices);
 assert.deepEqual(partitionOkushaPathTrianglesR95(vertices,uv),{vertices:expectedVertices,uv:expectedUV});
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
