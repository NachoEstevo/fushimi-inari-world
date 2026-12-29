import * as THREE from 'three';

// One byte per square metre of the built-up strip west of Inariyama.
// 0 keeps earth, 128 covers it with stone, higher values darken the
// stone at the foot of a wall. No floor or collision data comes from here.
export const apronGrid=Object.freeze({x:-700,z:-1550,width:1024,depth:2460});

export async function loadKyotoAprons(){
 if(typeof DecompressionStream==='undefined')return null;
 try{
  const reply=await fetch(new URL('./kyoto-aprons-v1.gz',import.meta.url));
  if(!reply.ok)return null;
  let bytes=new Uint8Array(await reply.arrayBuffer());
  if(bytes[0]===31&&bytes[1]===139){
   const stream=new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'));
   bytes=new Uint8Array(await new Response(stream).arrayBuffer());
  }
  const {width,depth}=apronGrid;
  if(bytes.length!==width*depth)return null;
  const apron=new THREE.DataTexture(bytes,width,depth,THREE.RedFormat);
  apron.name='Kyoto · lane paving and wall contact';
  apron.minFilter=apron.magFilter=THREE.LinearFilter;
  apron.needsUpdate=true;
  return apron;
 }catch{return null;}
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
