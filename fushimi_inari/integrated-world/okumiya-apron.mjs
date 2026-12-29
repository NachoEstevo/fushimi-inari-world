import {pathFrame} from './path-frame.mjs?v=10';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';

// iqK2tg-TxbY 05:59–06:04. At the foot of the stairs the grey aggregate
// runs up to a narrow stone course. Keep the mapped central paving, tie
// each new edge to its actual mitre and meet the entire first riser.
export function okumiyaApron(network){
  const {okumiyaFlight:flight}=network.stats??{};
  const lane=network.segments.filter(s=>s.id==='way/1133055119');
  if(!flight||lane.length!==3||!lane[2].endNormal)return null;
  const {span}=flight;
  const gravel=[],stone=[],returns=[],wings={},northEdge=[];
  function face(out,a,b,c,d,side){
    out.push(...a,...(side>0?[...c,...b,...a,...d,...c]:[...b,...c,...a,...c,...d]));
  }
  for(const side of [-1,1]){
    let last;
    for(const s of lane.slice(1)){
      s.flushApron=true;
      const {startNormal:na,endNormal:nb}=pathFrame(lane,lane.indexOf(s));
      const at=(p,h,n,u)=>{
        const w=side*(s.width/2+(span/2-s.width/2)*u);
        const x=p[0]+w*n[0],z=p[2]+w*n[1];
        const run=lane[2].b[0]-lane[1].a[0];
        const slope=side===-1?-.327:.122;
        // The northern corner meets the low steps at the continuation
        // torii. Keep it low until the last pale course of paving.
        const fade=(lane[2].b[0]-p[0])/run;
        const drop=side<0&&p===lane[1].b?-.348*Math.pow(u,1.22):slope*u*fade;
        return [x,h+drop,z];
      };
      const row=(p,h,n)=>[0,.5,1].map(u=>at(p,h,n,u));
      const l=last??row(s.a,s.ya,na),r=row(s.b,s.yb,nb);
      last=r;
      if(s===lane[1]){
        wings[side]=[l[0],l[2]];
        if(side<0)northEdge.push(l[2],r[2]);
      }
      for(let i=0;i<2;i++)face(s===lane[2]?stone:gravel,l[i],r[i],r[i+1],l[i+1],side);
      const low=p=>[p[0],p[1]-.82,p[2]];
      face(returns,l[2],r[2],low(r[2]),low(l[2]),side);
      if(s===lane[1])for(let i=0;i<2;i++)face(returns,l[i],l[i+1],low(l[i+1]),low(l[i]),side);
    }
  }
  const surface=makeShoulderTriangleHeight([...gravel,...stone]);
  const gravelFloor=makeShoulderTriangleHeight(gravel);
  const loose={...lane[1],kind:'gravel'};
  const {height,sample,terrainHeight}=network;
  const at=(x,z)=>x>98&&x<103&&z> -26&&z< -9?surface(x,z):null;
  network.height=(x,z)=>at(x,z)??height(x,z);
  network.sample=(x,z)=>{
    const h=at(x,z);
    return h===null?sample(x,z):{height:h,segment:gravelFloor(x,z)===null?lane.at(-1):loose,distance:Math.abs(z+17.6)};
  };
  network.terrainHeight=(x,z)=>{
    const h=at(x,z);
    return h===null?terrainHeight(x,z):h-.071;
  };
  return {gravel,stone,returns,surface,wings,northEdge};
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
