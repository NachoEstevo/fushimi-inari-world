import {REVISION} from 'three';
// Three r180 caches a pipeline before createRenderPipelineAsync resolves.
// Guard its WebGPU draw boundary so unrelated ready objects can still render.
// r186 performs this readiness check natively; leave its draw path untouched.
export function installPendingPipelineGuard(backend,{revision=REVISION}={}){
 if(String(revision)!=='180'||!backend?.isWebGPUBackend||typeof backend.get!=='function'||typeof backend.draw!=='function')return {get stats(){return {skipped:0,lastObjectName:''};},dispose(){}};
 const original=backend.draw,owned=Object.hasOwn(backend,'draw');
 let skipped=0,lastObjectName='';
 function draw(renderObject,info){
  if(renderObject.pipeline&&!backend.get(renderObject.pipeline).pipeline){skipped++;lastObjectName=renderObject.object?.name||renderObject.object?.type||'';return;}
  return original.apply(this,arguments);
 }
 backend.draw=draw;
 return {get stats(){return {skipped,lastObjectName};},dispose(){if(backend.draw===draw){if(owned)backend.draw=original;else delete backend.draw;}}};
}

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
