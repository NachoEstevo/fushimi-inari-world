import {offeringBox,shrineGable} from './azumamaro-carpentry.mjs';
import {smallTorii} from './mountain-stall-fittings.mjs';

const granite='#a3a18f',moss='#7c806d',base='#625f50',red='#de4826';
const ink='#332823',wood='#8e5b37',gold='#d8ad6a',paper='#ffefd2';

// Small transverse gates at the stone courts. These belong to the
// entrances, outside the modelled uphill and downhill torii runs.
export function gate(d,z,h,half,painted,plaque){
 const tint=painted?red:granite;
 for(const side of [-1,1]){
  const x=half*side,r=h*.042;
  const point=(i,y,radius)=>[x+radius*Math.cos(i*Math.PI/4),y,z+radius*Math.sin(i*Math.PI/4)];
  for(let i=0;i<8;i++){
   d.quad(point(i,0,r),point(i+1,0,r),point(i+1,h,.847*r),point(i,h,.847*r),tint,'timber',.71,.98);
   d.quad(point(i,0,r*1.19),point(i+1,0,r*1.19),point(i+1,h*.19,r*1.04),point(i,h*.19,r*1.04),painted?ink:moss);
  }
  d.block(x,.061,z,r*2.95,.132,r*2.95,base,'timber');
  d.block(x,h-.034,z,r*2.244,.108,r*2.244,painted?ink:granite,'timber');
 }
 const w=half+.39;
 d.block(0,h-.419,z,w*1.881,.142,.139,tint,'timber');
 const at=(t,drop,dz)=>[t*w,h+.166*t**4+drop,z+dz];
 for(let i=0;i<6;i++){
  const a=i/3-1,b=a+1/3;
  d.quad(at(a,-.05,.12),at(b,-.05,.12),at(b,.075,.12),at(a,.075,.12),tint,'timber');
  d.quad(at(a,.074,.15),at(b,.074,.15),at(b,.161,.15),at(a,.161,.15),painted?ink:moss);
  d.quad(at(a,.161,.15),at(b,.161,.15),at(b,.161,-.15),at(a,.161,-.15),painted?ink:moss);
  d.quad(at(a,-.05,.12),at(a,-.05,-.12),at(b,-.05,-.12),at(b,-.05,.12),base);
  d.quad(at(a,.161,-.15),at(b,.161,-.15),at(b,-.05,-.12),at(a,-.05,-.12),tint);
 }
 for(const t of [-1,1])d.quad(at(t,-.05,-.12),at(t,-.05,.12),at(t,.161,.15),at(t,.161,-.15),tint);
 if(!plaque)return;
 d.block(0,h-.222,z+.122,.318,.561,.114,ink,'timber');
 d.panel(0,h-.218,z+.181,.276,.502,'paper',gold);
 d.panel(0,h-.221,z+.186,.236,.478,plaque);
 d.block(0,h+.044,z+.122,.372,.042,.156,gold,'timber');
}

export function banner(d,x,z,id){
 d.block(x,1.187,z,.028,2.374,.03,'#9e835e','timber','post');
 d.block(x+.163,2.296,z,.414,.026,.022,'#ab9362','timber','rail');
 for(let i=0;i<4;i++){
  const a=i*.087+x+.025,b=a+.087,v=j=>z+.033*Math.sin(j*2.07+x);
  d.quad([a,.806,v(i)],[b,.81,v(i+1)],[b,2.293,z],[a,2.293,z],'#fff',id,.88,1,'#fff',i/4,(i+1)/4);
 }
}

function altar(d,kind,z){
 const fox=kind==='fox',redCloth=kind==='mainichi'?'#a12522':'#c02623';
 const w=fox?1.114:.991;
 for(const s of [-1,1]){
  d.block(s*w,1.194,z-.048,.123,2.378,.131,wood,'timber','post');
  for(let j=0;j<5;j++){
   const u=j/5,v=u+.2;
   const p=(x,top)=>[s*x*w,top?2.203:2.068-.384*Math.sqrt(x),z+.077+.041*Math.sin(x*19)];
   d.quad(p(u,false),p(v,false),p(v,true),p(u,true),redCloth,'plain',.99,.71);
  }
  d.panel(s*w*.648,1.998,z+.119,.217,.209,'crest');
  d.block(s*w*.72,.398,z-.26,.072,.746,.079,red,'timber','post');
 }
 d.block(0,2.296,z,2.22*w,.167,.152,ink,'timber');
 d.block(0,.823,z-.26,w*1.896,.127,.467,wood,'timber');
 d.block(0,.416,z-.937,w*1.765,.834,.731,moss,'timber');
 const n=fox?5:3;
 for(let i=0;i<n;i++)smallTorii(d,(i-(n-1)/2)*.313,.854,z-.651,.29);
 for(const i of [-1,0,1])smallTorii(d,i*.427,1.116,z-.839,.426);
 d.block(0,1.092,z-.864,1.47,.055,.21,wood,'timber');
 if(fox){
  for(const s of [-1,1])d.lantern(s*.841,1.39,z-.11,'#ede1c3',.169,2.256);
  d.block(0,.467,z+.366,1.016,.096,.436,wood,'boards');
  for(const s of [-1,1])d.block(s*.374,.213,z+.373,.088,.427,.24,ink,'timber','post');
 }else{
  offeringBox(d,.802,0,z+.014,.985);
  if(kind==='princess')d.lantern(0,1.75,z+.163,'#e93c20',.225,2.275);
  d.block(0,1.17,z+.275,.028,1.116,.032,paper,'timber','post');
  d.block(0,.655,z+.274,.094,.257,.072,gold,'timber');
 }
}

export function memorial(d,x,z,h){
 d.block(x,.143,z,.427,.288,.496,base,'timber');
 d.block(x,h/2+.235,z,.293,h,.282,granite,'timber','post');
 d.triangle([x-.147,h+.232,z+.141],[x+.147,h+.232,z+.141],[x,h+.36,z+.141],granite);
 d.panel(x,h*.54+.25,z+.144,.101,h*.59,'memorial','#bdaf91');
}

// The two small guardians stand on the ends of the stone table. Rings
// narrow at the shoulders, with the muzzle turned towards the little gates.
export function tableGuardian(d,x,y,z){
 const s=Math.sign(x);
 d.block(x,y+.074,z,.297,.148,.347,granite,'ashlar');
 const body=[[0,.116,.151,0],[.196,.115,.148,.007],[.356,.076,.075,.053],
  [.412,.112,.102,.067],[.493,.084,.091,.065],[.529,.057,.062,.064]];
 const ring=(i,[h,w,t,dz])=>[x+w*Math.cos(i*Math.PI/3)-s*h*.11,y+.146+h,z+dz+t*Math.sin(i*Math.PI/3)];
 for(let i=0;i<6;i++){
  for(let j=0;j<body.length-1;j++){
   const a=body[j],b=body[j+1];
   d.quad(ring(i,a),ring(i+1,a),ring(i+1,b),ring(i,b),j===2?'#b9442c':moss);
  }
  d.triangle(ring(i,body[5]),ring(i+1,body[5]),[x-s*.056,y+.696,z+.074],moss);
 }
 const u=x-s*.048;
 for(const side of [-1,1]){
  const a=u+side*.079;
  d.triangle([a-.046,y+.622,z+.096],[a+.046,y+.622,z+.096],[a+side*.014,y+.76,z+.064],granite);
  d.block(x+side*.071,y+.279,z+.131,.041,.272,.061,granite,'timber','post');
  d.block(u+side*.043,y+.617,z+.155,.018,.012,.013,ink);
 }
 d.triangle([u-.072,y+.514,z+.146],[u+.072,y+.514,z+.146],[u,y+.363,z+.151],red);
 d.quad([u-.064,y+.595,z+.137],[u+.064,y+.595,z+.137],[u-s*.061,y+.563,z+.243],[u-s*.086,y+.563,z+.243],granite);
 d.block(u-s*.072,y+.557,z+.24,.031,.022,.03,ink);
}

// The 眼力大神 banner is a mapped point beside the line of stone
// monuments. The photograph places successive gates across the lane.
export function matsuoEntrance(d){
 d.block(0,-.531,-.62,4.18,1.071,3.73,base,'ashlar');
 for(const [x,h,z] of [[-1.743,1.088,.605],[-1.321,1.419,.313],[1.76,.713,-.797],[1.25,.916,-1.256]])memorial(d,x,z,h);
 for(const s of [-1,1])for(let i=0;i<5;i++){
  d.block(s*(.948+.239*i),.302,1.054,.172,.606,.174,moss,'timber');
 }
 gate(d,1.127,2.427,.802,false,false);
 gate(d,-.041,2.252,.681,true,'matsuo');
 gate(d,-1.165,2.157,.632,true,false);
 banner(d,-1.77,1.216,'ganriki');
 d.block(0,.288,-2.167,1.611,.569,.614,granite,'timber');
 smallTorii(d,0,.548,-2.086,.698);
}

export function waysideShrine(d,{kind,width,depth,low}){
 const side=width/2;
 d.quad([-side,low,0],[side,low,0],[side,0,0],[-side,0,0],'#92907f','ashlar',.23,.92);
 d.quad([-side,low,-depth],[side,low,-depth],[side,0,-depth],[-side,0,-depth],'#8d8779','ashlar',.18,.67);
 d.quad([-side,0,0],[side,0,0],[side,0,-depth],[-side,0,-depth],'#bdb5a4','timber',1,.49);
 for(const s of [-1,1]){
  const x=s*width/2;
  d.quad([x,low,-depth],[x,low,0],[x,0,0],[x,0,-depth],'#91897b','ashlar',.34,.87);
 }
 if(kind==='shelter'){
  const rise=.504;
  for(const s of [-1,1]){
   const edge=s*(side+.047);
   d.quad([edge,2.21,.089],[0,2.21+rise,.089],[0,2.21+rise,-depth],[edge,2.21,-depth],'#494943','copper');
   d.triangle([edge,2.21,.089],[0,2.21,.089],[0,2.21+rise,.089],wood);
   d.quad([edge,2.146,.107],[0,2.146+rise,.107],[0,2.245+rise,.107],[edge,2.245,.107],ink);
   d.block(edge,2.157,-depth/2,.101,.124,depth+.18,ink,'timber','rail');
   d.block(s*(side-.139),1.099,-depth+.127,.104,2.212,.11,wood,'timber','post');
   if(s>0)for(let i=0;i<5;i++)d.block(side-.091,.418,-.606-i*.53,.186,.836,.181,granite,'timber');
   d.block(s*(side-.142),1.101,-.195,.164,2.203,.164,wood,'timber','post');
  }
  d.block(0,2.133,-.147,width,.165,.196,ink,'timber');
  d.block(0,2.715,-depth/2,.163,.122,depth+.339,ink,'timber');
  for(let i=0;i<7;i++)d.block((i/6-.5)*(width-.38),.371,-.229,.162,.742,.161,granite,'timber');
  for(const s of [-1,1])memorial(d,s*.652,-1.431,s<0?1.111:1.325);
  d.panel(0,1.133,-depth+.044,width,2.27,'boards',wood);
  return;
 }
 const inner=kind==='inner',fox=kind==='fox',main=kind==='mainichi';
 const y=inner?2.072:main?2.682:2.512;
 const front=inner||main?.056:-.328;
 shrineGable(d,width+.046,front,-depth-.044,y,inner?.585:.733,.81);
 d.panel(0,y*.5,-depth+.035,width-.157,y,'boards',wood);
 for(const s of [-1,1]){
  const x=s*(side-.198),h=inner?y:.902;
  d.quad([x,0,-depth],[x,0,front-.139],[x,h,front-.139],[x,h,-depth],wood,'boards');
  const upper=s*(side-.083);
  d.quad([upper,.772,-depth],[upper,.772,front-.152],[upper,.918,front-.152],[upper,.918,-depth],ink);
  d.quad([upper,.918,-depth],[upper,.918,front-.152],[x,.918,front-.152],[x,.918,-depth],wood,'timber');
  for(const z of [front-.193,-depth+.194])d.block(x,y*.5,z,.148,y,.159,wood,'timber','post');
  d.block(x,y-.216,(front-depth)/2,.215,.192,depth+front+.232,ink,'timber');
  for(let j=0;j<5;j++){
   const z=front-(depth+front)*(j+.5)/5;
   d.quad([x,y-.146,z],[x+s*.178,y-.186,z],[x+s*.178,y-.104,z],[x,y-.075,z],wood);
  }
  if(!inner)d.block(x,y*.5,-depth*.5,.121,y,.109,wood,'timber','post');
 }
 if(inner){
  d.panel(0,.946,-.394,width-.358,1.886,'lattice');
  d.noren(0,1.858,-.332,width-.342,.453,5,red,'plain');
  return;
 }
 gate(d,-.181,main?3.016:2.736,fox?1.161:.947,false,kind);
 if(kind==='jizo'){
  d.block(0,.467,-1.866,1.886,.934,.821,granite,'timber');
  for(const side of [-1,1]){
   memorial(d,side*1.278,-1.533,.784);
   tableGuardian(d,side*.795,.929,-1.566);
  }
  for(const x of [-.468,0,.468])smallTorii(d,x,.922,-1.511,.428);
  smallTorii(d,0,1.247,-1.851,.914);
  d.block(0,1.214,-1.876,1.112,.085,.394,granite,'timber');
  offeringBox(d,.579,0,-1.019,.837);
 }else{
  altar(d,kind,main?-1.372:-1.099);
  if(fox){
   banner(d,-1.801,-.154,'byakko');
   banner(d,1.292,-.163,'kuchiire');
  }else if(kind==='princess')banner(d,1.151,-.149,'tamahime');
 }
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
