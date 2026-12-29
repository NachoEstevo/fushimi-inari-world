import {shopJoinery} from './trail-shop-joinery.mjs';

function planter({P,quad,board},u,v,y){
 // Small clay planter. Folded opaque leaves over a dark bed of soil.
 board('terracotta',u-.139,u+.139,y+.178,v-.118,v+.118,.178);
 board('coping',u-.149,u+.149,y+.215,v-.129,v+.129,.038);
 board('shade',u-.119,u+.119,y+.218,v-.099,v+.099,.012);
 for(let i=0;i<11;i++){
  const a=i*2.4,dx=Math.cos(a),dz=Math.sin(a),len=.091+.107*(i%4)/3,h=.378+.113*Math.sin(i*1.05);
  const leaf=(d,s,t)=>P(u+d*dx-s*dz,y+t,v+d*dz+s*dx);
  quad(i%3?'pine':'leaf',leaf(0,0,.216),leaf(len*.51,.054,h),leaf(len,0,h-.035),leaf(len*.51,-.054,h));
 }
}

function terrace(joinery,width,foot){
 const {P,quad,end,board}=joinery;
 // The 2 m mapped lane diverges from the shop by 1.65 m. Keep the
 // raised planter line on the private side of the 13 cm public curb.
 const edge=u=>-.048-.169*u;
 const outer=u=>P(u,foot(u)-.144,edge(u)-.172);
 const lip=u=>P(u,foot(u)-.144,edge(u));
 const stone=(u,d=0,h=.127)=>P(u,foot(u)+h,edge(u)+d);
 for(let i=0;i<16;i++){
  const a=width*i/16,b=width*(i+1)/16;
  quad('shade',outer(a),outer(b),lip(b),lip(a));
  quad(i%3?'stone':'grey',stone(a,0,-2.35),stone(b,0,-2.35),stone(b),stone(a));
  quad('granite',stone(a),stone(b),stone(b,.071),stone(a,.071));
  quad('stone',stone(a,.071),stone(b,.071),stone(b,.071,.046),stone(a,.071,.046));
  quad('grey',stone(a,.071,.046),stone(b,.071,.046),P(b,foot(b)+.046,.281),P(a,foot(a)+.046,.281));
  if([4,9,11,12,14].includes(i)){
   const x=(a+b)/2,v=edge(a)*.51,h=foot(x)+.168;
   board('granite',x-.209,x+.209,h,v-.164,v+.164,.219);
   planter(joinery,x,v,h);
  }
 }
 for(const u of [0,width])end('stone',u,foot(u)-2.35,foot(u)+.048,edge(u),.281);
}

function shopPapers({P,quad,board,face,end},w,foot){
 // The small paired menu signs have different orientations. Only the
 // text legible in the downhill photograph is transcribed.
 const x=w*3.53,y=foot(x)+1.342;
 board('weathered',x-.231,x+.231,y+.289,-.021,.036,.578);
 face('shop-print',x-.197,x+.197,y-.237,y+.237,-.026,'otabe');
 const a=w*5.33,h=foot(a)+1.539;
 end('vermilion',a,h-.373,h+.373,-.568,.069);
 board('cedar',a-.023,a+.023,h+.408,-.582,.117,.039);
 for(const [u,v,z]of [[a-.005,.004,-.503],[a+.005,-.503,.004]]){
  quad('shop-print',P(u,h-.279,v),P(u,h-.279,z),P(u,h+.286,z),P(u,h+.286,v),'soba');
 }
 // Paper notices against the lower sliding windows. The printed
 // lines and blocks are schematic, with no invented names or prices.
 for(let i=5;i<=7;i++){
  const u=(i+(i===6?.741:.262))*w,b=foot(i*w)+(i===7?.664:.779);
  face('joinery',u-.246,u+.245,b-.021,b+.698,.157);
  face('paper',u-.226,u+.225,b,b+.677,.153);
  face(i===5?'vermilion':'sky',u-.186,u+.187,b+.489,b+.626,.148);
  if(i===6){
   face('glazing',u-.164,u+.16,b+.068,b+.453,.147);
   for(let k=0;k<4;k++){
    const x=u-.12+k*.051,h=b+.121+k*.054;
    face('terracotta',x,x+.123,h,h+.026,.126);
    face('paper',x+.012,x+.047,h-.012,h+.045,.124);
   }
   continue;
  }
  for(let row=0;row<5;row++){
   const yy=b+.215+.052*row;
   face('bronze',u-.168,u+.049+.04*((i+row)%4),yy,yy+.015,.148);
  }
  face(i%2?'leaf':'terracotta',u-.168,u+.168,b+.06,b+.16,.148);
 }
}

// The downhill view shows the numbered lantern, drop blinds and small
// planters. The uphill walk shows closed screens below a second roofline.
// The path gains 3 m in 9 m here. Step the sash and secondary eaves, keeping
// one continuous pitched roof and a lower storey against the valley wall.
export function appendKyoya({building,front,at,floor,grade,width,depth,spec,append}){
 const declared=Number.parseFloat(building.tags.height),levels=Number.parseFloat(building.tags['building:levels']);
 const base=Math.min(floor,...grade)-.18,span=width/2,ridge=depth/2;
 const slope=Math.min(.364,Math.abs(grade[front.edge]-grade[(front.edge+1)%4])/width);
 const head=span*slope+spec.eave;
 const height=Number.isFinite(declared)?declared:Number.isFinite(levels)?3*levels:head+.94;
 if(!Number.isFinite(floor)||height<=head)return null;
 const joinery=shopJoinery(at,floor,append);
 const {P,quad,face,end,post,board}=joinery;
 const foot=u=>(span-u)*slope;
 const eaves=head-.07;
 const lower=base-floor;
 for(const sign of [-1,1]){
  const edge=sign===1?depth:0;
  quad('roof',P(0,eaves,edge),P(width,eaves,edge),P(width,height,ridge),P(0,height,ridge));
  face('cedar',0,width,eaves-.12,eaves,edge);
 }
 board('roof',0,width,height+.045,ridge-.115,ridge+.115,.105);
 face('timber',0,width,lower,eaves-.12,depth);
 for(const h of [-2.21,.06,2.46])face('joinery',0,width,h-.14,h,depth+.011);
 // Horizontal rails, shuttered upper gable and the stone foundation on
 // both exposed ends. All low fittings stay on the footprint side.
 for(const u of [0,width]){
  const inner=u===0?.07:width-.07;
  const plinth=foot(u)-.31;
  end('granite',inner,lower,plinth,0,depth);
  end('timber',inner,plinth,eaves,0,depth);
  for(const [v,y] of [[0,eaves],[depth,eaves],[ridge,height]])append('timber',P(inner,y,v),[v,y]);
  for(const v of [0,depth]){
   quad('roof',P(u,eaves-.1,v),P(u,height-.1,ridge),P(u,height,ridge),P(u,eaves,v));
  }
  const s=u===0?.041:width-.041;
  face('cedar',Math.min(inner,u),Math.max(inner,u),plinth,eaves,0);
  for(let i=0;i<=12;i++){
   const v=i*(depth-.104)/12;
   end('cedar',s,plinth,eaves-.09,v,v+.094);
  }
  for(const h of [plinth,plinth+2.34,eaves-.16])end('joinery',u,h,h+.123,0,depth);
  for(const v of [.91,3.82]){
   end('glazing',u,plinth+1.18,plinth+2.19,v,v+2.24);
   for(let i=0;i<=11;i++)end('cedar',u===0?-.022:width+.022,plinth+1.18,plinth+2.19,v+i*.2,v+i*.2+.04);
   for(const h of [plinth+1.16,plinth+2.22])end('joinery',u,h,h+.086,v-.066,v+2.306);
  }
 }
 face('granite',0,width,lower,foot(width)-.34,.31);
 for(const i of [0,1]){
  const a=i*span,b=a+span,lip=foot(a)+spec.eave-.13;
  quad('roof',P(a,lip,-.387),P(b,lip,-.387),P(b,lip+.158,.35),P(a,lip+.158,.35));
  face('cedar',a,b,lip-.127,lip,-.388);
  face('joinery',a,b,lip-.052,lip+.012,-.397);
  for(let j=0;j<=8;j++){
   const x=a+.076+(span-.232)*j/8;
   quad('cedar',P(x,lip-.133,-.361),P(x+.076,lip-.133,-.361),P(x+.076,lip+.028,.28),P(x,lip+.028,.28));
   quad('cedar',P(x,lip-.133,-.361),P(x,lip-.003,-.361),P(x,lip+.15,.28),P(x,lip+.028,.28));
  }
 }
 const n=8,w=width/n;
 for(let i=0;i<n;i++){
  const a=i*w,b=a+w,lo=foot(a),hi=foot(b),sill=lo+.334,top=lo+2.138;
  face('stone',a,b,foot(width)-.341,hi+.03,.25);
  face('cedar',a,b,hi,sill,.23);
  face('glazing',a,b,sill,top,.247);
  face('cedar',a,b,top,eaves-.105,.23);
  if(i>=5)for(const j of [0,1]){
   const x=a+j*w/2+.078;
   quad('vermilion',P(x,top+.021,.116),P(x+w/2-.046,top+.039,.083),P(x+w/2-.046,top+.431,.156),P(x,top+.431,.156));
  }
  post(a+.031,.081,hi-.147,eaves-.084,.087,.184);
  board('weathered',a+.076,b,sill,.022,.26,.064);
  face('joinery',a,b,top-.035,top+.083,.139);
  face('joinery',a,b,sill+.562,sill+.61,.204);
  face('cedar',a+w*.5,b-w*.46,sill,top,.2);
  if(i>4)continue;
  const bottom=sill+.16+(i%3===1?.34:0);
  face('brick',a+.085,b-.02,bottom,top,.042);
  for(let j=0;j<19;j++){
   const y=bottom+(top-bottom)*j/19;
   face('weathered',a+.085,b-.02,y,y+.011,.034);
  }
  for(const x of [a+.167,a+.65,b-.087])face('cedar',x,x+.014,bottom,top,.029);
  board('weathered',a+.067,b,bottom+.018,.012,.081,.053);
 }
 post(width-.1,.078,foot(width)-.09,eaves-.09,.083,.191);
 terrace(joinery,width,foot);
 shopPapers(joinery,w,foot);
 // Printed lantern on three faces directly under the drip line.
 const u=span-.699,v=-.19,y=foot(u)+2.052;
 for(const [x,a,b]of [[u,v+.253,v],[u+.25,v,v+.253]]){
  quad('shop-print',P(x,y,a),P(x,y,b),P(x,y+.531,b),P(x,y+.531,a),'kyoya');
 }
 face('shop-print',u,u+.25,y,y+.531,v,'kyoya');
 for(const h of [y,y+.562])board('cedar',u-.014,u+.264,h,v-.011,v+.269,.031);
 post(u+.11,v+.112,y+.562,head-.07,.028,.032);
 return {id:building.id,kind:front.kind,name:spec.name,ref:building.tags.ref,route:front.route,source:front.source,
  shrine:'node/3494102016',edge:front.edge,facadeWidth:width,frontFloor:floor,base,roof:floor+height+.045,height,windowFaces:n,
  dimensions:'Surveyed shop and mapped public edge. Roof pitch, tier spacing and valley elevation inferred.'};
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
