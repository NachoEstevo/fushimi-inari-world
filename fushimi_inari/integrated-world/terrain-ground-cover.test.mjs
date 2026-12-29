import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makePrecinctGroundCover,terrainGroundCoverAsync} from './ground-cover.mjs';
import {pathClearance} from './spatial.mjs';

const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
const surfaceAreas=JSON.parse(fs.readFileSync(new URL('../geography/sources/entrance-surfaces-r54.json',import.meta.url)));
// The former viewer loop, kept verbatim as the byte-identity reference.
async function stringKeyed(pos,{ground,pathDistance,groundCover,checkpoint}){
  const cover=new Float32Array(pos.length/3),precinctGrass=new Float32Array(pos.length/3),coverCache=new Map();
  for(let i=0;i<pos.length;i+=3){
    if(i%192===0){const pause=checkpoint();if(pause)await pause;}
    const x=pos[i],y=pos[i+1],z=pos[i+2],key=`${x},${z}`;
    if(!coverCache.has(key)){
      const slope=Math.hypot(ground(x+1,z)-ground(x-1,z),ground(x,z+1)-ground(x,z-1))/2;
      const distance=pathDistance(x,z)?.distance??100;
      coverCache.set(key,[groundCover(x,y,z,slope,distance),groundCover.precinct(x,y,z,slope,distance)]);
    }
    cover[i/3]=coverCache.get(key)[0];precinctGrass[i/3]=coverCache.get(key)[1];
  }
  return {cover,precinctGrass};
}
function triangles(){
  // Precinct, woodland and repeated planimetric positions with distinct
  // heights (cut walls), plus signed zero and non-grid fractional vertices.
  const pos=[];
  for(let x=-160;x<=170;x+=7.5)for(let z=-120;z<=70;z+=6.25){
    const corner=(dx,dz,y=40+Math.sin(x*.07)*12+dz)=>pos.push(x+dx,y,z+dz);
    corner(0,0);corner(0,6.25);corner(7.5,0);corner(7.5,0,99);corner(0,6.25,12);corner(7.5,6.25);
  }
  for(const z of [-0,0,-0.1,1/3])pos.push(800.2,170,z,-0,60,z,0,61,z);
  return new Float32Array(pos);
}
test('numeric terrain cover cache reproduces the string-keyed vertex attributes exactly',async()=>{
  const pos=triangles(),calls=[[],[]],pathDistance=pathClearance(features.paths),groundCover=makePrecinctGroundCover(features,{surfaceAreas});
  const ground=log=>(x,z)=>{log.push(x,z);return 40+Math.sin(x*.05)*9+Math.cos(z*.04)*7;};
  let pauses=[0,0];const checkpoint=index=>()=>{pauses[index]++;return null;};
  const before=await stringKeyed(pos,{ground:ground(calls[0]),pathDistance,groundCover,checkpoint:checkpoint(0)});
  const after=await terrainGroundCoverAsync(pos,{ground:ground(calls[1]),pathDistance,cover:groundCover,checkpoint:checkpoint(1)});
  assert.deepEqual(Buffer.from(after.cover.buffer),Buffer.from(before.cover.buffer));
  assert.deepEqual(Buffer.from(after.precinctGrass.buffer),Buffer.from(before.precinctGrass.buffer));
  assert.deepEqual(calls[1],calls[0],'ground sampling order and count are unchanged');
  assert.deepEqual(pauses[1],pauses[0],'startup checkpoints keep their cadence');
  assert.ok(after.cover.some(v=>v>0)&&after.precinctGrass.some(v=>v>0),'fixture exercises both cover terms');
  assert.ok(after.samples<pos.length/3);
});
test('terrain cover awaits checkpoint pauses and falls back without a split cover function',async()=>{
  const pos=new Float32Array(Array.from({length:400*3},(_,i)=>i%3===1?50:Math.floor(i/3)%7));
  const cover=Object.assign((x,y,z,slope,distance)=>x/10,{precinct:()=>.25});let awaited=0;
  const result=await terrainGroundCoverAsync(pos,{ground:()=>0,pathDistance:()=>null,cover,checkpoint:()=>Promise.resolve().then(()=>{awaited++;})});
  assert.equal(awaited,Math.ceil(pos.length/192));
  assert.ok(Math.abs(result.cover[3]-.3)<1e-7);assert.equal(result.precinctGrass[3],.25);assert.equal(result.samples,7);
});

test('cached terrain preserves both attributes across row wraps, cut vertices and the first sample of each column',async()=>{
  const cover=makePrecinctGroundCover(features,{surfaceAreas});
  const points=Array.from(triangles());
  for(let z=-24;z<=25;z++)for(let x=299;x<=330;x++){
    points.push(x,82,z,x,40,z);
  }
  // These neighbours share cache slots but have different elevations.
  for(const x of [800,2848,800,800.125])for(const z of [1,17,33,49.125])points.push(x,140,z);
  const pos=new Float64Array(points),counts=[];
  for(const cacheHeights of [false,true]){
    const calls={height:0,path:0,pauses:0};
    const result=await terrainGroundCoverAsync(pos,{cover,cacheHeights,
      ground(x,z){calls.height++;return 40+Math.sin(x*.17)*3+Math.cos(z*.39)*2;},
      pathDistance(x,z){calls.path++;return {distance:x<0?15:Math.abs(z%9)};},
      checkpoint(){calls.pauses++;return Promise.resolve();}
    });
    counts.push({...calls,...result});
  }
  const [before,after]=counts;
  for(const key of ['cover','precinctGrass']){
    assert.deepEqual(Buffer.from(after[key].buffer),Buffer.from(before[key].buffer));
  }
  assert.equal(after.pauses,before.pauses);
  assert.equal(after.samples,before.samples);
  assert.ok(after.path<before.path);
  assert.ok(after.height<before.height*.65);
});

test('cached terrain forwards slope and trail distance to replacement precinct samplers',async()=>{
  const cover=makePrecinctGroundCover(features,{surfaceAreas});
  cover.precinct=(x,y,z,slope,distance)=>slope*.25+distance*.01;
  const pos=[1,20,0,-0,20,1,-300,18,0],options={
    cover,ground:(x,z)=>Object.is(x,-0)?z-2:0,pathDistance:()=>({distance:8})
  };
  const plain=await terrainGroundCoverAsync(pos,options);
  const cached=await terrainGroundCoverAsync(pos,{...options,cacheHeights:true});
  assert.deepEqual(cached,plain);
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
