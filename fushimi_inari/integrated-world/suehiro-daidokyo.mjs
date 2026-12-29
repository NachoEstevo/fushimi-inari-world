// 大日本大道教 faces the next footpath below Suehiro. The ring, turned
// blue eaves, three figures, paired guardians and grid doors follow
// https://hayabusa8823.hatenablog.com/entry/2021/04/16/173000
// Placement along the north-west front and dimensions are inferred.
// This is a relief on an existing, closed OSM building, off public paving.
const red=[233,11,6],lacquer=[124,6,4],blue=[5,77,206],navy=[8,19,39];
const pale=[232,229,199],granite=[156,149,121],shadow=[74,70,57],gold=[218,141,29];
const glass=[28,26,23],black=[16,12,9];

function ring(quad){
 // Slice both circles at the plinth so the lower ends splay out.
 const arc=(i,r,z)=>{
  const a=(i/16-1)*Math.acos(-.771/r);
  return [Math.sin(a)*r,.771+Math.cos(a)*r,z];
 };
 for(const [a,z,b,d,c]of [
  [1.063,2.378,1.063,2.744,lacquer],[1.063,2.744,1.038,2.772,red],
  [1.038,2.772,.883,2.772,red],[.883,2.772,.856,2.744,lacquer],
  [.856,2.744,.856,2.378,lacquer],[.856,2.378,1.063,2.378,red]
 ]){
  for(let i=0;i<32;i++)quad(arc(i,a,z),arc(i+1,a,z),arc(i+1,b,d),arc(i,b,d),c);
 }
}

function eaves(quad){
 // Rippling fascia with raised corners, blue mantle and a short red ridge.
 function courses(i){
  const t=i/5-1,r=t**6;
  return [[t*1.472,1.868+.172*r,1.71],[t*1.473,1.867+.177*r,3.051],
   [t*1.518,1.931+.192*r,3.141],[t*1.518,2.007+.192*r,3.141],
   [t*1.021,2.122+.083*r,2.789],[t*.804,2.344+.044*r,2.478],
   [t*.868,2.422+.065*r,2.478],[t*.827,2.443+.065*r,2.411],
   [t*.796,2.316+.056*r,2.396],[t*1.484,2.005+.183*r,1.698],[t*1.472,1.868+.172*r,1.71]];
 }
 const tints=[navy,lacquer,red,blue,blue,red,red,lacquer,blue,lacquer];
 let left=courses(0);
 for(let i=1;i<=10;i++){
  const right=courses(i);
  for(const [k,c]of tints.entries())quad(left[k],right[k],right[k+1],left[k+1],c);
  left=right;
 }
 for(const i of [0,10]){
  const p=courses(i);
  quad(p[0],p[1],p[3],p[9],navy);
  quad(p[9],p[3],p[4],p[5],navy);
 }
}

function carving(quad,x,d,rows,color,n=6){
 // Rows give height, lateral radius and offset towards the visitor.
 const point=([y,r,offset=0],i)=>[x+r*Math.sin(2*i*Math.PI/n),y,d+offset+r*Math.cos(2*i*Math.PI/n)];
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],b=rows[j];
  for(let i=0;i<n;i++)quad(point(a,i),point(a,i+1),point(b,i+1),point(b,i),j===1?granite:color,color);
 }
}

function figures(quad,box){
 for(const s of [-1,0,1]){
  const x=.667*s;
  box(x,.286,.677,.566,.302,.579,granite);
  carving(quad,x,.694,[[.402,.272,.104],[.719,.337,.089],[.898,.231],[1.202,.26],[1.252,.087]],pale,8);
  carving(quad,x,.726,[[1.173,.086],[1.322,.142,.051],[1.51,.137,.043],
   [1.586,.068],[1.667,.055],[1.712,.003]],pale,8);
  box(x,1.343,.884,.035,.073,.035,granite);
  for(const side of [-1,1]){
   box(x+.052*side,1.419,.864,.052,.021,.038,shadow);
   carving(quad,x+.173*side,.841,[[.704,.134,.051],[.914,.117,.11],[1.069,.083,.09],[1.167,.05,-.052]],pale);
  }
 }
 for(const x of [-1.788,1.788]){
  box(x,0,1.061,.593,.483,.603,granite);
  for(const y of [.059,.38,.492])box(x,y,1.061,.683,.091,.704,shadow);
  carving(quad,x,1.041,[[.527,.27],[.764,.297,-.054],[1.138,.182],[1.292,.077]],pale);
  carving(quad,x,1.161,[[1.085,.139],[1.206,.243],[1.445,.203],[1.48,.015]],pale,8);
  carving(quad,x,1.364,[[1.077,.074],[1.176,.142],[1.28,.089],[1.285,.004]],pale);
  box(x,1.226,1.465,.113,.068,.079,shadow);
  for(const side of [-1,1]){
   carving(quad,x+.166*side,1.077,[[1.198,.063],[1.329,.115],[1.49,.041],[1.538,.018]],pale,5);
   box(x+.139*side,.573,1.231,.118,.366,.117,pale);
   box(x+.082*side,1.322,1.363,.044,.033,.047,shadow);
  }
 }
}

export function daidokyoFront({w,quad,panel,band},h){
 const mid=w/2,deck=h-5.664;
 const tile=[83,79,74],plaster=[255,245,199];
 panel(mid,0,.035,w,h,granite,plaster);
 panel(mid,deck-.123,.068,w,5.723,plaster);
 panel(mid,deck+3.185,.097,3.617,1.468,glass);
 for(let i=-4;i<=4;i++)panel(mid+i*.451,deck+3.185,.113,.046,1.482,granite);
 band(mid,deck+3.144,.176,3.806,.096,tile);
 band(mid,deck+4.746,.49,4.241,.107,granite);
 band(mid,h-.146,.391,w+.234,.146,tile);
 for(const side of [-1,1])panel(mid+side*(mid-.098),deck-.125,.137,.107,5.714,lacquer);

 const local=([x,y,z])=>[mid+x,deck+y,z];
 function face(a,b,c,d,tint,top){quad(local(a),local(b),local(c),local(d),tint,top);}
 // A continuous stone toe closes the descending side, even on steep DEM cells.
 function box(x,y,z,width,height,depth,tint){
  const l=x-width/2,r=x+width/2,f=z+depth/2,b=z-depth/2,t=y+height;
  const lower=[[l,y,f],[r,y,f],[r,y,b],[l,y,b]];
  const upper=[[l,t,f],[r,t,f],[r,t,b],[l,t,b]];
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   face(lower[i],lower[j],upper[j],upper[i],tint);
  }
  face(...upper,tint);
  if(y>=1.68)face(...lower,shadow);
 }
 face([-mid-.117,5.664,.391],[mid+.117,5.664,.391],[mid-.416,6.295,-1.49],[-mid+.416,6.295,-1.49],tile);
 box(0,-deck,1.59,4.803,deck-.088,3.176,shadow);
 box(0,-.089,1.598,4.869,.089,3.192,granite);
 // Turn a short return towards the path on the high side. It stays
 // inside the plot, outside the existing walking strip.
 box(2.828,-deck,1.511,.844,deck-.137,2.718,shadow);
 box(2.836,-.139,1.511,.849,.113,2.739,granite);
 for(let j=0;j<5;j++){
  const y=deck-.323-.246*j;
  if(y<0)break;
  for(let i=0;i<7;i++)panel(mid+(i-3)*.686,y,3.187,.673,.231,(i+j)%3?shadow:[97,92,82]);
 }
 for(const d of [.416,1.103,1.79,2.477]){
  box(3.078,-.09,d,.137,.568,.137,granite);
  box(3.078,.45,d,.159,.056,.159,pale);
 }
 box(3.078,.237,1.443,.094,.082,2.288,granite);
 box(0,.008,2.615,1.898,.039,.956,pale);
 panel(mid,deck,.111,4.737,2.579,glass);
 for(let i=-10;i<=10;i++)panel(mid+.229*i,deck,.134,.043,2.611,lacquer);
 for(let i=1;i<=8;i++)panel(mid,deck+.293*i,.153,4.672,.041,lacquer);
 box(0,0,.614,2.469,.271,.982,blue);
 box(0,.247,.614,2.501,.046,1.022,red);
 for(const x of [-1.293,1.293]){
  box(x,0,.495,.152,2.412,.152,red);
  box(x,.09,.495,.199,.162,.199,lacquer);
 }
 box(0,2.369,.798,4.829,.134,1.621,tile);
 for(let i=-3;i<=3;i++)box(.679*i,2.301,1.262,.081,.081,.823,lacquer);
 box(0,2.453,.799,4.902,.116,1.635,granite);
 for(const x of [-.643,.643])box(x,1.399,2.572,.16,.532,.222,lacquer);
 box(0,1.739,2.569,1.797,.134,.275,red);
 box(0,0,1.353,.238,.715,.234,pale);
 box(0,.71,1.353,.492,.052,.394,pale);
 box(0,.761,1.364,.194,.113,.179,gold);
 box(0,1.115,2.511,.017,.557,.021,red);
 box(0,1.094,2.515,.092,.078,.091,gold);
 box(0,1.062,2.515,.114,.033,.117,black);
 figures(face,box);
 ring(face);
 eaves(face);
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
