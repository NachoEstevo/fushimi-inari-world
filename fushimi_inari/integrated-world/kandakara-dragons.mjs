import {Vector3} from 'three';

// The stone guardians hold gilded wish jewels. Earth is on the visitor's left,
// Heaven on the right. The pose, coils, plinth and carving are interpretations.
// https://totteoki.kyoto.travel/34412/
const granite=0x9d9c8e,rock=0x87877c,edge=0xb9b9aa,shade=0x5e615c,depth=0x373d39;
const tau=Math.PI*2;

function plinth(face,foot){
 const corners=[[-1,.82],[-.82,1],[.82,1],[1,.82],[1,-.82],[.82,-1],[-.82,-1],[-1,-.82]];
 const section=(h,r)=>corners.map(([x,z])=>[x*r,h,z*r]);
 const profiles=[
  [foot,.404,0x5b6053],[.056,.404,0x777b6c],[.085,.388,0x979688],[.109,.385,0x4a4e45],
  [.116,.352,0x62635d],[.14,.345,granite],[.335,.345,0x76776b],[.362,.36,shade],
  [.372,.388,granite],[.417,.388,edge],[.445,.352,rock]
 ];
 let prev=section(foot,.404);
 for(let j=1;j<profiles.length;j++){
  const [height,radius]=profiles[j];
  const ring=section(height,radius),tint=profiles[j-1][2];
  for(let i=0;i<8;i++){
   const next=(i+1)%8;
   face([prev[i],prev[next],ring[next],ring[i]],tint,(i%2?.98:.84)*(.97+.047*Math.cos(i*j)));
  }
  prev=ring;
 }
 // Grade the upper slab into the shadow cast by the coil.
 const socket=section(.445,.286);
 for(let i=0;i<8;i++){
  const k=(i+1)%8;
  face([prev[i],prev[k],socket[k],socket[i]],rock,.83);
  face([socket[i],socket[k],[0,.445,0]],shade,.69);
 }
 // Moss confined to the rain shadow under the projecting cap.
 for(let i=0;i<11;i++){
  const x=-.267+i*.052;
  face([[x,.333,.346],[x+.055,.333,.346],[x+.023,.33-.023*(2+Math.cos(i*5)),.346]],0x616951,.76);
 }
}

// Transport the section normal along the winding spine. The same tapered
// sections cut antlers, whiskers and talons without cylinders at each bend.
function carve(face,line,tint,n=7){
 const path=line.map(([x,y,z])=>new Vector3(x,y,z));
 const sections=[];
 let across=new Vector3(1,0,0),prev;
 for(let i=0;i<line.length;i++){
  const center=path[i],axis=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize();
  if(Math.abs(axis.dot(across))>.99)across.set(0,1,0);
  const up=new Vector3().crossVectors(axis,across).normalize();
  across.crossVectors(up,axis).normalize();
  const [,,,r,d=r]=line[i],ring=[];
  for(let j=0;j<n;j++){
   const a=tau*j/n;
   ring.push(center.clone().addScaledVector(across,r*Math.cos(a)).addScaledVector(up,d*Math.sin(a)).toArray());
  }
  if(i)for(let j=0;j<n;j++){
   const k=(j+1)%n;
   const pts=line[i-1][3]?[prev[j],prev[k],ring[k]]:[prev[j],ring[k]];
   if(r)pts.push(ring[j]);
   face(pts,tint,.94+.08*Math.sin(i*7+j*2));
  }
  sections.push(ring);
  prev=ring;
 }
 return sections;
}

function scutes(face,rings,spine){
 // Each folded scale borrows the corners of a facet from the actual coil,
 // avoiding freestanding chips on the tight turn around the front feet.
 for(let i=3;i<16;i++){
  const a=spine[i],b=spine[i+1];
  for(let j=0;j<10;j++){
   const k=(j+1)%10;
   const ring=[rings[i][j],rings[i][k],rings[i+1][k],rings[i+1][j]];
   const center=ring[0].map((x,q)=>(x+ring[1][q]+ring[2][q]+ring[3][q])*.25);
   const normal=center.map((x,q)=>x-(a[q]+b[q])*.5);
   if(i<10?normal[1]<-.043:normal[2]<-.025)continue;
   const peak=center.map((x,q)=>x+.134*normal[q]+(b[q]-a[q])*.224);
   for(let m=0;m<4;m++)face([ring[m],ring[(m+1)%4],peak],m===2?0x737567:granite,m===0?.91:.82);
  }
 }
}

function head(face,heaven){
 const lift=heaven?.029:0;
 const at=([x,y,z,...r])=>[x,y+lift+.09*z,z,...r];
 const sweep=(line,color=granite,n)=>carve(face,line.map(at),color,n);
 // Forehead and projecting muzzle. The open jaw has an inlaid shadow
 // between the two carved lips. Leave clearance above the wish jewel.
 sweep([[0,1.19,-.166,.083,.069],[0,1.20,-.081,.163,.129],[0,1.211,.034,.175,.128],
  [0,1.2,.116,.142,.089],[0,1.163,.194,.103,.061],[0,1.172,.265,.112,.073],[0,1.166,.298,.091,.045],[0,1.155,.315,0]],rock,10);
 const drop=heaven?.058:.025;
 sweep([[0,1.14,.036,.089,.04],[0,1.098,.165,.09,.031],[0,1.114-drop/2,.262,.092,.042],[0,1.116-drop/2,.283,0]],depth);
 sweep([[0,1.122,.015,.103,.042],[0,1.064,.139,.102,.036],[0,1.088-drop,.235,.096,.029],
  [0,1.113-drop,.272,.087,.027],[0,1.12-drop,.279,0]],granite,8);
 for(const s of [-1,1]){
  const p=(...a)=>at([s*a[0],...a.slice(1)]);
  const lock=(line,tint=granite,n=5)=>sweep(line.map(([x,...r])=>[x*s,...r]),tint,n);
  // Forked, swept-back antlers and lance-shaped ears.
  lock([[.075,1.263,-.05,.051],[.118,1.373,-.098,.041],[.154,1.419,-.185,.032],
   [.191,1.51,-.225,.019],[.193,1.548,-.261,0]],edge,6);
  lock([[.128,1.395,-.152,.027],[.128,1.465,-.126,.02],[.147,1.507,-.143,0]],granite);
  lock([[.129,1.23,-.049,.045],[.204,1.284,-.124,.052,.027],[.277,1.352,-.178,0]],rock);
  // Carved ridges flare away from the cheek. Separate the lobes with dark
  // undercuts that remain legible when the face is in its own shadow.
  for(let i=0;i<4;i++){
   const h=1.24-.057*i;
   lock([[.078,h,.004,.052],[.184,h-.009,-.021,.056],[.242,h+.021,-.077,.043],
    [.275-i*.008,h+.066,-.179,0]],i%2?rock:granite,5);
  }
  // Hooded brow, slanted socket and the recessed pupil.
  lock([[.018,1.226,.15,.025],[.069,1.264,.143,.036],[.134,1.291,.078,.041],[.205,1.324,.016,0]],edge,6);
  lock([[.062,1.213,.152,.022],[.099,1.223,.144,.032],[.146,1.243,.108,0]],0x373932,7);
  face([p(.065,1.216,.177),p(.093,1.231,.18),p(.117,1.235,.164),p(.094,1.207,.18)],edge);
  face([p(.087,1.222,.181),p(.099,1.226,.181),p(.094,1.207,.181)],depth);
  lock([[.053,1.196,.156,.014],[.105,1.18,.134,.025],[.178,1.208,.069,.017],[.205,1.25,.036,0]],granite);
  lock([[.038,1.197,.269,.027],[.061,1.215,.288,.028],[.068,1.229,.307,0]],granite,6);
  face([p(.043,1.209,.305),p(.067,1.22,.313),p(.078,1.201,.299)],depth);
  // Tusks and curling whiskers.
  lock([[.078,1.145,.255,.025],[.082,1.109,.276,.015],[.068,1.076-drop*.3,.268,0]],edge);
  lock([[.074,1.15,.241,.022],[.154,1.127,.255,.016],[.233,1.17,.209,.013],
   [.283,1.228,.151,.011],[.251,1.262,.14,0]],edge,5);
  lock([[.059,1.085-drop,.212,.018],[.077,1.043-drop,.171,.021],[.066,1.029-drop,.123,0]],rock);
 }
}

function wishJewel(face){
 const point=(i,j)=>{
  const a=tau*i/12,b=Math.PI*j/8,r=.106*Math.sin(b);
  return [r*Math.cos(a),.89-.106*Math.cos(b),.226+r*Math.sin(a)];
 };
 for(let j=0;j<8;j++)for(let i=0;i<12;i++){
  const quad=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)];
  if(j===0)quad.shift();
  if(j===7)quad.pop();
  const glint=i===3&&j===5||i===4&&j===6;
  const tint=glint?0xfff7be:j<2?0xaa6821:j===3?0xce8122:j<6?0xf9b334:0xffdc69;
  face(quad,tint,glint?2.1:1+.22*Math.cos(i*1.7+j));
 }
}

export function guardianDragon(panels,side,foot){
 plinth(panels.face,foot);
 const angle=side===-1?.36:-.41,c=Math.cos(angle),s=Math.sin(angle);
 const face=(v,...args)=>panels.face(v.map(([x,y,z])=>[x*c+z*s,y,z*c-x*s]),...args);
 // The tail emerges from a tight coil at the feet. Reverse its sweep on
 // the opposite pedestal and narrow the throat before it joins the skull.
 const coil=[[.241,.884,-.083,0],[.3,.813,-.104,.045],[.282,.699,-.117,.066],
  [.171,.571,-.185,.084],[-.017,.541,-.219,.101],[-.199,.535,-.153,.1],[-.237,.54,.042,.102],
  [-.137,.543,.195,.104],[.056,.544,.224,.1],[.199,.558,.124,.108],[.197,.611,-.053,.119],
  [.082,.721,-.12,.146],[-.062,.774,-.084,.14],[-.094,.896,-.041,.121],[-.05,1.028,-.097,.118],
  [.004,1.13,-.142,.132],[.005,1.209,-.06,.11]];
 const spine=coil.map(([x,...r])=>[side*x,...r]);
 scutes(face,carve(face,spine,rock,10),spine);
 for(let j=0;j<5;j++){
  const h=.694+j*.083,u=side*(.099-j*.046);
  carve(face,[[u,h,-.176,.054],[u+side*.027,h+.029,-.248,.036],[u+side*.057,h+.101,-.314,0]],granite,5);
 }
 for(const sign of [-1,1]){
  const limb=(line,tint=rock,n=6)=>carve(face,line.map(([x,...r])=>[sign*x,...r]),tint,n);
  limb([[.068,.716,-.072,.107],[.191,.682,.012,.086],[.226,.726,.12,.062],[.153,.817,.186,.054],[.106,.852,.211,.053]],granite,7);
  // Flame-like flanges trail back from the elbow.
  for(const h of [0,.049]){
   limb([[.203,.708+h,.098,.038],[.265,.731+h,.082,.032],[.303,.788+h,.008,0]],granite,5);
  }
  for(let i=0;i<3;i++){
   const y=.824+i*.045;
   limb([[.121,.851,.189,.031],[.114,y,.239,.024],[.084,y+.01,.288,.015],[.049,y+.026,.303,0]],edge,5);
  }
  limb([[.131,.657,-.103,.116],[.222,.582,-.076,.119],[.228,.525,.048,.077],[.236,.477,.113,.067],[.232,.478,.18,0]],rock);
  for(let i=0;i<3;i++){
   const x=.216+i*.038;
   limb([[x,.482,.103,.024],[x,.47,.166,.023],[x,.446,.197,0]],granite,4);
  }
 }
 head(face,side===1);
 wishJewel(face);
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
