// Miniatures built in the round with original painted faces. Each profile
// holds [height, radius, optional horizontal offset]. Project the decoration
// across the front half of the fired clay, preserving the curved silhouette.
function clay(d,p,x,y,z,size){
 const at=(a,b,h)=>[x+a*size,y+b*size,z+h*size];
 function form(u,v,depth,rows,tint,paint,n=8){
  const span=rows.at(-1)[0]-rows[0][0];
  const point=(i,[h,r,k=0])=>{
   const a=(i/n-.25)*2*Math.PI;
   return at(u+k+r*Math.sin(a),h,v+depth*r*Math.cos(a));
  };
  for(let j=1;j<rows.length;j++){
   const a=rows[j-1],b=rows[j],ink=paint&&[paint,(a[0]-rows[0][0])/span,(b[0]-rows[0][0])/span];
   for(let i=0;i<n;i++){
    const lo=j===1?.55:1.03,hi=j===rows.length-1?.83:1.15;
    if(ink&&i<n/2)p.quad(point(i,a),point(i+1,a),point(i+1,b),point(i,b),'#fff',ink,
     lo,hi,'#fff',2*i/n,2*(i+1)/n);
    else d.quad(point(i,a),point(i+1,a),point(i+1,b),point(i,b),tint,'paper',lo,hi);
   }
  }
  const last=rows.at(-1);
  for(let i=1;i<n-1;i++)d.triangle(point(0,last),point(i,last),point(i+1,last),tint);
 }
 return {form,at};
}

// A small, feathered umber rim seats each clay base on the lacquer tray.
function contact(d,x,y,z,h){
 const a=(i,r)=>[x+h*r*Math.sin(i*Math.PI/4),y+.0017,z+h*r*.734*Math.cos(i*Math.PI/4)];
 for(let i=0;i<8;i++)d.quad(a(i,.192),a(i+1,.192),a(i+1,.375),a(i,.375),'#832526','linen',.11,.93);
}

function animal(d,p,x,y,z,h,isFox,paw){
 const {at,form}=clay(d,p,x,y,z,h);
 contact(d,x,y,z,h);
 const ivory='#fff7da',width=isFox?.218:.277;
 const robe=isFox?'plum':paw<0?'fan':'bib';
 form(0,0,.73,[[0,.245],[.064,.284],[.318,.261],[.54,.183]],ivory,robe);
 form(0,.033,.827,[[.48,.119],[.567,width*.84],[.714,width],[.854,width*.66],[.903,.087]],ivory,isFox?'fox':'cat');
 for(const s of [-1,1]){
  const a=at(s*.075,.848,.143),b=at(s*width,.765,.095);
  const apex=at(s*width*.82,isFox?1.091:1.011,.052);
  const c=at(s*.15,.791,-.068);
  d.triangle(a,b,apex,ivory);d.triangle(a,c,apex,ivory);d.triangle(c,b,apex,ivory);
  d.triangle(at(s*.116,.84,.142),at(s*width*.89,.812,.106),at(s*width*.79,isFox?1.036:.951,.079),'#cd4924');
 }
 if(!isFox)form(paw*.245,.115,.77,[[.275,.056],[.525,.077,.052*paw],[.705,.078,.044*paw],[.76,.046,.041*paw]],ivory,null,6);
 else{
  form(-.205,-.086,.7,[[.041,.063],[.219,.105,-.091],[.389,.103,-.144],[.537,.022,-.112]],'#d78a36',null,6);
  // The senryō-gitsune holds a little gold chest.
  d.block(x,y+h*.167,z+h*.202,h*.341,h*.212,h*.144,'#fac454');
  for(const s of [-1,1])d.panel(x+s*h*.117,y+h*.167,z+h*.279,h*.034,h*.213,'paper','#632518');
 }
}

function figure(d,p,x,y,z,h,kind,robe){
 const {at,form}=clay(d,p,x,y,z,h);
 contact(d,x,y,z,h);
 const maiden=kind==='lady',old=kind==='elder',ink='#2a1b1c',face=maiden?'#fff2de':'#f2b278';
 const color=robe==='fan'?'#225461':'#c03826';
 form(0,0,.79,[[0,.267],[.073,.319],[.381,.205],[.52,.217],[.593,.107]],color,robe);
 form(0,.015,.924,[[.565,.101],[.655,.182],[.757,.193],[.853,.171],[old?.999:.922,.091]],old?face:ink,kind);
 for(const s of [-1,1]){
  form(s*.225,.061,.81,[[.102,.087],[.269,.126],[.458,.095,-s*.04]],color,null,6);
  form(s*.154,.177,.76,[[.286,.056],[.379,.068],[.431,.035]],face,null,6);
 }
 if(old){
  form(0,.015,.913,[[.995,.092],[1.038,.043]],face,null,6);
  d.triangle(at(-.121,.641,.218),at(.121,.641,.218),at(-.052,.387,.258),'#fff4d6');
  d.block(x+h*.303,y+h*.423,z+.086*h,.029*h,.842*h,.029*h,'#814020');
 }else if(maiden){
  form(.046,-.027,.87,[[.864,.095],[.922,.115],[1,.063]],ink,null,6);
  const fan=i=>at(Math.sin(i*.251)*.242,.319+Math.cos(i*.251)*.242,.242-.011*Math.abs(i));
  for(let i=-3;i<3;i++)d.triangle(at(0,.319,.24),fan(i),fan(i+1),i%2?'#ffd660':'#cd5529');
 }else form(0,0,.85,[[.819,.187],[.863,.208],[.958,.111],[1.049,.078,-.046]],ink,null,6);
}

// Kyoto's building inventory identifies Ebisu, Fukurokuju and Kintarō
// on the lower eaves. Arrangement and modelling of the relief are estimates.
export function eaveFigures(d){
 for(const i of [-1,0,1]){
  const {form,at}=clay(d,null,i*1.155,3.295,-.581,.613);
  const clayTone='#706a67',shadow='#48454a',rim='#938c85';
  form(0,0,.809,[[0,.325],[.163,.393],[.369,.278],[.479,.315],[.558,.153]],clayTone);
  form(0,.045,.93,[[.505,.113],[.602,.207],[.746,.216],[i===0?1.044:.9,.131]],rim);
  for(const s of [-1,1]){
   form(s*.267,.081,.83,[[.106,.102],[.269,.137],[.442,.148,-s*.043],[.522,.049,-s*.048]],clayTone,null,6);
   form(s*.196,.192,.77,[[.286,.046],[.408,.079],[.482,.048]],rim,null,6);
   d.triangle(at(.024*s,.725,.255),at(s*.154,.743,.203),at(s*.093,.692,.245),shadow);
  }
  d.triangle(at(-.048,.627,.262),at(.052,.627,.262),at(0,.711,.278),rim);
  if(i<0){
   form(0,0,.792,[[.811,.229],[.879,.184],[.976,.082,-.046]],shadow,null,6);
   form(.012,.263,.35,[[.187,.078],[.275,.213],[.365,.094,.065]],rim,null,6);
   d.triangle(at(-.171,.276,.281),at(-.359,.412,.299),at(-.343,.236,.281),rim);
  }else if(i===0){
   d.triangle(at(-.133,.633,.24),at(.133,.633,.24),at(-.051,.184,.324),rim);
   form(.291,.189,.894,[[.024,.031],[.881,.039],[.931,.086],[1.009,.05]],shadow,null,6);
  }else{
   form(0,.009,.877,[[.782,.22],[.855,.236],[.948,.122]],shadow,null,6);
   d.triangle(at(-.184,.463,.225),at(.184,.463,.225),at(.006,.088,.343),shadow);
  }
 }
}

export function clayDisplays(d,p){
 const sill=1.262;
 animal(d,p,-3.627,sill,-.406,.585,false,1);
 figure(d,p,-3.029,sill,-.455,.755,'lady','fan');
 figure(d,p,-.394,sill,-.404,.425,'smile','plum');
 animal(d,p,.427,sill,-.363,.334,true);
 animal(d,p,.952,sill,-.394,.442,false,-1);
 figure(d,p,1.621,sill,-.441,.655,'lady','plum');
 figure(d,p,2.327,sill,-.458,.546,'elder','fan');
 animal(d,p,3.041,sill,-.367,.43,false,1);
 animal(d,p,3.603,sill,-.393,.47,true);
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
