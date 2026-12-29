import {sweep} from './mountain-landmarks-geometry.mjs';
import * as THREE from 'three';
import {kanaguFlower} from './precinct-details.mjs';
import {withoutPart} from './romon-export-detail.mjs';

// Sample the actual lower skin of this 36 x 28 copper export after the
// curved roof has been registered. In particular, the Karahafu is not an
// extrusion: its cusp rapidly flattens towards the ridge.
export function underside(copper){
  const g=copper.geometry,p=g.attributes.position;
  const rows=Array.from({length:13},()=>new Float64Array(36).fill(Infinity));
  for(const k of g.index.array){
    const j=(p.getX(k)+6.9)*35/13.8,i=(-p.getZ(k)-22)*27/8.4;
    if(i<-.001||i>12.001||Math.abs(i-Math.round(i))>.001||Math.abs(j-Math.round(j))>.001)continue;
    const row=rows[Math.round(i)],id=Math.round(j);
    row[id]=Math.min(row[id],p.getY(k));
  }
  if(rows.some(row=>!row.every(Number.isFinite)))return null;
  return (x,d)=>{
    const u=Math.max(0,Math.min(35,(x+6.9)*35/13.8)),i=Math.min(34,Math.floor(u));
    const v=Math.max(0,Math.min(12,d*27/8.4)),j=Math.min(11,Math.floor(v));
    const at=row=>row[i]+(u-i)*(row[i+1]-row[i]);
    const a=at(rows[j]);
    return a+(v-j)*(at(rows[j+1])-a);
  };
}

export function* fitPrayerEaves(copper,red,gold,parts,m){
  const under=underside(copper);
  if(!under)return null;
  // One horizontal gutter, 25 straight rafter bodies and all 33 independent
  // front tips. The former cut through the high central arch like a shelf.
  const cuts=[
    withoutPart(copper,(_,y,z)=>z> -22.13&&z< -21.999&&y>7.64&&y<7.74,108),
    withoutPart(red,(x,y,z)=>x<4.991&&y>7.56&&z> -23.954&&z< -21.979&&Math.abs(x/.4125-Math.round(x/.4125))<.098,2700),
    withoutPart(gold,(_,y,z)=>z> -22.032&&z< -21.948&&y>7.55&&y<9.8,3564)
  ];
  if(!cuts.every(Boolean))return null;
  for(const cut of cuts)cut();
  const {vermilionMat:shu,plasterMat:pale,goldMat:gilt,blackNemakiMat:dark}=m;
  function face(material,x0,x1,d,back,low,high,n){
    sweep(parts,material,n,t=>{
      const x=x0+(x1-x0)*t;
      const y=under(x,d);
      return [[x,y+low,-22-d],[x,y+high,-22-d],[x,y+high,-22-back],[x,y+low,-22-back]];
    });
  }
  face(dark,-6.89,6.89,-.042,.054,-.083,.319,70);
  face(pale,-6.82,6.82,-.027,.068,-.218,-.076,70);
  face(shu,-6.79,6.79,-.044,.085,-.357,-.210,70);
  face(dark,-6.785,6.785,-.005,.075,-.384,-.348,70);
  yield 'naihaiden:karahafu';
  const edge=(x,d)=>under(x,d)-.286;
  // Broad red curved boards, with a narrower pale stripe and a pair of
  // gilded straps beneath the slopes of the arch. Butt joints stay closed.
  const step=.209;
  for(let row=0;row<11;row++){
    const d=row*step+.003;
    sweep(parts,shu,36,t=>{
      const x=(t-.5)*6.34,front=edge(x,d),back=edge(x,d+step+.001);
      return [[x,front,-22-d],[x,front+.353,-22-d],[x,back+.353,-22-d-step-.001],[x,back,-22-d-step-.001]];
    });
    face(pale,-3.162,3.162,d+.006,d+.048,-.316,-.252,36);
    for(const side of [-1,1])face(gilt,1.626*side,1.626*side+.143,d-.009,d+.061,-.323,-.231,2);
    if(row%3===0)yield 'naihaiden:roof-lining';
  }
  // Finish the two wings with splayed rafter tails. Each follows the
  // neighbouring roof sample, including the slight upward kick at the hips.
  for(const side of [-1,1]){
    for(let i=0;i<15;i++){
      const end=side*(3.214+i*.244),span=(end-side*3.1)*.32;
      sweep(parts,shu,6,t=>{
        const x=end-span*t,d=.062+3.26*t,y=under(x,d);
        return [[x+.046,y-.274,-22-d],[x+.046,y+.054,-22-d],[x-.046,y+.054,-22-d],[x-.046,y-.274,-22-d]];
      });
      parts.box(.127,.162,.082,end,under(end,.09)-.326,-22.103,gilt);
    }
    yield 'naihaiden:side-rafters';
  }
  // Pierced metalwork on the bargeboard. A low, lobed brass plate
  // receives one fluted rosette per station.
  for(const x of [-6.17,-2.57,0,2.57,6.17]){
    const mid=x===0,w=mid?.74:.435;
    const plate=[];
    for(let j=0;j<20;j++){
      function profile(k,sgn){
        const t=(k-10)/10,u=x+w*t;
        const scallop=(.147-.052*Math.cos(t*9))*(1-Math.abs(t)*.86);
        return [u,under(u,0)-.203+sgn*scallop,-21.934];
      }
      for(const [i,q]of [[j,-1],[j+1,-1],[j+1,1],[j,-1],[j+1,1],[j,1]])plate.push(...profile(i,q));
    }
    parts.sheet(plate,gilt);
    parts.put(kanaguFlower(x,under(x,0)-.198,-21.911,mid?.185:.157),gilt);
  }
  // Forward plaster plane closes the triangular space over the transom.
  const wall=[];
  for(let i=0;i<38;i++){
    function pt(k,up){
      const x=(k/38-.5)*6.238;
      return [x,up?edge(x,1.372)+.081:7.351,-23.388];
    }
    wall.push(...pt(i,0),...pt(i+1,0),...pt(i+1,1),...pt(i,0),...pt(i+1,1),...pt(i,1));
  }
  parts.sheet(wall,pale);
  return under;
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
