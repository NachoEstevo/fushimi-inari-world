import * as THREE from 'three';

// A periodic height gradient instead of a new trigonometric sum per pixel.
// Integer modes close the tile exactly. The strongest crests span the flow.
// B and A carry the long and short variations of the same height field.
let pattern;
export function waterRipples(){
 if(pattern)return pattern;
 const n=128,data=new Uint8ClampedArray(n*n*4);
 const heights=new Float32Array(n*n),k=2*Math.PI/n;
 const modes=[[1,3,1.24],[-3,2,.78],[4,7,.58],[-6,11,.44],[5,16,.34],[-3,21,.26],[11,23,.23],[-17,19,.19],[4,33,.13],[19,-26,.12]];
 for(let i=0;i<modes.length;i++){
  const [u,v,a]=modes[i];
  const row=Float32Array.from({length:n},(_,j)=>Math.sin(k*j+i*2.357)*a);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)heights[y*n+x]+=row[(x*u+y*v)&127];
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x;
  const dx=heights[y*n+((x+1)&127)]-heights[y*n+((x-1)&127)];
  const dz=heights[((y+1)&127)*n+x]-heights[((y-1)&127)*n+x];
  data[4*i]=128-105*dx;data[4*i+1]=128-85*dz;
  data[4*i+2]=128+42*heights[i];data[4*i+3]=128+36*(dx+dz);
 }
 const map=new THREE.DataTexture(new Uint8Array(data.buffer),n,n);
 map.name='Water · shared ripple gradient';
 map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.generateMipmaps=true;map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
 map.needsUpdate=true;
 pattern=map;
 return pattern;
}

// Integrate wall time instead of scaling the clock itself. Entering Zen,
// reduced motion and resuming after a hidden tab keep the last wave phase.
export function waterClock(time,previous){
 let phase=0;
 return (seconds,speed=1)=>{
  if(!Number.isFinite(speed)||speed<0)throw new RangeError('Water speed must be finite and nonnegative');
  if(!Number.isFinite(seconds)||seconds<0)throw new RangeError('Water time must be finite nonnegative elapsed seconds');
  const step=previous===undefined?seconds:Math.min(.1,Math.max(0,seconds-previous));
  phase+=step*speed;
  previous=seconds;
  time.value=phase;
 };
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
