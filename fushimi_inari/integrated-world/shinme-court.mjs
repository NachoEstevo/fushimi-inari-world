import {tamayamaLanding} from './tamayama-landing.mjs';
import {tamayamaGateSteps} from './tamayama-gate-steps.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
import {pathFrame,pavedEdge} from './path-frame.mjs?v=10';
import {southShinmeshaLayout} from './tamayama-south-shinmesha.mjs';

// The open gravel on the west of the turn, the two low paving courses
// and the lamp rail are estimates from the southern pavilion photograph
// https://plaza.rakuten.co.jp/asobikokoro2/diary/201610090000/
// The paving joins the actual split triangles of the three-way junction.
// No extra walking rights over the steep bank beyond the railing.
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function shinmeCourt(network,apron,features){
  if(!apron)return null;
  const plan=southShinmeshaLayout(features);
  const south=network.segments.filter(s=>s.id==='way/1385037576').slice(0,6);
  const north=network.segments.filter(s=>s.id==='way/1133055118');
  const across=network.segments.find(s=>s.id==='way/1133055119');
  if(!plan||!across||Math.hypot(plan.center[0]-94.577,plan.center[1]+6.451)>.02||
    north.length!==4||south.length!==6||!south[0].accessJunctionTriangles||
    [...south,...north].some(s=>s.stair||s.width!==2))return null;
  const approach=network.segments.filter(s=>s.id==='way/297888105');
  const tread=approach.at(-1);
  if(approach.length!==4||!approach.every(s=>s.stair&&s.width===2)||!tread.endNormal||tread.width!==2||Math.abs(tread.ya-north[0].ya)>.001)return null;
  const notches=pathFrame(approach,approach.length-1).startNormal;
  const corner=sign=>[tread.a[0]+sign*notches[0],tread.ya,tread.a[2]+sign*notches[1]];
  const west=pavedEdge(south,1),left=[corner(-1),...pavedEdge(north,-1)],right=pavedEdge(south,-1);
  if([west,left,right].some(a=>a.length<3))return null;

  const gravel=[],stone=[],walls=[];
  const tri=(out,a,b,c)=>{
    const area=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]);
    if(Math.abs(area)>1e-8)out.push(...a,...(area>0?c:b),...(area>0?b:c));
  };
  function skirt(a,b,drop){
    const c=[b[0],b[1]-drop,b[2]],d=[a[0],a[1]-drop,a[2]];
    walls.push(...a,...b,...c,...a,...c,...d);
  }
  function strip(line,border){
    const outer=line.map(border);
    for(let i=1;i<line.length;i++){
      tri(gravel,line[i-1],line[i],outer[i]);
      tri(gravel,outer[i],outer[i-1],line[i-1]);
    }
    return outer;
  }

  // East side: a short infill each side of the stair apron. Leave the
  // mapped branch surfaces untouched, including the clipped mouth.
  for(const [line,sign] of [[left,-1],[right,1]]){
    const [inner,tip]=apron.wings[sign];
    const mouth=sign===1?line[0]:line.at(-1);
    const outer=strip(line,(p,i)=>sign<0&&!i?tip:mix(inner,tip,(p[2]-mouth[2])/(tip[2]-mouth[2])));
    const end=sign===1?0:line.length-1;
    const delta=Math.abs(outer[end][1]-mouth[1]);
    if(delta>.09)return null;
    if(sign===1)skirt(line.at(-1),outer.at(-1),.45);
    else skirt(line[0],outer[0],.45);
  }

  // Taper the gravel back to the existing descent. The outer line drops
  // a few centimetres across the width, away from the centre paving.
  network.tamayamaLanding=tamayamaLanding(network,approach,gravel,tri,skirt);
  const toe=tamayamaGateSteps(approach,tread,gravel,stone,walls,apron.northEdge,tri);
  const bend=west[0][2];
  const bank=[corner(1),...pavedEdge(north,1).slice(0,-1),...west];
  const side=strip(bank,([,y,z],i)=>{
    if(!i)return toe;
    const t=Math.min(1,Math.max(0,(z-bend)/3.56));
    return [93.337-2.739*t,y-.117+.019*t,z+.111];
  });
  for(let i=1;i<side.length;i++)skirt(side[i],side[i-1],1.27);
  skirt(side[0],bank[0],.107);
  skirt(west.at(-1),side.at(-1),1.32);

  const {center:[x,z],yaw,depth,width}=plan,c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(u,h,v)=>[x+c*u+s*v,h,z-s*u+c*v];
  const sill=-depth/2,level=south[4].yb+.079;
  const courses=[];
  function step(w,a,b,y){
    const corners=[at(-w/2,y,a),at(w/2,y,a),at(w/2,y,b),at(-w/2,y,b)];
    const [ul,ur,lr,ll]=corners;
    tri(stone,ul,ur,lr);
    tri(stone,ul,lr,ll);
    corners.forEach((p,i)=>skirt(p,corners[(i+1)%4],.51));
    courses.push({width:w,front:a,back:b,y});
  }
  step(width+.012,sill-1.36,sill,level);
  step(3.08,sill-1.81,sill-1.36,level-.078);
  // The lower slab occupies the same projected footprint as the stair.
  const top=makeShoulderTriangleHeight(stone),base=makeShoulderTriangleHeight(gravel);
  const surface=(x,z)=>x>90&&x<101&&z> -37&&z< -8?top(x,z)??base(x,z):null;
  const {height,sample,terrainHeight}=network;
  network.height=(x,z)=>surface(x,z)??height(x,z);
  const loose={...south[3],kind:'gravel'};
  network.sample=(x,z)=>{
    const h=surface(x,z);
    return h==null?sample(x,z):{height:h,segment:top(x,z)===null?loose:south[3],distance:Math.abs(98-x)};
  };
  network.terrainHeight=(x,z)=>{
    const y=terrainHeight(x,z);
    const h=surface(x,z);
    return h==null?y:Math.min(y,h-.096);
  };
  for(const s of [...south,...north,across,tread])s.flushApron=true;
  // Replace only the end of the old draped strip under this new turn.
  const start=approach[0].a;
  network.shinmeTurnCut=[[93.4,start[2]+.09],[101.08,start[2]-.09],[101.08,-16.5],[93.4,-16.5]];
  apron.stone.push(...stone);apron.gravel.push(...gravel);apron.returns.push(...walls);
  return {plan,at,level,courses,side,base,surface,apron:apron.surface};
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
