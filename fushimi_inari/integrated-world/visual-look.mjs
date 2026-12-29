export function normalizeVisualLook(value){
 if(value==='dreamcore')return 'soft-light';
 return value==='sakura'||value==='soft-light'||value==='aozora'?value:'natural';
}

// Keep one post graph; look changes only update its existing bloom uniforms.
export const LOOK_BLOOM=Object.freeze({
 natural:Object.freeze({strength:.12,radius:.35,threshold:1.2}),
 sakura:Object.freeze({strength:.30,radius:.5,threshold:1.05}),
 'soft-light':Object.freeze({strength:.36,radius:.68,threshold:1.05}),
 aozora:Object.freeze({strength:.20,radius:.42,threshold:1.15})
});

// Linear-light grading shares the existing output pass and stable uniforms.
export const LOOK_GRADE=Object.freeze({
 natural:Object.freeze({saturation:1,tint:Object.freeze([1,1,1])}),
 sakura:Object.freeze({saturation:1.06,tint:Object.freeze([1.015,1,1.02])}),
 'soft-light':Object.freeze({saturation:1,tint:Object.freeze([1,1,1])}),
 aozora:Object.freeze({saturation:1.10,tint:Object.freeze([.985,1.01,1.035])})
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
