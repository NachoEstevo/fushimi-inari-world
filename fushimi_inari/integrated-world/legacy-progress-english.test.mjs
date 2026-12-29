import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {legacyProgressEnglish} from './integration.mjs';

test('every legacy loading status reaches the visitor in English',()=>{
  const source=readFileSync(new URL('./legacy-builders.mjs',import.meta.url),'utf8');
  const statuses=[...source.matchAll(/loaderStatus\.textContent\s*=\s*'([^']+)'/g)].map(match=>match[1]);
  assert.ok(statuses.length>=4);
  for(const status of statuses){
    const english=legacyProgressEnglish[status];
    assert.ok(english,`untranslated legacy status: ${status}`);
    assert.match(english,/^[\x20-\x7e]+…$/,'plain English ending like the other loading stages');
  }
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
