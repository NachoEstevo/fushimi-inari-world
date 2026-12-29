import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {sharePrecinctImageSources} from './shared-precinct-images.mjs';
export async function decodeGLBTransport(bytes){
 // Some hosts may advertise gzip and let the browser decode it already.
 if(new DataView(bytes).getUint32(0,true)===0x46546c67)return bytes;
 return new Response(new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
// Lossless transport compression: refinement and collisions receive the exact
// original geometry. Embedded PNGs are shared as byte-identical external files.
export async function loadCompressedGLB(url,{timing=()=>{},yieldWork=()=>new Promise(resolve=>setTimeout(resolve,0))}={}){
 let start=performance.now();
 // A cache-busting query stays a query: the suffix belongs to the path.
 const response=await fetch(url.replace(/(\?|$)/,'.gz$1'));if(!response.ok)throw new Error(`${url}: HTTP ${response.status}`);
 const transport=await response.arrayBuffer();timing('fetch',performance.now()-start);
 start=performance.now();const bytes=await decodeGLBTransport(transport);timing('decode',performance.now()-start);
 await yieldWork();start=performance.now();
 const gltf=await new GLTFLoader().register(sharePrecinctImageSources).parseAsync(bytes,new URL('.',new URL(url,location.href)).href);
 timing('parse',performance.now()-start);return gltf;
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
