import {merchantDisplay} from './keihan-merchant-display.mjs';
import {matchesStreetSurvey} from './keihan-street-survey.mjs';
import {npcReturn} from './npc-parking-returns.mjs';
import {ribbon,serviceRun} from './keihan-merchant-crossing.mjs';

// First/opposite XZ, ring length, exposed edges and measured LoD1 body
// span. Only five east-side shells change owner. West-side buildings
// retain their footprint, foundation and existing collision boundaries.
const lots={
 'way/305214944':[-152.445,-56.751,-123.864,-44.283,8,[6,4]],
 'way/295577539':[-152.928,-106.31,-140.312,-99.186,4,[3,2],9.96],
 'way/295577540':[-139.318,-110.418,-154.452,-106.767,4,[2,1],10.62],
 'way/295577530':[-134.373,-114.269,-154.333,-110.741,4,[2],7.21],
 'way/295577532':[-134.948,-121.661,-154.205,-114.659,4,[2,3],7.08],
 'way/295577529':[-125.424,-141.955,-141.279,-126.748,10,[8,7,5,3],12.34],
 'way/305213532':[-160.208,-92.584,-187.438,-98.662,16,[15]],
 'way/305218189':[-189.318,-99.92,-161.677,-105.776,4,[2,3],9.79],
 'way/305218196':[-162.032,-111.743,-193.915,-111.653,6,[0]],
 'way/305218200':[-185.742,-122.251,-162.032,-111.743,8,[2,3],8.59],
 'way/305218194':[-178.398,-122.273,-172.204,-127.984,5,[3],7.14]
};

export function northHeight(building,points){
 const plan=lots[building.id];
 if(!plan?.[6]||building.tags?.height||!matchesStreetSurvey(points,plan))return null;
 return plan[6];
}

// Gori Lion 05:49–05:51, two dark machines on the west return of the
// Urasando entry. The existing vending service owns the cabinets.
export function hommachiMachines(root,surfaces){
 const parent=root.getObjectByName('Mapped Urasando merchant corridor');
 const b=parent?.userData.frontages?.find(f=>f.id==='way/296201563');
 if(!b||!matchesStreetSurvey(b.points,[-153.804,-98.551,-141.315,-89.712,4]))return null;
 const [x,,z]=b.points[3],[a,,c]=b.points[0],length=Math.hypot(c-z,a-x);
 const nx=(c-z)/length,nz=(x-a)/length,yaw=Math.atan2(nx,nz);
 // March 2026 at 05:32 shows a short plaster bay between the red box
 // and the corner column. Keep that return clear of the cabinets.
 const cx=x+nx*.548-nz*2.996,cz=z+nz*.548+nx*2.996;
 const y=surfaces.height?.(cx,cz)+.053;
 if(!Number.isFinite(y))return null;
 const d=merchantDisplay([cx,cz],[nx,nz],y);
 d.block(0,-.152,0,2.334,.304,.822,'#8d8e89','tile');
 d.block(1.323,.179,-.134,.274,.493,.262,'#a2352c','paper');
 d.block(1.323,.447,-.128,.292,.081,.292,'#882821');
 d.panel(1.323,.437,.022,.166,.052,'paper','#4f2923');
 const slots=[-.589,.589].map(u=>({
  id:u<0?'hommachi_north':'hommachi_south',
  position:[cx+nz*u,y,cz-nx*u],yaw,color:u<0?'#352f2c':'#3a3131',existingCollider:false
 }));
 return {geometry:d.finish(),slots};
}

const trim='#463934',silver='#9fa19e',glass='#b5c6cc',putty='#c6c2b7',grey='#716c6b';

function wall(d,w,h,tint,material='linen'){
 d.panel(0,h/2-.074,.071,w-.014,h+.103,material,tint);
 d.panel(0,.132,.082,w-.026,.574,'tile','#908981');
 d.block(0,h-.138,.109,w,.104,.254,grey,'board','rail');
}

// The clinic's glazed upper bay is taller than the neighbouring eave.
// A dark roller, deep jambs and a projecting valance describe the closed
// garage without moving the mapped wall into the public lane.
function clinic(d,w,h){
 wall(d,w,h,'#d6c5b4');
 d.panel(0,1.305,.098,w-.167,2.872,'shutter','#392f29');
 for(const x of [-3.371,-1.531,3.34]){
  for(let k=0;k<2;k++)d.block(x,.594+1.503*k,.357,.423,1.503,.659,'#d5b59e','brickField','post');
 }
 for(const x of [-2.342,.905])d.block(x,.046,.258,x<0?1.557:4.544,.128,.619,grey,'paving','rail');
 d.panel(-2.419,1.351,.116,1.277,2.341,'glass',glass);
 d.block(-2.326,1.09,.163,.039,.612,.093,silver,'paper','post');
 d.block(-2.612,1.632,.17,.372,.299,.081,'#deddda');
 for(const x of [-3.312,3.117]){
  d.block(x,1.223,.714,.311,.321,.147,'#665851');
  d.panel(x,1.269,.796,.219,.033,'paper','#2e261d');
 }
 d.block(0,2.927,.427,w+.036,.638,.795,'#504341','board');
 d.quad([-w/2,3.224,.822],[w/2,3.224,.822],[w/2,3.532,.091],[-w/2,3.532,.091],'#655651');
 d.panel(.096,2.938,.834,2.472,.486,'nakanoAwning');
 for(let i=0;i<4;i++)d.block(.914,2.387+.063*i,.177,4.354,.031,.078,silver,'board','rail');
 const y0=3.409,t=h-.427;
 d.block(.17,(y0+t)/2,.165,w-1.191,t-y0,.269,trim,'paper','post');
 for(let i=0;i<5;i++){
  const x=(i-2)*1.157+.169;
  for(let j=0;j<3;j++)d.panel(x,y0+.267+(t-y0-.519)*(j+.5)/3,.309,1.107,(t-y0-.66)/3,j===1?'window':'glass',glass);
  d.block(x+.557,(y0+t)/2,.318,.055,t-y0,.096,grey,'paper','post');
 }
 d.block(0,t-.032,.304,w-.467,.147,.549,trim,'board');
 d.blade(-1.611,5.674,'nakano',3.134,.741);
}

// Two high glass bands, projecting concrete piers, a thin aluminium
// porch and the red blade seen on Kyoto Bank's street elevation.
function bank(d,w,h){
 wall(d,w,h,'#efeee9');
 const bays=7,pitch=(w-.942)/bays;
 d.block(0,5.845,.107,w-.62,6.014,.109,grey,'paper','post');
 for(let k=0;k<bays;k++){
  const x=pitch*(k-3);
  for(const j of [0,1]){
   d.panel(x,4.481+j*2.656,.169,pitch-.125,2.529,'glass',glass);
   d.panel(x,4.291+j*2.656,.181,.042,2.072,'paper',silver);
  }
  d.panel(x,1.512,.114,pitch-.082,2.893,'window','#afbbb6');
  d.panel(x,1.118,.121,pitch-.087,.091,'paper','#4f8f73');
  d.block(x+pitch/2,1.483,.163,.084,2.863,.147,silver,'paper','post');
 }
 for(let k=0;k<=bays;k++)d.block(pitch*(k-3.5),5.916,.312,.184,5.361,.554,putty,'paper','post');
 d.block(0,5.814,.201,w-.787,.126,.179,silver,'board','rail');
 d.block(0,8.737,.284,w-.379,.617,.514,'#e2dfd6','paper','rail');
 d.block(0,3.066,.514,w-.159,.236,1.039,'#b4b0a9','paper','rail');
 d.block(0,.032,.489,w-.206,.138,1.079,'#b38776','tile');
 d.blade(-w/2+.418,6.806,'kyotoBank',3.921,.869);
}

function upperReturn(d,w,h,building){
 const tall=building===295577539,porcelain=building===295577529;
 const colour=porcelain?'#f1ede4':tall?'#ccb3a1':'#ddd9d4';
 wall(d,w,h,colour);
 if(w<3.6)return;
 const span=tall?3.452:1.376;
 if(tall||porcelain)for(const sign of [-1,1]){
  const x=sign*w*.232;
  ribbon(d,x,h-1.813,span,1.342,tall?3:2,true);
  if(porcelain)ribbon(d,x,h-4.347,span,1.344,2);
 }
 if(building!==295577540)serviceRun(d,w*.438,h-.317,false);
 if(tall)for(const y of [3.255,6.338])d.block(0,y,.115,w,.113,.16,putty,'board','rail');
 if(building===295577540)for(let i=0;i<5;i++)d.panel(-w*.46+.336*i,h*.5,.091,.017,h-.65,'paper',silver);
}

function eastHome(d,w,h,id){
 const tall=id===295577540,white=id===295577532;
 wall(d,w,h,tall?'#dfddd9':white?'#e9e4dd':'#d5cec2');
 if(tall){
  d.panel(.066,1.197,.087,2.419,2.711,'shutter','#524c49');
  for(const s of [-1,1]){
   const x=.066+s*1.227;
   d.triangle([x,2.229,.091],[x,2.607,.091],[x-s*.341,2.607,.091],'#e8e4dd');
   d.block(s*1.383,1.315,.126,.262,2.835,.191,'#dfddd7','paper','post');
  }
  d.block(.039,2.68,.12,2.912,.138,.206,'#eae8e5');
  d.panel(.955,1.286,.129,.527,.631,'linen','#ecdac5');
  for(const y of [4.843,7.865])ribbon(d,.04,y,1.709,1.281,2,true);
  serviceRun(d,w*.435,h-.251,false);
 }else{
  const side=white?1:-1,door=side*w*.202;
  d.panel(door,1.173,.092,1.411,2.563,'board','#644933');
  d.panel(door,1.764,.109,.179,.326,'glass',glass);
  d.block(door+.491,1.162,.151,.044,.309,.098,trim,'paper','post');
  d.panel(-door,1.213,.087,w*.414,2.502,'shutter',white?'#8e8982':'#877665');
  d.block(0,2.584,.201,w-.142,.107,.364,trim,'board','rail');
  for(const x of white?[-w*.245,w*.245]:[0])ribbon(d,x,4.638,w*(white?.338:.567),1.196,2,true);
  d.block(0,5.483,.132,w-.206,.061,.27,grey,'paper','rail');
  if(white)d.quad([-w/2,h-.281,.227],[w/2,h-.281,.227],[w/2,h+.021,-1.073],[-w/2,h+.021,-1.073],grey,'shutter');
 }
}

export function parkingWall(s,edge){
 return s.id==='way/305213532'&&edge===15&&matchesStreetSurvey(s.points,lots[s.id]);
}

function westCorner(d,w,h){
 wall(d,w,h,'#99a9b6','tile');
 const a=w*.327;
 for(const x of [-a,0,a])ribbon(d,x,h-1.106,1.545,1.079,2,true);
 d.panel(.562,1.335,.114,w-.974,2.537,'shutter','#80766e');
 d.block(0,2.75,.132,w,.193,.231,silver,'board','rail');
 for(const x of [-a*1.395,a*1.43])d.block(x,1.283,.155,.147,2.712,.178,grey,'paper','post');
 d.block(w*.367,1.745,.192,1.188,.752,.128,'#594d45');
 d.panel(w*.367,1.745,.259,1.077,.651,'linen','#eae7dc');
 d.panel(w*.367,1.862,.269,1.02,.299,'parkingLabel');
 for(let j=0;j<2;j++)for(const side of [-1,1]){
  d.panel(w*.367+.231*side,1.632-.109*j,.269,.377,.059,'paper',j===1?grey:'#963739');
 }
 d.blade(w*.459,2.816,'parkingBlade',1.582,.493);
}

// West side. Blue-grey mosaic, ramen banner, terracotta party wall,
// ochre roller and the round door light identified at 05:50–05:58.
function ramenShop(d,w,h){
 wall(d,w,h,'#8c96a1','tile');
 for(const y of [h-1.131,h-3.552,h-5.958])ribbon(d,.204,y,w-.971,1.204,3);
 d.block(0,2.972,.167,w,.259,.398,trim,'board','rail');
 d.panel(-.016,1.35,.089,w-.355,2.518,'glass');
 d.block(0,.503,.155,w-.37,.728,.206,'#855c40','board','rail');
 for(const x of [-2.491,-.776,1.851,2.448])d.block(x,1.477,.233,.098,2.87,.136,trim,'board','post');
 d.block(-1.562,1.355,.189,.811,2.222,.173,trim,'lattice');
 d.block(.38,2.46,.263,2.318,.432,.257,'#602725');
 for(const [x,v,print]of [[.507,.47,'ramenFlag'],[1.591,.337,'floral']]){
  d.block(x,.017,v,.374,.187,.354,grey,'tile');
  d.block(x,1.238,v,.025,2.383,.028,silver,'paper','post');
  d.block(x+.123,2.448,v+.273,.404,.024,.023,silver);
  const c=x+.128;
  d.quad([c,.478,v+.025],[c+.278,.446,v+.624],[c+.237,2.447,v+.563],[x,2.447,v+.023],x>1?'#a27199':'#ffffff',print);
 }
}

function westHouses(d,w,h,id){
 const peach=id===305218196,ochre=id===305218200;
 wall(d,w,h,peach?'#bc6754':ochre?'#dbbd86':'#d2d4ce');
 if(peach){
  for(const y of [1.854,4.712,7.539])ribbon(d,y<2?-1.167:.344,y,1.48,y<2?.721:1.167,2);
  d.panel(1.055,1.09,.086,1.275,2.402,'lattice','#5d544d');
  for(const x of [-w*.453,.343,w*.41])d.block(x,h/2,.132,.134,h,.211,'#995949','paper','post');
  d.block(0,h-.188,.226,w,.226,.461,trim,'board','rail');
 }else if(ochre){
  d.panel(-1.943,1.393,.094,5.419,3.038,'shutter','#9e8771');
  d.panel(2.837,1.16,.088,1.795,2.582,'linen','#a78957');
  for(let k=0;k<14;k++){
   const p=i=>[2.888+.386*Math.cos(i*Math.PI/7),1.322+.483*Math.sin(i*Math.PI/7),.119];
   d.triangle([2.888,1.322,.119],p(k),p(k+1),trim);
  }
  d.block(0,3.118,.113,w,.092,.218,trim,'board','rail');
  d.panel(0,5.944,.093,w-.736,1.711,'slats',trim);
  for(const y of [5.051,6.843])d.block(0,y,.159,w-.654,.101,.275,trim,'board','rail');
  serviceRun(d,-w*.465,h-.54,false);
 }else{
  ribbon(d,0,h-1.835,w-.617,1.314,4,true);
  d.panel(0,1.228,.097,w-.18,2.604,'glass');
  for(const x of [-2.43,0,2.493])d.block(x,1.257,.157,.089,2.617,.175,trim,'board','post');
  d.block(0,3.154,.219,w,.953,.492,'#957a89','floral');
 }
}

export function hommachiNorth(records,finishes,surfaces){
 const parts=[];
 for(const s of [...records,...finishes]){
  if(!surfaces&&s.id!=='way/305214944')continue;
  const plan=lots[s.id];
  if(!plan||!matchesStreetSurvey(s.points,plan))continue;
  for(const i of plan[5]){
   const a=s.points[i],b=s.points[(i+1)%s.points.length];
   const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz);
   const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;
   const k=Math.sign((x-s.center[0])*dz-(z-s.center[1])*dx)/w;
   if(!Number.isFinite(k)||!k)continue;
   const west=x< -160,floor=west?surfaces.height?.(-157.31,z)??s.floor:s.floor;
   const h=s.floor+s.height-floor,id=Number(s.id.slice(4));
   if(!Number.isFinite(h)||h<2.9)continue;
   const d=merchantDisplay([x,z],[dz*k,-dx*k],floor);
   if(id===305214944)npcReturn(d,s.id,i,w,h);
   else if(parkingWall(s,i))westCorner(d,w,h);
   else if(west&&i!==plan[5][0])wall(d,w,h,id===305218189?'#9dabb4':'#dbbd86');
   else if(id===305218189)ramenShop(d,w,h);
   else if(west)westHouses(d,w,h,id);
   else if(id===295577539&&i===3)clinic(d,w,h);
   else if(id===295577529&&i===8)bank(d,w,h);
   else if(i===2&&id!==295577539)eastHome(d,w,h,id);
   else upperReturn(d,w,h,id);
   parts.push(d.finish());
  }
 }
 return parts;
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
