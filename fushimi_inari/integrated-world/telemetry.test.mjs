import test from 'node:test';
import assert from 'node:assert/strict';
import {AUDIT_PARAMS,auditRequested,createTelemetry,telemetry} from './telemetry.mjs';

test('only explicit audit parameters enable diagnostics',()=>{
  assert.equal(auditRequested(''),false);
  assert.equal(auditRequested('?intro=0&backend=webgl&leafLight=0'),false);
  for(const name of AUDIT_PARAMS)assert.equal(auditRequested(`?${name}=1`),true,name);
  assert.equal(auditRequested('?audit'),true,'a bare audit flag still counts');
  assert.equal(auditRequested('?audit=0&gpuAudit=0'),false,'an explicit zero keeps the visit ordinary');
  assert.equal(telemetry.enabled,false,'Node and ordinary visits have no audit location');
});

test('ordinary visits never serialize or write diagnostics',()=>{
  const dataset={},calls=[],value={toJSON(){calls.push('serialized');return {};}};
  const quiet=createTelemetry({enabled:false,target:()=>{calls.push('target');return dataset;}});
  quiet.report('inventory',value);quiet.text('drawCalls',12);
  assert.deepEqual(dataset,{});assert.deepEqual(calls,[]);
});

test('audit visits keep the existing attribute encodings',()=>{
  const dataset={},audit=createTelemetry({enabled:true,target:()=>dataset});
  audit.report('inventory',{anchors:3});audit.text('drawCalls',12);audit.text('ready',false);
  assert.deepEqual(dataset,{inventory:'{"anchors":3}',drawCalls:'12',ready:'false'});
  assert.doesNotThrow(()=>createTelemetry({enabled:true,target:()=>undefined}).report('missing',{}));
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
