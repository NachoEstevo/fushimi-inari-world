import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {heightAt} from '../geography/geo-core.mjs';
import {integratedTerrainTriangles} from './terrain-triangles.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
import {mountainPathBed} from './mountain-path-bed.mjs';
import {isMountainPathSegment,mountainKerbWidth} from './mountain-path-layout.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {pathFootprint} from './path-frame.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));

test('the actual west ascent retains its levels while both rims clear the triangulated bank',()=>{
  const terrain=load('terrain'),path=load('features').paths.find(p=>p.id==='way/1052553394');
  const network=makePathSurfaces({paths:[path]},(x,z)=>heightAt(terrain,x,z));
  const segments=network.segments,before=structuredClone(segments);
  const bed=mountainPathBed(network);
  assert.deepEqual(segments,before);assert.equal(bed.steps,segments.length);
  assert.ok(bed.vertices>0&&bed.vertices<300);
  const floor=y=>makeShoulderTriangleHeight(integratedTerrainTriangles(
    {cols:8,rows:8,xmin:720,zmin:-280,step:10},[],()=>({distance:0}),y));
  const old=floor(network.terrainHeight),now=floor(bed.height);
  let conflicts=0;
  for(const [i,s] of segments.entries()){
    const [a,b,c,d]=pathFootprint(segments,i);
    for(let t=0;t<=8;t++)for(let u=0;u<=16;u++){
      const v=j=>((a[j]*(8-t)+b[j]*t)*(16-u)+(d[j]*(8-t)+c[j]*t)*u)/128;
      const x=v(0),z=v(1),value=now(x,z);assert.notEqual(value,null);
      if(old(x,z)>s.ya)conflicts++;
      assert.ok(value<=s.ya-.0249,'buried tread '+i+' at '+x+', '+z);
    }
  }
  assert.ok(conflicts>0);
  for(const [x,z] of [[726,-266],[737.12,-270.41],[790,-240],[0,0]]){
    assert.equal(bed.height(x,z),network.terrainHeight(x,z));
  }
});

test('already clear paths, Senbon and non-mountain steps retain the unmodified terrain',()=>{
  const s={a:[500,0,0],b:[501,0,0],id:'test',stair:true,kind:'stone',width:2,ya:90,yb:90};
  for(const [segment,y] of [[s,89],[{...s,id:'way/377968455'},92],[{...s,stair:false,kind:'earth'},92],[{...s,ya:32},92]]){
    const bed=mountainPathBed({segments:[segment],terrainHeight:()=>y});
    assert.equal(bed.vertices,0);assert.equal(bed.height(500,0),y);
  }
});

test('both planes of a sloping mitre stay clear at Kyōya and on an outer trail',()=>{
  const terrain=load('terrain'),features=load('features');
  for(const [id,anchor] of [['way/1372838159',[586,-317]],['way/1148288542',[893,-616]]]){
    const path=features.paths.find(v=>v.id===id);
    const network=makePathSurfaces({paths:[path]},(x,z)=>heightAt(terrain,x,z));
    const {segments}=network,bed=mountainPathBed(network);
    assert.ok(bed.slopes>2);
    const [cx,cz]=anchor;
    const floor=y=>makeShoulderTriangleHeight(integratedTerrainTriangles(
      {cols:5,rows:5,xmin:Math.floor(cx/10)*10-20,zmin:Math.floor(cz/10)*10-20,step:10},
      [],()=>({distance:0}),y));
    const before=floor(network.terrainHeight),after=floor(bed.height);
    let conflicts=0,samples=0;
    for(const [i,s] of segments.entries()){
      if(!isMountainPathSegment(s)||Math.hypot(s.a[0]-cx,s.a[2]-cz)>10)continue;
      const rim=pathFootprint(segments,i);
      for(let k=0;k<4;k++)rim[k].push(k===1||k===2?s.yb:s.ya);
      for(const [a,b,c] of [[rim[0],rim[1],rim[2]],[rim[0],rim[2],rim[3]]]){
        for(let u=0;u<=12;u++)for(let v=0;v<=12-u;v++){
          const at=k=>(a[k]*(12-u-v)+b[k]*u+c[k]*v)/12;
          const x=at(0),z=at(1),y=at(2);
          if(before(x,z)>y)conflicts++;
          assert.ok(after(x,z)<=y-.0248,'bank over '+id+' at '+x+', '+z);
          samples++;
        }
      }
    }
    assert.ok(samples>250);
    if(id==='way/1372838159')assert.ok(conflicts>0);
  }
});

test('the narrow uphill turns retain their width and grade with both kerbs clear of soil',()=>{
  const terrain=load('terrain'),features=load('features');
  const bends=[['way/127324643',267,44],['way/626313702',1091,-354],['way/1148288542',892,-621]];
  for(const [id,cx,cz] of bends){
    const paths=features.paths.filter(p=>p.id===id);
    const network=makePathSurfaces({paths},(x,z)=>heightAt(terrain,x,z));
    const {segments}=network,before=structuredClone(segments),bed=mountainPathBed(network);
    assert.deepEqual(segments,before);
    const floor=makeShoulderTriangleHeight(integratedTerrainTriangles(
      {cols:5,rows:5,xmin:Math.floor(cx/10)*10-20,zmin:Math.floor(cz/10)*10-20,step:10},
      [],()=>({distance:0}),bed.height));
    let tested=0,north=0;
    for(const [i,s] of segments.entries()){
      if(!isMountainPathSegment(s)||Math.hypot(s.a[0]-cx,s.a[2]-cz)>9)continue;
      if(s.a[2]<-620)north++;
      const rim=pathFootprint(segments,i);
      for(const [j,k] of [[0,1],[3,2]]){
        const outside=(i,d)=>rim[i][d]+(rim[i][d]-rim[3-i][d])*mountainKerbWidth/s.width;
        for(let n=0;n<=24;n++){
          const t=n/24,at=d=>outside(j,d)*(1-t)+outside(k,d)*t;
          const y=floor(at(0),at(1));
          assert.ok(Number.isFinite(y)&&y<=s.ya*(1-t)+s.yb*t+.0001,'kerb on '+id+' at '+at(0)+', '+at(1));
          tested++;
        }
      }
    }
    assert.ok(tested>100);
    if(id==='way/1148288542'){
      assert.ok(north>1);
      const extension=segments.find(s=>s.a[2]<-620&&isMountainPathSegment(s));
      assert.equal(isMountainPathSegment({...extension,id:'way/1148288535'}),false);
    }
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
