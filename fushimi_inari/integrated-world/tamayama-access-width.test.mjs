import test from 'node:test';
import assert from 'node:assert/strict';
import {tamayamaAccessFeatures} from './tamayama-access-width.mjs';
test('photo width affects only connected western approach without changing source or elevations',()=>{
  const paths=['105449693','1133055112','1133055111','649175020','626313768'].map(id=>({id:'way/'+id,tags:{width:'2'},points:[[1,3,2],[2,4,2]],nodeIds:[1,2]}));
  const source={paths};const result=tamayamaAccessFeatures(source);
  result.paths.forEach((p,i)=>{assert.equal(p.tags.width,i<4?'4.8':'2');assert.equal(p.points,paths[i].points);assert.equal(p.nodeIds,paths[i].nodeIds);assert.equal(paths[i].tags.width,'2');});
  assert.equal(result.paths[4],paths[4]);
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
