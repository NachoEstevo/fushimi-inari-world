import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {buildEntranceRoadsideBasin} from './entrance-roadside-basin.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const build=(barriers,features)=>buildEntranceRoadsideBasin(
  new THREE.Group(),barriers,{height:()=>35},{stoneMat:new THREE.MeshStandardMaterial()},[],features
);

test('the local hedge query preserves all mapped bricks, planted cells and the lantern',()=>{
  const result=build(read('sources/entrance-barriers'),read('features'));
  assert.equal(result.garden.brickCount,56);
  assert.equal(result.garden.gardenCells,380);
  assert.equal(result.companionLantern.added,true);
});

test('a road outside the hedge still clips cells by its width without retesting distant streets',()=>{
  const hedge=[{id:'way/1133052439',points:[[0,0],[10,0]]}];
  const main={id:'way/105449722',points:[[-20,0,6.2],[20,0,6.2]],tags:{width:'7.8'}};
  let reads=0;
  const far={id:'distant',points:[[100,0,-10],[100,0,10]],get tags(){reads++;return {width:'5'};}};
  const open=build(hedge,{paths:[]});
  const result=build(hedge,{paths:[far,main]});
  assert.ok(result.garden.gardenCells>0&&result.garden.gardenCells<open.garden.gardenCells);
  assert.equal(result.garden.brickCount,open.garden.brickCount);
  assert.equal(result.companionLantern.added,true);
  assert.ok(reads<=2);
});
