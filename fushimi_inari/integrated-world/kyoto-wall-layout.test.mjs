import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {kyotoWalls} from './kyoto-wall-layout.mjs';
import {indexStaticTriangles,packStaticVectors} from './static-vertex-index.mjs';
import {spatialMeshes} from './spatial-mesh.mjs';

const square=[[0,0,0],[6,0,0],[6,0,8],[0,0,8]];
const street=(tags={})=>({tags:{highway:'residential',...tags},points:[[-17,0,-4],[27,0,-4]]});
function build({ring=square,tags={},height=6,paths=[street()],sacred=false,id='way/47'}={}){
 const houses=kyotoWalls(paths);
 houses.append(id,ring,tags,[4,5,5,4],height,sacred);
 return {...houses.geometry().attributes,stats:houses.stats};
}

test('only the exterior edge facing a road can carry an entrance, with either winding',()=>{
 for(const ring of [square,square.toReversed()]){
  const {position,wallFinish,stats}=build({ring});
  assert.equal(stats.fronts,1);
  assert.equal(position.count,30);
  let entrances=0;
  for(let i=0;i<position.count;i++){
   const panel=wallFinish.array[4*i+3]%16;
   if(i<24){
    assert.ok([4,11].includes(position.getY(i)));
    if(panel<6){assert.equal(position.getZ(i),0);entrances++;}
   }else{
    assert.equal(position.getY(i),11);assert.ok(panel===14||panel===15);
   }
  }
  assert.equal(entrances,6);
 }
});

test('an overpass, tunnel or distant street cannot place a door on a house',()=>{
 for(const paths of [[],[street({bridge:'yes'})],[street({tunnel:'yes'})],
   [{...street(),points:[[0,3,40],[28,3,40]]}]]){
  assert.equal(build({paths}).stats.fronts,0);
 }
});

test('tiny sheds and religious buildings retain plain walls without lit rooms',()=>{
 for(const options of [{sacred:true},{tags:{religion:'buddhist'}},{tags:{building:'temple'}},
   {tags:{building:'roof'}},{height:1.82},{ring:square.map(([x,y,z])=>[x/4,y,z/4])}]){
  const {wallFinish,stats,uv}=build(options);
  assert.equal(stats.bare,1);assert.equal(stats.fronts,0);
  for(let i=0;i<24;i++){
   assert.equal(wallFinish.array[4*i+3],11);
   assert.ok(uv.getX(i)*32<.31);
  }
 }
});

test('windows and tile coordinates survive spatial partitioning and packed uploads',()=>{
 const f=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
 const town=kyotoWalls(f.paths),parcels=f.buildings.filter(b=>
  b.points.some(([x,,z])=>x>-181&&x< -121&&z< -267&&z> -380));
 let expected=0;
 for(const b of parcels){
  const ring=b.points.slice(0,-1);
  town.append(b.id,ring,b.tags,ring.map(p=>p[1]),6,false);
  const n=THREE.ShapeUtils.triangulateShape(ring.map(p=>new THREE.Vector2(p[0],p[2])),[]).length;
  expected+=ring.length*2+n;
 }
 const g=town.geometry();
 assert.ok(town.stats.fronts>=14);
 assert.equal(g.attributes.position.count,expected*3);
 const group=spatialMeshes(g,new THREE.MeshLambertMaterial(),256);
 let triangles=0;
 for(const child of group.children){
  const geo=child.geometry;
  const before=geo.attributes.wallFinish.array.slice();
  indexStaticTriangles(geo);packStaticVectors(geo);
  const {position,wallFinish,uv}=geo.attributes;
  assert.ok(position.array.every(Number.isFinite)&&wallFinish.normalized);
  assert.equal(position.count,uv.count);
  assert.equal(position.count,wallFinish.count);
  for(let i=0;i<before.length/4;i++){
   const j=geo.index?geo.index.getX(i):i;
   assert.ok(uv.getX(j)>=0&&uv.getX(j)<=1&&uv.getY(j)>=0&&uv.getY(j)<=1);
   for(let c=0;c<4;c++)assert.equal(wallFinish.array[j*4+c],before[i*4+c]);
  }
  triangles+=(geo.index?.count??position.count)/3;
 }
 assert.equal(triangles,expected);
});
