import {test} from 'node:test';
import assert from 'node:assert/strict';
import {walkingPlace} from './exploration-menu.mjs';

const anchors=[
 {id:'keihan_drinks',label:'Keihan · Drink machines',target:[-302,31,-169]},
 {id:'keihan_platform',label:'Keihan Fushimi-Inari · Platform 2',target:[-304,31,-161]},
 {id:'keihan_gate',label:'Keihan · East exit',target:[-295,30,-116]},
 {id:'audit_foo',label:'Review only',target:[-306,31,-182]},
];
const at=(x,z,y=32.7)=>walkingPlace({x,y,z},anchors);

test('the arrival camera 13.6 m from the vending machines identifies the platform',()=>{
 assert.equal(at(-306.13,-181.95),anchors[1].label);
 assert.equal(at(-302,-170),anchors[0].label);
 assert.equal(at(-302,-173.2),anchors[1].label);
 assert.equal(at(-299,-136),'Keihan Fushimi-Inari');
 assert.equal(at(-295,-117),anchors[2].label);
});
test('a remote tea room never replaces the mountain name on the trail',()=>{
 const stops=[
  {id:'chaya_s',label:'Nishimura-tei',target:[806.8,164.35,-207.5]},
  {id:'yotsu',label:'Yotsutsuji',target:[800.7,164.2,-217.96]},
 ];
 assert.equal(walkingPlace({x:805,y:166,z:-209},stops),'Nishimura-tei');
 assert.equal(walkingPlace({x:813,y:166,z:-192},stops),'Yotsutsuji');
 assert.equal(walkingPlace({x:930,y:166,z:-120},stops),'Trail · Yotsutsuji');
 assert.equal(at(-306,-182,410),'Inariyama');
});
