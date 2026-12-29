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
