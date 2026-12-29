// June 2012 supplied Street View MvihcVb0f466FBJebqyECg shows a broad
// divided access, rather than the 2 m centreline-width placeholder in OSM.
// 4.8 m is a photographic estimate, not a survey. Source data stays intact.
const WIDE=new Set(['way/105449693','way/1133055112','way/1133055111','way/649175020']);
export function tamayamaAccessFeatures(features){
  return {...features,paths:features.paths.map(path=>WIDE.has(path.id)?{
    ...path,tags:{...path.tags,width:'4.8'},
  }:path)};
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
