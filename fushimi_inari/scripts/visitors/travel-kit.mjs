// The rail-to-mountain photographer carries a small rangefinder. All detail
// on the camera and its strap stays on one skinned draw.
const metal='#d6cdbc',leather='#653f33',brass='#ca934d',black='#252535';
const squash=x=>Math.sign(x)*Math.abs(x)**.36;

export function caseBody({grid},bone,[x,y,z],[w,h,d],c){
 const sections=[[-1,0],[-1,.84],[-.85,1],[.79,1],[1,.85],[1,0]];
 grid(sections.length,12,(i,j,t)=>{
  const [s,r]=sections[i];
  return [[x+w*squash(Math.sin(t))*r,y+h*s,z+d*squash(Math.cos(t))*r],c,bone];
 });
}

export function drawCamera(pen,joint){
 const {stroke,oval,grid}=pen,bone='Rangefinder';
 joint(bone,'Torso',[0,1.36,.214]);
 for(const s of [-1,1]){
  // Let the sling hang in front of the jacket trim. The bottom end
  // follows the raised camera while the shoulder end stays on the torso.
  stroke('Torso',leather,[
   [s*.129,1.418,.237,.017,.01,bone],
   [s*.149,1.619,.214,.017,.01,['Torso',bone,.67]],
   [s*.157,1.744,.204,.017,.01,['Torso',bone,.38]],
   [s*.163,1.874,.172,.017,.01,['Torso',bone,.12]],
   [s*.18,1.932,.154],[s*.197,1.976,.112],[s*.199,1.989,.077],
   [s*.202,1.992,.011],[s*.198,1.973,-.106],[s*.12,1.88,-.126]
  ],.017,.01);
  oval(bone,brass,[s*.131,1.421,.238],[.019,.024,.016],7,5);
 }
 caseBody(pen,bone,[0,1.36,.214],[.134,.084,.052],black);
 caseBody(pen,bone,[0,1.415,.216],[.137,.032,.053],metal);
 caseBody(pen,bone,[0,1.282,.214],[.135,.013,.056],metal);
 caseBody(pen,bone,[-.086,1.417,.269],[.031,.018,.005],black);
 oval(bone,black,[.082,1.45,.23],[.022,.017,.022],8,4);
 oval(bone,'#cf563e',[.1,1.413,.267],[.01,.01,.007],8,4);
 const barrel=[[.259,.064,black],[.274,.07,metal],[.287,.07,black],[.296,.071,black],[.308,.069,metal],[.311,.057,metal],[.309,.055,black],[.304,.043,black],[.303,.041,'#385370'],[.311,.002,'#303649']];
 grid(barrel.length,14,(i,j,t)=>{
  const [z,r,c]=barrel[i];
  return [[Math.cos(t)*r,1.361+Math.sin(t)*r,z],c,bone];
 });
 oval(bone,'#b9d4e1',[-.016,1.377,.309],[.008,.006,.003],7,4);
}

export function drawPack(pen,joint){
 const {stroke,oval}=pen,bone='Daypack',canvas='#855339';
 joint(bone,'Torso',[0,1.585,-.034]);
 caseBody(pen,bone,[0,1.523,-.287],[.251,.346,.124],canvas);
 caseBody(pen,bone,[0,1.358,-.407],[.213,.129,.055],leather);
 caseBody(pen,bone,[0,1.442,-.421],[.215,.045,.057],canvas);
 caseBody(pen,bone,[0,1.782,-.316],[.248,.104,.119],leather);
 for(const s of [-1,1]){
  const band=[[s*.209,1.202,-.243],[s*.268,1.269,-.126],[s*.271,1.487,.112],[s*.237,1.674,.168],[s*.227,1.858,.137],[s*.228,1.951,.07],[s*.222,1.97,-.017],[s*.213,1.918,-.129],[s*.195,1.769,-.259]];
  stroke(bone,leather,band,.044,.021,6,[1,0,0]);
  stroke(bone,canvas,band.map(([x,y,z])=>[x,y,z+.011]),.042,.02,6,[1,0,0]);
  oval(bone,brass,[s*.224,1.818,.193],[.018,.018,.011],8,4);
  stroke(bone,leather,[[s*.114,1.207,-.387],[s*.114,1.241,-.454],[s*.114,1.402,-.472],[s*.114,1.459,-.467],[s*.114,1.493,-.411],[s*.114,1.628,-.41],[s*.114,1.749,-.44],[s*.114,1.869,-.425]],.026,.014);
  oval(bone,brass,[s*.114,1.702,-.451],[.026,.027,.013],8,4);
 }
}

function shopCloth({grid,stroke},male){
 const cap=male?'#fff4dc':'#993829',edge=male?'#416b77':'#f8cf90';
 const rows=male?[
  [2.472,.267,.301,cap],[2.496,.271,.303,cap],[2.501,.272,.304,edge],[2.514,.273,.305,edge],
  [2.519,.274,.306,cap],[2.602,.282,.307,cap],[2.668,.248,.258,cap],[2.706,0,0,cap]
 ]:[
  [2.464,.263,.29,edge],[2.483,.268,.296,cap],[2.534,.271,.301,cap],[2.555,.263,.29,edge]
 ];
 grid(rows.length,16,(i,j,t)=>{
  const [y,w,d,c]=rows[i],end=w===0,curve=Math.cos(t),side=Math.sin(t);
  const lift=end?0:male?.01*curve-.022*side:.034*curve+.019*side;
  const fold=male&&i>=5&&!end?Math.sin(7*t+.86*i):0;
  return [[side*(w+.012*fold)*1.064,y+lift+.009*fold,d*curve*1.079-.003],c,'Head'];
 });
 if(!male){
  for(const sign of [-1,1]){
   const path=[[.154,2.483,-.207,.028,.028],[.218,2.481,-.208,.052,.037],[.259,2.439+sign*.036,-.226,.036,.023],[.306,2.412+sign*.088,-.232,.002,.002]];
   stroke('Head',cap,path,.033,.024,5);
  }
 }
}

export function drawExtras(pen,male){
 const {rings,stroke,grid,oval,finish}=pen;
 drawSatchel(pen);
 // Alternatives to the camera and pack. Only the selected piece is drawn.
 finish('Apron');
 shopCloth(pen,male);
 const apron=male?'#315864':'#41323a';
 rings('Abdomen',apron,[[.849,.356,.242,-.033],[.891,.357,.243,-.033],[1.05,.354,.241,-.033],[1.204,.344,.235,-.027],[1.26,.323,.227,-.025]],18);
 const bib=[[1.205,.278,.219],[1.37,.237,.209],[1.56,.203,.228],[1.749,.199,.239]];
 grid(bib.length,11,(i,j)=>{
  const [h,w,d]=bib[i],t=j/5-1;
  return [[w*t,h,d-.057*t*t],apron,i?'Torso':'Abdomen'];
 },false);
 for(const s of [-1,1]){
  stroke('Torso',apron,[[s*.168,1.709,.188],[s*.204,1.865,.151],[s*.192,1.923,.128],[s*.193,1.977,.084],[s*.192,1.99,-.011],[s*.195,1.929,-.162],[s*.167,1.642,-.235],[s*.201,1.214,-.231]],.031,.017,6);
  oval('Torso',brass,[s*.181,1.729,.211],[.013,.013,.008],7,4);
 }
 // A rising sun over a peaked roof, sewn through the bib rather than
 // a floating badge. Both sides of the roof follow the chest curve.
 if(male){
  grid(2,12,(i,j,t)=>{
   const x=.034+.03*i*Math.sin(t),y=1.66+.03*i*Math.cos(t);
   return [[x,y,.244-1.33*x*x],i?'#ee9753':'#ffdd82','Torso'];
  });
  for(const s of [-1,1])grid(2,5,(i,j)=>{
   const x=s*j*.029,y=1.664-.024*j+.003*j*j-.013*i;
   return [[x,y,.25-1.33*x*x],i?'#e9bc80':'#fff6db','Torso'];
  },false,s>0);
 }
 else for(const s of [-1,1])stroke('Torso','#ffc587',[[.063*s,1.664,.235],[0,1.59,.241]],.011,.007,5);
 if(male){
  finish('Visor');
  const blue='#384659';
  rings('Head',blue,[[2.424,.267,.294,.014],[2.466,.283,.317,.013],[2.55,.289,.323,.012],[2.635,.244,.252,.01],[2.708,.144,.162,0],[2.737,.001,.001,0]],20);
  stroke('Head',blue,[[-.228,2.448,.126],[-.171,2.446,.229],[-.092,2.432,.302],[0,2.431,.316],[.092,2.432,.302],[.171,2.446,.229],[.228,2.448,.126]],.016,.111,8);
  oval('Head',brass,[0,2.738,0],[.023,.012,.023],7,4);
  stroke('Head',metal,[[-.064,2.508,.333],[0,2.573,.327],[.064,2.508,.333]],.012,.011,6);
 }else{
  finish('Scarf');
  const rust='#b84939',ochre='#e4a54c';
  rings('Torso',rust,[[1.95,.14,.126,0],[1.982,.19,.19,0],[2.035,.194,.192,0],[2.059,.161,.157,0],[2.074,.146,.135,0],[2.068,.089,.089,0]],14);
  stroke('Torso',rust,[[-.13,1.588,.199],[-.117,1.716,.205],[-.116,1.876,.18],[-.117,1.955,.15],[-.118,2.031,.124]],.059,.03,8);
  for(const y of [1.616,1.647])stroke('Torso',ochre,[[-.185,y,.211],[-.128,y,.234],[-.072,y,.215]],.01,.01,6);
  for(let i=-2;i<=2;i++)stroke('Torso',rust,[[-.13+i*.023,1.62,.199],[-.14+i*.023,1.532,.205]],.01,.01,5);
 }
}

// A small cross-body purse. Anchor the bag to the hips and the shoulder
// strap to the torso, with the same waist blend as the clothing underneath.
function drawSatchel(pen){
 const {stroke,oval,finish}=pen,waist=['Hips','Abdomen',.56];
 finish('Satchel');
 const clay='#9f5e43';
 const band=[[-.287,1.193,-.171,.026,.014,waist],[-.167,1.39,-.218],[.064,1.721,-.225],[.159,1.905,-.159],[.19,1.974,-.069],[.186,1.99,.031],[.166,1.933,.135],[.113,1.813,.20],[.033,1.681,.222],[-.069,1.542,.182],[-.169,1.388,.143,.026,.014,'Abdomen'],[-.265,1.203,.213,.026,.014,waist]];
 stroke('Torso',leather,band,.026,.014,6);
 const hip='Hips';
 caseBody(pen,hip,[-.218,1.047,.226],[.158,.146,.061],leather);
 caseBody(pen,hip,[-.218,1.112,.258],[.161,.086,.047],clay);
 stroke(hip,clay,[[-.218,1.09,.298],[-.218,1.006,.303],[-.218,.961,.287]],.025,.009,6);
 oval(hip,brass,[-.218,1.021,.315],[.022,.022,.009],7,4);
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
