import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {insideRing,segmentDistance} from './forest-floor.mjs';
import {drawCentralTrack} from './kyoto-railyard-survey.mjs';
import {westSurface} from './kyoto-west-ground.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {replacesTojiStation} from './kyoto-shop-west.mjs';
import {drawKintetsu} from './kyoto-kintetsu.mjs';
import {kintetsuLine,kintetsuTimetable,pitch} from './kyoto-kintetsu-line.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../geography/kyoto/west/'+id+'.json',import.meta.url)));
const source=read('survey'),ground=(x,z)=>heightAt(source.terrain,x,z);
const line=kintetsuLine(source.rail,ground),schedule=kintetsuTimetable(line);
const close=(a,b,e)=>assert.ok(Math.abs(a-b)<e,a+' differs from '+b);

test('the centreline matches the rendered railheads across west grid breaks and sector seams',()=>{
 const surface=westSurface(source);
 const west=source.rail.find(w=>w.id==='way/445218720').points;
 assert.ok(line.length>930);
 let samples=0;
 const trace={box(){},quad(a,b,c,d,color){
  if(color!=='#c8c8bd')return;
  // Average the two rails on the next call to recover the centre.
  if(!this.prev){this.prev=[a,b,c,d];return;}
  for(const j of [0,1]){
   const other=3-j;
   const coords=k=>(this.prev[j][k]+this.prev[other][k]+[a,b][j][k]+[d,c][j][k])*.25;
   const x=coords(0),y=coords(1),z=coords(2);
   if(z>west[0][2]||z<west.at(-1)[2])continue;
   let l=0,r=line.length;
   for(let i=0;i<24;i++){
    const m=(l+r)*.5;
    if(line.point(m,{}).z<z)r=m;else l=m;
   }
   const p=line.point((l+r)*.5,{});
   close(p.x,x,.0001);close(p.y,y,.0001);samples++;
  }
  this.prev=null;
 }};
 for(const cell of surface.cells)for(const {tags,x,z,u,v} of cell.tracks){
  if(tags.name!=='近畿日本鉄道京都線'||v>z)continue;
  drawCentralTrack(trace,{tags,points:[[x,0,z],[u,0,v]]},ground,{},()=>false);
 }
 assert.ok(samples>80);
});

test('the entire car fits the west side platform and clears retained PLATEAU buildings',()=>{
 const records=[];
 for(let j=0;j<4;j++)for(let i=3;i<5;i++)records.push(...read('bldg-'+i+'-'+j));
 const obstacles=filterSectorBuildings(records,source.paths)
  .filter(b=>b.h>5.82&&!replacesTojiStation(b.x,b.z)&&Math.abs(b.x+1790)<134);
 const a={},b={};
 for(let s=14;s<line.length-14;s+=.43){
  line.pose(s,a);
  for(const along of [-10.36,-6.84,0,6.84,10.36]){
   const x=a.x+Math.cos(a.yaw)*along,z=a.z-Math.sin(a.yaw)*along;
   line.point(s+along,b);
   if(Math.abs(along)===6.84)close(a.y+Math.sin(a.grade)*along,b.y,.001);
   if(z> -1545&&z< -1380)assert.ok(x-1.48>b.x-1.638);
  }
  for(const o of obstacles){
   if(Math.abs(o.z-a.z)>155||Math.abs(o.x-a.x)>80)continue;
   assert.ok(!insideRing(a.x,a.z,o.p));
   for(let j=0;j<o.p.length;j++){
    assert.ok(segmentDistance(a.x,a.z,o.p[j],o.p[(j+1)%o.p.length])>2.06,'narrow at '+s);
   }
  }
 }
});

test('one four-car service dwells at Tōji and never runs off either viaduct end',()=>{
 const {duration,arrive,depart,centre}=schedule;
 const margin=pitch*2+.1;
 assert.equal(centre(arrive),centre(depart));
 close(line.point(centre(arrive),{}).z,-1440,.001);
 for(let i=1;i<1000;i++){
  const dt=duration/1000,t=dt*i,d=centre(t);
  assert.ok(d>=margin&&d<line.length-margin);
  const speed=(d-centre(t-dt))/dt;
  assert.ok(speed>=0&&speed<12.61);
 }
 assert.equal(centre(0),centre(duration));
});

test('the train waits for both sectors, honors motion options and owns no textures',()=>{
 const root=new THREE.Group(),material=new THREE.MeshBasicMaterial();
 const camera={position:{x:-1849,z:-1362}},surface={ground};
 let ready=false,disposed=false;
 const app=drawKintetsu(root,surface,{material},source.rail,(_x,z)=>ready||z< -1294);
 app.update(camera,0);assert.equal(root.children[0].visible,false);
 ready=true;app.update(camera,.1);
 const cars=root.children[0].children.filter(o=>o.name.startsWith('Kintetsu · car'));
 assert.equal(cars.length,4);assert.ok(cars.every(c=>c.material===material));
 assert.equal(cars[1].geometry,cars[2].geometry);
 const triangles=cars.reduce((n,c)=>n+c.geometry.index.count/3,0);
 assert.ok(triangles<2800);
 const head=cars[0].position.clone();
 for(let i=2;i<24;i++)app.update(camera,i*.1);
 assert.ok(head.distanceTo(cars[0].position)>23);
 const saved=cars[0].position.clone();
 app.update(camera,27,{blocked:true});assert.ok(cars[0].position.equals(saved));
 app.update(camera,43,{reducedMotion:true});assert.ok(cars[0].position.z< -1465);
 app.update({position:{x:-1290,z:-2127}},68);assert.equal(root.children[0].visible,false);
 material.addEventListener('dispose',()=>disposed=true);
 app.dispose();app.dispose();
 assert.equal(root.children.length,0);assert.equal(disposed,false);
 material.dispose();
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
