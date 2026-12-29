// Inari–P2. Number 1002 is an illustrative assignment. The large windscreen
// sits lower on the assistant's side, unlike the older 205.
// https://narasen.mi-ktt.ne.jp/sharyo/２０５系/
const edge='#c9cacc',steel='#a19e9a',dark='#313334',rubber='#171b1e';
const surface=2.39;

function endCap(p,profile,end,z,cab){
 const factor=cab?(profile.at(-1)[0]-.112)/profile.at(-1)[0]:1;
 const face=z+(cab?end*.112:0);
 for(let i=1;i<profile.length;i++){
  const [a,b]=profile[i-1],[x,y]=profile[i];
  const l=[a*factor,b,face],r=[x*factor,y,face];
  p.tri([0,surface,face],l,r,cab?'#172127':steel);
  if(cab){
   p.quad(l,r,[x,y,z],[a,b,z],edge);
   p.beam(l,r,.027,edge);
  }
 }
}

function cabWindows({shell:p,glass:g,display},s,z){
 const yaw=s<0?Math.PI:0;
 const panel=(x,y,w,h,tint,pattern='paper',offset=0)=>p.panel(s*x,y,z+s*offset,w,h,pattern,tint,yaw);
 const left=-1.202,right=1.202;
 panel(-.448,.954,1.508,.222,'#172127');
 panel(.785,1.073,.834,.46,'#172127');
 panel(.337,1.586,.062,1.486,rubber);
 panel(0,2.3595,2.404,.061,rubber);
 for(const [u,v,b]of [[left,.306,1.065],[.368,right,1.303]]){
  const width=v-u,h=2.329-b;
  g.panel(s*(u+v)*.5,b+h*.5,z-s*.025,width,h,'glass','#62859c',yaw);
  // The shade sits below the roof and behind the glass.
  p.panel(s*(u+v)*.5,2.197,z-s*.163,width,.318,'paper','#1c2a30',yaw);
  for(const x of [u,v])p.box(s*x,b+h/2,z-s*.025,.038,h,.058,rubber);
  p.box(s*(u+v)*.5,b,z-s*.025,width,.031,.058,rubber);
  const x=(u+v)/2;
  p.beam([s*(x-.274),b-.056,z+s*.033],[s*(x+.07),b+.337,z+s*.033],.019,rubber);
  p.beam([s*(x-.078),b+.139,z+s*.048],[s*(x+.236),b+.545,z+s*.048],.016,dark);
 }
 p.box(-s*.174,2.173,z-s*.114,1.062,.343,.089,rubber);
 display.panel(-s*.174,2.17,z-s*.021,.936,.289,'nara','#fff',yaw);
 panel(-.97,.965,.325,.161,'#fff','fleet',.006);
 panel(.865,1.034,.415,.222,'#fff','jr',.006);
}

function controls(p,g,s,z){
 // A stepped dashboard spans the lower glass. Three partition windows
 // carry real glass too, offset from the windscreen by a full cab depth.
 const at=z-s*1.57;
 p.box(0,.498,z-s*.39,2.462,.996,.524,'#253036');
 p.box(0,1.034,z-s*.366,2.487,.076,.542,'#434a49');
 p.box(s*.661,1.182,z-s*.418,1.054,.423,.538,'#242c31');
 p.box(s*.664,1.405,z-s*.427,1.086,.041,.563,'#596163');
 p.box(-s*.154,1.138,z-s*.367,.514,.174,.302,dark);
 p.box(-s*.699,1.099,z-s*.2,.47,.071,.143,'#42494b');
 for(let i=-1;i<2;i++)p.box(s*(.636+i*.24),1.249,z-s*.142,.175,.044,.032,'#182227');
 p.box(s*.766,1.131,z-s*1.116,.468,.967,.165,'#232c32');
 p.box(s*.766,1.604,z-s*1.105,.394,.242,.163,'#1e262b');
 p.box(s*.766,.612,z-s*.857,.483,.135,.54,'#222629');
 p.box(0,2.403,z-s*.916,2.675,.074,1.479,dark);
 p.box(0,.493,at,2.657,.986,.065,'#62696a');
 p.box(0,2.164,at,2.657,.452,.065,'#5f6668');
 for(const side of [-1,1]){
  p.box(side*1.236,1.462,at,.185,.952,.065,dark);
  p.box(side*.428,1.462,at,.085,.952,.065,dark);
 }
 p.box(s*.807,1.08,at,.673,.188,.065,'#60676a');
 p.beam([-1.256,1.349,at-s*.057],[1.256,1.349,at-s*.057],.019,'#efb83f',5);
 for(const [u,v,y]of [[-1.144,-.471,.986],[-.386,.386,.986],[.471,1.144,1.174]])
  g.panel(s*(u+v)*.5,(1.938+y)*.5,at,v-u,1.938-y,'glass','#879ba7');
}

function cab({shell:p,display,lights,glass},profile,z,s){
 const x=profile.outside,f=x-.112,face=z+s*.112;
 const yaw=s===1?0:Math.PI;
 p.panel(0,.42,face,2*f,.846,'steel','#c8c2ba',yaw);
 p.panel(0,.524,face+s*.003,2*f-.048,.382,'blue','#fff',yaw);
 p.box(0,.742,face+s*.017,.705,.046,.036,steel);
 p.box(0,.079,face+s*.032,2*f-.286,.048,.043,dark);
 for(const side of [-1,1]){
  const u=side*f;
  p.quad([u,0,face],[side*x,0,z],[side*x,surface,z],[u,surface,face],edge);
  p.beam([u,0,face],[u,surface,face],.026,edge,6);
  p.panel(side*(f+1.202)*.5,1.616,face,f-1.202,1.547,'paper','#172127',yaw);
  const lamp=side*.998;
  for(const y of [.211,.543]){
   p.beam([lamp,y,face],[lamp,y,face+s*.066],.125,dark,10);
   p.beam([lamp,y,face+s*.066],[lamp,y,face+s*.084],.117,edge,10,true);
   const lit=(s===1)===(y>.4);
   const lens=lit?(s===1?lights:display):p;
   const point=i=>[lamp+s*.096*Math.cos(i*Math.PI/6),y+.096*Math.sin(i*Math.PI/6),face+s*.087];
   for(let i=1;i<11;i++)lens.tri(point(0),point(i),point(i+1),lit?'#fff':'#481e19',lit&&s<0?'brake':'paper');
  }
  p.box(side*.866,-.307,face-s*.117,.89,.361,.324,dark);
  const nose=face+s*.046;
  p.quad([side*.421,-.71,nose],[side*1.06,-.71,nose],[side*1.311,-.487,nose],[side*.421,-.487,nose],'#20262a');
  p.box(side*.476,-.212,nose,.164,.051,.048,steel);
  p.beam([side*1.028,-.159,nose],[side*1.028,-.405,nose],.042,rubber);
  p.beam([side*.683,-.148,face],[side*.593,-.665,face],.033,rubber);
  p.beam([side*.593,-.665,face],[side*.338,-.391,face],.033,rubber);
 }
 p.box(0,-.594,face-s*.074,.846,.218,.165,'#292b2e');
 p.box(0,-.272,face,.582,.265,.618,rubber);
 p.box(0,-.243,face+s*.345,.293,.164,.178,dark);
 for(const side of [-1,1])p.box(side*.224,-.246,face+s*.327,.058,.194,.05,'#4d4841');
 p.box(0,-.243,face+s*.436,.153,.064,.016,rubber);
 const hose=[[.675,-.29],[.703,-.675],[.803,-.788],[.925,-.749],[1.02,-.364]];
 for(let i=1;i<hose.length;i++){
  const point=j=>[s*hose[j][0],hose[j][1],face+s*.124];
  p.beam(point(i-1),point(i),.029,rubber,5);
 }
 for(const x of [.669,1.02])p.beam([s*x,-.36,face+s*.103],[s*x,-.232,face+s*.103],.061,steel,6,true);
 cabWindows({shell:p,display,glass},s,face);
 controls(p,glass,s,face);
}

function bellows(p,from,to){
 const span=to-from,center=(from+to)/2;
 for(const side of [-1,1]){
  for(let j=0;j<10;j++){
   const edge=i=>[side*(i%2?.573:.543),from+span*i/10];
   const [u,a]=edge(j),[x,b]=edge(j+1);
   p.quad([u,0,a],[x,0,b],[x,2.237,b],[u,2.237,a],j%2?dark:rubber);
  }
 }
 p.box(0,2.262,center,1.121,.052,span,dark);
 p.box(0,-.049,center,1.121,.098,span,rubber);
}

function runningGear(p,{gauge,deck},center){
 const radius=.399,axle=radius*Math.cos(Math.PI/10)-deck;
 for(const pos of [-6.63,6.63]){
  const m=center+pos;
  p.box(0,-.466,m,1.66,.373,2.792,'#28292a');
  for(const side of [-1,1]){
   for(const dz of [-1.018,1.018]){
    const x=side*gauge/2;
    p.beam([x-.076,axle,m+dz],[x+.076,axle,m+dz],radius,dark,10,true);
   }
   p.panel(side*.972,-.536,m,3.09,.59,'truck','#fff',side*Math.PI/2);
   p.box(side*.93,-.494,m,.073,.158,2.837,dark);
  }
 }
 for(let i=0;i<4;i++){
  const v=center+2.214*(i-1.5);
  p.box(0,-.457,v,2.019,.527,2.126,dark);
  for(const s of [-1,1])p.panel(s*1.016,-.444,v,1.629,.326,'vents','#99968e',s*Math.PI/2);
 }
}

// The paired intakes flank a single fan in the overhead views of car
// 1002 on the Nara Line. Its casing follows the shallow curve of the roof.
// https://note.com/coupy1xb/n/n11c0feb0d405
function airUnit(p,center,deck,motor){
 const top=4.073-deck,length=2.37;
 const lid=[[-1.043,top-.207],[-.92,top-.158],[-.47,top-.039],[.47,top-.039],[.92,top-.158],[1.043,top-.207]];
 p.box(0,top-.294,center,2.086,.174,length*2,steel);
 const front=center-length,back=center+length;
 for(let i=1;i<lid.length;i++){
  const [x,y]=lid[i-1],[u,v]=lid[i];
  p.quad([x,y,front],[u,v,front],[u,v,back],[x,y,back],'#c8c6bf');
  for(const z of [front,back]){
   const bottom=top-.207;
   if(i===1)p.tri([x,y,z],[u,v,z],[u,bottom,z],steel);
   else if(i===lid.length-1)p.tri([x,y,z],[u,v,z],[x,bottom,z],steel);
   else p.quad([x,bottom,z],[u,bottom,z],[u,v,z],[x,y,z],steel);
  }
  if(i===2||i===4)p.quad([x,y+.005,center+.042],[u,v+.005,center+.042],[u,v+.005,back-.087],[x,y+.005,back-.087],'#fff','intake');
 }
 const y=top-.036;
 p.quad([-.457,y,center+.734],[.457,y,center+.734],[.457,y,center+1.648],[-.457,y,center+1.648],'#fff','fan');
 for(const s of [-1,1]){
  p.panel(1.047*s,top-.293,center+1.185,2.27,.096,'vents','#fff',s*Math.PI/2);
  p.beam([s*1.28,2.517,center-9.472],[s*1.28,2.517,center+9.472],.027,edge,5);
 }
 if(!motor)return;
 // Car 3 is the MoHa 205. Keep its collector in line with the wire
 // 5.35 m over the top of the rail throughout the scripted arrival.
 const h=5.35-deck,z=center-5.873;
 for(const side of [-1,1]){
  const x=side*.462;
  p.box(x,2.747,z,.135,.152,2.74,dark);
  for(const end of [-1,1])p.beam([x,2.609,z+end*1.15],[x,2.718,z+end*1.15],.093,edge,6);
  for(const sign of [-1,1]){
   const joint=[x,3.475,z+sign*1.088];
   p.beam([x,2.821,z],joint,.038,dark);
   p.beam(joint,[x,h-.065,z],.031,dark);
  }
 }
 for(const s of [-1,1]){
  p.box(0,h-.033,z+s*.108,1.58,.066,.069,dark);
  p.beam([s*.692,h-.037,z-.121],[s*.692,h-.037,z+.121],.043,steel);
  p.beam([s*.774,h-.048,z],[s*1.01,h-.22,z],.023,dark);
 }
 p.box(0,h-.087,z,1.408,.066,.194,dark);
}

export function addEquipment(bins,profile,car,front,lo,hi){
 const p=bins.shell,{train,deck,outside}=profile,center=train.carCenters[car];
 const arch=[[-outside,surface],[-1.42,2.447],[-1.377,2.49],[-1.13,2.561],[-.63,2.624],
  [.63,2.624],[1.13,2.561],[1.377,2.49],[1.42,2.447],[outside,surface]];
 for(let i=1;i<arch.length;i++){
  const [u,a]=arch[i-1],[x,b]=arch[i];
  p.quad([u,a,lo],[x,b,lo],[x,b,hi],[u,a,hi],i===1||i===arch.length-1?edge:steel,i===5?'roof':'paper');
 }
 if(front){
  const z=front===1?hi:lo;
  p.beam([-.25,2.614,z-front*.91],[-.25,2.814,z-front*.91],.055,edge,6,true);
  p.box(.513,2.672,z-front*.684,.099,.134,.115,steel);
 }
 p.box(0,-.081,center,2*outside,.159,train.carLength,dark);
 for(const s of [-1,1]){
  const z=s<0?lo:hi;
  endCap(p,arch,s,z,s===front);
  if(s===front)cab(bins,profile,z,s);
  else for(const edge of [-1,1]){
   const seam=(outside+profile.inside)*.5;
   p.box(edge*seam,surface*.5,z-s*.042,outside-profile.inside,surface,.084,'#646668');
  }
 }
 if(car)bellows(p,train.carCenters[car-1]+train.carLength/2,lo);
 runningGear(p,profile,center);
 airUnit(p,center,deck,car===2);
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
