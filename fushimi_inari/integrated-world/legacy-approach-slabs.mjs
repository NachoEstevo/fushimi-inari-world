const near=(a,b)=>Math.abs(a-b)<1e-6;
export function isLegacyApproachSlab(mesh){
 const p=mesh.geometry?.parameters,q=mesh.position;if(!mesh.isMesh||!p||!q)return false;
 const match=(w,h,d,z)=>near(p.width,w)&&near(p.height,h)&&near(p.depth,d)&&near(q.z,z);
 return match(36,.36,30,37.5)||match(9.2,.06,28.5,36.8)||match(44,.05,5.2,49.5)||match(.42,.06,3.6,49.5);
}
// Only the existing entrance parent containing all three exact obsolete floor
// signatures is eligible. Paths/terrain now own those outdoor surfaces.
export function clearLegacyApproachSlabs(root){
 const parents=[];root.traverse(o=>{if(!o.isGroup)return;const slabs=o.children.filter(isLegacyApproachSlab);if(slabs.some(m=>m.geometry.parameters.width===36)&&slabs.some(m=>m.geometry.parameters.width===9.2)&&slabs.some(m=>m.geometry.parameters.width===44))parents.push(o);});
 if(parents.length!==1)return {removed:0,reason:'unique original entrance floor group not found'};
 const matches=parents[0].children.filter(isLegacyApproachSlab);
 const stripes=matches.filter(m=>m.geometry.parameters.width===.42);
 if(stripes.length!==9||matches.length!==12)return {removed:0,reason:'original entrance floor component count changed'};
 for(const mesh of matches){mesh.removeFromParent();mesh.geometry.dispose();}
 return {removed:matches.length,slabs:3,stripes:9};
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
