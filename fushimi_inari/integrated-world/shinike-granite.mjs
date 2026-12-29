import * as THREE from 'three';

// A single small tile for the shore. Lamination runs across each rock,
// independent of its tilt. The reeds sample one neutral texel of the tile.
export function shoreGranite(){
 const n=128,data=new Uint8Array(n*n*4);
 let seed=18158;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const field=Float32Array.from({length:n*n},rand);
 function noise(x,y,step){
  const a=Math.floor(x/step),b=Math.floor(y/step),mask=n/step-1;
  const read=(i,j)=>field[(j&mask)*n+(i&mask)];
  const t=x/step-a,v=y/step-b;
  return (read(a,b)*(1-t)+read(a+1,b)*t)*(1-v)+(read(a,b+1)*(1-t)+read(a+1,b+1)*t)*v;
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,grain=field[i],patch=noise(x,y,16),flake=noise(x,y,4);
  const seam=Math.abs(noise(x,y,32)-.41+.07*flake);
  const lichen=THREE.MathUtils.smoothstep(patch+.26*grain+.33*flake,.93,1.12);
  const tone=90+64*flake+69*grain+36*patch+(grain>.965?63:grain<.09?-53:0)+(seam<.019?34:0);
  data[i*4]=Math.min(255,tone*(1-.18*lichen));
  data[i*4+1]=Math.min(255,tone*(1+.04*lichen));
  data[i*4+2]=Math.min(255,tone*(1-.57*lichen));
  data[i*4+3]=255;
 }
 data.fill(255,0,4);
 const map=new THREE.DataTexture(data,n,n);
 map.name='Shin-ike · wet granite and crustose lichen';
 map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.needsUpdate=true;
 return map;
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
