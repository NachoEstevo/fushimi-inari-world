import {clipMitsuTerrain} from './mitsu-frontage-aprons.mjs';
import {pathFootprint} from './path-frame.mjs';

// Both street footways already own their centre strips. Cut them and the
// oblique road out of the forecourts rather than paving over sloped joins.
function forecourt(floor,road,segments,ids,rect,foxes=[]){
 const [left,right,back,front]=rect,cuts=[],edges=[];
 for(let i=0;i<segments.length;i++){
  const s=segments[i];if(!ids.includes(s.id)||s.a[2]<back-4||s.a[2]>front+4)continue;
  const ring=pathFootprint(segments,i);cuts.push(ring);
  edges.push([ring[0],ring[1],s.ya,s.yb],[ring[3],ring[2],s.ya,s.yb]);
 }
 if(!edges.length)return;
 const xz=p=>[p[0],p[2]];
 for(let i=1;i<road.seams.length;i++){
  const a=road.seams[i-1],b=road.seams[i];
  cuts.push([a.south,b.south,b.north,a.north].map(xz));
  edges.push([xz(a.north),xz(b.north),a.north[1],b.north[1]]);
 }
 // An 18 cm blend radius rounds off conflicting grades where the two
 // independently surveyed approaches meet a street corner.
 function height(x,z){
  let y=0,total=0;
  for(const [a,b,y0,y1]of edges){
   const dx=b[0]-a[0],dz=b[1]-a[1];
   const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
   const w=1/(.0324+(x-a[0]-t*dx)**2+(z-a[1]-t*dz)**2);
   total+=w;y+=w*(y0+(y1-y0)*t);
  }
  return y/total;
 }
 // Cut both ceramic foxes into the paving grid. A flat decal crosses
 // several distinct grades here and would disappear into the pavement.
 const size=1.14;
 const joints=(a,b,k)=>{
  const lines=[a,b,...foxes.flatMap(p=>[p[k]-size/2,p[k]+size/2])];
  for(let i=a+size;i<b-.08;i+=size)if(lines.every(x=>Math.abs(x-i)>.08))lines.push(i);
  return lines.sort((a,b)=>a-b);
 };
 const X=joints(left,right,0),Z=joints(back,front,1);
 for(let i=1;i<X.length;i++)for(let j=1;j<Z.length;j++){
  const x=X[i-1],z=Z[j-1],u=X[i],v=Z[j];
  const grid=[x,0,z,u,0,v,u,0,z,x,0,z,x,0,v,u,0,v];
  const p=clipMitsuTerrain(grid,cuts);
  const fox=foxes.find(([a,b])=>Math.abs(x+u-2*a)<size&&Math.abs(z+v-2*b)<size);
  const tint=fox?'#f8f1e9':z<back+.5?'#aba79f':'#c4c1b9';
  const tile=fox?{x:fox[0]-size/2,z:fox[1]+size/2,size,depth:-size}:{x,z,size};
  for(let i=0;i<p.length;i+=9){
   const points=[i,i+3,i+6].map(j=>[p[j],height(p[j],p[j+2]),p[j+2]]);
   floor.tri(...points,tint,fox?'fox':'pavers',tile);
  }
 }
 return height;
}

export function porchPaving(out,floor,road,surfaces){
 forecourt(floor,road,surfaces.segments,['way/952687114'],[-323.34,-318.92,-139.101,-134.28]);
 const h=forecourt(floor,road,surfaces.segments,['way/952687115','way/118027062'],[-309.25,-299.84,-132.204,-125.29],
  [[-302.006,-131.356],[-305.984,-130.519]]);
 if(!h)return;
 // Raised bars on the turn of the tactile strip.
 function inlay(x,z,w,d,ink){
  const at=(i,j)=>[x+i*w/2,h(x+i*w/2,z+j*d/2)+.008,z+j*d/2];
  out.quad(at(-1,1),at(1,1),at(1,-1),at(-1,-1),ink,'paper',1,1);
 }
 for(let k=0;k<4;k++)inlay(-302.865+k*.066,-130.998,.054,2.344,'#d6aa39');
 for(let k=0;k<4;k++)inlay(-302.313,-129.899+k*.066,.836,.055,'#d6aa39');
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
