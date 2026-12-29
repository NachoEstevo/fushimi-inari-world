import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {myobuRoadbed,myobuWay,myobuLayout} from './myobu-layout.mjs';
import {myobuTurn} from './myobu-turn.mjs';
import {myobuSpur,spurClosure} from './myobu-spur.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
import {createPlanarOccupancy} from './planar-occupancy.mjs';
import {polygonArea,clipConvex} from './entrance-area-surfaces-layout.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {precinctPanels} from './precinct-timber-panels.mjs';

const data=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const dem=data('terrain');
const ways=new Set(['way/105449724','way/1385037957',myobuWay,'way/626313773','way/1385037576']);
const paths=data('features').paths.filter(p=>ways.has(p.id));
function fixture(){
  const ground=(x,z)=>heightAt(dem,x,z);
  const n=makePathSurfaces({paths},ground);
  n.terrainHeight=myobuRoadbed(n);
  return {n,turn:n.segments.filter(s=>s.id==='way/105449724'),apron:{stone:[],gravel:[],returns:[]}};
}
function checkFaces(vertices,limit=Infinity){
  assert.ok(vertices.length>0&&vertices.length%9===0&&vertices.every(Number.isFinite));
  const a=new THREE.Vector3(),b=a.clone(),c=a.clone();
  for(let i=0;i<vertices.length;i+=9){
    a.fromArray(vertices,i);b.fromArray(vertices,i+3);c.fromArray(vertices,i+6);
    const normal=b.sub(a).cross(c.sub(a));
    assert.ok(normal.length()>1e-6);
    if(limit!==Infinity)assert.ok(Math.hypot(normal.x,normal.z)<normal.y*limit,'inverted or steep triangle '+(i/9));
  }
}
const close=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,JSON.stringify({a,b,t}));

test('the elbow, drain and southerly path fit edge to edge without changing the incoming lanes',()=>{
  const {n,apron,turn}=fixture(),before=n.height(119,-8);
  myobuTurn(n,apron,turn);
  const main=turn.slice(-6);
  assert.deepEqual(n.segments.filter(s=>s.crossing).map(s=>s.id).sort(),
    [...Array(6).fill('way/105449724'),...Array(3).fill('way/1385037576'),myobuWay,...Array(6).fill('way/626313773')]);
  assert.equal(n.height(119,-8),before);
  assert.equal(n.myobuTurn.grates.length,2);
  const paving=[...apron.stone,...n.myobuTurn.setts];
  checkFaces(paving,.30);checkFaces(apron.gravel,.6);checkFaces(apron.returns);
  const polygons=n.myobuTurn.grates.map(grate=>grate.map(([x,,z])=>[x,z]));
  for(const a of [paving,apron.gravel]){
    for(let i=0;i<a.length;i+=9)polygons.push([0,3,6].map(j=>[a[i+j],a[i+j+2]]));
  }
  for(const [i,p] of polygons.entries())for(let j=0;j<i;j++)
    assert.ok(Math.abs(polygonArea(clipConvex(p,polygons[j])))<1e-7);
  const stone=makeShoulderTriangleHeight(paving);
  for(const grate of n.myobuTurn.grates){
    const [x,y,z]=[0,1,2].map(k=>grate.reduce((sum,p)=>sum+p[k],0)*.25);
    assert.equal(stone(x,z),null);
    close(n.height(x,z),y,.001);close(n.sample(x,z).height,n.height(x,z));
    assert.equal(n.sample(x,z).segment.id,'way/105449724');
    const [a,b]=grate;close(Math.hypot(a[0]-b[0],a[2]-b[2]),.197);
  }
  for(const s of main){
    for(let i=0;i<=20;i++){
      const t=i/20,x=s.a[0]+(s.b[0]-s.a[0])*t,z=s.a[2]+(s.b[2]-s.a[2])*t;
      close(n.height(x,z),s.ya+(s.yb-s.ya)*t);
      close(n.height(x,z),n.sample(x,z).height);
    }
  }
  for(const [x,z] of [[123.64,-2.18],[124.1,-.9],[124.4,.22]]){
    const y=stone(x,z);
    assert.ok(y!==null);close(n.height(x,z),y);
  }
  const count=apron.stone.length;
  myobuTurn(n,apron,turn);assert.equal(apron.stone.length,count);
});

test('private flight remains behind a closed rail and all public approaches clear the rail',()=>{
  const {n,apron}=fixture(),old=n.height(143.14,-2.705);
  const colliders=[],group=new THREE.Group(),parts=staticParts(group),boards=precinctPanels();
  const m={entryStoneMat:new THREE.MeshStandardMaterial()};
  myobuSpur(n,apron);spurClosure(boards,parts,m,n,colliders);
  assert.equal(colliders.length,1);
  assert.equal(parts.flush().batches,1);
  assert.ok(boards.finish(group,m,'rail')<=100);
  assert.equal(n.height(143.14,-2.705),old);
  assert.ok(n.segments.filter(s=>s.crossing).every(s=>s.kind==='restricted'&&s.id==='way/1385037957'));
  assert.equal(n.segments.filter(s=>s.crossing).length,8);
  checkFaces(apron.stone,.28);checkFaces(apron.returns);
  const [x,z]=colliders[0].args,blocked=createPlanarOccupancy(colliders,{clearance:.09});
  const {base,upper,at}=n.myobuSpur;
  assert.ok(blocked(x,z,.15));close(n.height(x,z),base);
  assert.equal(n.sample(x,z).segment.kind,'restricted');
  for(let i=0;i<9;i++){
    const [u,,v]=at(0,4.21+.487*i,0);
    close(n.sample(u,v).height,base+.144*(i+1));
    assert.ok(n.height(u,v)>n.terrainHeight(u,v));
  }
  close(upper-base,1.296);
  for(const s of n.segments.filter(s=>s.id===myobuWay)){
    for(let j=0;j<=10;j++){
      const a=s.a.map((v,k)=>v+(s.b[k]-v)*j/10);
      assert.equal(blocked(a[0],a[2],s.width/2+.32),false);
    }
  }
  for(const g of myobuLayout(n))for(const p of g.feet)assert.equal(blocked(...p,g.radius),false);
  assert.ok((apron.stone.length+apron.returns.length)/9<230);
});

test('no inferred structures on incomplete or retagged ways',()=>{
  const {n,apron,turn}=fixture();
  myobuTurn(n,apron,turn.slice(0,5));
  n.segments.find(s=>s.id==='way/1385037957').kind='stone';
  myobuSpur(n,apron);
  assert.ok(n.segments.every(s=>!s.crossing));
  assert.equal(apron.stone.length+apron.gravel.length+apron.returns.length,0);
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
