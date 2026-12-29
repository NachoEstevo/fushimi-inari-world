import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';

test('every runtime streaming import resolves to the same browser singleton',async()=>{
 const root=new URL('.',import.meta.url),html=await readFile(new URL('index.html',root),'utf8');
 const {imports}=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
 const resolved=new Set();
 for(const file of await readdir(root)){
  if(!file.endsWith('.mjs')||file.endsWith('.test.mjs'))continue;
  const source=await readFile(new URL(file,root),'utf8');
  for(const match of source.matchAll(/from\s+['"](\.\/texture-streaming\.mjs[^'"]*)['"]/g))resolved.add(imports[match[1]]??match[1]);
 }
 assert.equal(resolved.size,1,`Split streaming managers: ${[...resolved].join(', ')}`);
});

test('browser import map has no shadowed duplicate module mappings',async()=>{
 const html=await readFile(new URL('index.html',import.meta.url),'utf8');
 const raw=html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1];
 const keys=[...raw.matchAll(/"([^"\\]+)"\s*:/g)].map(match=>match[1]);
 assert.equal(new Set(keys).size,keys.length,'Duplicate import-map keys silently discard earlier cache versions');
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
