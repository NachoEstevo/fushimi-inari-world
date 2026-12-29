import {ClampToEdgeWrapping,Uint8BufferAttribute} from 'three';
import {fineGranite} from './surface-materials.mjs';

// Long wet runs break up repeated courses without a second texture. Keep
// this continuous across triangles, UV seams, curb faces and spatial cells.
export function stainMountainSteps(geometry){
  const p=geometry.attributes.position,tint=new Uint8BufferAttribute(p.count*3,3,true);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const bed=Math.sin(1.48*x+.64*z+1.75*y);
    const damp=.5+.5*Math.cos(.81*x-1.43*z-.41*y+bed);
    const moss=damp*damp*(.5+.5*bed);
    const light=.96+.034*Math.sin(18.96*y)-damp*.17;
    tint.setXYZ(i,light-.103*moss,light+.043*moss,light-.24*moss);
  }
  geometry.setAttribute('color',tint);
}

// Mineral chips, capillary stains and the narrow dark joint at the back of
// each step all use the existing 512 × 256 tile and its bump sampler.
export function mountainPathMaterials(legacy){
  const retaining=legacy.materials.stoneMat.clone();
  retaining.roughness=.98;
  retaining.normalScale?.set(.65,.65);
  const tread=fineGranite(),canvas=tread.map.image,ctx=canvas.getContext('2d');
  const w=canvas.width;
  function band(y,height,stops){
    const gradient=ctx.createLinearGradient(0,y,0,y+height);
    for(const [at,color] of stops)gradient.addColorStop(at,color);
    ctx.fillStyle=gradient;ctx.fillRect(0,y,w,height);
  }
  band(0,154,[
    [0,'rgba(216,207,174,.13)'],[.045,'rgba(236,231,205,.44)'],[.12,'rgba(216,211,181,.08)'],
    [.38,'rgba(132,122,89,.03)'],[.72,'rgba(102,91,60,.08)'],[.94,'rgba(58,55,38,.25)'],[1,'rgba(24,23,17,.75)']
  ]);
  band(154,22,[[0,'rgba(63,63,40,.35)'],[.29,'rgba(203,192,148,.18)'],[.7,'rgba(82,81,55,.27)'],[1,'rgba(30,36,15,.8)']]);
  band(176,80,[
    [0,'rgba(217,202,163,.12)'],[.09,'rgba(91,81,59,.27)'],[.38,'rgba(53,47,36,.32)'],
    [.72,'rgba(60,52,38,.47)'],[.88,'rgba(44,42,29,.68)'],[.94,'rgba(23,24,15,.9)'],[1,'rgba(34,31,18,.9)']
  ]);
  let seed=4371;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  // Rain collects in narrow, interrupted streaks below the lip. Fade
  // each toward the drier top and keep the leading edge free of dark runs.
  for(let i=0;i<92;i++){
    const width=1+Math.floor(random()**2*16),x=Math.floor(random()*(w-width));
    const height=19+random()**2*51;
    const stain=ctx.createLinearGradient(0,248-height,0,248);
    stain.addColorStop(0,'rgba(43,37,26,0)');
    stain.addColorStop(1,i%5?'rgba(57,54,35,.23)':'rgba(202,195,173,.19)');
    ctx.fillStyle=stain;ctx.fillRect(x,248-height,width,height);
  }
  // The coping is exposed to the forest floor. Keep most moss in its
  // outer groove and leave clean, lightly polished centres on the treads.
  for(let i=0;i<1250;i++){
    const x=Math.floor(random()*(w-8)),patch=Math.sin(x/27)+.62*Math.sin(x/6)+.28*Math.sin(x/2);
    const row=i%4;
    const y=row===0?Math.floor(random()*13):row===1?Math.floor(148-random()**2*(5+4*(1+patch))):
      row===2?Math.floor(171-random()*11):Math.floor(247-random()**2*(13+6*patch));
    ctx.fillStyle=row===2?'rgba(54,67,24,.28)':i%3?'rgba(36,33,24,.17)':'rgba(201,189,149,.18)';
    ctx.fillRect(x,y,1+Math.floor(random()*7),1+Math.floor(random()*3));
  }
  tread.vertexColors=true;
  tread.map.wrapT=ClampToEdgeWrapping;tread.map.needsUpdate=true;
  tread.bumpMap=tread.map;tread.bumpScale=.003;tread.roughness=.97;
  return {mountainTread:tread,mountainRetaining:retaining};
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
