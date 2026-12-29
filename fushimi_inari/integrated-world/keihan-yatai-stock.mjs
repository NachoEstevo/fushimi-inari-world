import {daifuku as riceCake,grilledBite,gyoza,nigiri,strawberry} from './counter-food.mjs';
import {boxedStock,lacquerTray} from './keihan-merchant-display.mjs';

const cream='#ffedc7',wine='#752d23',oak='#ce9159',steel='#d2cebb',ink='#292122';
const berry=['#ffede1','#e9a887','#fffadc','#fad3ba'];
const bread=['#e4a64a','#c76b21','#9f411b','#f2a855'];

export function iceCase(d,x,w,h){
 d.block(x,.18,-.337,w-.12,.58,.595,'#858986','shutter');
 d.block(x,.46,-.325,w,.078,.657,steel);
 d.block(x,.799,-.581,w-.038,.61,.069,'#a4b9bf','glass');
 for(const s of [-1,1])d.block(x+s*(w*.5-.038),.789,-.315,.071,.607,.609,steel,'board','post');
 for(const [j,base]of [.51,.742].entries()){
  d.block(x,base,-.28-j*.108,w-.121,.039,.321,'#f1f2d5','paper','rail');
  for(let i=0;i<8;i++){
   const u=x+(i-3.5)*(w-.21)/8,z=-.225-j*.133;
   const r=.075+.003*((i+j)%3),y=base+.0195;
   riceCake(d,u,y,z,r,i%3===1?'#ffbdcc':i%4===2?'#c6cf8d':'#fff5ec');
   strawberry(d,u,y+1.25*r,z,.041,berry[(i+j)%4]);
  }
  d.panel(x,base+.01,-.11-j*.118,w-.163,.037,'paper','#dffbff');
  for(const s of [-.29,.04,.29])d.panel(x+w*s,base+.014,-.101-j*.116,.218,.077,'daifuku');
 }
 d.block(x,h,-.34,w,.057,.523,steel);
 for(let j=-2;j<=2;j++){
  const u=x+j*w*.186;
  d.block(u,h+.094,-.205,.31,.157,.041,j%2?ink:wine);
  d.panel(u,h+.091,-.174,.292,.133,j%2?'sweets':'daifuku');
 }
}

export function yubaDisplay(d,x,w,h){
 for(let i=-1;i<=1;i++){
  const u=x+i*w*.295;
  d.block(u,h+.044,-.37,w*.266,.082,.356,'#c46632','board');
  for(let j=-1;j<=1;j++){
   d.block(u+j*.103,h+.196,-.413,.016,.355,.015,oak);
   d.block(u+j*.103,h+.189,-.419,.087,.182,.111,bread[(i+j+2)%4]);
  }
  d.panel(u,h+.108,-.163,w*.257,.181,'yuba',i?cream:'#ffdcbd',.037);
 }
}

// The angled sample rail keeps the food below the opening. Trays and
// bamboo tickets follow one of the eleven menu groups in the launch list.
export function aisleCounter(d,lit,id,w){
 const fish=id==='nigiri',skewer=['seaStick','yakitori','tempura'].includes(id);
 const daifuku=id==='daifuku',dumplings=id==='gyoza'||id==='takoyaki';
 const color=fish?steel:daifuku?'#b45951':oak;
 const span=w*.76;
 d.panel(0,1.33,-1.25,w,3.226,'board','#473531');
 d.panel(0,1.52,-1.224,w-.58,1.77,daifuku?'shelf':fish||dumplings?'kitchen':'bottles','#eac594');
 for(const side of [-1,1]){
  d.block(side*(w/2-.205),1.29,-.60,.36,3.08,1.185,'#ae9e8d','wall','post');
  d.panel(side*(w/2-.205),1.57,.011,.29,.488,side<0?id:'kitchen',cream);
 }
 d.block(0,.337,-.362,w-.739,1.145,.653,ink,'slats');
 d.block(0,.803,-.178,w-.66,.066,.459,oak,'board');
 d.block(0,.951,-.323,w-.76,.082,.686,color,'board');
 d.block(0,.289,-.068,span,.469,.053,'#af5a37',daifuku?'floral':'slats');
 const tone=dumplings?ink:fish?cream:wine;
 d.block(0,2.454,-.24,w,.732,.502,'#bfb4a7','wall','rail');
 d.block(0,2.098,-.024,w-.603,.091,.143,'#523426','board','rail');
 const board=span*(fish||id==='gyoza'?.32:daifuku?.63:.47);
 d.block(0,2.346,.041,board,.437,.079,ink);
 lit.panel(0,2.346,.084,board-.034,.405,id);
 if(fish){
  // Small illuminated box over the near corner of the sushi window.
  const x=w*.417;
  d.block(x,2.507,.174,.586,.388,.362,steel);
  lit.panel(x,2.507,.363,.521,.324,id);
  lit.quad([x+.297,2.345,.331],[x+.297,2.345,.017],[x+.297,2.669,.017],[x+.297,2.669,.331],cream,id);
  for(const u of [-1.326,-1.038,-.749]){
   d.block(u,1.936,-.064,.017,.224,.022,oak,'board','post');
   d.panel(u,1.763,-.061,.243,.237,id);
  }
 }
 if(daifuku){
  for(const u of [-1.245,.986])d.block(u,2.292,.129,.042,.249,.274,wine,'board','post');
  d.block(-.129,2.172,.243,2.289,.042,.047,wine,'board','rail');
  d.noren(-.129,2.164,.227,2.24,.342,7,'#e69a93','floral');
 }
 for(let j=-3;j<=3;j++){
  const x=j*span*.139;
  d.block(x,2.04,-.079,.049,.1,.068,ink,'paper','post');
  lit.block(x,1.974,-.077,.089,.081,.081,'#ffdc99');
 }
 if(!daifuku&&!skewer)d.noren(.304,2.051,-.264,span*.74,.209,7,tone,'linen');
 for(const side of [-1,1]){
  const x=side*span*.265;
  if(skewer){
   d.block(x,1.033,-.342,span*.446,.075,.514,ink);
   for(let j=-3;j<=2;j++){
    const u=x+(j+.5)*span*.07;
    d.block(u,1.089,-.304,.012,.014,.52,cream,'paper','rail');
    for(let i=0;i<3;i++){
     grilledBite(d,u,1.071,-.178-i*.131,.056,.056,bread[(i+j+3)%4],id==='yakitori'?'seared':'soyGlaze');
    }
   }
  }else if(daifuku||dumplings){
   d.block(x,1.025,-.273,span*.45,.067,.434,daifuku?cream:ink);
   for(let j=-3;j<=2;j++){
    const u=x+(j+.5)*span*.07;
    if(id==='gyoza'){gyoza(d,u,1.0585,-.253);continue;}
    const r=.081+.002*Math.sin(j*3.5),y=1.0585;
    riceCake(d,u,y,-.253,r,daifuku?j%2?cream:'#ffbfbb':bread[(j+3)%4],daifuku?'flour':'soyGlaze');
    if(daifuku)strawberry(d,u,y+1.25*r,-.253,.041,berry[(j+3)%4]);
   }
  }else if(fish){
   d.block(x,1.024,-.294,span*.434,.056,.478,ink);
   for(let j=-4;j<=3;j++){
    const u=x+(j+.5)*span*.051;
    nigiri(d,u,1.052,-.279,5+j+side);
   }
  }else lacquerTray(d,x,.991,-.29,span*.438,6,wine,side<0?'#ffb84c':'#ed7240');
  d.panel(x,1.043,.037,span*.171,.147,id,'#f3e4c7',.024);
 }
 if(skewer){
  boxedStock(d,-.414,1.348,-.936,1.998,8,bread,'gift');
 }else if(dumplings){
  d.panel(-1.14,1.734,-.706,.498,.348,id);
 }
 const crate=fish||id==='tempura'?'#e7e6d9':daifuku?'#ba4224':'#7694a6';
 for(const side of [-1,1]){
  d.block(side*span*.347,.141,-.051,.633,.291,.237,crate,'reed');
  d.block(side*span*.347,.269,-.049,.652,.047,.26,crate,'board');
  d.panel(side*span*.347,.183,.074,.134,.037,'paper',ink);
 }
}

// Cedar tubs double as standing tables. Staves and hoops are painted
// along the curved surface. The sill and red stand form a separate foot.
export function barrelTable(d,menu){
 const p=(j,r,h)=>[Math.sin(j*Math.PI/6)*r,h,Math.cos(j*Math.PI/6)*r];
 for(let j=0;j<12;j++){
  const tint=j%3===0?'#edc991':'#ffdaa5',u=j%4;
  d.quad(p(j,.313,.285),p(j+1,.313,.285),p(j+1,.379,.963),p(j,.379,.963),tint,'barrel',.65,.96,tint,u/4,(u+1)/4);
  d.quad(p(j,.38,.917),p(j+1,.38,.917),p(j+1,.381,.998),p(j,.381,.998),oak,'board');
  d.quad(p(j,.381,.998),p(j+1,.381,.998),p(j+1,.343,1.004),p(j,.343,1.004),cream);
 }
 for(let j=1;j<11;j++)d.triangle(p(0,.345,.994),p(j,.345,.994),p(j+1,.345,.994),'#d9a560');
 d.quad([-.184,.998,.144],[.184,.998,.144],[.184,.998,-.144],[-.184,.998,-.144],cream,menu);
 for(const side of [-1,1]){
  for(const z of [-.199,.199])d.block(side*.241,.106,z,.083,.276,.088,'#ab4126','board','post');
  d.block(side*.236,.232,0,.111,.088,.734,'#b6532e','board');
  d.block(0,.227,side*.193,.727,.078,.084,'#bc4525','board');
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
