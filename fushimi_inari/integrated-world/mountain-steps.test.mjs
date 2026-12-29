import test from 'node:test';
import assert from 'node:assert/strict';
import {mountainStep,stairCoping} from './mountain-steps.mjs';

const segment={distance:11.2,width:2,rise:.16,ya:70.16,yb:70.16};
const corners=(len,y=70.16)=>[[0,y,-1],[len,y,-1],[len,y,1],[0,y,1]];
const quad=(list,...points)=>list.push(points);
const xyz=v=>v.slice(0,3);
const cross=(p,q,r)=>{
 const [x,y,z]=xyz(q).map((v,i)=>v-p[i]),[a,b,c]=xyz(r).map((v,i)=>v-p[i]);
 return [y*c-z*b,z*a-x*c,x*b-y*a];
};

test('ascending and descending bevels close their seams and face the lower tread',()=>{
 for(const riserAt of ['a','b']){
  const s={...segment,riserAt},buckets={mountainTread:[],mountainRiser:[]};
  mountainStep(s,corners(.52),.52,buckets,quad);
  const [plate]=buckets.mountainTread,[nose,riser]=buckets.mountainRiser;
  const target=riserAt==='a'?-1:1;
  const [x,y]=cross(nose[0],nose[2],nose[1]);
  assert.ok(x*target>0&&y>0);
  assert.ok(cross(riser[0],riser[2],riser[1])[0]*target>0);
  assert.ok(plate.every(p=>p[1]===s.ya));assert.equal(Math.min(...riser.map(p=>p[1])),70);
  for(const q of [plate,riser]){
   const join=nose.filter(p=>q.some(v=>xyz(p).every((n,i)=>n===v[i])));
   assert.equal(join.length,2);
  }
  assert.ok(plate.every(v=>v[4]>.4&&v[4]<1));assert.ok(riser.every(v=>v[4]>0&&v[4]<.32));
 }
});

test('a long level landing has individual courses with no stretched UVs or extra changes of level',()=>{
 const buckets={mountainTread:[],mountainRiser:[]};
 mountainStep({...segment,rise:0},corners(10.97),10.97,buckets,quad);
 assert.equal(buckets.mountainRiser.length,0);
 const top=buckets.mountainTread;
 assert.ok(top.length>10);
 assert.equal(top[0][0][0],0);assert.equal(top.at(-1)[1][0],10.97);
 for(const [i,q]of top.entries()){
  assert.ok(q.every(v=>v[1]===segment.ya));
  assert.ok(q[1][0]-q[0][0]<.8);
  if(i)assert.deepEqual(xyz(q[0]),xyz(top[i-1][1]));
 }
});

test('both runner caps follow the higher adjacent plate with solid inside faces',()=>{
 for(const side of [-1,1]){
  const pieces={mountainRiser:[]};
  const ledge=(s,x,prev,next)=>{
   const p=(x,z)=>[x,s.ya,z*side];
   return stairCoping({s,prev,next,a:p(x,1),b:p(x+.5,1),oa:p(x,1.13),ob:p(x+.5,1.13),side,part:0,cuts:1,len:.5,lip:.025},pieces,quad);
  };
  const s0=segment,s1={...segment,ya:70.32,yb:70.32};
  const a=ledge(s0,0,null,s1),b=ledge(s1,.5,s0,null);
  assert.deepEqual(a[1],b[0]);
  const [cap,inner]=pieces.mountainRiser;
  assert.ok(cross(cap[0],cap[2],cap[1])[1]>0);
  assert.ok(cross(inner[0],inner[2],inner[1])[2]*side<0);
  assert.ok(inner.some(v=>v[1]<segment.ya));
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
