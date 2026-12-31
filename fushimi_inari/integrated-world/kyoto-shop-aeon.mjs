import {shopFrame} from './kyoto-shop-wares.mjs';
import {signAspect} from './kyoto-avenue-prints.mjs';
import {tree,cityBike} from './kyoto-shop-verge.mjs';
import {paving} from './kyoto-shop-hachijo.mjs';

const steel='#979d9c',tin='#c9c9bc',cream='#efebe0',iron='#303a3f',magenta='#aa245f';
const bronze='#8c6950',charcoal='#3c3534',lamp='#ffedbb';

// PLATEAU wall endpoints. Follow the jogs in both buildings instead of
// projecting the same straight arcade across the pavement and forecourt.
// https://www.aeonmall.com/facility/detail/3325/
const fronts=[
 // Sakura east and south
 [-1597.46,-1748.09,-1598.18,-1816.23,'sakuraHall',5.3],
 [-1592.48,-1718.19,-1592.8,-1748.13,'skirt',5.6],
 [-1588.13,-1686.36,-1588.47,-1718.22,'sakuraHall',5.4],
 [-1588.82,-1657.03,-1589.14,-1686.35,'slats',4.2],
 [-1702.99,-1652.23,-1629.92,-1653,'sakuraHall',3.51],
 [-1629.99,-1659.48,-1598.27,-1659.82,'slats',7.21],
 // Kaede west
 [-1574.52,-1778.55,-1574.28,-1751.76,'slats',3.79],
 [-1560.69,-1751.87,-1560.21,-1696.24,'kaedeHall',7.92],
 [-1563.77,-1688.75,-1565.72,-1664.97,'skirt',3.12],
 // The first facade seen on the walk from the hotel
 [-1598.18,-1816.23,-1631.37,-1815.88,'slats',5.17],
 [-1631.41,-1820.19,-1691.08,-1819.56,'skirt',2.813]
];

function frontage(p,ground,[x,z,u,v,type,depth]){
 const w=Math.hypot(x-u,z-v),entry=type==='sakuraHall'||type==='kaedeHall';
 const row={x:(x+u)/2,z:(z+v)/2,w,a:Math.atan2(z-v,u-x)};
 const y=ground(row.x,row.z)+.058;
 const f=shopFrame(p,row,y),{face,jamb,shelf,panel}=f;
 paving(p,ground,row,depth);
 const h=type==='skirt'?29.5:32.98;
 face(0,h*.5-.64,.394,w,h+1.28,type==='kaedeHall'?'#a49385':'#b0a79e');
 for(const d of [-1,1])jamb(w*.5*d,h*.5-.64,.199,h+1.28,.394,steel,'paper');
 // Split the broad bands of metal siding with alternating vertical fins.
 const bays=Math.ceil(w/3.61),bw=w/bays;
 for(let i=0;i<bays;i++){
  const k=(i+.5)*bw-w*.5;
  const tint=type==='kaedeHall'?'#826b58':'#827c71';
  if(type==='skirt'||i%6<2&&type!=='slats'){
   face(k,20.625,.423,bw-.07,17.95,tint);
   for(let j=0;j<4;j++)face(k+(j-1.5)*bw*.25,20.625,.464,.291,17.95,j%2?tin:cream);
  }else{
   face(k,20.625,.425,bw-.05,17.95,i%3?'#ccc6ba':'#c4bcb0');
   if(entry)panel(k,15.391,.442,bw-.116,3.182,'glass','#9cb3ba');
  }
  if(type!=='skirt')panel(k,31.067,.428,bw-.131,2.174,'glass','#b0bac4');
 }
 for(const level of [11.791,17.182,23.633,29.368]){
  face(0,level,.47,w,.184,iron);
  face(0,level+.158,.481,w,.103,cream);
 }
 face(0,5.042,.422,w,12.529,entry?iron:charcoal);
 for(let i=0;i<bays;i++){
  const k=(i+.5)*bw-w*.5;
  panel(k,8.492,.463,bw-.158,4.817,'glass',i%4?'#adc0c6':'#90acb4');
  const display=i%5===1||i%7===3;
  if(!display)face(k,1.129,.543,bw-.108,.065,tin);
  for(const d of [-1,1]){
   const l=k+d*.25*bw;
   panel(l,1.993,.481,bw*.5-.124,3.982,display?'window':'glass');
   if(display)panel(l,1.416,.519,bw*.5-.116,.951,type==='kaedeHall'?'books':i%3?'bakes':'rows');
  }
 }
 face(0,.222,.546,w,.481,iron);
 for(let i=0;i<=bays;i+=2){
  const k=i*bw-w*.5;
  face(k,5.133,.582,.256,11.648,cream);
  jamb(k+.128,5.133,.483,11.648,.198,bronze,'paper');
 }
 // Two stairs run flush against the wall at the bridge. End the
 // canopy on the door side of those flights, keeping the upper landings open.
 const roof=entry?2.136:1.176;
 const skip=type==='kaedeHall'?15.05:x===-1588.13?7.624:0;
 const span=w-skip,mid=-skip*.5;
 shelf(mid,4.153,roof/2+.228,span,roof-.39,bronze,'room');
 face(mid,4.252,roof,span,.229,steel);
 face(mid,4.127,roof+.008,span,.053,cream);
 for(let i=0;i<Math.floor(span/bw);i+=2)shelf((i+.5)*bw-w*.5,4.121,roof-.22,bw*.825,.124,lamp,'lamp',1,1);
 if(!entry)return;
 const plate=4.718,high=plate/signAspect(type);
 f.box(mid,4.965,roof-.269,plate+.253,high+.177,.183,cream);
 panel(mid,4.965,roof-.161,plate,high,type);
 const name=type==='kaedeHall'?'book':'store';
 if(span>42)for(const d of [-1,1])panel(mid+d*span*.337,4.876,.463,4.34,4.34/signAspect(name),name);
 if(type==='kaedeHall'||w>56){
  const sign=10.245;
  f.box(-w*.206,20.272,.581,sign+.316,sign/signAspect('aeon')+.33,.317,iron);
  panel(-w*.206,20.272,.751,sign,sign/signAspect('aeon'),'aeon');
 }
}

// The jogs around both stairs expose long returns at eye level. Wrap
// the end bays, not the whole shopping centre, in the same metal screen.
const returns=[
 [-1592.8,-1748.13,-1597.46,-1748.09],[-1588.47,-1718.22,-1592.48,-1718.19],
 [-1574.28,-1751.76,-1560.69,-1751.87,'kaedeHall'],
 [-1560.21,-1696.24,-1555.97,-1696.29],[-1555.91,-1689.17,-1563.77,-1688.75],
 [-1556.68,-1778.7,-1574.52,-1778.55,'aeon'],
 [-1507.48,-1780.23,-1556.69,-1779.81],
 [-1565.72,-1664.97,-1533.57,-1665.24,'momiji'],
 [-1598.27,-1659.82,-1598.24,-1656.93],[-1629.92,-1653,-1629.99,-1659.48]
];

function returnWall(p,ground,[x,z,u,v,key]){
 const w=Math.hypot(x-u,z-v),a=Math.atan2(z-v,u-x);
 const row={x:(x+u)*.5,z:(z+v)*.5,a};
 const {face,panel,shelf}=shopFrame(p,row,ground(row.x,row.z)+.058);
 face(0,15.653,.389,w,34.439,'#b7ac9e');
 face(0,5.106,.418,w,12.672,iron);
 const bays=Math.ceil(w/3.442),b=w/bays;
 for(let j=0;j<bays;j++){
  const q=(j+.5)*b-w/2;
  panel(q,2.03,.436,b-.139,3.911,'glass','#c2c9cb');
  panel(q,8.492,.449,b-.139,4.818,'glass','#a0b7c1');
  face(q,20.498,.438,b-.11,17.842,j%3?'#dad0c2':'#b7ac9e');
  face(q,20.498,.459,.362,17.842,j%3?'#a88a6b':'#8c7766');
  panel(q,31.059,.432,b-.127,2.252,'glass');
 }
 for(const level of [4.177,11.704,17.083,23.662,29.472]){
  face(0,level,.47,w,.209,level<6?tin:iron);
 }
 shelf(0,4.192,.666,w,.529,bronze);
 face(0,4.243,.935,w,.157,cream);
 if(key){
  const b=Math.min(w*.79,key==='kaedeHall'?6.184:9.631),h=b/signAspect(key);
  face(0,8.304,.489,b+.326,h+.366,steel);
  panel(0,8.304,.517,b,h,key);
 }
}

// The survey includes the connecting passage as a solid through the
// street. Rebuild the Miyako Bridge with its pavement and road clear.
function bridge(p,ground){
 const x=-1574.329,z=-1709.322,y=ground(x,z),width=28.325;
 const {box,shelf}=shopFrame(p,{x,z,a:.0104},y);
 box(0,6.173,0,width,.61,6.242,steel);
 box(0,11.613,0,width,.292,6.473,cream);
 const n=14,b=width/n;
 for(const d of [-1,1]){
  const f=shopFrame(p,{x,z,a:.0104+(d===1?0:Math.PI)},y);
  f.face(0,8.965,3.091,width,5.277,iron);
  for(let j=0;j<n;j++){
   const k=(j+.5)*b-width/2;
   f.panel(k,8.956,3.115,b-.09,4.182,'glass');
   f.face(k,9.219,3.13,b,.072,tin);
   f.face(k,10.792,3.142,b-.22,.07,lamp,'lamp');
  }
  f.face(0,6.578,3.156,width,.671,cream);
  f.face(0,6.879,3.168,width,.068,magenta,'room');
  f.face(0,11.261,3.152,width,.395,cream);
  const w=7.115;
  f.box(0,9.566,3.221,w+.336,w/signAspect('aeon')+.279,.234,iron);
  f.panel(0,9.566,3.353,w,w/signAspect('aeon'),'aeon');
 }
 shelf(0,5.842,0,width,6.202,'#b7997c','paper');
 for(let i=-3;i<=3;i++)shelf(3.608*i,5.816,0,.15,5.728,lamp,'lamp',.89,1);
}

// Two splayed outdoor stairs ascend clear of both sidewalk centrelines.
// Sliding the top inside the bridge reveals would block the traffic below.
function stair(p,ground,x,z,side,w,solids){
 const length=15.342,bottom=ground(x,z+side*length)+.069;
 const top=ground(-1574.329,-1709.322)+6.476;
 const f=shopFrame(p,{x,z,a:side>0?0:Math.PI},bottom),{pt,face,shelf,shaft}=f;
 const count=34,run=(length-1.466)/count,rise=(top-bottom)/count;
 for(let i=0;i<count;i++){
  const v=length-i*run-(i>=count/2?1.466:0);
  const tint=['#935542','#c09b61','#5b7c76','#ab6e54'][Math.floor(i/4)%4];
  face(0,(i+.5)*rise,v,w,rise,tint);
  shelf(0,(i+1)*rise,v-run/2,w,run,'#b3b2ac','paper');
 }
 const mid=length*.5,y=count*.5*rise;
 shelf(0,y,mid,w,1.466,cream,'paper');
 const points=[[length,0],[mid+.733,y],[mid-.733,y],[0,top-bottom]];
 for(let i=1;i<points.length;i++){
  const [a,h]=points[i-1],[b,k]=points[i];
  p.quad(pt(-w/2,h-.422,a),pt(w/2,h-.422,a),pt(w/2,k-.422,b),pt(-w/2,k-.422,b),steel);
  for(const d of [-w/2,w/2]){
   p.quad(pt(d,h-.422,a),pt(d,h+.176,a),pt(d,k+.176,b),pt(d,k-.422,b),cream);
   p.quad(pt(d,h+.176,a),pt(d,h+.833,a),pt(d,k+.833,b),pt(d,k+.176,b),'#a4babf','glass');
   shaft([d,h+.872,a],[d,k+.872,b],.082,iron,4);
   shaft([d,h+.119,a],[d,h+.862,a],.051,steel,3);
  }
 }
 for(const d of [-1,1]){
  f.box(d*(w/2-.214),(top-bottom)/2,.241,.419,top-bottom,.477,cream);
  f.box(d*(w/2-.214),y*.447,mid,.431,y,.458,steel);
 }
 const v=z+side*length;
 solids.push({p:[[x-w/2,z],[x+w/2,z],[x+w/2,v],[x-w/2,v]]});
}

const trees={
 0:[[-1594.1,-1759,2.138],[-1588.69,-1736.64,1.873],[-1585.28,-1684.6,2.16],
  [-1567.3,-1732.58,2.49],[-1565.73,-1722.7,2.308],[-1567.81,-1675.857,2.02],
  [-1609.44,-1654.28,2.213],[-1622.48,-1654.113,2.154],[-1686.562,-1649.968,1.66]],
 8:[[-1594.228,-1796,1.911],[-1594.578,-1783,1.925],[-1579.64,-1868.065,1.82],
  [-1579.96,-1854.025,2.08],[-1488.17,-1891.357,1.71],[-1565.131,-1890.136,1.742]]
};

export function aeonCourt(p,k,ground,solids,block){
 if(k===0){
  for(const row of fronts)frontage(p,ground,row);
  for(const side of returns)returnWall(p,ground,side);
  bridge(p,ground);
  stair(p,ground,-1585.694,-1712.424,-1,3.875,solids);
  stair(p,ground,-1563.247,-1706.241,1,3.921,solids);
  for(const d of [-1,1])cityBike(p,ground,solids,-1585.46+d*.518,-1668.413,-1.081,d>0?iron:'#a82f28');
 }
 return (trees[k]??[]).map(row=>tree(p,ground,block,row));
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
