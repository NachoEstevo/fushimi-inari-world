import {pathFrame,pavedEdge} from './path-frame.mjs?v=10';

// The gravel behind the transverse paving in the view at
// 05:46 in iqK2tg-TxbY. Trace the real trimmed edges instead of projecting
// a flat rectangle above the west descent. The low stake rail remains clear.
export function tamayamaLanding(network,approach,gravel,tri,skirt){
  const lane=network.segments.filter(s=>s.id==='way/1133055117');
  if(lane.length!==4||lane[0].accessJunction!=='tamayamaPorch')return null;
  const east=pavedEdge(lane,-1),west=pavedEdge(lane,1);
  const lateral=(id,sign)=>pavedEdge(network.segments.filter(s=>s.id===id),sign,0);
  const above=lateral('way/1133053715',1).filter(p=>p[0]>east[0][0]&&p[0]<100.9);
  const below=lateral('way/649175020',-1).filter(p=>p[0]<west[0][0]&&p[0]>93.4);
  if(!above.length||below.length<2)return null;
  const start=approach[0],normal=pathFrame(approach,0).startNormal;
  const toe=start.ya-start.rise;
  const offset=(v,h)=>[start.a[0]+normal[0]*v,toe+h,start.a[2]+normal[1]*v];
  const ramp=offset(4.291,-.081),foot=offset(3.187,-.084),far=offset(-2.961,.123);
  const high=above.at(-1),end=[100.93,high[1],high[2]-.005];
  const wall=[end[0],high[1]-.033,-32.126];
  const low=[100.8,far[1]-.054,-31.437];
  const bank=[ramp[0],below[0][1]-.024,below[0][2]+.009];
  function fan(poly,center){
    poly.forEach((p,i)=>tri(gravel,p,poly[(i+1)%poly.length],center));
  }
  fan([...east,far,low,wall,end,...above.reverse()],[99.51,(toe+high[1])/2,-31.174]);
  fan([...west,foot,ramp,bank,...below],[94.91,(toe+below[1][1])/2-.065,-30.286]);
  for(const [a,b] of [[far,low],[low,wall],[wall,end],[bank,ramp]])skirt(b,a,.608);
  // One last pocket in front of the lantern, on the north edge of
  // the same porch. Share all split points of the diagonal approach.
  const footpath=network.segments.filter(s=>s.id==='way/1392894128');
  const diagonal=pavedEdge(footpath,-1).filter(p=>p[2]>=-36.28);
  const cuts=[];
  if(diagonal.length>1){
    const lip=lateral('way/1133053715',-1).filter(p=>p[0]>diagonal.at(-1)[0]&&p[0]<100.92);
    if(lip.length){
      const p=diagonal[0],q=diagonal.at(-1);
      const corner=[100.93,lip.at(-1)[1]+.019,lip.at(-1)[2]-.006];
      const far=[corner[0],corner[1]-.067,-35.94];
      fan([...diagonal,...lip,corner,far],[99.917,49.907,-35.458]);
      skirt(corner,far,.54);
      skirt(far,p,.54);
      cuts.push([p,q,corner,far].map(([x,,z])=>[x,z]));
    }
  }
  for(const s of network.segments){
    if(s.id==='way/1133055117'||s.id==='way/1133053715')s.flushApron=true;
    if(s.id==='way/649175020'&&s.b[0]>93.4)s.openSouthEdge=true;
  }
  return [...cuts,
    [[93.01,-31.385],[96.27,-31.427],[96.36,-28.96],[92.95,-28.96]],
    [[98.161,-32.86],[100.93,end[2]],[100.93,-31.82],[100.805,-31.4],[100.356,-29.16],[98.17,-29.16]]
  ];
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
