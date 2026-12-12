import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {buildNorthCourtAnnexes} from './north-court-annexes.mjs';
import {buildNorthCourtBuildings} from './north-court-buildings.mjs';
import {buildPrecinctNorthContext} from './precinct-north-context.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {makeNorthCourtGrade,makeEntranceGroundMask,makeEntranceGroundFinish} from './entrance-ground.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {merchantPrintTexture} from './keihan-merchant-print.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';

const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
const terrain=JSON.parse(fs.readFileSync(new URL('../geography/terrain.json',import.meta.url)));
const target=[0,42.382249,0],grade=makeNorthCourtGrade({target},features);
const surfaces=makePathSurfaces(features,(x,z)=>grade(x,z,heightAt(terrain,x,z)));
const ids=['way/305214357','way/305214370','way/305214361','way/1263632487'];

function precinct(){
 const root=new THREE.Group(),colliders=[],materials={entryStoneMat:new THREE.MeshStandardMaterial()};
 buildNorthCourtBuildings(root,features,surfaces,materials,colliders);
 buildPrecinctNorthContext(root,features,surfaces,materials,colliders);
 const report=buildNorthCourtAnnexes(root,features,surfaces,materials,colliders);
 root.updateMatrixWorld(true);
 return {root,report,colliders,group:root.getObjectByName('North court annexes')};
}

test('four mapped court shells and two trims share one static print batch and retain unique ownership',()=>{
 const {root,report,colliders,group}=precinct(),count=colliders.length;
 assert.deepEqual(report.builtIds,ids);
 assert.ok(report.stock&&report.portal);
 assert.ok(report.triangles>1000&&report.triangles<5000);
 assert.equal(report.meshes,6);
 assert.equal(report.collidersAdded,32);
 assert.equal(buildNorthCourtAnnexes(root,features,surfaces,{},colliders),report);
 assert.equal(colliders.length,count);
 assert.deepEqual(JSON.parse(JSON.stringify(report)),report);
 for(const id of ids)assert.equal(group.children.filter(o=>o.userData.sourceFeature===id).length,1);
 for(const mesh of group.children){
  assert.ok(mesh.isMesh&&mesh.castShadow&&mesh.receiveShadow&&!mesh.material.transparent);
  assert.equal(mesh.material.map,merchantPrintTexture(root));
  for(const name of ['position','normal','color','uv']){
   const a=mesh.geometry.attributes[name];
   assert.ok(a.array.every(Number.isFinite),mesh.name);
  }
 }
 assert.equal(batchStaticScene(group,new Set()).meshes.length,1);
});

test('unavailable rings, passage endpoints and ground defer to other owners',()=>{
 const root=new THREE.Group(),colliders=[];
 const build=(input,s=surfaces)=>buildNorthCourtAnnexes(root,input,s,{},colliders);
 assert.deepEqual(build({}).builtIds,[]);
 assert.deepEqual(build(features,{height:()=>NaN}).builtIds,[]);
 const buildings=features.buildings.filter(b=>ids.includes(b.id));
 const changed=buildings.map(b=>b.id===ids[1]?{...b,points:b.points.toReversed()}:b);
 const owner=new THREE.Group();owner.userData.sourceFeature=ids[0];root.add(owner);
 assert.equal(colliders.length,0);assert.equal(root.children.length,1);
 const report=build({buildings:changed,paths:[]});
 assert.deepEqual(report.builtIds,[ids[3]]);
 assert.equal(report.collidersAdded,4);
 assert.ok(!report.portal&&!report.stock);
});

test('both mapped endpoints have full-height visible openings and public paths remain walkable',()=>{
 const {root,group,colliders}=precinct(),world=new SpatialCollisionWorld();
 for(const c of colliders)world.addBox(...c.args);
 for(const [id,end,width]of [['way/105449689',0,2.3],['way/1133052425',1,2],['way/105449712']]){
  const points=features.paths.find(p=>p.id===id).points;
  let previous;
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],steps=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.05);
   for(let j=0;j<=steps;j++){
    const x=a[0]+(b[0]-a[0])*j/steps,z=a[2]+(b[2]-a[2])*j/steps,y=surfaces.height(x,z);
    assert.ok(Number.isFinite(y));
    assert.ok(previous==null||Math.abs(y-previous)<.1,'continuous walking grade '+id);
    previous=y;
    const solved=world.resolvePlayer(x,y+1.7,z);
    assert.ok(Math.hypot(solved.x-x,solved.z-z)<1e-7,'clear path '+id);
   }
  }
  if(end===undefined)continue;
  const a=points[end],b=points[1-end],u=new THREE.Vector3(b[0]-a[0],0,b[2]-a[2]).normalize();
  for(let i=-20;i<=20;i++)for(const height of [.25,1,1.8,2.28]){
   const x=a[0]+u.z*width*i/40,z=a[2]-u.x*width*i/40;
   const p=new THREE.Vector3(x,surfaces.height(a[0],a[2])+height,z).addScaledVector(u,.65);
   const ray=new THREE.Raycaster(p,u.clone().negate(),0,1.3);
   // The existing office lintel follows its own terrain samples. Check
   // the whole scene to head height and the new trim above that as well.
   assert.equal(ray.intersectObject(height>1.8?group:root,true).length,0,'clear opening '+id+' at '+[x,z,height]);
  }
 }
});

test('apron relief follows the registered shutter edge and protects rear land, stairs and neighboring approaches',()=>{
 const original=44.68,paths=features.paths.filter(p=>p.id!=='way/105449712');
 const previous=makeNorthCourtGrade({target},{...features,paths});
 for(const [x,z]of [[15.6,-30.96],[18,-31.1],[21,-31.36],[23.4,-31.5]]){
  assert.equal(grade(x,z,original),target[1]);
  assert.equal(grade(x,z-1.75,original),previous(x,z-1.75,original));
  assert.equal(grade(x,-28,original),previous(x,-28,original));
 }
 const stairs={tags:{highway:'steps'},points:[[17,0,-31.18],[23,0,-31.18]]};
 assert.equal(makeNorthCourtGrade({target},{...features,paths:[...features.paths,stairs]})(21,-31.18,original),original);
 assert.equal(previous(21,-31.18,original),original);
 assert.equal(grade(33,-34.65,original),target[1]+.76);
 assert.equal(grade(33,-36.6,original),original);
 assert.equal(grade(41.461,-37.27,original),original);
});

test('mineral finishes affect terrain colour independently of public footway admission',()=>{
 const romon={target,source:[0,0,0],yaw:0};
 const mask=makeEntranceGroundMask(romon,features),finish=makeEntranceGroundFinish(romon,features);
 const x=33,z=-34.46;
 assert.equal(mask(x,z),0);
 assert.equal(finish(x,z),1);
 // The Honden apron now meets this point. Its surface remains separate
 // from the walk domain, just like the northern office front.
 assert.equal(finish(60,10),1);
 assert.ok(mask(60,10)<.04);
 for(const [x,z]of [[10,-20],[33,-41],[60,19],[73,-41],[110,20]])assert.equal(finish(x,z),mask(x,z));
 const sparse={paths:[]};
 assert.equal(makeEntranceGroundFinish(romon,sparse)(x,z),makeEntranceGroundMask(romon,sparse)(x,z));
});
