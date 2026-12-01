import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {trailShopLaneExclusion} from './trail-shop-lanes.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
test('only inferred torii on the three photographed public shopfront paths are omitted',()=>{
 const omit=trailShopLaneExclusion(features);
 assert.match(omit({x:923.048,z:-189.338}),/suginoya/);
 assert.match(omit({x:977.194,z:-234.838}),/ganriki/);
 assert.match(omit({x:649.252,z:-286.614}),/hyotei/);
 for(const [x,z] of [[923.6,-183.5],[919,-192],[919.841,-187.061],[983.99,-240.539],[650.798,-290.945],[664,-282.14]]){
  assert.equal(omit({x,z}),null);
 }
 const withoutTrail=trailShopLaneExclusion({...features,paths:features.paths.filter(p=>p.id!=='way/60272187')});
 assert.equal(withoutTrail({x:923.048,z:-189.338}),null);
});
