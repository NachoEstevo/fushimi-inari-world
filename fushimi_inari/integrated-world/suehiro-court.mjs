import {toro} from './near-precinct-shrine-bank.mjs';
import {turnedBands} from './peak-worship.mjs';
import {sevenShrinesStone,votiveFront} from './suehiro-offerings.mjs';
import {roundedStone} from './suehiro-frogs.mjs';

const rock=0x888475,stone=0xb9b4a6,shade=0x696758,red=0xc83e27;

// Mapped walls 1273582796..94 and fences 1273586488..93 in local u/v.
// Wall, left/right ends, fence, left/right sides of the stair opening.
const terraces=[
 [1.88,-9.95,11.54,2.187,-.87,.77],
 [6.43,-10.48,8.5,6.81,-1.38,1],
 [10.69,-11.4,6.37,11.1,-4.96,-2.58]
];

function terrace(d,site,i){
 const {face,box}=d;
 const [v,l,r,z,a,b]=terraces[i],y=site.levels[i+1]-.066;
 const back=terraces[i+1]?.[0]+.148||14.34,lo=site.levels[i]-.61;
 const foot=i?Math.min(lo,site.levels[0]-.12):lo;
 box((l+r)/2,(y+foot)/2,(v+back)/2,r-l,y-foot,back-v,shade);
 const color=[0x8b8a7c,0x9c9889,0x767766,0xa9a79d,0x888577];
 for(let j=0;j<4;j++){
  const height=(y-lo)/4,h=y-j*height;
  const size=.754+.033*j;
  for(let m=l-(j%2)*size*.35,k=0;m<r-.08;m+=size,k++){
   const x=Math.max(l,m)+.006,w=Math.min(r,m+size)-.007;
   const tint=color[(3*j+k)%color.length];
   const t=.034+.018*Math.sin((k+j)*2.33);
   const A=[x,h-height+.009,v-t],B=[w,h-height+.009,v-t],C=[w-.017,h-.012,v-t],D=[x+.021,h-.012,v-t];
   face([A,B,C,D],tint,.86+j*-.067);
   face([D,C,[w,h,v],[x,h,v]],tint,1.13);
   face([B,C,[w,h,v],[w,h-height,v]],tint,.62);
  }
 }
 for(const [start,end] of [[l,a],[b,i===0?9.81:i===1?10.04:r]]){
  const u=(start+end)/2,w=end-start;
  // The right fence of the second level extends beyond the front wall.
  if(end>r)box((end+r)/2,(y+foot)/2,z+.309,end-r,y-foot,1.116,rock);
  box(u,y+.043,z-.043,w,.136,.407,stone);
  for(const h of [.321,.837])box(u,y+h,z+.035,w,.083,.094,red);
  const n=Math.round(w/.331);
  for(let k=0;k<=n;k++){
   const x=start+w*k/n,post=k%5===0||k===n;
   box(x,y+.478,z-.034,post?.101:.077,.763,.092,k%4?red:0xb53525);
   if(post)box(x,y+.877,z-.034,.127,.078,.114,0x443d35);
  }
  d.barrierBox(u,z,w+.09,.081,y-1.34,y+.924);
 }
 // The exterior stair stringers already reach the final terrain.
 // Seat the short thresholds and slab rims between their ends.
 for(const {l,r,v,w,y:top} of site.slabs.slice(i*2,i*2+2)){
  const depth=v<z?1.351:.083;
  box((l+r)/2,top-depth/2-.011,(v+w)/2,r-l,depth,w-v,rock);
  for(const x of [l-.073,r+.073])box(x,top-.032,(v+w)/2,.147,.102,w-v,0xaca895);
 }
}

function smallFox({face},x,y,z,s,sign){
 const p=(u,h,v)=>[x+s*sign*u,y+s*h,z+s*v];
 const f=(a,t)=>face(a.map(q=>p(...q)),t);
 roundedStone(face,x,y+s*.24,z,s*.17,s*.293,s*.211,rock,7);
 roundedStone(face,x,y+s*.566,z-s*.082,s*.165,s*.183,s*.159,rock);
 for(const i of [-1,1]){
  const k=u=>i*u;
  f([[k(.028),.666,-.193],[k(.146),.632,-.134],[k(.153),.864,-.097]],shade);
  f([[k(.028),.666,-.012],[k(.146),.632,-.134],[k(.153),.864,-.097]],rock);
  f([[0,.438,-.172],[k(.118),.596,-.157],[0,.552,-.357]],shade);
  f([[k(.135),.647,-.173],[0,.61,-.162],[0,.552,-.357]],rock);
  f([[k(.056),.661,-.183],[k(.119),.652,-.143],[k(.139),.792,-.122]],0x504637);
  f([[k(.039),.582,-.239],[k(.114),.619,-.205],[k(.072),.566,-.221]],0x332f26);
  const [u,h,v]=p(k(.082),.177,-.148);
  turnedBands(face,u,v,[[h-s*.177,s*.061,rock],[h+s*.111,s*.048]],5);
 }
 f([[-.037,.555,-.317],[.037,.555,-.317],[0,.535,-.377]],0x282522);
 f([[-.186,.229,-.269],[.176,.247,-.251],[.139,.451,-.165],[-.146,.456,-.183]],red);
 f([[.123,.087,.062],[.338,.244,.042],[.413,.589,.117],[.258,.405,.087]],rock);
 f([[.136,.091,.084],[.338,.244,.042],[.413,.589,.117],[.245,.418,.189]],shade);
}

function stoneOffering(d,x,y,z,s,kind='stone'){
 const {box,face}=d;
 const block=(a,h,v,w,t,r,c)=>box(x+a*s,y+h*s,z+v*s,w*s,t*s,r*s,c);
 const p=(u,h,v)=>[x+s*u,y+s*h,z+s*v];
 const principal=kind!=='stone';
 block(0,.106,0,1.383,.294,.994,rock);
 block(0,.438,0,1.252,.404,.853,stone);
 block(0,.675,0,1.447,.122,.963,rock);
 block(0,.742,0,1.483,.071,.987,stone);
 // Otsuka are irregular stone markers. Leave the side pieces anonymous.
 const outline=[[-.5,.731],[.509,.731],[.506,1.543],[.377,1.795],
  [.128,1.904+.056*Math.sin(x*17)],[-.158,1.844],[-.434,1.667],[-.511,1.356]];
 for(const [i,a]of outline.entries()){
  const b=outline[(i+1)%outline.length];
  face([p(...a,-.116),p(...b,-.116),p(...b,.331),p(...a,.331)],shade);
  for(const v of [-.116,.331])face([p(...a,v),p(...b,v),p(.035,1.317,v)],i<3?rock:0x7b7961);
 }
 for(const sign of [-1,1])block(sign*.596,1.006,.011,.124,.622,.271,stone);
 if(!principal)return;
 if(kind==='altar')votiveFront(d,x,y,z,s);
 else if(kind==='asada')d.letter(kind,[p(-.078,.822,-.122),p(.078,.822,-.122),p(.078,1.826,-.122),p(-.078,1.826,-.122)]);
 else{
  for(const a of [-.38,.38]){
   block(a,1.184,-.318,.061,.846,.061,red);
   block(a,.844,-.318,.086,.154,.084,0x2b2926);
  }
  block(0,1.422,-.32,1.021,.055,.057,red);
  block(0,1.59,-.32,1.164,.068,.092,red);
  block(0,1.649,-.32,1.204,.054,.128,0x34332c);
  block(0,1.524,-.38,.133,.178,.031,0x59412f);
  for(const k of [-1,1]){
   block(.06*k,1.524,-.399,.008,.178,.009,0xb48848);
   block(0,1.524+k*.083,-.399,.13,.012,.009,0xb48848);
  }
  for(let i=0;i<10;i++){
   const a=.039*(i-5);
   block(a,1.145,-.243,.018,.543,.079,0x694431);
  }
  for(const h of [.977,1.244])block(0,h,-.29,.432,.029,.031,0x60402d);
 }
 block(0,.274,-.634,.927,.601,.383,rock);
 block(0,.599,-.627,1.047,.074,.47,stone);
 block(0,.53,-.634,.985,.064,.428,shade);
 block(0,.051,-.634,.988,.086,.444,0x898274);
 block(0,.316,-.833,.696,.281,.023,shade);
 block(0,.314,-.852,.654,.248,.022,rock);
 for(const sign of [-1,1]){
  smallFox(d,x+sign*s*.798,y+s*.664,z-s*.218,s*.423,sign);
  block(sign*.799,.278,-.216,.275,.789,.288,rock);
  block(sign*.8,.624,-.216,.324,.074,.356,stone);
  const k=x+sign*s*.293,t=z-s*.616,base=y+s*.635;
  const white=0xf0eadc;
  turnedBands(face,k,t,[[base,.047*s,white],[base+.121*s,.053*s,white],
   [base+.147*s,.025*s,white],[base+.215*s,.025*s,0xc8462d],[base+.231*s,0]],7);
 }
}

function poleFence(d,x,z,a,b){
 const dx=a-x,dz=b-z,n=Math.round(Math.hypot(dx,dz)/.366);
 const y=d.ground(x,z),h=d.ground(a,b);
 for(let i=0;i<=n;i++){
  const k=i/n,u=x+dx*k,v=z+dz*k,level=y+(h-y)*k;
  d.box(u,level+.213,v,.137,1.481,.137,rock);
 }
 for(const t of [.22,.892]){
  const p=(s,l,r)=>[x+dx*s+l,y+(h-y)*s+t+r,z+dz*s];
  d.face([p(0,0,0),p(1,0,0),p(1,0,.11),p(0,0,.11)],stone);
  d.face([p(0,0,.11),p(1,0,.11),p(1,.112,.11),p(0,.112,.11)],rock);
 }
}

export function suehiroCourt(d,site){
 for(let i=0;i<3;i++)terrace(d,site,i);
 const [,first,second,last]=site.levels;
 sevenShrinesStone(d,second-.066);
 for(const [u,v,height,size,kind]of [
  [-7.45,4.67,first,1.09],[-5.12,4.63,first,1.47],[-3.03,4.95,first,.91],
  [2.46,4.23,first,1.17,'asada'],[4.829,4.682,first,.807],
  [-8.152,8.783,second,1.26],[-6.143,9.01,second,.741],
  [.295,9.68,second,1.148,'torii'],[2.366,9.112,second,1.04],[4.563,9.74,second,1.235],
  [-9.084,12.944,last,1.23],[-6.871,13.226,last,.895],
  [-3.734,13.582,last,1.11,'altar'],[-.228,13.356,last,1.472],[2.357,13.151,last,.952],[4.404,12.711,last,1.161]
 ])stoneOffering(d,u,height-.066,v,size,kind);
 for(const s of [-1,1]){
  toro(d,.295+1.52*s,9.196,second-.066);
  toro(d,-3.74+1.654*s,13.02,last-.066);
 }
 for(const [u,v]of [[.03,-4.36],[-2.59,-14.76],[-5.55,-6.37]]){
  const y=d.ground(u,v);
  d.box(u,y-.118,v,.431,.312,.431,shade);
  toro(d,u,v,y+.037);
  d.barrier(u,v,.21,y,1.775);
 }
 for(const [u,v,s]of [[-2.14,-12.41,1],[-4.06,-7.47,-1]]){
  const y=d.ground(u,v);
  d.box(u,y+.213,v,.659,1.162,.659,rock);
  d.box(u,y+.761,v,.738,.171,.736,stone);
  smallFox(d,u,y+.837,v,1.232,s);
  d.barrier(u,v,.361,y,1.92);
 }
 poleFence(d,-5.34,-14.83,-4.66,-16.84);
 poleFence(d,-4.66,-16.84,-2.15,-16.01);
 poleFence(d,-10.42,-.42,-7.71,-8.2);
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
