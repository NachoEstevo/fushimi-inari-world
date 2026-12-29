import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeVisualLook,LOOK_BLOOM} from './visual-look.mjs';

test('old creative selections remain valid while the public look has a simple canonical identity',()=>{
 assert.equal(normalizeVisualLook('dreamcore'),'soft-light');
 for(const name of ['natural','sakura','soft-light','aozora'])assert.equal(normalizeVisualLook(name),name);
 for(const value of [null,undefined,{},'unknown','__proto__'])assert.equal(normalizeVisualLook(value),'natural');
 const soft=LOOK_BLOOM['soft-light'];assert.ok(soft.strength<.4);assert.ok(soft.threshold>=1,'ordinary painted surfaces do not all trigger bloom');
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
