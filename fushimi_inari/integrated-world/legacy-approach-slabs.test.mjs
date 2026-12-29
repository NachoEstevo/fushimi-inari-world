import test from 'node:test';
import assert from 'node:assert/strict';
import {isLegacyApproachSlab,clearLegacyApproachSlabs} from './legacy-approach-slabs.mjs';
const mesh=(w,h,d,z)=>({isMesh:true,geometry:{parameters:{width:w,height:h,depth:d},dispose(){this.disposed=true;}},position:{z},removeFromParent(){this.removed=true;}});
test('cleanup removes exact three slabs and nine stripes while preserving architecture',()=>{
 const slabs=[mesh(36,.36,30,37.5),mesh(9.2,.06,28.5,36.8),mesh(44,.05,5.2,49.5),...Array.from({length:9},()=>mesh(.42,.06,3.6,49.5))],roof=mesh(25.2,.65,6.8,.2),parent={isGroup:true,children:[...slabs,roof]},root={traverse(fn){fn(parent);}};
 assert.deepEqual(clearLegacyApproachSlabs(root),{removed:12,slabs:3,stripes:9});assert.ok(slabs.every(m=>m.removed&&m.geometry.disposed));assert.equal(roof.removed,undefined);
});
test('similar geometry outside exact source station is preserved',()=>{
 assert.equal(isLegacyApproachSlab(mesh(44,.05,5.2,0)),false);assert.equal(isLegacyApproachSlab(mesh(44,.06,5.2,49.5)),false);
 const root={traverse(fn){fn({isGroup:true,children:[mesh(44,.05,5.2,49.5)]});}};assert.equal(clearLegacyApproachSlabs(root).removed,0);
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
