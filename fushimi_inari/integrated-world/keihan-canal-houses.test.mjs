import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildEntranceNeighborhood} from './entrance-neighborhood.mjs';
import {buildKeihanStreetContext} from './keihan-street-context.mjs';
import {buildCanalNeighborhood} from './keihan-canal-houses.mjs';
import {canalSurvey} from './keihan-canal-survey.mjs';
import {inariCanal} from './keihan-canal.mjs';
import {merchantPrintTexture} from './keihan-merchant-print.mjs';
import {finishCrossingShoulders} from './keihan-street-ground.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain');
const surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const approach={canal:inariCanal(features,29.52,[])};
const root=new THREE.Group();
const crown=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial(),1);
crown.name='Irregular open pine tiers with fine radial needle fans';
root.add(crown);
const east=buildEntranceNeighborhood(root,features,surfaces.terrainHeight,{entryStoneMat:new THREE.MeshStandardMaterial()},[],surfaces);
const street=buildKeihanStreetContext(root,features,surfaces,{},[]);
const record=buildCanalNeighborhood(root,features,surfaces,approach,street);
const group=root.getObjectByName('Kamo Canal · mapped houses and banks');

test('each canal lot has exactly one owner, retaining the distinct heritage hut and arrival facades',()=>{
 assert.equal(canalSurvey.size,111);
 assert.equal(record.measuredHeights,87);
 assert.equal(record.builtIds.length,canalSurvey.size);
 assert.deepEqual(new Set(record.builtIds),new Set(canalSurvey.keys()));
 for(const id of record.builtIds){
  assert.ok(!street.builtIds.includes(id)&&!east.builtIds.includes(id),id);
 }
 assert.ok(record.builtIds.includes('way/360055801'));
 assert.ok(record.builtIds.includes('way/360055802'));
 assert.ok(!record.builtIds.includes('way/360055803'));
 assert.equal(buildCanalNeighborhood(root,features,surfaces,approach,street),record);
});

test('six bounded sectors share existing surface and crown materials, with no new lights or update loops',()=>{
 assert.equal(record.drawBatches,12);
 assert.ok(record.triangles-record.canopyTriangles<29000);
 const material=street.group.children.find(m=>m.material?.map===merchantPrintTexture(root)).material;
 let instances=0;
 for(const m of group.children){
  assert.ok(m.isMesh&&!m.isLight&&!m.castShadow);
  if(m.isInstancedMesh){
   assert.equal(m.material,crown.material);assert.equal(m.geometry,crown.geometry);
   instances+=m.count;continue;
  }
  assert.equal(m.material,material);
  const g=m.geometry;
  g.computeBoundingBox();
  assert.ok(g.boundingBox.max.z-g.boundingBox.min.z<172);
  for(const key of ['position','color','normal','uv'])assert.ok(g.attributes[key].array.every(Number.isFinite));
  const n=g.attributes.normal;
  for(let i=0;i<n.count;i+=3)assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.98,m.name+' '+i);
 }
 assert.equal(instances,177);
 assert.equal(record.canopyTriangles,12*instances);
 assert.equal(record.update,undefined);
});

test('a missing span, displaced frontage, prior owner or revised religious lot retains its previous representation',()=>{
 const root=new THREE.Group(),street=buildKeihanStreetContext(root,features,surfaces,{},[]);
 assert.equal(buildCanalNeighborhood(root,features,surfaces,{canal:{bridges:[]}},street).built,false);
 const lots=features.buildings.filter(b=>canalSurvey.has(b.id)).slice(0,4);
 const [a,b,c,d]=lots;
 const moved={...a,points:a.points.map(([x,y,z])=>[x+.59,y,z])};
 const shrine={...b,tags:{religion:'shinto'}};
 const other=new THREE.Group();other.userData.sourceIds=[c.id];root.add(other);
 const out=buildCanalNeighborhood(root,{buildings:[moved,shrine,c,d,d]},surfaces,approach,street);
 assert.deepEqual(out.builtIds,[d.id]);assert.equal(out.drawBatches,6);
 assert.equal(out.canopyTriangles,0);
});

test('mineral shoulders preserve road geometry and stop outside the mapped gardens and canal',()=>{
 const g=new THREE.BufferGeometry();
 const samples=[[-241,-88],[-210,-83],[-152,20],[-147,16],[-153,59],[-228,-4],[-230,47],
  [-147,23],[-148,27],[-143,17],[-253,59],[-215,-90],[-113,5]];
 const p=new THREE.Float32BufferAttribute(samples.flatMap(([x,z])=>[x,32,z]),3),before=p.array.slice();
 const w=new THREE.Float32BufferAttribute(samples.map(()=>0),1);
 g.setAttribute('position',p);g.setAttribute('entranceGround',w);
 finishCrossingShoulders(g,features);
 assert.deepEqual(p.array,before);
 for(const [i,s]of samples.entries())assert.equal(w.getX(i),i<7?1:0,s.join(' '));
});
