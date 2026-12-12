import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildKeihanFrontages} from './keihan-frontages.mjs';
import {installKeihanStreetCommerce} from './keihan-street-commerce.mjs';
import {installKeihanStreetLife} from './keihan-street-life.mjs';
import {installStreetFoodService} from './street-food-service.mjs';

async function shop(){
 const source=name=>readFileSync(new URL('../'+name,import.meta.url));
 const terrain=JSON.parse(source('geography/terrain.json')),features=JSON.parse(source('geography/features.json'));
 const scene=new THREE.Scene(),root=new THREE.Group(),camera=new THREE.PerspectiveCamera();
 scene.add(root);
 const colliders=[],surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
 const frontages=buildKeihanFrontages(root,features,surfaces,{},colliders);
 const assembly={root,surfaces,colliders,legacy:{interactables:[]},keihanFrontages:frontages,
  walkHeight:(x,z)=>frontages.surfaceHeight(x,z)??surfaces.height(x,z)};
 const commerce=installKeihanStreetCommerce(assembly),site=commerce.sites.find(s=>s.kind==='senbei');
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
 const vendor=street.people.find(p=>p.state.kind==='senbei');
 const serving=root.getObjectByName('Street food service · '+site.id).children[0];
 return {camera,site,street,vendor,food,serving,frontages,advance,dispose(){food.dispose();street.dispose();commerce.dispose();}};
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
  let support=Infinity,heldFrames=0;
  for(let t=dt;t<2.35;t+=dt){
   advance(dt);local.copy(serving.matrixWorld).invert();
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
