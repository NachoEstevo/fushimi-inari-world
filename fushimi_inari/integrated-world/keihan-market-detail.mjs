import {lacquerTray} from './keihan-merchant-display.mjs';
import {ribbon} from './keihan-merchant-crossing.mjs';

const slate='#41464b',stone='#bab6ae',copper='#835238',sash='#43403c';

// Nichimen DSC09758 and IMG_2029 from the July 2024 arcade article both
// show the dark scooter at the right of Inari. Fit it on the existing sill.
function scooter(d,x){
 const dark='#28282d',body='#3c4046',rubber='#1c1c1f';
 for(const u of [x-.458,x+.458]){
  const p=(j,r,z)=>[u+Math.cos(j*Math.PI/6)*r,.354+Math.sin(j*Math.PI/6)*r,z];
  for(let j=0;j<12;j++){
   d.quad(p(j,.109,.033),p(j,.218,.026),p(j+1,.218,.026),p(j+1,.109,.033),rubber);
   d.quad(p(j,.218,.026),p(j,.218,-.114),p(j+1,.218,-.114),p(j+1,.218,.026),dark);
   d.quad(p(j,.082,.041),p(j,.111,.031),p(j+1,.111,.031),p(j+1,.082,.041),stone);
   d.triangle(p(j,.084,.043),p(j+1,.084,.043),[u,.354,.077],j%2?slate:'#908e88');
  }
 }
 // Edge-on silhouette, sloped footwell, saddle and two chrome stalks.
 const line=[[.561,.424],[.714,.748],[.573,.818],[.168,.777],[.018,.511],[-.21,.515],
  [-.35,.848],[-.501,.942],[-.558,.677],[-.297,.397],[.16,.342]];
 const v=(i,z)=>[x+line[i][0],line[i][1],z];
 for(let j=0;j<line.length;j++){
  const k=(j+1)%line.length;
  d.quad(v(j,.088),v(j,-.262),v(k,-.262),v(k,.088),j===2?sash:dark);
 }
 for(const face of [[4,10,0,1,2,3],[4,5,9,10],[5,6,7,8,9]]){
  for(let i=2;i<face.length;i++)d.triangle(v(face[0],.088),v(face[i-1],.088),v(face[i],.088),i%3?body:dark);
 }
 d.block(x+.384,.831,-.092,.566,.099,.397,rubber);
 d.panel(x+.386,.807,.112,.562,.011,'paper','#817c77');
 d.block(x-.489,.933,-.086,.269,.137,.368,dark);
 d.panel(x-.497,.938,.101,.13,.066,'paper','#d3dad5');
 d.block(x-.435,.984,-.046,.079,.052,.57,sash);
 d.block(x-.46,1.108,.143,.02,.218,.016,slate,'paper','post');
 d.block(x-.465,1.214,.151,.102,.091,.039,dark);
 d.panel(x-.465,1.214,.172,.076,.063,'paper','#9faeb4');
 d.block(x-.32,1.089,-.26,.022,.217,.023,slate,'paper','post');
 d.block(x-.313,1.202,-.26,.118,.079,.039,dark);
 d.block(x-.418,.978,.116,.125,.042,.209,rubber);
 d.block(x+.62,.724,.083,.107,.069,.032,'#a74227');
 d.quad([x-.465,.35,.096],[x-.428,.35,.096],[x-.406,.723,.096],[x-.449,.709,.096],stone);
 d.quad([x-.452,.676,.099],[x-.398,.679,.099],[x-.424,.831,.099],[x-.497,.825,.099],'#e77b37');
 d.quad([x+.088,.363,.092],[x+.472,.348,.099],[x+.506,.418,.099],[x+.174,.436,.099],slate);
 d.quad([x+.037,.518,.097],[x+.603,.688,.097],[x+.629,.714,.097],[x+.046,.556,.097],stone);
}

export function sobaFront(d,w){
 const r=w/2-.21,u=-r/2;
 d.block(u,.302,-.203,r-.03,.34,.49,'#dfa568','brickField','post');
 d.panel(u,1.689,-.212,r-.056,1.415,'slats','#866552');
 d.panel(u,.781,-.403,r-.052,.716,'board','#a19986');
 for(const k of [0,1]){
  const y=.466+.312*k;
  lacquerTray(d,u,y,-.16,r-.143,5,k?stone:'#733629',k?'#ca9245':'#ebd698');
  for(let j=0;j<5;j++)d.panel(u+(j-2)*(r-.143)/5,y+.074,.028,.188,.064,'paper',j===2?'#f6dc8f':'#faf5dd');
  d.block(u,y+.005,-.163,r,.041,.418,sash,'board','rail');
 }
 d.block(u,1.102,-.16,r,.053,.443,sash,'board','rail');
 d.block(u,1.151,-.174,r-.083,.038,.039,'#fff4cc','paper','rail');
 for(const x of [-r+.012,u,-.066])d.block(x,.795,.058,.031,.684,.046,'#59463b','board','post');
 d.panel(u-.445,1.706,-.184,.374,.522,'reed','#b6c7d1');
 for(let i=-1;i<=1;i++)d.panel(u-.45,1.622+i*.069,-.179,.263,.015,'paper','#646864');
 d.panel(u+.244,1.627,-.182,.627,.241,'inariBar');
 d.block(.505,1.192,-.541,.908,2.101,.119,'#915035','board','post');
 d.panel(.509,1.587,-.478,.797,1.136,'glass');
 d.noren(.511,2.276,-.33,.92,.331,3,'#9d263c');
 d.panel(.506,.97,-.471,.795,.052,'paper',sash);
 d.panel(1.405,1.231,-.558,.933,2.211,'linen','#dedbd0');
 d.block(.957,1.334,-.294,.092,2.279,.581,copper,'board','post');
 d.block(.996,1.447,.061,.322,.694,.091,'#412b23','board');
 d.panel(1.014,1.448,.111,.238,.627,'rice');
 d.block(1.612,1.946,-.438,.247,.521,.264,'#7c8181');
 d.panel(1.611,2.038,-.296,.165,.191,'glass');
 d.block(1.741,1.443,-.522,.039,1.668,.096,slate,'paper','post');
 d.block(0,1.962,.081,.11,.342,.049,'#b28857','board');
 scooter(d,1.131);
}

// Small running bonds at the scale of the measured facades, not stretched
// over two or three floors. The side walls retain their ordinary plaster.
function brick(d,w,h,tint){
 const n=Math.ceil(w/1.15),m=Math.ceil((h-2.5)/.61),step=(h-2.5)/m;
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  d.panel(w*((i+.5)/n-.5),2.5+(j+.5)*step,.07,w/n,step,'brickField',tint);
 }
}

// The upper arched arcade, lower blind and curved black rail are visible
// at 01:47 from the station. The openings are inset within projected piers.
function makoArcade(d,w){
 const pier='#d8be9f',span=w*.389;
 for(const level of [3.566,6.18]){
  d.panel(0,level+.95,.091,span*2,2.07,'paper','#503d34');
  d.panel(0,level+.977,.098,span*1.8,1.914,'glass');
  d.block(0,level+1.51,.142,2*span,.663,.093,'#b96557','shutter');
  for(const x of [-span,-span*.518,span*.518,span]){
   const r=Math.abs(x)<1?.131:.211;
   d.block(x,level+1.076,.221,r,2.234,.294,pier,'brickField','post');
  }
  d.block(0,level-.045,.189,2*span+.14,.127,.284,'#b18a6d','brickField');
  d.block(0,level+.559,.125,.052,1.213,.035,slate,'paper','post');
  if(level>6){
   for(const y of [level+.071,level+.331,level+.623])d.block(0,y,.419,2*span+.184,.033,.043,slate,'paper','rail');
   for(let j=-10;j<=10;j++)d.panel(j*span/10,level+.353,.426,.024,.585,'paper',sash);
  }
 }
 // The radial brick edging has an actual soffit and a reveal behind it.
 for(const [mid,r]of [[0,.815],[-1.292,.328],[1.292,.328]]){
  const p=(n,r,z)=>[mid+r*Math.cos(n*Math.PI/8),8.056+r*.342*Math.sin(n*Math.PI/8),z];
  for(let j=0;j<8;j++){
   d.quad(p(j,r,.382),p(j,r+.171,.382),p(j+1,r+.171,.382),p(j+1,r,.382),j%2?'#c99f7d':pier);
   d.quad(p(j,r,.112),p(j,r,.382),p(j+1,r,.382),p(j+1,r,.112),copper);
  }
 }
 d.block(0,8.622,.154,w-.28,.14,.259,pier,'brickField');
}

export function marketUpper(d,{kind,wall},w,h){
 if(['mako','gou','pharmacy','wedding'].includes(kind))brick(d,w,h,kind==='gou'?'#8d736b':wall);
 if(kind==='mako'){
  makoArcade(d,w);
 }else if(kind==='gou'||kind==='wedding'){
  ribbon(d,0,kind==='wedding'?4.428:4.596,w*.717,kind==='gou'?1.653:1.565,3,true);
 }else if(kind==='pharmacy'){
  for(const v of [3.68,6.585]){
   d.block(0,v+1.008,.105,w-.861,1.999,.071,'#5f5548');
   d.panel(0,v+.903,.149,w-1.163,1.806,'glass');
   for(const x of [-.386,-.207,.021,.236,.388])d.panel(w*x,v+.957,.159,.062,1.844,'paper',stone);
   for(let i=0;i<4;i++)d.block(0,v+.097+i*.173,.358,w-.824,.051,.043,sash,'paper','rail');
   for(let i=-4;i<=4;i++)d.panel(i*.61,v+.299,.368,.035,.709,'paper',slate);
   d.block(0,v+.01,.202,w-.279,.123,.411,'#be9c7a','brickField');
  }
  for(const x of [-1,1])d.block(x*w*.46,6.451,.196,.45,6.428,.32,'#c39d76','brickField','post');
 }else if(kind==='uji'){
  d.panel(0,h/2+1.372,.069,w-.022,h-2.781,'linen','#e9c888');
  ribbon(d,0,5.902,1.457,1.912,2);
  d.block(0,4.437,.23,1.764,1.867,.323,'#514d4b','shutter','post');
  for(let i=0;i<14;i++)d.panel(0,3.614+i*.127,.399,1.736,.023,'paper','#3b3939');
 }else return false;
 return true;
}

// Between Cafe Gou and the tea shop, the July 2024 photo and 01:59 walk
// show a blue canopy, flower pots and a run of dark timber-framed sliding
// panes. The upper setback and split between the two parcels are inferred.
export function blueReturn(d,w,h){
 const tall=h>8,tone=tall?'#435363':'#516176',trim='#ded8c8';
 if(tall){
  d.panel(0,7.653,.069,w-.056,4.984,'linen','#dbbf87');
  d.block(w*.246,7.844,.091,w*.345,2.684,.051,'#787773','shutter','post');
  d.block(0,9.938,.143,w,.639,.222,tone,'shutter');
  d.block(-w*.223,8.122,.122,.053,2.849,.082,trim,'paper','post');
 }
 d.panel(0,4.302,.088,w-.029,3.471,'shutter',tone);
 const x=tall?-.694:.536;
 ribbon(d,x,4.497,2.162,1.147,3);
 d.block(x+.713,4.503,.223,.673,1.237,.116,slate,'shutter');
 d.block(0,2.536,.13,w,.323,.291,trim,'linen');
 d.block(w/2-.138,1.287,.052,.238,2.455,.165,trim,'paper','post');
 d.block(-w/2+.138,1.287,.052,.238,2.455,.165,trim,'paper','post');
 const count=tall?5:4,pitch=(w-.63)/count;
 for(let i=0;i<count;i++){
  const u=(i+.5-count/2)*pitch,z=i%2?-.143:-.211;
  d.panel(u,1.347,z,pitch-.021,1.989,i%3||tall?'glass':'window','#c4c3b7');
  d.block(u-pitch/2,1.316,-.066,.071,2.166,.198,'#503c33','board','post');
  d.panel(u,.455,z+.031,pitch,.361,'wall','#756252');
  d.block(u,1.109,z+.036,pitch,.037,.048,slate,'paper','rail');
  if(i===1||i===count-1)d.panel(u+.043,1.564,z+.019,.338,.291,i===1?'floral':'reed','#d9d5b8');
 }
 d.block(0,.221,-.221,w-.383,.152,.512,slate,'tile','rail');
 if(!tall){
  d.panel(-w*.268,1.83,-.036,1.149,.42,'shutter','#645951');
  d.panel(-w*.31,1.818,-.026,.431,.158,'floral','#c5b09e');
  d.block(-w*.24,1.295,-.026,.036,.841,.064,stone,'paper','post');
  for(const y of [.966,1.623])d.block(-w*.24,y,-.091,.036,.044,.166,stone);
 }
 const corner=tall?w*.355:-w*.388;
 d.block(corner,.157,.021,.719,.279,.338,'#756961','tile');
 for(const s of [-1,1]){
  const u=corner+s*.176;
  d.block(u,.411,-.008,.287,.253,.294,s>0?'#d2cebb':'#999288');
  d.block(u,.526,-.002,.311,.034,.321,stone);
  for(let j=0;j<19;j++){
   const y=.51+.014*(j%3),x=u+.037*(j%7-3),l=.096*Math.sin(j*2.5);
   const z=.101+.057*Math.cos(j*4.4);
   d.triangle([x-.042,y,z],[x+.043,y,z],[x+l,y+.091+.03*(j%5),z-.033*Math.sin(j*3.04)],
    (j+1)%5?j%2?'#829440':'#758742':s>0?'#c53165':'#f17c9c');
   if(j%3===2){
    const v=y+.096+.023*(j%5);
    d.quad([x-.017,v,z+.031],[x+.012,v-.008,z+.041],[x+.031,v+.027,z+.038],[x-.022,v+.034,z+.028],j%2?'#f69aa5':'#d97499');
   }
  }
 }
}

// Point-of-sale racks with a shallow tilt, merchandising cards and side cage.
// Their outer feet sit behind the canopy roller and the walking wall line.
export function pharmacyRacks(d,w){
 const ivory='#f5e6cd',wine='#a5433d';
 for(const side of [-1,1]){
  const u=side*w*.192,dx=side*.093;
  d.block(u,.204,.031,.629,.105,.21,slate,'paper','rail');
  for(const x of [u-.297,u+.297])d.block(x,.872,.079,.023,1.42,.03,stone,'paper','post');
  for(let i=0;i<4;i++){
   const v=.254+.302*i,z=.146-i*.019;
   d.block(u,v,z-.078,.619,.047,.174,i%2?wine:slate,'paper','rail');
   for(let j=-2;j<=2;j++){
    const x=u+j*.113;
    d.panel(x,v+.132,z,.11,.183,i%2?'wrappers':'floral',j===0?ivory:'#ead3cd');
    d.panel(x,v+.031,z+.009,.089,.049,'paper',j===1?'#ffffa1':ivory);
   }
   d.panel(u,v+.071,z+.01,.609,.019,'paper','#ce7a77');
  }
  d.block(u,1.537,.082,.58,.196,.048,wine,'paper','post');
  d.panel(u+.003,1.537,.112,.526,.167,'wrappers');
  d.panel(u+dx,1.736,.079,.184,.138,'screen','#ffd58d');
 }
}

// The cafe menu is angled back against the reveal. Reuse the photographed
// shop's panel rhythm, with illustrative dishes and no invented prices.
export function cafeMenu(d,x,tint){
 for(const s of [-1,1]){
  const u=x+s*.355;
  d.quad([u-.031,.136,.138],[u+.031,.136,.138],[u+.028,1.202,-.034],[u-.028,1.202,-.034],copper);
 }
 d.panel(x,.783,.062,.752,.816,'board',copper,.066);
 d.panel(x,.784,.071,.696,.759,'paper',tint,.061);
 for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
  const u=x+i*.218,y=.552+j*.237,z=.126-j*.038;
  const edge=n=>[u+.072*Math.cos(n*Math.PI/4),y+.061*Math.sin(n*Math.PI/4),z];
  for(let k=0;k<8;k++)d.triangle(edge(k),edge(k+1),[u,y,z+.023],
   k%3===1?'#f0dfb7':(i+j)%2?'#c7934a':'#a75638');
  d.panel(u,y-.086,z+.011,.101,.015,'paper','#f8e8b9');
 }
}

// Two small hand-painted masks flank the chalkboard at Marumochiya.
// Earlyart's counter photographs establish their shape and accents.
export function mochiWindow(d){
 const stroke=(a,b,c,color)=>{
  if((b[0]-a[0])*(c[1]-a[1])>(c[0]-a[0])*(b[1]-a[1]))d.triangle(a,b,c,color);
  else d.triangle(a,c,b,color);
 };
 d.panel(-.502,1.514,-.86,2.299,1.811,'slats','#76584c');
 d.block(-.757,1.495,-.773,.593,.462,.094,copper,'board');
 d.panel(-.757,1.502,-.719,.548,.421,'paper','#35322c');
 for(let k=0;k<6;k++)d.panel(-.802,1.628-k*.045,-.711,.305-.013*k,.013,'paper','#d9d8c1');
 for(const k of [-1,1]){
  const x=-.757+k*.443,z=-.669;
  for(const s of [-1,1]){
   const u=x+s*.084,w=x+s*.059;
   const a=[u,1.612,z],b=[w,1.465,z],c=[x,1.394,z+.089],e=[x,1.593,z+.047];
   stroke(a,b,c,'#fff8e4');stroke(c,e,a,'#f7edda');
   stroke(a,[x+s*.091,1.682,z-.005],e,'#ead6b7');
   stroke([u,1.635,z+.012],[w,1.601,z+.033],[w,1.617,z+.035],'#ce351d');
   stroke([u,1.564,z+.032],[x+s*.021,1.531,z+.059],[w,1.566,z+.055],'#3c2926');
   stroke([w,1.491,z+.036],[w,1.514,z+.038],[x+s*.011,1.471,z+.093],'#c64224');
  }
 }
 d.block(.004,.554,-.09,.929,.869,.12,'#bd7b3c','wall','post');
 d.block(.008,.981,-.143,.942,.04,.235,'#d8a26a');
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
