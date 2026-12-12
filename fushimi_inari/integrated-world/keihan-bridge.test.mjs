import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {polygonArea} from './entrance-area-surfaces-layout.mjs';
import {buildEntranceNeighborhood} from './entrance-neighborhood.mjs';
import {buildKeihanStreetContext} from './keihan-street-context.mjs';
import {buildKeihanApproach} from './keihan-approach.mjs';
import {buildInariStationFrontage} from './inari-station-frontage.mjs';
import {bridgeParcel} from './keihan-bridge.mjs';
import {inariStreetParcel} from './inari-street-survey.mjs';
import {approachCells,bridgeCells} from './keihan-merchant-approach-print.mjs';
import {inariStreetCells} from './inari-street-print.mjs';
import {marketCells} from './keihan-market-print.mjs';
import {merchantPrintTexture,printBounds} from './keihan-merchant-print.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain'),surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const root=new THREE.Group(),colliders=[],stone=new THREE.MeshStandardMaterial();
const east=buildEntranceNeighborhood(root,features,surfaces.terrainHeight,{entryStoneMat:stone},colliders,surfaces);
const mio=buildInariStationFrontage(root,features,surfaces);
const approach=buildKeihanApproach(root,features,surfaces,{},colliders);
const street=buildKeihanStreetContext(root,features,surfaces,{},colliders);
root.updateMatrixWorld(true);

test('JR crossing and station finishes retain separate mapped owners and reject moved corners',()=>{
 const ids=street.jrBridge.ids;
 assert.equal(ids.length,27);assert.equal(new Set(ids).size,27);
 for(const id of ids){
  const {points}=street.records.find(s=>s.id===id);
  assert.ok(bridgeParcel(id,points));assert.ok(!east.builtIds.includes(id));
  assert.equal(bridgeParcel(id,points.slice(1)),null);
  const moved=points.map(([x,y,z],i)=>[x+(i?0:.2),y,z]);
  assert.equal(bridgeParcel(id,moved),null);
 }
 const details=east.group.userData.facadeDetails.filter(d=>d.reference==='docs/omotesando-approach.md');
 assert.equal(details.length,10);
 for(const {id}of details){
  const points=features.buildings.find(b=>b.id===id).points.slice(0,-1);
  assert.ok(inariStreetParcel(id,points));
  assert.equal(inariStreetParcel(id,points.map(([x,y,z])=>[x,y,z+.3])),null);
  assert.ok(!street.builtIds.includes(id));
 }
});

test('bridge and station panels share a single atlas with disjoint text and pattern bounds',()=>{
 const atlas=merchantPrintTexture(root),mesh=root.getObjectByName('Inari bridge · shopfronts and canal returns');
 assert.strictEqual(mesh.material.map,atlas);assert.ok(mesh.geometry.attributes.position.count/3<6500);
 assert.ok(east.group.children.some(m=>m.material.map===atlas));
 const patterns=['slats','screen','glass','brick','floral','shelf','lattice','teaWrap','window','board','berries','tile','wall',
  'paving','bottles','kitchen','wrappers','foxPack','oicy','linen','shutter','paper','reed','lantern'];
 const all=[...approachCells.keys(),...bridgeCells.keys(),...inariStreetCells.keys(),...marketCells.keys(),...patterns];
 for(const [i,id]of all.entries()){
  const [x,y,u,v]=printBounds(id);
  assert.ok(x>0&&y>0&&u<1&&v<1&&x<u&&y<v);
  for(const other of all.slice(i+1)){
   const [l,b,r,t]=printBounds(other);
   assert.ok(l>u||r<x||b>v||t<y,id+' overlaps '+other);
  }
 }
});

test('the first visible sign hits read left to right from the street and remain clear of their frames',()=>{
 for(const [way,edge,x,y,text]of [
  [305213546,2,-2.174,5.858,'honkeWall'],[305213551,4,-1.61,3.17,'picoPoster'],
  [305213551,3,.72,2.134,'picoBar'],[305213557,2,-.262,3.263,'omiya'],
  [776238684,3,1.44,3.12,'hto'],[305215308,3,-.319,3.403,'salmon'],
  [1325603036,0,0,3.198,'kamiya'],[305215287,5,.834,2.544,'matsui'],
  [305215290,3,0,2.727,'kirin'],[305215298,1,0,3.056,'cosmo']
 ]){
  const id='way/'+way,p=features.buildings.find(b=>b.id===id).points,a=p[edge],b=p[edge+1];
  const n=new THREE.Vector3(b[2]-a[2],0,a[0]-b[0]).normalize();
  if(polygonArea(p.map(([x,,z])=>[x,z]))<0)n.negate();
  const floor=street.records.find(s=>s.id===id)?.floor??(surfaces.terrainHeight(a[0],a[2])+surfaces.terrainHeight(b[0],b[2]))/2;
  function hit(u){
   const origin=new THREE.Vector3((a[0]+b[0])/2+n.z*u,floor+y,(a[2]+b[2])/2-n.x*u).addScaledVector(n,1.92);
   const ray=new THREE.Raycaster(origin,n.clone().negate(),0,2.2);
   return ray.intersectObjects([east.group,street.group],true)[0];
  }
  const left=hit(x-.24),right=hit(x+.24),[l,v,r,t]=printBounds(text);
  assert.ok(left?.uv&&right?.uv,text);
  assert.ok(left.uv.x>l&&left.uv.x<right.uv.x&&right.uv.x<r,text);
  assert.ok(left.uv.y>v&&left.uv.y<t,text);
  assert.ok(left.face.normal.dot(n)>.98,text);
 }
});

test('night sources are seated outside the shop wall and share the route light budget',()=>{
 assert.equal(street.merchantEmitters.length,9);
 for(const [i,[x,y,z]]of street.merchantEmitters.entries()){
  assert.ok(y-surfaces.height(x,z)>1.76&&y-surfaces.height(x,z)<2.8);
  for(const [u,,v]of street.merchantEmitters.slice(0,i))assert.ok(Math.hypot(x-u,z-v)>5);
 }
 root.traverse(m=>assert.ok(!m.isLight));
 const luminous=o=>o.material?.emissiveMap===merchantPrintTexture(root);
 const print=east.group.children.find(luminous).material;
 assert.equal(print,mio.group.children.find(luminous).material);
 assert.equal(print.emissiveIntensity,.12);
 mio.setMode('night');assert.equal(print.emissiveIntensity,.46);
 mio.setMode('day');assert.equal(print.emissiveIntensity,.12);
});

test('both mapped walking axes remain clear of static storefront blockers at adult eye height',()=>{
 const world=new SpatialCollisionWorld();
 for(const {type,args}of colliders){
  if(type==='box')world.addBox(...args);
  else world.addCylinder(...args);
 }
 for(const points of [approach.routePoints,features.paths.find(p=>p.id==='way/944841272').points]){
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],count=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.1);
   for(let j=0;j<count;j++){
    const x=a[0]+(b[0]-a[0])*j/count,z=a[2]+(b[2]-a[2])*j/count;
    if(z>87||x< -247||x> -179&&z<0)continue;
    const y=approach.surfaceHeight(x,z)??surfaces.sample(x,z)?.height;
    assert.ok(Number.isFinite(y));
    const r=world.resolvePlayer(x,y+1.7,z);
    assert.ok(Math.hypot(x-r.x,z-r.z)<.001,x+' '+z);
   }
  }
 }
});
