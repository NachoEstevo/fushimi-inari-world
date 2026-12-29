import * as THREE from 'three';
import {buildLegacy} from './legacy-builders.mjs';

export async function legacyFixture(bell){
  const {window,document}=globalThis;
  globalThis.window??={};
  globalThis.document={createElement:()=>({getContext:()=>new Proxy({},
    {get:(obj,k)=>obj[k]??(()=>({width:15,addColorStop(){}}))})})};
  try{
    return await buildLegacy({getMaxAnisotropy:()=>4},{loadTexture:()=>new THREE.Texture(),bell});
  }finally{globalThis.window=window;globalThis.document=document;}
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
