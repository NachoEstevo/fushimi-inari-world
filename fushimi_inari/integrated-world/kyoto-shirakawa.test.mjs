import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {gojoGrid,higashiyamaGrid} from './kyoto-sector-stream.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {districtGround,districtPaving} from './kyoto-district-ground.mjs';
import {WALKING_EYE_HEIGHT as eye} from './walking-motion.mjs';
import {downtownLevel} from './kyoto-gion-access.mjs';
import {kamoPlots,kamoSegment} from './kyoto-gojo-kamo-access.mjs';
import {stoneLanes} from './kyoto-stone-lanes.mjs';
import {roadLanes,lanePoint} from './kyoto-traffic-paths.mjs';
import {shirakawaPlan,shirakawaRoute,shimbashiRoute,shirakawaGrade} from './kyoto-shirakawa-access.mjs';
import {drawShirakawa} from './kyoto-shirakawa.mjs';
import {eastStreamPlan,shirakawaEastRoute,shirakawaEastPlots} from './kyoto-shirakawa-east-access.mjs';
import {drawShirakawaEast} from './kyoto-shirakawa-east.mjs';
import {streamRows} from './kyoto-shirakawa-current.mjs';

const load=(dir,id='survey')=>JSON.parse(readFileSync(new URL('../geography/kyoto/'+dir+'/'+id+'.json',import.meta.url)));
const gojo=load('gojo'),hills=load('higashiyama'),lanes=stoneLanes(hills);
const west={
 name:'gojo',source:gojo,plan:shirakawaPlan(gojo),grid:gojoGrid,draw:drawShirakawa,
 options:{level:downtownLevel,omitPlots:kamoPlots,skipSegment:kamoSegment},
 routes:[shirakawaRoute(gojo.paths),shimbashiRoute(gojo.paths)],width:.5
};
const east={
 name:'higashiyama',source:hills,plan:eastStreamPlan(hills),grid:higashiyamaGrid,draw:drawShirakawaEast,
 options:{terrain:lanes.terrain,level:lanes.level,omitPlots:shirakawaEastPlots},
 routes:[shirakawaEastRoute(hills.paths)],width:.28
};

function setup(site){
 const {source,options,grid,plan}=site;
 const surface=districtGround(source,grid,options);
 const keys=[];
 for(const z of site===east?[8,9]:[4,5,6])for(const x of site===east?[0,1]:[6,7]){
  const records=filterSectorBuildings(load(site.name,'bldg-'+x+'-'+z),surface.paths);
  surface.addWalls(records);
  keys.push(z*(site===east?5:8)+x);
 }
 return {surface,keys,rows:streamRows(plan,surface.ground)};
}
for(const site of [west,east])Object.assign(site,setup(site));

function view(t,site,paint){
 const {draw,source,surface,grid,options,keys,rows}=site;
 const group=new THREE.Group();
 const material=paint?.material??new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const app=draw(group,surface,paint??{material},null,[],source,material);
 let time=0;
 function move(x,z,flags){
  let n=0;
  do{
   app.update({position:{x,z,y:surface.height(x,z)+eye}},time+=.063,flags);
   assert.ok(++n<18,'canal did not finish building');
  }while(app.remaining);
  group.updateMatrixWorld(true);
 }
 function meshes(pattern,all=false){
  const list=[];
  group[all?'traverse':'traverseVisible'](m=>{if(m.isMesh&&(!pattern||pattern.test(m.name)))list.push(m);});
  return list;
 }
 function pavement(){
  const grade=site===east?lanes.grade:shirakawaGrade(source,surface.ground);
  const cells=keys.map(k=>districtPaving(grid,k,surface.cells[k],surface.ground,material,grade,options.skipSegment));
  t.after(()=>{for(const m of cells)m.geometry.dispose();});
  return cells;
 }
 function prepare(){
  for(const [j,row]of rows.entries())if(j%62===0)move(row.x,row.z);
 }
 t.after(()=>{app.dispose();if(!paint)material.dispose();});
 return {app,group,move,meshes,pavement,prepare};
}

function* trace(path,side,step=.161){
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],d=Math.hypot(u-x,v-z),n=Math.ceil(d/step);
  for(let j=0;j<=n;j++)yield [x+(u-x)*j/n-side*(v-z)/d,z+(v-z)*j/n+side*(u-x)/d,j];
 }
}

test('the Shirakawa walk and the upper circuit stay open against the retained PLATEAU walls',()=>{
 assert.deepEqual(west.routes[0].at(-1),west.routes[1][0]);
 assert.deepEqual(west.routes[1].at(-1),[179.027,-4295.418]);
 assert.deepEqual(east.routes[0][0],[540.056,-4454.16]);
 assert.deepEqual(east.routes[0][0],east.routes[0].at(-1));
 for(const {surface,routes,width}of [west,east]){
  for(const line of routes)for(const side of [0,width,-width]){
   let last;
   for(const [x,z,j]of trace(line,side)){
    const y=surface.height(x,z,last);
    assert.ok(surface.contains(x,z,last===undefined?undefined:eye+last),'blocked at '+[x,z]);
    if(j)assert.ok(Math.abs(y-last)<.105,'step at '+[x,z,y,last]);
    last=y;
   }
  }
 }
 assert.ok(!west.surface.contains(155,-4293));
 for(const [name,width] of [['Ipponbashi',.7],['Umemiya',1.3]]){
  const b=east.plan.bridges.find(q=>q.name===name);
  assert.equal(b.width,width);
  for(const sign of [-1,1]){
   assert.ok(east.surface.contains(...b.at(b.d*.5,sign*(width*.5-.038))));
   assert.ok(!east.surface.contains(...b.at(b.d*.5,sign*(width*.5+.031))));
  }
 }
});

test('the willow branches and parapets clear a standing walker across all three routes',t=>{
 const ray=new THREE.Raycaster();
 ray.ray.direction.set(0,1,0);ray.far=1.72;
 for(const site of [west,east]){
  const v=view(t,site);v.prepare();
  const objects=v.meshes(/Tatsumi|banks|willow|autumn/,true).map(o=>{
   o.geometry.computeBoundingBox();
   return {o,box:o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)};
  });
  for(const line of site.routes)for(const side of [-site.width,0,site.width]){
   for(const [x,z]of trace(line,side,1.63)){
    const y=site.surface.height(x,z);
    ray.ray.origin.set(x,y+.32,z);
    for(const {o,box}of objects){
     if(x<box.min.x||x>box.max.x||z<box.min.z||z>box.max.z||box.max.y<y+.32||box.min.y>y+2.04)continue;
     assert.equal(ray.intersectObject(o,false).length,0,o.name+' at '+[x,z]);
    }
   }
  }
 }
});

test('both clips of the river match in position, waves and shade and share a single print sheet',t=>{
 const paint={material:new THREE.MeshBasicMaterial({side:THREE.DoubleSide})};
 t.after(()=>paint.material.dispose());
 const a=view(t,west,paint),b=view(t,east,paint);
 for(const v of [a,b])v.move(324,-4387);
 const u=a.meshes(/current/)[0].geometry.attributes,v=b.meshes(/current/)[0].geometry.attributes;
 for(const key of ['position','canalRun','canalShade','uv']){
  assert.deepEqual(u[key].array.slice(-2*u[key].itemSize),v[key].array.slice(0,2*v[key].itemSize));
 }
 const material=a.meshes(/banks/)[0].material;
 assert.equal(material,b.meshes(/banks/)[0].material);
 let disposed=0;
 material.addEventListener('dispose',()=>disposed++);
 a.app.dispose();assert.equal(disposed,0);
 b.app.dispose();b.app.dispose();assert.equal(disposed,1);
});

test('all 22 decks meet their walking plane and unbridged water stays open below the stone walls',t=>{
 assert.equal(west.plan.bridges.length,8);assert.equal(east.plan.bridges.length,14);
 const ray=new THREE.Raycaster();ray.ray.direction.set(0,-1,0);ray.far=3.24;
 for(const site of [west,east]){
  const {surface,rows,plan}=site;
  const v=view(t,site);
  v.prepare();
  const banks=v.meshes(/banks/,true);
  const ground=v.meshes(/margins/,true).concat(v.pavement());
  for(const b of plan.bridges){
   for(const side of [0,-.255,.255])for(const k of [.19,.5,.81]){
    const [x,z]=b.at(b.d*k,side),h=surface.height(x,z);
    assert.ok(surface.contains(x,z),b.name+' at '+[x,z]);
    ray.ray.origin.set(x,h+.19,z);
    const hit=ray.intersectObjects(banks,false)[0];
    assert.ok(Math.abs(hit?.point.y-h)<.025,'deck at '+[b.name,x,z,h,hit?.point.y]);
   }
  }
  let tested=0;
  for(let i=4;i<rows.length-2;i+=6){
   const {x,z,y}=rows[i];
   if(plan.bridges.some(b=>Math.abs(b.t(x,z))<b.width*.5+2.1&&Math.abs(b.s(x,z))<b.d+8))continue;
   assert.ok(!surface.contains(x,z),'walking on water at '+[x,z]);
   ray.ray.origin.set(x,y+1.49,z);
   const hit=ray.intersectObjects(ground,false)[0];
   assert.ok(!hit||hit.point.y<y-.03,'land above water at '+[x,z,hit.point.y-y]);
   tested++;
  }
  assert.ok(tested>22);
 }
});

test('both Higashiōji traffic lanes support bus wheels and have no overhead obstructions',t=>{
 const v=view(t,east),{surface}=east,b=east.plan.bridges.find(a=>a.name==='Higashiōji');
 v.move(b.x,b.z);
 const targets=v.meshes().concat(v.pavement());
 const ray=new THREE.Raycaster();ray.far=4.18;
 const buses=roadLanes(gojo.paths,gojo.traffic).filter(l=>l.line.some(q=>Math.hypot(q.x-b.x,q.z-b.z)<5));
 assert.equal(buses.length,2);
 for(const lane of buses){
  const near=lane.line.find(q=>Math.hypot(q.x-b.x,q.z-b.z)<5);
  for(let s=near.s-13;s<near.s+13;s+=.447){
   const q=lanePoint(lane,s,{}),along=b.s(q.x,q.z);
   if(along<0||along>b.d)continue;
   for(const offset of [-1.35,0,1.35]){
    const [x,z]=b.at(along,b.t(q.x,q.z)+offset),y=surface.height(x,z);
    assert.ok(surface.contains(x,z));
    ray.ray.origin.set(x,y+.187,z);ray.ray.direction.set(0,-1,0);
    assert.ok(Math.abs(ray.intersectObjects(targets,false)[0]?.point.y-y)<.025);
    ray.ray.direction.set(0,1,0);
    assert.equal(ray.intersectObjects(targets,false).length,0);
   }
  }
 }
});

test('both banks build locally, animate at the shrine, respect motion settings and release their geometry',t=>{
 for(const site of [west,east]){
  const {move,app,meshes,group}=view(t,site);
  move(1127,-3271);assert.equal(meshes(null,true).length,0);
  for(const [i,q]of site.rows.entries()){
   if(i%11)continue;
   move(q.x,q.z);
   const visible=meshes();
   assert.ok(visible.length<=(site===east?11:13));
   assert.ok(visible.reduce((n,m)=>n+m.geometry.index.count/3,0)<43000);
  }
  const resources=meshes(null,true).map(m=>m.geometry);
  const bytes=resources.reduce((n,g)=>n+g.index.array.byteLength+
   Object.values(g.attributes).reduce((s,v)=>s+v.array.byteLength,0),0);
  assert.ok(bytes<4700000);
  if(site===west){
   move(166,-4284);
   const bird=meshes(/egret/)[0].geometry.attributes.position;
   const cherry=meshes(/autumn/)[0].geometry.attributes.color;
   const version=bird.version,spring=cherry.version;
   move(166,-4284);assert.ok(bird.version>version);
   const now=bird.version;
   move(166,-4284,{blocked:true,season:'autumn'});
   assert.ok(cherry.version>spring);assert.equal(bird.version,now);
   move(166,-4284,{reducedMotion:true});assert.equal(bird.version,now);
  }
  move(1127,-3271);assert.equal(meshes().length,0);
  let released=0;
  for(const g of resources)g.addEventListener('dispose',()=>released++);
  app.dispose();assert.equal(group.children.length,0);assert.equal(released,resources.length);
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
