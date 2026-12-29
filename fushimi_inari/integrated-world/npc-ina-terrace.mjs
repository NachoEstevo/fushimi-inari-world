import {streetBeam} from './keihan-rail-parts.mjs';
import {hedgeTop} from './inari-jizo.mjs';

const white='#eeeee6',black='#333135',frame='#4d3729',aluminium='#adb1ad';

function profile(d,u,v,base,points,n){
 let previous;
 for(const [h,r,tint]of points){
  const at=j=>[u+r*Math.sin(2*Math.PI*j/n),base+h,v+r*Math.cos(2*Math.PI*j/n)];
  if(previous)for(let j=0;j<n;j++){
   if(r===0)d.triangle(previous(j),previous(j+1),at(0),tint);
   else d.quad(previous(j),previous(j+1),at(j+1),at(j),tint);
  }
  previous=at;
 }
}

// The little pottery tanuki at the foot of the counter in Kyotopi's
// approach view. Its hat, mask and pale belly fit beneath the ledge.
function tanuki(d,u,v,y){
 const fur='#604226',ink='#281e15',belly='#e0bd87';
 profile(d,u,v,y,[[-.014,.123],[.064,.144,ink],[.183,.129,fur],[.253,.084,fur],
  [.294,.121,fur],[.357,.134,ink],[.399,.083,fur],[.414,.171,'#705033'],
  [.459,.091,'#ba9264'],[.475,0,'#a5884b']],8);
 profile(d,u,v+.075,y,[[.066,.058],[.155,.092,belly],[.239,.048,belly]],7);
 for(const s of [-1,1]){
  const x=u+.058*s;
  streetBeam(d.quad,d.triangle,[x,y+.338,v+.068],[x,y+.338,v+.132],.031,white,6,true);
  streetBeam(d.quad,d.triangle,[x,y+.341,v+.128],[x,y+.341,v+.137],.017,ink,5,true);
  streetBeam(d.quad,d.triangle,[u+.092*s,y+.221,v],[u+.104*s,y+.116,v+.113],.041,fur,5,true);
  streetBeam(d.quad,d.triangle,[x,y+.048,v+.097],[x,y+.045,v+.141],.035,fur,5,true);
 }
 streetBeam(d.quad,d.triangle,[u,y+.311,v+.087],[u,y+.303,v+.149],.049,belly,6,true);
 streetBeam(d.quad,d.triangle,[u,y+.313,v+.14],[u,y+.316,v+.169],.02,ink,6,true);
}

function model(d,u,v,y){
 const orange='#f2952c',gold='#f9ae35',green='#55ad27';
 profile(d,u,v,y,[[0,.153],[.052,.163,black],[.064,.136,'#d27018'],[.274,.173,gold],
  [.299,.209,'#cc6924'],[.427,.219,orange],[.439,.186,gold]],10);
 // A continuous surface. The spiral is in the radius profile, so that
 // the rounded ridges interlock even when seen close to the pavement.
 const ring=k=>Array.from({length:12},(_,i)=>{
  const a=i*Math.PI/6,t=k/22;
  const roll=1-.154*(.5+.5*Math.cos(t*7.03*Math.PI-a))**2;
  const r=.227*(1-.336*t-.664*t**3.82)*roll;
  return [u+r*Math.sin(a)+.034*t**4,y+.421+.617*t,v+r*Math.cos(a)];
 });
 let a=ring(0);
 for(let k=1;k<=22;k++){
  const b=ring(k);
  for(let i=0;i<12;i++){
   const j=(i+1)%12;
   if(k===22)d.triangle(a[i],a[j],b[j],green);
   else d.quad(a[i],a[j],b[j],b[i],green,'paper',.931,1.06);
  }
  a=b;
 }
}

// Two outward-reading pennants. Vary the hem and bow without splitting
// the text across separate labels or needing a live cloth simulation.
function banner(d,u,v,y,id,angle){
 const dx=Math.cos(angle),dz=Math.sin(angle),at=(s,h,k=0)=>[u+s*dx-k*dz,y+h,v+s*dz+k*dx];
 profile(d,u,v,y,[[0,.186],[.091,.126,'#acaba4'],[.096,0,white]],6);
 streetBeam(d.quad,d.triangle,at(0,.059),at(0,2.756),.024,aluminium);
 streetBeam(d.quad,d.triangle,at(-.055,2.689),at(.652,2.689),.016,aluminium);
 for(let i=0;i<4;i++){
  const s=.091+i*.163;
  streetBeam(d.quad,d.triangle,at(s,2.612),at(s,2.70),.021,white);
 }
 for(const side of [-1,1]){
  const edge=(j,top)=>{
   const t=j/5,k=side*.006+Math.sin(t*8)*.057;
   return at(.046+t*.564+(top?0:.035*t),top?2.645:1.072+.041*Math.sin(t*4),top?k*.24+side*.004:k);
  };
  const tone=side===1?'#ffffff':'#f0f7eb';
  for(let j=0;j<5;j++){
   const a=side===1?j:5-j,b=a+side;
   d.quad(edge(a,false),edge(b,false),edge(b,true),edge(a,true),tone,id,.92,1,tone,j/5,(j+1)/5);
  }
 }
}

function teaTable(d,u,v,y,turn){
 const point=(a,r,h,t=0)=>[u+r*Math.sin(a)+t*Math.cos(a),y+h,v+r*Math.cos(a)-t*Math.sin(a)];
 profile(d,u,v,y,[[-.021,.192],[.067,.163,black],[.081,.028,black],[2.57,.028,frame],[2.585,0,frame]],7);
 profile(d,u,v,y,[[.666,.491],[.721,.492,white],[.721,0,white]],10);
 const tip=point(0,0,2.481);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4+turn,b=a+Math.PI/4,rim=point(a,1.367,2.003);
  d.triangle(tip,rim,point(b,1.367,2.003),i%2?'#026252':'#056959');
  streetBeam(d.quad,d.triangle,rim,point(a,.039,2.399),.013,'#573e31',3);
 }
 for(let j=0;j<3;j++){
  const a=j*Math.PI*2/3+turn;
  const chair=(r,t,h)=>point(a,r+.718,h,t);
  d.quad(chair(-.219,-.21,.442),chair(-.219,.21,.442),chair(.211,.21,.421),chair(.211,-.21,.421),white);
  for(const s of [-1,1]){
   for(const k of [-1,1])streetBeam(d.quad,d.triangle,chair(s*.215,k*.194,-.034),chair(s*.156,k*.177,.437),.029,white,3);
   d.quad(chair(.203,0,.512),chair(.165,s*.216,.492),chair(.222,s*.237,.808),chair(.284,0,.851),white,'reed');
   streetBeam(d.quad,d.triangle,chair(.172,s*.192,.419),chair(.221,s*.212,.797),.024,white,3);
   streetBeam(d.quad,d.triangle,chair(.196,s*.202,.633),chair(-.187,s*.202,.609),.026,white,3);
  }
 }
}

function menu(d,u,v,y){
 for(const s of [-1,1]){
  const x=u+s*.267;
  streetBeam(d.quad,d.triangle,[x,y-.02,v+.262],[x,y+1.118,v-.018],.039,aluminium);
  streetBeam(d.quad,d.triangle,[x,y-.02,v-.262],[x,y+1.063,v+.004],.029,aluminium);
 }
 d.panel(u,y+.607,v+.134,.561,.92,'paper',white,.115);
 d.panel(u,y+.963,v+.055,.493,.12,'matcha','#b9d59e',.015);
 d.panel(u,y+.672,v+.128,.473,.384,'cone',white,.048);
 d.panel(u,y+.327,v+.214,.439,.191,'ice',white,.024);
}

function apron(d,level){
 // Keep the street, covered payment booth and NPC toe wall outside this
 // patch. Its centre is cut around the level service deck.
 const us=[-4.266,-3.07,-1.142,1.142,3.086,4.122],vs=[1.622,.218,-1.835,-3.921,-6.204,-8.358,-10.507,-12.93,-15.509,-18.38];
 const p=(u,v,h=0)=>[u,level(u,v)+h,v];
 for(let i=1;i<us.length;i++)for(let j=1;j<vs.length;j++){
  if(i===3&&(j===2||j===3))continue;
  const u=us[i-1],r=us[i],v=vs[j-1],w=vs[j];
  const tone=(i===1||i===5)?'#807a73':j>=5?'#817e7c':'#87827d';
  d.quad(p(u,v),p(r,v),p(r,w),p(u,w),tone,'linen',j===1?.835:1,j===1?.718:.944);
 }
 for(const u of [us[0],us.at(-1)])for(let j=1;j<vs.length;j++){
  const a=vs[j-1],b=vs[j];
  d.quad(p(u,a,-.17),p(u,b,-.17),p(u,b),p(u,a),'#777066');
 }
 for(const v of [vs[0],vs.at(-1)])for(let i=1;i<us.length;i++){
  const a=us[i-1],b=us[i];
  d.quad(p(a,v,-.16),p(b,v,-.16),p(b,v),p(a,v),'#736e68');
 }
}

export function teaTerrace(d,{x,y,z},ground,colliders){
 const level=(u,v)=>ground(x-v,z+u)-y+.043;
 const solid=(u,v,du,dv,h)=>colliders.push({type:'box',args:[x-v,z+u,dv,du,0,y+level(u,v)-.18,y+level(u,v)+h,'ina_terrace']});
 apron(d,level);
 for(const [u,v,t]of [[-1.682,-6.003,.567],[1.386,-7.399,-.382],[-1.287,-9.452,-1.845]]){
  teaTable(d,u,v,level(u,v),t);solid(u,v,1.016,1.016,2.477);
 }
 const a=-2.408;
 model(d,a,1.218,level(a,1.218));
 tanuki(d,-1.064,.348,level(-1.064,.348));
 solid(-1.064,.348,.164,.165,.449);
 banner(d,a-.285,.886,level(a-.285,.886),'ousu',1.083);
 banner(d,2.158,.745,level(2.158,.745),'ujiTea',.866);
 menu(d,1.351,1.146,level(1.351,1.146));
 solid(1.712,1.077,.709,.41,2.311);
 // Folded slatted gate and its wheels, just behind the large cone.
 const base=level(a,.542);
 d.block(a,base+.751,.542,.487,1.258,.639,black,'board','post');
 d.panel(a,base+.751,.871,.448,1.221,'slats','#676469');
 for(const s of [-1,1]){
  const u=a+s*.26;
  d.quad([u,base+.126,.863],[u,base+.126,.225],[u,base+1.382,.225],[u,base+1.382,.863],'#726966','slats');
  streetBeam(d.quad,d.triangle,[u,base+.075,.521],[u*.997,base+.075,.601],.076,black,6,true);
 }
 solid(a,.825,.403,.624,2.604);
 for(const [u,v,h]of [[-3.326,.924,.811],[-3.887,.771,.48],[-2.758,-.216,1.36],[2.611,.268,.47],[3.287,.368,.685]]){
  const b=level(u,v);
  profile(d,u,v,b,[[-.02,.152],[.201,.199,'#a25b40'],[.241,.212,'#ce7954'],[.243,0,'#422c23']],6);
  hedgeTop(d,u,b+.153,v,.316,h);
  for(let k=0;k<8;k++){
   const angle=2.399*k,c=Math.cos(angle),s=Math.sin(angle);
   const leaf=(r,l,t)=>[u+c*r+t*s,b+.251+h*l,v+s*r-t*c];
   const tip=leaf(.338,.411+.254*c,.059),root=leaf(.046,-.006,0);
   d.triangle(root,leaf(.213,.302,.099),tip,'#73843e');
   d.triangle(root,tip,leaf(.223,.275,-.049),k%3?'#69834a':'#8c9c56');
   if(k%3===0)d.triangle(leaf(.197,.166,0),leaf(.227,.269,.057),leaf(.247,.285,-.068),'#a74642');
  }
 }
 solid(-3.341,.387,.856,.924,1.201);solid(2.944,.299,.723,.411,.942);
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
