import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildKeihanEastParking} from './keihan-east-parking.mjs';
import {buildKeihanFrontages} from './keihan-frontages.mjs';
import {installKeihanStreetCommerce} from './keihan-street-commerce.mjs';
import {installKeihanStreetLife,planKeihanStreetLife} from './keihan-street-life.mjs';
import {inaSite} from './ina-matcha-counter.mjs';
import {inaKiosk} from './npc-ina-kiosk.mjs';
import {entranceNeighborhoodLayout} from './entrance-neighborhood-layout.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';
import {installStreetFoodService} from './street-food-service.mjs';

async function shop(kind='senbei',item=0){
 const source=name=>readFileSync(new URL('../'+name,import.meta.url));
 const terrain=JSON.parse(source('geography/terrain.json')),features=JSON.parse(source('geography/features.json'));
 const scene=new THREE.Scene(),root=new THREE.Group(),camera=new THREE.PerspectiveCamera();
 scene.add(root);
 const colliders=[],surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
 const frontages=buildKeihanFrontages(root,features,surfaces,{},colliders);
 const market=kind==='yatai'?buildKeihanEastParking(root,features,surfaces,{},colliders):{};
 if(kind==='ina'){
  const kiosk=inaKiosk(entranceNeighborhoodLayout(features).records,features.paths,surfaces.terrainHeight,colliders);
  market.inaKiosk=kiosk.counter;
  market.group=new THREE.Mesh(kiosk.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  root.add(market.group);
 }
 const assembly={keihanStreetContext:market,root,surfaces,colliders,legacy:{interactables:[]},keihanFrontages:frontages,
  walkHeight:(x,z)=>frontages.surfaceHeight(x,z)??surfaces.height(x,z)};
 const commerce=installKeihanStreetCommerce(assembly),site=commerce.sites.find(s=>s.kind===kind);
 const street=installKeihanStreetLife(assembly,{loadAsset:async name=>{
  const b=source('assets/models/visitors/'+name+'.glb');
  return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 }});
 const food=installStreetFoodService({scene,camera,assembly,commerce,walker:{mode:'walk',pause(){}}});
 camera.position.fromArray(site.position);camera.position.y+=1.7;
 let clock=0;
 function advance(dt,blocked=false){
  food.update(dt,{blocked});
  street.update(camera,clock+=dt,{blocked});
  scene.updateMatrixWorld(true);
 }
 advance(0);await street.ready;advance(.05);
 const vendor=street.people.find(p=>p.state.kind===kind);
 const serving=root.getObjectByName('Street food service · '+site.id).children[item];
 return {camera,site,street,vendor,food,serving,frontages,commerce,market,assembly,advance,dispose(){food.dispose();street.dispose();commerce.dispose();}};
}

// A fingertip can touch the holder even with the hand folded back through
// the sleeve. Check both hands through pickup and withdrawal.
function watchHands({bones,root,state}){
 const neutral=new THREE.Quaternion(),before={},kind=state.kind;
 return holding=>{
  for(const side of ['L','R']){
   const hand=bones['Fist.'+side].bone;
   const world=hand.getWorldQuaternion(new THREE.Quaternion()).normalize();
   assert.ok(hand.quaternion.angleTo(neutral)<1.33,kind+' wrist bends under 76 degrees');
   assert.ok(Math.abs(hand.quaternion.y)<.05,kind+' palm roll comes from the forearm');
   if(before[side])assert.ok(world.angleTo(before[side])<.8,kind+' hand turns without a flip');
   if(side==='L'&&holding){
    const forward=root.getWorldDirection(new THREE.Vector3());
    assert.ok(new THREE.Vector3(0,1,0).applyQuaternion(world).dot(forward)>.7,kind+' fingers point out over the counter');
    assert.ok(new THREE.Vector3(0,0,1).applyQuaternion(world).y>.17,kind+' thumb stays above the fingers');
   }
   before[side]=world;
  }
 };
}

// Read the posed hand surfaces from the production GLB, including the cuff.
// A reachable joint alone would miss fingers disappearing into the case.
function handVertices(model){
 const hands=new Map();
 model.traverse(o=>{
  if(!o.isSkinnedMesh||!o.visible)return;
  const {skinIndex,skinWeight}=o.geometry.attributes,vertices=[];
  for(let i=0;i<skinIndex.count;i++){
   const bone=o.skeleton.bones[skinIndex.getX(i)].name;
   if(/^(Fist|LowerArm)[LR]$/.test(bone)&&skinWeight.getX(i)>.58)vertices.push([i,bone]);
  }
  if(vertices.length)hands.set(o,vertices);
 });
 return hands;
}

test('senbei leaves its holder in one hand, meets the other, clears the case and rests on the actual display',async()=>{
 const {site,vendor,food,serving,frontages,advance,dispose}=await shop();
 const store=frontages.storefronts.find(s=>s.id===site.id);
 const staff=vendor.root.matrixWorld.clone().invert(),p=new THREE.Vector3();
 const stock=new THREE.Vector3().fromArray(site.stockPosition).applyMatrix4(staff);
 const caseEdge=store.width/2-1.575,caseY=site.counterPosition[1]-vendor.root.position.y;
 const hands=handVertices(vendor.model),initial=vendor.root.position.clone();
 const lip=new THREE.Box3().setFromCenterAndSize(
  stock.clone().add(new THREE.Vector3(-.11,.088,.035)),new THREE.Vector3(.012,.176,.124));
 const shelf=new THREE.Box3().setFromCenterAndSize(
  stock.clone().add(new THREE.Vector3(0,-.009,.037)),new THREE.Vector3(.234,.018,.132));
 const face=new THREE.Box3().setFromCenterAndSize(
  stock.clone().add(new THREE.Vector3(0,.107,.098)),new THREE.Vector3(.232,.214,.017));
 const band=serving.children[0].children[0].geometry;band.computeBoundingBox();
 const local=new THREE.Matrix4(),wrapperPoint=new THREE.Vector3();
 const end=new THREE.Vector3().fromArray(site.counterPosition);
 for(const dt of [.05,.037]){
  assert.ok(food.order(site.id,'fox-senbei'));
  const checkHands=watchHands(vendor);
  let support=Infinity,heldFrames=0;
  for(let t=dt;t<2.35;t+=dt){
   advance(dt);local.copy(serving.matrixWorld).invert();
   checkHands(serving.visible&&t<1.08);
   let grasp=Infinity;
   for(const [mesh,vertices]of hands){
    mesh.skeleton.update();
    for(const [index,bone]of vertices){
     mesh.getVertexPosition(index,p).applyMatrix4(mesh.matrixWorld);
     const gap=band.boundingBox.distanceToPoint(wrapperPoint.copy(p).applyMatrix4(local));
     if(bone==='FistL')grasp=Math.min(grasp,gap);
     if(bone==='FistR')support=Math.min(support,gap);
     p.applyMatrix4(staff);
     assert.ok(p.x<caseEdge||p.z<.39||p.y>=caseY,'case clearance');
     assert.ok(!shelf.containsPoint(p)&&!lip.containsPoint(p)&&!face.containsPoint(p),'holder clearance');
    }
   }
   if(t<1.08&&serving.visible){
    assert.ok(grasp<.008,'palm remains at the paper band');
    heldFrames++;
   }
   assert.ok(vendor.root.position.equals(initial));
  }
  assert.ok(heldFrames>14&&support<.012);
  assert.equal(vendor.serving,null);
  assert.ok(serving.getWorldPosition(p).distanceTo(end)<1e-6);
  for(const x of [-.039,.039])for(const z of [-.01,.01]){
   const corner=serving.localToWorld(new THREE.Vector3(x,0,z));corner.y+=.014;
   const ray=new THREE.Raycaster(corner,new THREE.Vector3(0,-1,0),0,.03);
   assert.ok(ray.intersectObject(frontages.group).some(h=>Math.abs(h.point.y-end.y)<.0001));
  }
  assert.equal(food.interact(site.id).event.itemId,'fox-senbei');
  assert.equal(serving.visible,false);
 }
 dispose();
});

test('a paused or culled attendant cannot strand a senbei above the counter',async()=>{
 const {site,vendor,camera,food,serving,advance,dispose}=await shop();
 assert.ok(food.order(site.id,'fox-senbei'));
 for(let i=0;i<12;i++)advance(.05);
 const where=serving.position.clone(),wrist=vendor.bones['Fist.L'].bone.quaternion.clone();
 assert.ok(serving.visible);
 advance(90,true);
 assert.ok(where.equals(serving.position)&&wrist.equals(vendor.bones['Fist.L'].bone.quaternion));
 camera.position.set(400,300,300);
 for(let i=0;i<16;i++)advance(.05);
 assert.equal(vendor.root.visible,false);
 assert.ok(serving.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(...site.counterPosition))<1e-6);
 assert.equal(food.stats.orders.find(o=>o.id===site.id).phase,'served');
 dispose();
});

test('three walkers face the displays in their respective storefronts before moving on',async()=>{
 const {camera,street,advance,dispose}=await shop();
 camera.position.set(-266,32,-108);
 const watchers=street.people.filter(p=>p.stop);
 assert.equal(watchers.length,3);
 const angles=new Map(watchers.map(p=>[p,[]])),position=new THREE.Vector3(),direction=new THREE.Vector3();
 for(let frame=0;frame<650;frame++){
  advance(.05);
  for(const p of watchers){
   if(!p.looking||Math.abs(p.torsoTurn)<.105)continue;
   const eyes=p.model.getObjectByName('Blink').getWorldPosition(position);
   const forward=p.bones.Head.bone.getWorldDirection(direction);
   angles.get(p).push(forward.angleTo(new THREE.Vector3(...p.landmark).sub(eyes)));
  }
 }
 for(const [p,samples]of angles){
  assert.ok(samples.length>10,p.state.route.zone);
  samples.sort((a,b)=>a-b);
  assert.ok(samples[Math.floor(samples.length/2)]<.06,'median gaze within 3.5 degrees of the display');
  assert.ok(!p.looking);
 }
 dispose();
});

for(const [kind,item]of [['soft-serve','tofu'],['grill','dango'],['yatai','beef-skewer'],['ina','matcha']]){
 test(kind+': grip the holder, clear the worktop and land on the actual counter at several rates',async()=>{
  const {site,vendor,food,serving,market,frontages,advance,dispose,assembly}=await shop(kind);
  const hands=handVertices(vendor.model),point=new THREE.Vector3(),snack=new THREE.Vector3();
  const staff=vendor.root.matrixWorld.clone().invert(),origin=new THREE.Vector3(...site.counterPosition);
  const height=origin.y-vendor.root.position.y,cold=kind==='soft-serve',dango=kind==='grill',tea=kind==='ina';
  const edge=cold?.39:dango?.25:.29,gripHeight=cold?.057:tea?.064:dango?.0224:.045;
  const stock=new THREE.Vector3(...site.stockPosition).applyMatrix4(staff);
  const rise=tea ? .061 : 0;
  const lip=new THREE.Box3().setFromCenterAndSize(stock.clone().add(new THREE.Vector3(0,.10+rise/2,.09)),new THREE.Vector3(.206,.22+rise,.014));
  const base=new THREE.Box3().setFromCenterAndSize(stock.clone().add(new THREE.Vector3(0,-.02,.035)),new THREE.Vector3(.206,.04,.122));
  const replies=new Set();
  for(const dt of [.05,.037,1/60]){
   assert.ok(food.order(site.id,item));
   const checkHands=watchHands(vendor);
   let held=0,rest=0,guide=Infinity;
   for(let t=dt;t<2.38;t+=dt){
    advance(dt);
    checkHands(serving.visible&&t<1.075);
    serving.getWorldPosition(snack).applyMatrix4(staff);
    let gap=Infinity;
    for(const [mesh,vertices]of hands){
     mesh.skeleton.update();
     for(const [index,bone]of vertices){
      mesh.getVertexPosition(index,point).applyMatrix4(mesh.matrixWorld).applyMatrix4(staff);
      assert.ok(point.z<edge||point.y>=height||cold&&point.x<.5169,'arm clears the worktop');
      assert.ok(!base.containsPoint(point)&&!lip.containsPoint(point),'hand clears the packet holder');
      if(tea&&bone==='FistR'&&point.y<height+.001&&Math.hypot(point.x-.075,point.z-.52)<.131)rest++;
      if(tea&&Math.hypot(point.x-.075,point.z-.52)<.043)assert.ok(point.y>height+.013,'fingers clear the cone stand');
      if(!serving.visible||!(bone==='FistL'||cold&&bone==='FistR'))continue;
      point.sub(snack);
      const r=Math.hypot(point.x,point.z),holder=cold?.03:tea?.022:dango?.014:.017;
      const distance=Math.hypot(Math.max(0,r-holder),Math.max(0,-point.y,point.y-gripHeight));
      if(bone==='FistL')gap=Math.min(gap,distance);else guide=Math.min(guide,distance);
      if(point.y>(cold?.10:tea?.117:dango?.049:.069))assert.ok(r>(cold||tea?.042:dango?.022:.024),'fingers clear the edible portion');
     }
    }
    if(serving.visible&&t<1.075){assert.ok(gap<.008,'hand stays against the holder');held++;}
   }
   assert.ok(held>13);
   if(cold)assert.ok(guide<.008,'free fingers steady the cup during pickup');
   if(tea)assert.ok(rest>0,'the free fingers rest on the lacquer tray');
   assert.equal(vendor.serving,null);
   assert.ok(serving.getWorldPosition(point).distanceTo(origin)<.0001);
   const ray=new THREE.Raycaster(origin.clone().add(new THREE.Vector3(0,.015,0)),new THREE.Vector3(0,-1,0),0,.03);
   const support=tea?assembly.root.getObjectByName('Counter details '+site.id):market.group??frontages.group;
   assert.ok(ray.intersectObject(support).some(h=>Math.abs(h.point.y-origin.y)<.0001));
   const response=food.interact(site.id);replies.add(response.message);
   assert.equal(response.event.itemId,item);
   assert.ok(food.collect(response.event));
   assert.equal(food.stats.held.bites,3);
   assert.equal(vendor.interaction.progress(),0);
   assert.equal(serving.visible,false);
  }
  assert.equal(replies.size,3);
  assert.ok(!replies.has('Enjoy your walk.'));
  dispose();
 });
}

test('the yatai cook skims the griddle beside the skewers and releases the tool on cull',async()=>{
 const {vendor,advance,street,food,site,camera,dispose}=await shop('yatai');
 const {tool}=vendor.cook,hands=handVertices(vendor.model),point=new THREE.Vector3();
 assert.equal(street.people.length,17);
 assert.equal(street.stats.assetRequests,3);
 assert.equal(new Set(street.people.map(p=>p.index)).size,17);
 assert.equal(street.stats.attendants,4);
 assert.equal(food.stats.boundVendors,4);
 const local=new THREE.Matrix4(),rotate=new THREE.Matrix4().makeRotationX(-.56);
 const grip=new THREE.Box3(new THREE.Vector3(-.015,-.0135,-.0765),new THREE.Vector3(.015,.0135,.0765));
 const center=new THREE.Vector3(0,.092,-.213);
 let nearest=Infinity,high=0;
 for(let frame=0;frame<165;frame++){
  if(frame===115)assert.ok(food.order(site.id,'beef-skewer'));
  if(frame===140)food.interact(site.id);
  advance(.05);local.copy(tool.matrixWorld).invert();
  let distance=Infinity;
  for(const [mesh,vertices]of hands){
   mesh.skeleton.update();
   for(const [index,bone]of vertices){
    if(bone!=='FistR')continue;
    mesh.getVertexPosition(index,point).applyMatrix4(mesh.matrixWorld).applyMatrix4(local).sub(center).applyMatrix4(rotate);
    distance=Math.min(distance,grip.distanceToPoint(point));
   }
  }
  assert.ok(distance<.003,'right palm stays against the wood while serving with the other hand');
  const {x,y,z}=tool.position;
  assert.ok(x>.25&&x<.36&&z>.16&&z<.46&&y>=.065,'blade stays over the clear strip of steel');
  nearest=Math.min(nearest,y-.065);high=Math.max(high,y-.065);
 }
 assert.ok(nearest<.004&&high>.04);
 camera.position.x+=90;advance(.05);assert.equal(tool.visible,false);
 dispose();
});


test('the Hommachi tea kiosk serves only Uji matcha and reuses a nearby patrol when the public approach is clear',async()=>{
 const {camera,site,market,assembly,vendor,street,food,commerce,dispose}=await shop('ina');
 try{
  assert.equal(street.people.length,17);
  assert.equal(street.stats.assetRequests,3);
  assert.equal(street.stats.loadErrors,0);
  assert.equal(street.stats.attendants,4);
  assert.equal(food.stats.boundVendors,4);
  assert.equal(site.kind,'ina');
  assert.equal(food.order(site.id,'tofu'),false);
  assert.ok(assembly.surfaces.sample(site.position[0],site.position[2]));
  assert.equal(vendor.root.userData.interactable.prompt,'Order matcha soft serve');
  assert.equal(commerce.createServing('ina','tofu'),null);
  const old=commerce.sites.find(s=>s.kind==='soft-serve');
  assert.equal(old.prompt,undefined);
  assert.ok(commerce.createServing('soft-serve','tofu'));
  const grille=street.people.find(p=>p.state.kind==='grill');
  const apron=p=>p.model.getObjectByName('Body').children.find(o=>o.material.name==='Apron');
  const original=apron(grille),tea=apron(vendor);
  assert.notEqual(tea.geometry,original.geometry);
  assert.equal(tea.material,original.material);
  assert.ok(tea.geometry.attributes.position.count>original.geometry.attributes.position.count);
  let leaves=0;vendor.model.traverseVisible(o=>{if(o.isMesh)leaves++;});assert.ok(leaves<=6);
  const obstacles=new SpatialCollisionWorld();
  for(const c of assembly.colliders)c.type==='box'?obstacles.addBox(...c.args):obstacles.addCylinder(...c.args);
  const {focus}=site;
  camera.lookAt(focus.x,focus.y,focus.z);
  const input=createProximityInteractions({targets:assembly.legacy.interactables,obstacles,camera});
  assert.equal(input.find(true)?.userData.interactable,vendor.root.userData.interactable);
  const center=new THREE.Vector3(...site.counterPosition).add(new THREE.Vector3(0,.02,0));
  const surface=new THREE.Raycaster(center,new THREE.Vector3(0,-1,0),0,.04).intersectObject(market.group)[0];
  assert.ok(surface&&Math.abs(surface.distance-.036)<.0001);
  const [x,y,z]=site.vendorPosition;
  assembly.colliders.push({type:'cylinder',args:[x,z,.2,y,y+1.99,'service-post']});
  assert.equal(inaSite(assembly),null);
  assert.ok(planKeihanStreetLife(assembly).routes.some(r=>r.zone==='hommachi-south-rest'));
  assembly.colliders.pop();
  assert.equal(inaSite({...assembly,isWalkable:()=>false}),null);
  assert.equal(inaSite({...assembly,keihanStreetContext:{}}),null);
 }finally{dispose();}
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
