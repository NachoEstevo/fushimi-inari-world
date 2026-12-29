// Snapshot supplied owners during setup, never during frame updates. Keep each
// batch separate. Admission snapshots do not authorize static render culling.
export function collectInstancePrewarmEntries(roots){
 const entries=[],seen=new Set();
 for(const root of roots)root.traverse(object=>{
  if(seen.has(object)||!object.isInstancedMesh||object.userData.shadowOnly)return;
  seen.add(object);if(!object.boundingSphere)object.computeBoundingSphere();
  const bounds=object.boundingSphere?.clone().applyMatrix4(object.matrixWorld);
  if(bounds&&Number.isFinite(bounds.radius)&&bounds.radius>=0&&bounds.center.toArray().every(Number.isFinite))entries.push({object,bounds});
 });
 return entries;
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
