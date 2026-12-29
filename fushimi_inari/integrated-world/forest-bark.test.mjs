import test from 'node:test';
import assert from 'node:assert/strict';
import {mountainTrunk} from './forest-bark.mjs';

test('cedar preserves its proxy bounds, topology budget and deterministic surface',()=>{
  const tree=mountainTrunk(),copy=mountainTrunk();
  tree.computeBoundingBox();
  const {min,max}=tree.boundingBox;
  const bounds=[-.8400762,-1.65,-.7521573,.6291616,9.8,.7691203];
  [...min.toArray(),...max.toArray()].forEach((value,i)=>assert.ok(Math.abs(value-bounds[i])<1e-5));
  assert.equal(tree.attributes.position.count,134);
  assert.equal(tree.index.count/3,208);
  for(const name of ['position','normal','color','uv']){
    assert.deepEqual(tree.attributes[name].array,copy.attributes[name].array);
  }
});

test('grain climbs a single root tile and remains continuous across the cylindrical seam',()=>{
  const {position,normal,uv,color}=mountainTrunk().attributes;
  const stride=15;
  for(let row=0;row<8;row++){
    const first=row*stride,last=first+stride-1;
    for(const attr of [position,normal,color]){
      assert.deepEqual(attr.array.slice(first*3,first*3+3),attr.array.slice(last*3,last*3+3));
    }
    assert.ok(Math.abs(uv.getX(last)-uv.getX(first)-1)<1e-6);
    const widths=[];
    for(let i=first;i<=last;i++){
      const v=3*uv.getY(i);
      assert.ok(v>0&&v<1);
      if(row)assert.ok(v>3*uv.getY(i-stride));
      if(i===last)continue;
      const du=uv.getX(i+1)-uv.getX(i);
      assert.ok(du>0);
      widths.push(Math.hypot(position.getX(i+1)-position.getX(i),position.getZ(i+1)-position.getZ(i))/du);
    }
    assert.ok(Math.max(...widths)/Math.min(...widths)<1.65,'limit stretching across flutes');
  }
});

test('root shoulders break the horizontal ring and recesses retain damp shade',()=>{
  const {position:p,color:c}=mountainTrunk().attributes;
  const shoulders=Array.from({length:14},(_,i)=>p.getY(45+i));
  assert.ok(Math.max(...shoulders)-Math.min(...shoulders)>.2);
  const collar=Array.from({length:14},(_,i)=>i+30);
  const radius=i=>Math.hypot(p.getX(i),p.getZ(i));
  collar.sort((a,b)=>radius(a)-radius(b));
  const hollow=collar[0],ridge=collar.at(-1);
  assert.ok(c.getX(hollow)<.8*c.getX(ridge));
  assert.ok(c.getY(hollow)/c.getX(hollow)>c.getY(ridge)/c.getX(ridge));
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
