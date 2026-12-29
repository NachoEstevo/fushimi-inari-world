import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {partition} from './kyoto-central.mjs';
import {dressAvenues} from './kyoto-avenues.mjs';
import {centralGrid,sectorAt,sectorFile} from '../fushimi_inari/integrated-world/kyoto-sector-stream.mjs';

const folder=new URL('../fushimi_inari/geography/kyoto/',import.meta.url);
const read=name=>JSON.parse(readFileSync(new URL(name+'.json',folder)));
const {counts}=read('central/source'),survey=read('central/survey');
const cells=Object.keys(partition([])).map(name=>[name,read(name)]);

test('central cells exclude Tōfukuji and assign a crossing footprint by its center only',()=>{
 const box=(x,z)=>({p:[[x-2,z-2],[x+2,z-2],[x+2,z+2],[x-2,z+2]],h:8,n:2});
 const batch=partition([box(-700,-2062),box(-700,-2062.01),box(-700.01,-2062),box(-1724.1,-2400)]);
 assert.equal(Object.keys(batch).length,32);
 assert.equal(Object.values(batch).flat().length,2);
 assert.equal(batch['central/bldg-4-2'].length,1);
 assert.equal(batch['central/bldg-3-1'].length,1);
 assert.equal(batch['central/bldg-4-1'],undefined);
});

test('all central buildings have one owner and valid local roof triangles',()=>{
 let roofs=0;
 const seen=new Set();
 assert.equal(cells.length,counts.cells);
 for(const [name,records] of cells)for(const {x,z,p,h,r} of records){
  assert.equal(sectorFile(sectorAt(x,z,centralGrid),centralGrid),name);
  const key=x+','+z;
  assert.ok(!seen.has(key),key);seen.add(key);
  assert.ok(p.length>=3&&p.flat().every(Number.isFinite)&&h>=1.5&&h<=150);
  if(!r)continue;
  roofs++;
  assert.ok(r.length>0&&r.length%9===0&&r.every(Number.isFinite));
  for(let j=0;j<r.length;j+=9){
   const [a,y,b,c,m,d,e,w,f]=r.slice(j,j+9);
   assert.ok(Math.min(y,m,w)>=h&&Math.max(y,m,w)<=150);
   assert.ok((d-b)*(e-a)-(c-a)*(f-b)>0,key);
  }
 }
 assert.equal(seen.size,counts.buildings);assert.equal(roofs,counts.roofs);
});

test('street frontage and planting are reproducible offline and assigned to the right cells',()=>{
 const plan=dressAvenues(survey,cells.flatMap(([,records])=>records));
 assert.deepEqual(plan,survey.avenues);
 for(const [k,cell] of Object.entries(plan)){
  for(const {x,z} of Object.values(cell).flat())assert.equal(sectorAt(x,z,centralGrid),Number(k));
 }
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
