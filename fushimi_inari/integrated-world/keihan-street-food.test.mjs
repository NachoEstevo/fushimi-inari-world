import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {skewerTilt,yataiPlates,yataiWorktop} from './keihan-yatai-grill.mjs';
import {appendStreetFood} from './keihan-street-food.mjs';

function capture(kind,item,options){
 const pieces=[],batch={put:(geometry,key,color,stage)=>pieces.push({geometry,key,color,stage})};
 assert.equal(appendStreetFood(batch,kind,item,options),true);return pieces;
}
const bounds=piece=>{piece.geometry.computeBoundingBox();return piece.geometry.boundingBox;};

test('fox senbei has two pointed ears and baked facial detail while resting on its tray',()=>{
 const pieces=capture('senbei','fox-senbei',{pose:'flat'}),body=pieces.filter(p=>p.color==='#cfa168');
 assert.equal(body.length,1);for(const part of body){const box=bounds(part);assert.ok(Math.abs(box.min.y)<1e-6&&Math.abs(box.max.y-.0074)<1e-6);}
 const ears=body.flatMap(({geometry})=>{const p=geometry.attributes.position;return Array.from({length:p.count},(_,i)=>[p.getX(i),p.getZ(i)]);}).filter(([,z])=>z<-.12);
 assert.ok(ears.some(([x])=>x>.035)&&ears.some(([x])=>x<-.035),'both ears are part of the silhouette');
 assert.ok(pieces.filter(p=>p.color==='#704728').length>=3,'eyes and nose are physical baked marks');
 for(const piece of pieces)piece.geometry.dispose();
});

test('three rounded dango touch the grill independently and a skewer passes through them',()=>{
 const pieces=capture('grill','dango',{position:[0,1.141,0],pose:'horizontal'});
 const stick=bounds(pieces[0]),balls=pieces.filter(p=>['#c58e4f','#dbb979'].includes(p.color));
 assert.equal(balls.length,3);assert.ok(stick.max.x-stick.min.x>.18);
 const centers=balls.map(p=>{const b=bounds(p);assert.ok(Math.abs(b.min.y-1.111)<.002);return (b.min.x+b.max.x)/2;}).sort((a,b)=>a-b);
 assert.ok(centers[1]-centers[0]>.036&&centers[2]-centers[1]>.036);
 assert.ok(pieces.filter(p=>p.color==='#8b5b32').length===3,'restrained toasted patches are modeled');
 for(const piece of pieces)piece.geometry.dispose();
});

test('toasted dango marks lie within 0.3 mm of the actual food surface',()=>{
 const pieces=capture('grill','dango',{}),balls=pieces.filter(p=>['#c58e4f','#dbb979'].includes(p.color));
 const marks=pieces.filter(p=>['#8b5b32','#936037','#a96d38'].includes(p.color));
 assert.equal(marks.length,3);
 for(const mark of marks){
  const points=mark.geometry.attributes.position,ball=balls.reduce((best,p)=>{
   const center=bounds(p).getCenter(new THREE.Vector3()),point=new THREE.Vector3().fromBufferAttribute(points,0);
   return !best||center.distanceToSquared(point)<best.distance?{piece:p,distance:center.distanceToSquared(point)}:best;
  },null).piece.geometry;
  const index=ball.index,vertices=ball.attributes.position,triangle=new THREE.Triangle(),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),nearest=new THREE.Vector3();
  for(let i=0;i<points.count;i++){
   const point=new THREE.Vector3().fromBufferAttribute(points,i);let distance=Infinity;
   for(let j=0;j<index.count;j+=3){a.fromBufferAttribute(vertices,index.getX(j));b.fromBufferAttribute(vertices,index.getX(j+1));c.fromBufferAttribute(vertices,index.getX(j+2));triangle.set(a,b,c).closestPointToPoint(point,nearest);distance=Math.min(distance,point.distanceTo(nearest));}
   assert.ok(distance<.0003,`mark vertex is ${distance*1000} mm from the faceted ball surface`);
  }
  assert.ok((mark.geometry.index?.count??points.count)/3<=100,'surface-conforming marks remain bounded');
 }
 for(const piece of pieces)piece.geometry.dispose();
});

test('tofu soft serve combines a supported cup and a piped spiral in the chosen flavor',()=>{
 for(const [item,color] of [['tofu','#f2ebd6'],['matcha','#8a9c6a']]){
  const pieces=capture('soft-serve',item,{}),cup=pieces[0],spiral=pieces.filter(p=>p.geometry.type==='TubeGeometry');
  assert.ok(Math.abs(bounds(cup).min.y)<1e-6);assert.equal(spiral.length,3);assert.ok(spiral.every(p=>p.color===color));
  const box=spiral.reduce((acc,p)=>acc.union(bounds(p)),new THREE.Box3());assert.ok(box.max.y-box.min.y>.10&&box.max.y<.22);
  assert.equal(pieces.filter(p=>['LatheGeometry','CylinderGeometry'].includes(p.geometry.type)&&p.color===color).length,3,'each spiral portion has a filled core');
  for(const piece of pieces)piece.geometry.dispose();
 }
});

test('fox wafer is thin and grill marks span the food surface',()=>{
 const fox=capture('senbei','fox-senbei',{pose:'flat'}),body=fox.find(p=>p.color==='#cfa168');
 const thickness=bounds(body).getSize(new THREE.Vector3()).y;
 assert.ok(thickness<.010,'a pressed wafer has a thin baked edge');
 const food=capture('grill','dango',{}),marks=food.filter(p=>p.color==='#8b5b32');
 assert.equal(marks.length,3);
 for(const mark of marks){const size=bounds(mark).getSize(new THREE.Vector3());
  assert.ok(size.x>.03&&size.y>.008&&size.z>.025,'grill marks are elongated bands following the dumpling');
 }
 for(const piece of [...fox,...food])piece.geometry.dispose();
});


test('dango uses a smaller skewer and irregular broken grill marks',()=>{
 const pieces=capture('grill','dango',{pose:'horizontal',position:[0,1.141,0]});
 const stick=bounds(pieces[0]);assert.ok(stick.max.x-stick.min.x>.18&&stick.max.x-stick.min.x<.19);
 const marks=pieces.filter(p=>p.color==='#8b5b32');assert.equal(marks.length,3);
 for(const mark of marks){
  const pos=mark.geometry.attributes.position,normal=mark.geometry.attributes.normal;
  const bands=[new Set(),new Set()],center=.8*(.087+(mark.stage-1)*.049);
  for(let i=0;i<pos.count;i+=3){
   // Undo the horizontal pose to classify front-facing toasted sectors.
   const y=pos.getX(i)-.023;
   const nx=-normal.getY(i),nz=normal.getZ(i),angle=Math.atan2(nz,nx);
   if(angle>=0&&angle<=Math.PI)bands[y<center?0:1].add(Math.min(5,Math.floor(angle/Math.PI*6)));
  }
  assert.ok(bands.every(b=>b.size>=2&&b.size<5),'each stripe has visible gaps');
  assert.notDeepEqual([...bands[0]].sort(),[...bands[1]].sort(),'the two char marks break in different places');
 }
 for(const piece of pieces)piece.geometry.dispose();
});

test('counter wafers face the street with convex pressed masks and a shaded edge on the stacked samples',()=>{
 const rack=capture('senbei','fox-senbei',{pose:'rack',variant:2}),stack=capture('senbei','fox-senbei',{pose:'stack'});
 const relief=rack.find(p=>p.color==='#d3a873'),normals=relief.geometry.attributes.normal,colors=relief.geometry.attributes.color;
 assert.ok(bounds(relief).getSize(new THREE.Vector3()).y>.075);
 assert.ok(Array.from({length:normals.count},(_,i)=>normals.getZ(i)).filter(x=>x<-.4).length>normals.count*.6);
 assert.ok(Math.max(...colors.array)-Math.min(...colors.array)>.25,'pressed face carries its baked tint');
 const rims=stack.find(p=>p.color==='#ad7849');assert.ok(rims&&Math.abs(bounds(rims).min.y)<1e-6);
 assert.ok(bounds(rims).max.y>.010,'separate lower wafers rise to the top specimen');
 for(const piece of [...rack,...stack])piece.geometry.dispose();
});

test('wafer cups use a narrow ribbed foot, flared collar and an inset lip under the cream',()=>{
 const pieces=capture('soft-serve','matcha',{pose:'upright'}),cup=pieces[0].geometry;
 assert.equal(cup.type,'LatheGeometry');assert.ok(cup.attributes.color);
 const pos=cup.attributes.position,radiiAt=h=>Array.from({length:pos.count},(_,i)=>[pos.getY(i),Math.hypot(pos.getX(i),pos.getZ(i))]).filter(([y])=>Math.abs(y-h)<1e-5).map(([,r])=>r);
 assert.ok(Math.min(...radiiAt(.094))>.04&&Math.max(...radiiAt(0))<.024);
 assert.ok(Math.max(...radiiAt(.055))-Math.min(...radiiAt(.055))>.0008);
 assert.ok(Math.max(...radiiAt(.094))-Math.min(...radiiAt(.094))>.003,'the mouth has a folded edge');
 for(const piece of pieces)piece.geometry.dispose();
});


test('the first edible turn seats inside the wafer and closes the entire lip with outward-facing cream',()=>{
 const pieces=capture('soft-serve','tofu',{}),shoulder=pieces.find(p=>p.stage===1&&p.geometry.type==='LatheGeometry');
 assert.ok(shoulder);assert.ok(bounds(shoulder).min.y<.094&&bounds(shoulder).max.y>.1);
 const mat=new THREE.MeshBasicMaterial({side:THREE.FrontSide}),mesh=new THREE.Mesh(shoulder.geometry,mat);
 mesh.updateMatrixWorld();
 const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0);
 for(let i=0;i<36;i++){
  const a=i*Math.PI/18,dx=Math.sin(a),dz=Math.cos(a);
  // Sample all corners and midpoints of the matching 18-sided wafer lip.
  const r=(i%2?.042*Math.cos(Math.PI/18):.042)-.00005;
  ray.set(new THREE.Vector3(r*dx,.24,r*dz),down);
  const top=ray.intersectObject(mesh,false)[0];
  assert.ok(top&&top.point.y>=.094&&top.face.normal.y>.1,'no open annulus inside the rim');
  ray.set(new THREE.Vector3(.065*dx,.0944,.065*dz),new THREE.Vector3(-dx,0,-dz));
  const side=ray.intersectObject(mesh,false)[0];
  assert.ok(side&&side.face.normal.x*dx+side.face.normal.z*dz>.9,'continuous outward-facing shoulder');
 }
 assert.equal(pieces.filter(p=>p.stage===0).length,1,'the empty wafer remains after the last bite');
 for(const p of pieces)p.geometry.dispose();mat.dispose();
});

test('the market skewer has a paper grip, a flat bamboo stick and three browned portions',()=>{
 const food=capture('yatai','beef-skewer',{packaged:true});
 const stick=bounds(food[0]),pieces=food.filter(o=>o.stage);
 assert.equal(pieces.length,3);
 assert.ok(stick.max.y>.20&&stick.min.y>=-1e-6);
 let triangles=0;
 for(const [i,piece]of pieces.entries()){
  const box=bounds(piece),{color,normal}=piece.geometry.attributes;
  assert.equal(piece.stage,i+1);
  assert.ok(box.min.y>.061&&box.max.y<stick.max.y);
  assert.ok(box.min.x<-.02&&box.max.x>.02);
  assert.ok(Math.max(...color.array)-Math.min(...color.array)>.35,'caramelisation');
  assert.ok([...normal.array].every(Number.isFinite));
 }
 for(const {geometry}of food){triangles+=(geometry.index?.count??geometry.attributes.position.count)/3;geometry.dispose();}
 assert.ok(triangles<=650);
});

test('the piped turns meet at the same position, light and winding, including at a bite boundary',()=>{
 for(const item of ['tofu','matcha']){
  const pieces=capture('soft-serve',item,{packaged:true});
  const turns=pieces.filter(p=>p.geometry.isBufferGeometry&&p.geometry.type==='TubeGeometry').map(p=>p.geometry);
  assert.equal(turns.length,3);
  const vector=(attr,i)=>new THREE.Vector3().fromBufferAttribute(attr,i);
  for(let i=0;i<turns.length;i++){
   const {index,attributes:{position:p,normal}}=turns[i];
   const [a,b,c]=[0,1,2].map(j=>vector(p,index.getX(j)));
   const front=new THREE.Triangle(a,b,c).getNormal(new THREE.Vector3());
   assert.ok(front.dot(vector(normal,0))>.4);
   if(i===0)continue;
   for(const key of ['position','normal','color']){
    const last=turns[i-1].attributes[key],next=turns[i].attributes[key];
    for(let side=0;side<7;side++)assert.ok(vector(last,last.count-7+side).distanceTo(vector(next,side))<1e-6);
   }
  }
  for(const p of pieces)p.geometry.dispose();
 }
});

test('the griddle contact marks track the position, angle and support of all nine skewers',()=>{
 const geometry=[];
 yataiWorktop({cylinder(){},put:g=>geometry.push(g)});
 const skewers=geometry.filter(g=>['beef','raw'].includes(g.userData.foodFinish));
 assert.equal(skewers.length,27);
 let index=0;
 for(const [material,plate]of Object.entries(yataiPlates)){
  const surface=geometry.find(g=>g.userData.foodFinish===material);
  surface.computeBoundingBox();
  for(const [x,z]of plate.skewers){
   const [a,b,c]=skewers.slice(index,index+3).map(g=>{
    g.computeBoundingBox();
    assert.ok(Math.abs(g.boundingBox.min.y-surface.boundingBox.max.y)<1e-6);
    return g.boundingBox.getCenter(new THREE.Vector3());
   });
   assert.ok(Math.hypot(x-b.x,z-b.z)<.004);
   assert.ok(Math.abs(Math.atan2(c.z-a.z,c.x-a.x)-skewerTilt)<.075);
   index+=3;
  }
 }
 for(const g of geometry)g.dispose();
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
