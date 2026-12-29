import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleShopLight} from './shop-light.mjs';
import {shopLightVolume} from './shop-light-volume.mjs';

const at=(...a)=>sampleShopLight(...a,[0,0,0,0]);

test('the traced volume is small, complete and finite over the whole shop',()=>{
 const [x,y,z]=shopLightVolume.size;
 assert.equal(atob(shopLightVolume.data).length,x*y*z*12);assert.ok(shopLightVolume.data.length<40000);
 for(let w=-1;w<4;w+=.5)for(let h=-1;h<4;h+=.25)for(let d=-2;d<1;d+=.25)for(const n of [[0,0,1],[0,1,0],[-1,0,0]])
  for(const v of at(w,h,d,...n))assert.ok(Number.isFinite(v)&&v>=0&&v<2);
});

test('light falls off the way it does in a real shop',()=>{
 // Daylight fades toward the back; lamps are warm and strongest on the shelves.
 assert.ok(at(1.5,1.2,0,0,0,1)[3]>1.4*at(1.5,1.2,-.9,0,0,1)[3]);
 const back=at(1.5,2,-.9,0,0,1);assert.ok(back[0]>back[1]&&back[1]>back[2]);
 assert.ok(back[0]>at(.08,2,-.9,0,0,1)[0],'corners are darker');
 // Just over a board sits in its own shade; the top of the bay is brighter.
 assert.ok(at(1.5,2,-.9,0,0,1)[0]>at(1.5,1.83,-.9,0,0,1)[0]);
 assert.ok(at(1.5,1,-.5,0,1,0)[0]>at(1.5,1,-.5,0,-1,0)[0],'the lamps hang overhead');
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
