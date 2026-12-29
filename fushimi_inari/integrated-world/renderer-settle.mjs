// Drain submitted work at explicit preparation/resize boundaries only. This
// throttles outstanding GPU work; it does not replace resource/pipeline readiness.
// Never use the renderer.waitForGPU() compatibility stub left by newer Three.
export async function settleRenderer(renderer){
 if(renderer?.hasInitialized?.()===false)throw new Error('Initialize the renderer before settling submitted work');
 const backend=renderer?.backend,queue=backend?.device?.queue;
 if(backend?.isWebGPUBackend===true&&typeof queue?.onSubmittedWorkDone==='function'){
  await queue.onSubmittedWorkDone();return true;
 }
 // r180's WebGL backend supplies a real client fence. Newer runtimes omit it.
 if(backend?.isWebGLBackend===true&&typeof backend.waitForGPU==='function'){
  await backend.waitForGPU();return true;
 }
 return false;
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
