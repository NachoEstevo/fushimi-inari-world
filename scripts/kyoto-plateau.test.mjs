import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {plan,roofTriangles} from './kyoto-plateau.mjs';

const square=(x,z,size=10)=>[[x,z],[x+size,z],[x+size,z+size],[x,z+size]];
const osm=(p,id='way/12')=>({id,points:[...p,p[0]].map(([x,z])=>[x,31,z])});
const solid=(p,roof)=>({p,h:8,n:2,roof});
const box=[-700,-2062,324,-1550];
const surface=(p,y=8)=>p.map(([x,z])=>[x,y,z]);

test('footprint overlap recognizes rotated ring order, reversed winding and nested contours',()=>{
 const p=square(10,10);
 const roof=[[[[11,7,11],[19,7,11],[19,9,19],[11,9,19]]]];
 const {matches}=plan([osm(p)],[solid(square(11,11,8).reverse(),roof)],box);
 assert.deepEqual(matches,{'way/12':[9,2,1,2]});
 const flat=plan([osm(p)],[solid(p,[[surface(p,8.3)]])],box);
 assert.deepEqual(flat.matches,{'way/12':[8.3,2,0]});
 const truncated=plan([osm(p)],[solid(p,[[surface(square(10,10,4),12)]])],box);
 assert.deepEqual(truncated.matches,{'way/12':[8,2]});
});

test('concave outlines, near misses, ambiguity and duplicate assignments',()=>{
 const p=[[0,0],[10,0],[10,2],[2,2],[2,10],[0,10]];
 assert.deepEqual(plan([osm(p)],[solid(p.slice().reverse())],box).matches,{'way/12':[8,2]});
 assert.deepEqual(plan([osm(p)],[solid(square(2,2,8))],box).matches,{});
 assert.deepEqual(plan([osm(square(0,0))],[solid(square(4,0))],box).matches,{});
 assert.deepEqual(plan([osm(p)],[solid(p),solid(p)],box).matches,{});
 const candidates=[osm(square(.5,0)),osm(square(0,0),'way/9')];
 assert.deepEqual(plan(candidates,[solid(square(0,0))],box).matches,{'way/9':[8,2]});
});

test('a solid crossing the north seam cannot duplicate an existing OSM structure',()=>{
 const p=square(8,-1557);
 const {cells,seam}=plan([osm(square(8,-1550))],[solid(p)],box);
 assert.equal(seam,1);
 assert.deepEqual(Object.values(cells).flat(),[]);
});

test('cell assignment is unique at half-open boundaries and incomplete roofs fall back to solids',()=>{
 const p=square(-449,-1811),r=surface(p,6.89);
 const records=[solid(p,[[r]]),solid(square(-705,-2067)),solid(square(319,-1984)),
  solid(square(80,-1555)),solid(square(90,-1670),[[surface(square(90,-1670,3))]])];
 const {cells}=plan([],records,box);
 assert.equal(Object.values(cells).flat().length,3);
 assert.equal(cells['bldg-1-0.json'][0].h,6.89);
 assert.equal(cells['bldg-0-1.json'][0].z,-2062);
 assert.equal(cells['bldg-3-0.json'][0].r,undefined);
});

test('north roof triangles face the sky, preserving the open area of holes',()=>{
 const outer=surface(square(0,0));
 outer.push([.001,8,0]);
 const triangles=roofTriangles([[outer,surface(square(3,3,4))]]);
 let area=0;
 for(let i=0;i<triangles.length;i+=9){
  const [x,,z,u,,v,a,,b]=triangles.slice(i,i+9);
  const normal=(v-z)*(a-x)-(u-x)*(b-z);
  assert.ok(normal>0);
  area+=normal*.5;
 }
 assert.equal(area,84);
});

test('published PLATEAU overlay belongs to this OSM extract and loads no unknown parcel',()=>{
 const folder=new URL('../fushimi_inari/geography/',import.meta.url);
 const file=readFileSync(new URL('features.json',folder));
 const ids=new Set(JSON.parse(file).buildings.map(b=>b.id));
 const meta=JSON.parse(readFileSync(new URL('kyoto/source.json',folder)));
 const matches=JSON.parse(readFileSync(new URL('kyoto/buildings.json',folder)));
 assert.equal(meta.featuresSHA256,createHash('sha256').update(file).digest('hex'));
 assert.equal(Object.keys(matches).length,meta.report.matched);
 assert.ok(meta.report.matched>5000&&meta.minimumIoU>=.5);
 for(const [id,[height,n,kind,rise]] of Object.entries(matches)){
  assert.ok(ids.has(id));
  assert.ok(Number.isFinite(height)&&height>=1.5&&height<=150);
  assert.ok(Number.isInteger(n)&&n>=0);
  if(kind===1)assert.ok(rise>0&&rise<height);
  else assert.ok(kind===undefined||kind===0);
 }
});

test('every shipped north roof uses local heights, unshared cells and nondegenerate triangles',()=>{
 const folder=new URL('../fushimi_inari/geography/kyoto/',import.meta.url);
 const {report}=JSON.parse(readFileSync(new URL('source.json',folder)));
 const seen=new Set();
 let roofs=0;
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
  const file=new URL(`bldg-${i}-${j}.json`,folder);
  const records=JSON.parse(readFileSync(file));
  assert.ok(records.length);
  for(const {x,z,p,h,n,r} of records){
   assert.ok(x>=-700+i*256&&x< -444+i*256&&z>=-1806-j*256&&z< -1550-j*256);
   assert.ok(!seen.has(x+','+z));seen.add(x+','+z);
   assert.ok(p.length>=3&&p.flat().every(Number.isFinite)&&Number.isInteger(n)&&n>=0);
   assert.notDeepEqual(p.at(-1),p[0]);
   assert.ok(h>=1.5&&h<=150);
   if(!r)continue;
   roofs++;assert.ok(r.length&&r.length%9===0&&r.every(Number.isFinite));
   for(let k=0;k<r.length;k+=9){
    const [a,y,b,c,j,d,e,w,f]=r.slice(k,k+9);
    assert.ok(Math.min(y,j,w)>=h&&Math.max(y,j,w)<=150);
    assert.ok((d-b)*(e-a)-(c-a)*(f-b)>0);
   }
  }
 }
 assert.equal(seen.size,report.north);
 assert.equal(roofs,report.roofMeshes);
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
