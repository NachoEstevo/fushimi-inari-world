import {pottedPlant,wainscot} from './mountain-stall-fittings.mjs';
import {boxedStock} from './keihan-merchant-display.mjs';

// Private buildings along the north return. The narrow projecting roofs
// and closed street windows follow the approach photograph. Side walls,
// the hidden back wings and the detached shed are inferred from outlines.
const wood='#7c5338',cedar='#a07049',dark='#483025',plaster='#e3d3b7';
const tile='#454d50',under='#332d26',stoneColor='#918d81';

export function sash(d,x,y,z,w,h,shut=false){
 d.block(x,y,z,w+.124,h+.142,.118,dark,'timber');
 d.panel(x,y,z+.068,w,h,shut?'lattice':'glass',shut?'#e1bea2':'#c2b697');
 for(const s of [-1,1])d.block(x,y+s*h/2,z+.081,w+.178,.065,.082,cedar,'timber','rail');
 d.block(x,y,z+.075,.052,h,.038,wood,'timber','post');
}

export function awning(d,x,y,z,w,projection){
 const l=x-w/2,r=x+w/2,f=z+projection;
 d.quad([l,y,f],[r,y,f],[r,y+.189,z],[l,y+.189,z],tile,'copper');
 d.quad([l,y-.076,f],[r,y-.076,f],[r,y+.11,z],[l,y+.11,z],wood,'boards');
 d.block(x,y-.048,f,w+.098,.127,.091,dark,'timber','rail');
 for(const u of [l,r]){
  d.quad([u,y-.076,f],[u,y,f],[u,y+.189,z],[u,y+.11,z],wood,'timber');
 }
 const count=Math.ceil(w/.803);
 for(let i=0;i<count;i++){
  const u=l+w*(i+.5)/count;
  d.quad([u,y-.149,f],[u+.068,y-.149,f],[u+.068,y+.051,z],[u,y+.051,z],cedar,'timber');
  d.quad([u,y-.149,f],[u,y-.064,f],[u,y+.118,z],[u,y+.051,z],dark);
 }
}

// The ridge runs parallel to the path. Each cross section includes both
// fascia boards, the inner shadow line and a timber gable at either end.
export function longRoof(d,x,w,z,depth,y,rise,color){
 const m=z-depth/2;
 for(const side of [-1,1]){
  const e=m+side*(depth/2+.107),u=x-w/2-.074,v=x+w/2+.074;
  d.quad([u,y,e],[v,y,e],[v,y+rise,m],[u,y+rise,m],color,'copper');
  d.block(x,y-.066,e,w+.164,.13,.106,under,'timber','rail');
  for(const a of [u,v]){
   d.triangle([a,y-.073,e],[a,y-.073,m],[a,y+rise,m],wood);
   d.quad([a,y-.078,e],[a,y+.012,e],[a,y+rise+.008,m],[a,y+rise-.082,m],dark);
  }
 }
 d.block(x,y+rise+.012,m,w+.275,.133,.18,tile,'timber');
}

export function gableWindow(d,w,z,top,width){
 const a=z-width/2,b=z+width/2;
 const x=w-Math.sign(w)*.018;
 d.quad([x,top-1.045,a],[x,top-1.045,b],[x,top,b],[x,top,a],'#b0a998','glass');
 for(let i=0;i<=6;i++){
  const v=a+i*width/6;
  d.quad([w,top-1.067,v],[w,top-1.067,v+.039],[w,top+.024,v+.039],[w,top+.024,v],wood);
 }
}

export function hillsideHome(d,{kind,width,depth,low,plan}){
 const main=kind==='home',hut=kind==='hut',half=width/2;
 const eave=main?2.93:hut?2.35:2.64,back=main?5.83:depth;
 longRoof(d,0,width,0,back,eave,main?1.08:.777,hut?'#475753':tile);
 // Narrow kitchen extension on the actual return edge of 626313778.
 if(main)longRoof(d,(plan[4][0]+plan[7][0])/2,plan[7][0]-plan[4][0],-5.62,1.55,eave-.36,.293,tile);
 for(const [i,[x,z]]of plan.entries()){
  const [u,v]=plan[(i+1)%plan.length];
  const side=Math.abs(u-x)<.075;
  const y=Math.min(z,v)<-6?eave-.383:eave-.035;
  d.quad([x,low,z],[u,low,v],[u,.079,v],[x,.079,z],'#a7a291','ashlar',.22,.75);
  const n=Math.ceil(Math.hypot(x-u,z-v)/3.03);
  for(let j=0;j<n;j++){
   const a=j/n,b=(j+1)/n;
   const p=(t,h)=>[x+(u-x)*t,h,z+(v-z)*t];
   d.quad(p(a,.052),p(b,.052),p(b,y),p(a,y),side&&!hut?plaster:wood,side&&!hut?'timber':'boards',.57,.97);
  }
  if(side)d.block(x,y/2,z,.111,y,.107,wood,'timber','post');
 }
 for(const s of [-1,1]){
  const u=s*(half+.075);
  for(const y of [.17,.962,eave-.156])d.quad([u,y,0],[u,y,-back],[u,y+.092,-back],[u,y+.092,0],wood);
  if(!hut)gableWindow(d,u,-back*.53,eave-.394,back*.43);
 }
 for(const y of [.122,eave-.245])d.block(0,y,.117,width,.144,.11,dark,'timber','rail');
 const windows=main?6:2;
 const w=width/windows;
 for(let i=0;i<windows;i++){
  const x=(i+.5)*w-half;
  d.block(x-w/2+.062,eave/2,.062,.122,eave,.121,dark,'timber','post');
  if(i===0||main&&i===4){
   d.block(x,1.075,.089,w-.286,2.042,.171,cedar,'boards');
   d.panel(x,1.536,.181,w-.439,.772,hut?'boards':'glass',hut?wood:'#b7af92');
   d.block(x+.242,1.057,.186,.038,.138,.039,'#c6ae7c');
   d.block(x,(low+.12)/2,.249,w-.109,.12-low,.491,'#a7a595','ashlar');
   d.block(x,.101,.274,w-.086,.075,.553,'#a7a595','timber');
  }else{
   wainscot(d,x,0,.082,w-.158,.796);
   sash(d,x,1.448,.129,w-.517,1.001,hut||i%3===1);
  }
 }
 awning(d,0,2.151,.044,width+.112,main?.746:.536);
 const pipe=half-.243;
 d.block(pipe,1.068,.201,.071,2.311,.078,'#5c5143','timber','post');
 for(const y of [.52,1.666])d.block(pipe,y,.196,.099,.063,.108,'#8b775d');
 if(!hut){
  d.block(-half+.244,1.41,.205,.224,.295,.192,'#d4cabc');
  d.panel(-half+.244,1.446,.307,.184,.059,'paper','#5d493d');
 }
}

// Last bend before the marked Meichiku precinct. The photograph shows
// an ochre return with red trim. No named shrine is assigned to this wing.
export function lowerReturn(d,{plan,low,width}){
 const red='#a44732';
 for(let i=0;i<plan.length;i++){
  const [x,z]=plan[i],[u,v]=plan[(i+1)%plan.length];
  d.quad([x,low,z],[u,low,v],[u,.41,v],[x,.41,z],'#928d7f','ashlar',.217,.8);
  d.quad([x,.395,z],[u,.395,v],[u,2.883,v],[x,2.883,z],'#ddd1ab','timber');
  d.block(x,1.562,z,.098,2.594,.121,red,'timber','post');
 }
 const x=(plan[1][0]+plan[2][0])/2;
 longRoof(d,x,plan[2][0]-plan[1][0],0,6.307,2.904,1.12,tile);
 longRoof(d,3.57,1.81,0,3.746,2.828,.478,tile);
 for(let i=0;i<6;i++){
  const a=(i-2.5)*width/6;
  d.block(a-width/12,1.379,.051,.108,2.674,.154,red,'timber','post');
  d.panel(a,1.843,.041,width/6-.124,.662,'glass','#87947a');
 }
 for(const h of [.449,1.486,2.211])d.block(0,h,.09,width,.083,.086,red,'timber','rail');
 awning(d,0,2.473,.071,width+.106,.342);
}

// The downhill view shows a white upright drinks case against the
// west jamb of 梶亭, an open bench and a recessed offering shelf.
function drinksCase(d,x){
 d.block(x,.965,-.503,.915,1.92,.849,'#eee9dd');
 d.quad([x+.462,.182,-.088],[x+.462,.182,-.879],[x+.462,1.781,-.879],[x+.462,1.781,-.088],'#fff','kirin');
 d.panel(x,1.329,-.072,.829,.936,'case');
 d.block(x+.253,.678,-.053,.234,.288,.068,'#858875');
 d.panel(x+.253,.742,-.012,.159,.056,'paper','#ce652e');
 d.block(x,.282,-.062,.651,.167,.071,'#3e3a35');
 d.panel(x,.296,-.019,.544,.096,'paper','#71695b');
 d.panel(x,.093,-.068,.758,.048,'lattice');
}

export function kajiTei(d,{width,low,plan}){
 const half=width/2;
 // The rear T-shaped wing shares this outline. Keep the street bay open.
 for(let i=1;i<plan.length;i++){
  const [x,z]=plan[i],[u,v]=plan[(i+1)%plan.length];
  const y=Math.min(z,v)<-7.1?3.716:2.73;
  const west=i===plan.length-1;
  const corner=west?-1.163:v;
  d.quad([x,low,z],[u,low,corner],[u,y,corner],[x,y,z],wood,'boards',.24,.99);
  if(west)d.quad([u,2.171,corner],[u,2.171,0],[u,y,0],[u,y,corner],dark,'boards');
 }
 longRoof(d,-1.907,11.339,-6.301,7.662,3.712,1.196,tile);
 longRoof(d,4.146,1.366,-7.31,3.531,3.259,.497,tile);
 longRoof(d,0,width,0,6.602,2.707,.97,tile);
 d.panel(-1.907,3.14,-6.31,11.32,1.168,'boards',wood);
 d.block(0,low/2,-1.024,width,-low,2.056,'#a69884','ashlar');
 d.panel(0,1.379,-2.028,width,2.77,'boards','#764329');
 d.block(0,2.45,-.12,width,.41,.218,wood,'boards','rail');
 d.block(-half+.104,1.253,-.143,.153,2.523,.167,'#ba462c','timber','post');
 d.block(half-.166,1.253,-1.149,.175,2.523,.192,'#ba462c','timber','post');
 awning(d,0,2.271,.074,width-.05,.329);
 sash(d,-.28,1.583,-1.893,3.106,.81,true);
 boxedStock(d,-.278,.651,-1.448,3.152,12,['#c99256','#bd4f35','#be8844','#8b9958']);
 boxedStock(d,-.846,.927,-1.453,1.984,8,['#f3dbb9','#bea58a','#eeb68e'],'brocade');
 d.panel(.726,1.224,-1.441,.873,.717,'stock','#d6d3bb');
 d.block(-.839,1.245,-1.428,2.017,.053,.301,wood,'timber');
 for(const x of [-1.519,-.849,-.179]){
  d.block(x,1.381,-1.406,.608,.233,.208,'#c59355','boards');
  d.panel(x,1.394,-1.297,.259,.139,'paper','#eecf9e');
 }
 for(const x of [-1.863,.163,1.274])d.block(x,1.22,-1.249,.064,1.243,.094,cedar,'timber','post');
 d.block(-.27,.301,-1.428,3.19,.602,.489,wood,'boards');
 d.block(-.721,.463,-.566,2.728,.096,.529,'#976445','timber');
 for(const x of [-1.891,-.72,.472])d.block(x,.214,-.63,.119,.424,.289,dark,'timber','post');
 pottedPlant(d,-2.295,.007,-.476,.166,'#9e5b3d');
 drinksCase(d,half-.724);
}

// 林亭 looks onto the bend. The survey edge overlaps the mapped path at
// its west end. Keep the upper facade inset and recess the open counter
// further, so the lantern, card stand and table all fit behind that edge.
export function hayashiTei(d,{plan,width,low}){
 const half=width/2,front=-1.29;
 const ring=plan.map(([x,z])=>[x,Math.min(front,z)]);
 for(let i=0;i<ring.length-1;i++){
  const [x,z]=ring[i],[u,v]=ring[i+1];
  d.quad([x,low,z],[u,low,v],[u,.136,v],[x,.136,z],'#837c72','ashlar',.29,.86);
  d.quad([x,.13,z],[u,.13,v],[u,4.903,v],[x,4.903,z],plaster,'timber',.64,.81);
  d.block(x,2.444,z,.126,4.92,.136,dark,'timber','post');
 }
 d.block(0,low/2,front-.885,width,-low,1.77,'#a09b8b','ashlar');
 d.block(0,3.77,-1.987,width,2.274,1.398,plaster,'timber');
 longRoof(d,0,width,front,8.197,4.953,1.217,tile);
 longRoof(d,0,width,-8.91,3.612,4.79,.689,tile);
 longRoof(d,-3.066,6.24,-12.04,7.076,4.744,.903,tile);
 longRoof(d,6.768,1.445,-5.385,3.282,4.919,.436,tile);
 for(const [x,z] of [[half+.093,-3.468],[7.531,-6.951],[half+.093,-10.449]]){
  gableWindow(d,x,z,2.213,2.157);
  for(const y of [.236,2.412,4.717])d.quad([x,y,z+1.413],[x,y,z-1.413],[x,y+.087,z-1.413],[x,y+.087,z+1.413],wood);
 }
 for(const s of [-1,1]){
  const x=s*3.574;
  sash(d,x,3.896,front+.053,3.966,1.331,true);
  for(let j=0;j<3;j++)d.block(x+(j-1)*1.039,3.886,front+.145,.049,1.401,.067,dark,'timber','post');
  awning(d,x,4.614,front+.026,4.23,.297);
  if(s<0)for(const y of [1.725,3.846])gableWindow(d,-half-.077,-5.239,y+.573,2.126);
  d.block(s*(half-.196),2.472,front+.085,.073,4.985,.076,'#666155','timber','post');
 }
 d.block(0,1.328,-2.836,width,2.66,.171,wood,'boards');
 for(const x of [-4.572,-2.08,.322,2.726,5.115]){
  sash(d,x,1.491,-2.686,1.846,1.486,x>2);
  wainscot(d,x,0,-2.537,2.223,.704);
 }
 for(const x of [-5.99,-3.334,-1.135,1.133,3.304,5.894]){
  d.block(x,1.344,-1.691,.117,2.69,.132,wood,'timber','post');
  d.block(x,2.434,-2.173,.146,.142,1.342,dark,'timber','rail');
 }
 awning(d,0,2.403,-2.618,width+.156,1.566);
 longRoof(d,-3.306,5.328,-1.098,1.653,2.51,.164,'#3a665c');
 d.lantern(-5.617,2.028,-1.398,'#e13425',.184,2.458);
 d.block(-.08,.422,-1.934,5.052,.834,.586,'#bb3e29','boards');
 d.block(-.08,.852,-1.913,5.144,.078,.642,cedar,'timber');
 for(const [i,x] of [-1.731,-.108,1.53].entries()){
  boxedStock(d,x,.893,-1.871,1.47,7,['#a33e2f','#edc18a','#526777','#7a5573'],i?'brocade':null);
 }
 // Photos of local cats sold at the shop. A separate photograph print
 // sits in each of the sloping slots on the narrow stand by the jamb.
 for(const x of [-4.501,-3.466])d.block(x,.701,-1.752,.067,1.402,.078,wood,'timber','post');
 for(let j=0;j<4;j++){
  const y=.449+j*.258,z=-1.503-j*.061;
  d.block(-3.979,y,z-.116,1.072,.045,.352,dark,'timber','rail');
  for(let i=0;i<4;i++)d.panel(-4.351+i*.247,y+.13,z,.212,.181,(j+i*3)%5<2?'cat':'tabby','#fff',.036);
 }
 pottedPlant(d,5.166,0,-1.65,.247,'#b88a62');
}

// PLATEAU shows two separate two-storey roofs inside the long OSM strip
// below the fork. The gap and lengths use the projection onto its long
// edge. The side windows and materials are inferred through the trees.
export function lowerHouses(d,{width,depth,low}){
 for(const [start,end,h,paint]of [[.264,15.58,4.941,'#dbccb2'],[19.56,25.86,4.701,'#d6c2aa']]){
  const x=(start+end-width)/2,w=end-start,n=Math.ceil(w/3.292);
  d.block(x,(low+.266)/2,-depth/2,w,.266-low,depth,stoneColor,'ashlar');
  d.panel(x,(low+.266)/2,-depth,w,.266-low,'ashlar',stoneColor);
  d.block(x,h/2+.124,-depth/2,w,h-.24,depth,paint,'timber');
  d.panel(x,h/2+.119,-depth-.01,w,h-.237,'boards',wood);
  longRoof(d,x,w,.168,depth+.254,h+.041,1.144,tile);
  for(let i=0;i<n;i++){
   const u=x+w*((i+.5)/n-.5);
   d.block(u-w/(2*n),h/2,.046,.139,h,.164,dark,'timber','post');
   sash(d,u,h-1.186,.048,w/n-.51,1.127,i%3===1);
   if(i!==1){
    sash(d,u,1.548,.061,w/n-.744,.967,true);
    wainscot(d,u,.239,.179,w/n-.108,.723);
   }else d.block(u,1.162,.074,1.413,1.964,.134,wood,'boards');
  }
  awning(d,x,2.411,.038,w+.072,.561);
  for(const side of [-1,1]){
   const u=x+side*(w/2+.076);
   for(const z of [-.112,-depth+.086])d.block(u,h/2,z,.152,h,.174,dark,'timber','post');
   for(const y of [.262,2.446,h-.148])d.quad([u,y,0],[u,y,-depth],[u,y+.109,-depth],[u,y+.109,0],wood);
   for(const y of [2.018,h-.679])gableWindow(d,u,-depth*.518,y,2.299);
   for(const s of [-1,1])d.quad([u,.355,-depth/2+s*1.623],[u,.355,-depth/2+s*3.062],
     [u,2.417,-depth/2+s*3.062],[u,2.417,-depth/2+s*1.623],wood,'boards');
  }
 }
}

export function lowerCanopy(d,{width,depth,low}){
 longRoof(d,0,width,0,depth,2.416,.678,'#4d605b');
 for(const s of [-1,1]){
  const x=(width/2-.214)*s;
  d.block(x,2.245,-depth/2,.184,.164,depth,dark,'timber');
  for(const z of [-.226,-depth+.226]){
   d.block(x,1.119+low/2,z,.142,2.256-low,.132,wood,'timber','post');
   d.block(x,.084+low/2,z,.277,.168-low,.269,stoneColor,'ashlar');
  }
 }
 for(const z of [-.226,-depth+.226])d.block(0,2.173,z,width-.062,.164,.181,cedar,'timber');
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
