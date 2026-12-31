import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {drawNishi,nishiRoute,nishiStop,replacesNishiShell} from './kyoto-nishi.mjs';
import {amidaRoute,nishiPlan,terrace} from './kyoto-nishi-access.mjs';
import {westSurface,westPaving} from './kyoto-west-ground.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {sectorAt,westGrid} from './kyoto-sector-stream.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../geography/kyoto/west/'+name+'.json',import.meta.url)));
const source=load('survey'),plan=nishiPlan(source);
const shells=['4-6','4-7','3-6','3-7','4-5','3-5'].flatMap(k=>load('bldg-'+k));
const way=id=>source.paths.find(t=>t.id==='way/'+id).points.map(([x,,z])=>[x,z]);
const south=nishiRoute(source.paths),north=amidaRoute(source.paths);
const loop=[...south,...way(1313761876).slice(0,4).reverse(),...way(196176005).slice(4,6).reverse(),
 ...way(196176007).slice(2),...north.slice(0,3).reverse(),...way(591701087).slice(9,15).reverse()];
const kitakoji=[...way(196176009).reverse(),...way(801781904).reverse().slice(1),
 ...way(196176012).reverse().slice(1),...way(196176017).slice(-4,-1).reverse()];
const lane=[...way(372590175).reverse(),...way(372590176).reverse().slice(1)];
const toPond=[[-1871,-2683],[-1871,-2643.37],[-1859,-2642],[-1846,-2642]];
const walks=[south,north,loop,kitakoji,lane,toPond,plan.promenade,way(591701087).slice(7,19),
 [[-1967.41,-2575.49],[-1967.41,-2580.84]],way(372587125).slice(-6),
 ...[1128285519,1239045875,1239045876,196176005,196176007,196176016,1313761875,
  1313761876,372432589,372432590,372463311,372545370,372432588].map(way)];
for(const [x,z] of plan.ginkgo){
 walks.push(Array.from({length:33},(_,i)=>[x+9.77*Math.cos(i*Math.PI/16),z+9.77*Math.sin(i*Math.PI/16)]));
}
const near=(a,b,r)=>assert.ok(Math.abs(a-b)<r,a+' differs from '+b);
const count=list=>list.reduce((n,o)=>n+o.geometry.index.count/3,0);
function site(t){
 const root=new THREE.Group(),s=westSurface(source),m=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const walls=[],cover=[];
 function block(x,z,w,d){
  walls.push({p:[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]});
 }
 const app=drawNishi(root,s,{material:m},block,cover,source,m);
 const keep=shells.filter(({x,z})=>!replacesNishiShell(x,z));
 const clear=s.addWalls([...walls,...filterSectorBuildings(keep,s.paths)]);
 function visit(x,z){
  let steps=0;
  do{
   app.update({position:{x,z}},0,{reducedMotion:true});
   assert.ok(++steps<=15);
  }while(app.remaining);
  root.updateMatrixWorld(true);
  const list=[];
  root.traverseVisible(o=>{if(o.isMesh)list.push(o);});
  return list;
 }
 t.after(()=>{clear();app.dispose();m.dispose();});
 return {root,s,covered:cover,app,visit,m};
}

test('only the surveyed Nishi structures are replaced and the two hall ridges match their official heights',t=>{
 const removed=shells.filter(({x,z})=>replacesNishiShell(x,z));
 assert.equal(removed.length,26);
 for(const {x,z} of removed)assert.equal(replacesNishiShell(x+.01,z),false);
 assert.deepEqual(plan.ginkgo,[[-1860.51,-2717.78],[-1856.24,-2795.59]]);
 const {visit,covered}=site(t);
 assert.equal(covered.length,4);
 const list=visit(-1870,-2747);
 for(const [name,h,id] of [['Nishi Goeidō',29,99182315],['Nishi Amidadō',25,99182202]]){
  const {geometry}=list.find(o=>o.name==='Kyoto · '+name);
  geometry.computeBoundingBox();
  const {min,max}=geometry.boundingBox,plot=plan.plots.get(id);
  near(max.y-terrace,h,.12);near(max.x-min.x,plot.d,.425);
  const light=geometry.attributes.honganjiLight;
  assert.ok(light.normalized&&light.array instanceof Uint16Array);
  assert.equal(light.count,geometry.attributes.position.count);
 }
});

function walk(s,line){
 let total=0,last;
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z),n=Math.ceil(d/.098);
  assert.ok(n>0);
  total+=d;
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,h=s.height(a,b);
   assert.ok(s.contains(a,b),'blocked at '+a+','+b);
   if(last!==undefined)near(h,last,.043);
   last=h;
  }
 }
 return total;
}

test('both main portals, the north and south bridges, Sōmon, Karamon and the ginkgo loops stay connected',t=>{
 const {s}=site(t);
 assert.deepEqual(south[0],[-1807.252,-2712.199]);
 assert.deepEqual(south.at(-1),nishiStop);assert.equal(s.height(...nishiStop),terrace);
 for(const line of walks)near(walk(s,line),walk(s,line.slice().reverse()),.0001);
 near(walk(s,loop),308.442,.002);near(walk(s,kitakoji),158.885,.002);
 near(walk(s,plan.promenade),261.837,.002);
 for(const [x,z] of [...plan.ginkgo,[-1888,-2701],[-1851,-2625],[-1814,-2743],[-1824.797,-2673],
  [-1967.46,-2585.21],[-1844,-2711.33],[-1824.613,-2715.45],[-1912.15,-2699]]){
  assert.equal(s.contains(x,z),false,x+','+z);
 }
});

test('every court walk has rendered support and is clear from ankle height through 1.96 m',t=>{
 const {s,visit,m}=site(t),streets=new Map();
 const ray=new THREE.Raycaster(),down=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,.63);
 t.after(()=>{for(const mesh of streets.values())mesh.geometry.dispose();});
 for(const line of walks)for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],l=Math.hypot(u-x,v-z),n=Math.ceil(l/.5);
  const meshes=visit((x+u)*.5,(z+v)*.5),floor=meshes.find(o=>o.name.includes('forecourt'));
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=s.height(a,b),k=sectorAt(a,b,westGrid);
   if(!streets.has(k))streets.set(k,westPaving(k,s.cells[k],s.ground,m));
   down.ray.origin.set(a,y+.31,b);
   const hit=down.intersectObject(floor,false)[0]??down.intersectObject(streets.get(k),false)[0];
   assert.ok(hit,'no surface at '+a+','+b);near(hit.point.y,y,.056);
  }
  for(const h of [.18,1.68,1.96])for(const r of [-.21,.21]){
   ray.ray.origin.set(x+r*(v-z)/l,s.height(x,z)+h,z-r*(u-x)/l);
   ray.ray.direction.set(u-x,s.height(u,v)-s.height(x,z),v-z);
   ray.far=ray.ray.direction.length();ray.ray.direction.normalize();
   const hit=ray.intersectObjects(meshes,false)[0];
   assert.ok(!hit,hit?.object.name+' at '+hit?.point.toArray());
  }
 }
});

test('Nishi stages have bounded geometry and only animate nearby Horikawa signals',t=>{
 const {root,app,visit,m}=site(t);
 assert.equal(root.children[0].children.length,0);
 const first=visit(...nishiStop);
 assert.ok(count(first)<35000&&first.length<=12);
 const camera={position:{x:-1808,z:-2711.8}};
 const road=visit(-1808,-2711.8).find(o=>o.name==='Kyoto · Horikawa');
 const {color}=road.geometry.attributes;
 const before=color.version;
 for(let i=0;i<130;i++)app.update(camera,i*.19,{});
 assert.ok(color.version>before);
 const after=color.version;
 for(let i=130;i<300;i++)app.update(camera,i*.19,i<210?{blocked:true}:{reducedMotion:true});
 assert.equal(color.version,after);
 for(let x=-1983;x<=-1745;x+=9)for(let z=-2860;z<=-2572;z+=9){
  const list=visit(x,z);
  assert.ok(list.length<=15&&count(list)<46900,x+','+z+' at '+count(list));
 }
 const all=[];
 root.traverse(o=>{
  if(!o.isMesh)return;
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
  all.push(o);
 });
 assert.ok(count(all)<79000&&all.length<=28);
 const pond=visit(-1859,-2642).find(m=>m.name.endsWith('Hiunkaku pond'));
 assert.equal(pond.geometry.attributes.position.count,plan.pond.length);
 assert.equal(pond.material,m);
 assert.ok(count(visit(-1742,-2701))<12600);
 assert.equal(visit(-1208,-2656).length,0);
 let released=0,shared=false;
 m.addEventListener('dispose',()=>{shared=true;});
 for(const o of all)o.geometry.addEventListener('dispose',()=>released++);
 app.setLight(1);app.dispose();app.dispose();
 assert.equal(released,all.length);assert.equal(shared,false);assert.equal(root.children.length,0);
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
