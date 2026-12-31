import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {heightAt} from '../geography/geo-core.mjs';
import {upperLevel,upperPlan} from './kyoto-upper-kamo-access.mjs';
import {riverY,trailY,upperSection} from './kyoto-upper-kamo-profile.mjs';
import {takasePlan,takaseLevel,takaseGrade} from './kyoto-takase-access.mjs';
import {eastLine} from './kyoto-east-walks.mjs';

const load=id=>JSON.parse(readFileSync(new URL('../geography/kyoto/'+id+'/survey.json',import.meta.url)));
const gojo=load('gojo'),sanjo=load('sanjo'),gyoen=load('gyoen');
const surface=source=>(x,z)=>heightAt(source.terrain,x,z);

test('all eight upper Kamo decks separate street traffic from both walks below',()=>{
 let count=0;
 for(const source of [sanjo,gyoen]){
  const plan=upperPlan(source),ground=surface(source);
  for(const b of plan.bridges){
   const x=(b.x+b.u)/2,z=(b.z+b.v)/2,low=trailY(z);
   const row=upperSection(plan.rows,z);
   const level=(a,y)=>upperLevel(a,z,ground,source,y);
   assert.ok(level(x,ground(x,z))>low+2.4,b.name);
   assert.equal(level(x,low),null,b.name);
   assert.equal(level(row.e,low),low,b.name);
   assert.equal(level(row.w,low),low,b.name);
   count++;
  }
 }
 assert.equal(count,8);
});

test('stepping stones meet both banks without opening the adjacent water',()=>{
 const types=[];
 for(const source of [sanjo,gyoen]){
  const {crossings}=upperPlan(source),ground=surface(source);
  for(const c of crossings){
   types.push(c.kind);
   for(const side of [0,c.distance]){
    assert.ok(Math.abs(c.height(side)-trailY(c.at(side)[1]))<.002);
   }
   let y=c.height(0);
   for(let i=0;i<c.distance;i+=.12){
    const [x,z]=c.at(i),h=upperLevel(x,z,ground,source,y);
    assert.ok(h>riverY(z)&&Math.abs(y-h)<.08,c.kind);
    y=h;
   }
   const [x,z]=c.at(c.distance/2,1.85);
   assert.equal(upperLevel(x,z,ground,source,c.height(c.distance/2)),null);
  }
 }
 assert.deepEqual(types,['boats','turtles','plovers','delta']);
});

test('the two Takase reaches meet at grade and the Sanjō crosswalk shares one deck',()=>{
 const a=takasePlan(gojo),b=takasePlan(sanjo),ground=surface(sanjo);
 assert.equal(a.stop,b.start);
 for(const key of ['axis','west','east'])assert.equal(a[key](a.stop),b[key](b.start));
 const left=takaseGrade(gojo,surface(gojo)),right=takaseGrade(sanjo,ground);
 for(let x=-232;x<=-188;x++)assert.ok(Math.abs(left(x,a.stop)-right(x,b.start))<.02);
 assert.equal(a.bridges.length,12);
 assert.equal(b.bridges.length,5);
 for(const id of [198690090,273471623,465066428,571549128]){
  const way=sanjo.paths.find(p=>p.id==='way/'+id);
  for(const [x,,z]of way.points)assert.ok(takaseLevel(x,z,ground,sanjo)>ground(x,z),'way/'+id);
 }
 assert.equal(takaseLevel(b.axis(-4954),-4954,ground,sanjo),null);
 assert.equal(takaseLevel(b.axis(-4880),-4880,ground,sanjo),undefined);
});

test('the downtown walks all arrive at the same Sanjō landing',()=>{
 const paths={gojo:gojo.paths,sanjo:sanjo.paths};
 const landing=eastLine('sanjo_east',paths)[0];
 for(const id of ['shijo_bank','gion_sanjo','sanjo','sanjo_street']){
  assert.deepEqual(eastLine(id,paths).at(-1),landing,id);
 }
 for(const id of ['kamo_steps','funairi'])assert.deepEqual(eastLine(id,paths)[0],landing,id);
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
