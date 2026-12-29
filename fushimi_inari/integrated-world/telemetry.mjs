// Inspection diagnostics on <body data-*> exist only under explicit audit URLs.
// Ordinary visits neither serialize nor write them; audit tools read the same keys.
export const AUDIT_PARAMS=Object.freeze(['audit','textureAudit','loadAudit','gpuAudit','pipelineAudit','shadowAudit','shaftAudit','frameAudit','debugCamera','showcase']);
export function auditRequested(search=''){
  const query=new URLSearchParams(search);
  return AUDIT_PARAMS.some(name=>query.has(name)&&query.get(name)!=='0');
}
export function createTelemetry({enabled=false,target=()=>globalThis.document?.body?.dataset}={}){
  const write=(key,text)=>{const dataset=enabled?target():null;if(dataset)dataset[key]=text;};
  return {
    enabled,
    // Values are serialized only while auditing. Guard costly report objects
    // with telemetry.enabled at the call site so ordinary visits skip them.
    report(key,value){if(enabled)write(key,JSON.stringify(value));},
    // Plain strings/numbers keep their existing unquoted attribute form.
    text(key,value){if(enabled)write(key,String(value));}
  };
}
export const telemetry=createTelemetry({enabled:auditRequested(globalThis.location?.search??'')});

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
