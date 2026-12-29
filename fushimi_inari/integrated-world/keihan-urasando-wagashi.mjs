import {boxedStock} from './keihan-merchant-display.mjs';
import {daifuku,strawberry} from './counter-food.mjs';

const rice='#fff6e6',peach='#f79691',matcha='#bdd36c',red='#a32925',ink='#41191d';
const leaf='#779138',wood='#b16f39',straw='#f2c774';

// The shallow seiro sits on the second tier. The dark hoop is part
// of the turned wall so the camera never encounters a coplanar decal.
function steamer(d,x,y,z,lidded=true){
 const ring=(i,h)=>[x+.127*Math.sin(i*Math.PI/4),y+h,z+.127*Math.cos(i*Math.PI/4)];
 for(let i=-3;i<3;i++){
  const a=i+3;
  for(const [b,t,tint]of [[0,.027,ink],[.027,.111,straw]]){
   d.quad(ring(i,b),ring(i+1,b),ring(i+1,t),ring(i,t),tint,'linen',.62,1.18,tint,a/6,(a+1)/6);
  }
 }
 if(!lidded)return;
 d.dishTop(Array.from({length:8},(_,i)=>ring(i,.111)),'reed',straw,0);
 d.block(x,y+.13,z,.148,.034,.022,wood,'board','rail');
}

// Tilt a cut daifuku towards the customer. A pale skin surrounds a
// darker anko centre. The arc runs from the left edge to the right.
function slicedCake(d,x,y,z,tone){
 const center=[x,y+.011,z+.068];
 const at=(i,r,q=0)=>{
  const a=i*Math.PI/7;
  return [x-.098*r*Math.cos(a),y+.011+.123*r*Math.sin(a),z+.068-.046*r*Math.sin(a)+q];
 };
 for(let i=0;i<7;i++){
  const a=at(i,1),b=at(i+1,1),u=at(i,.69),v=at(i+1,.69);
  d.quad(a,u,v,b,tone,'flour',1.03,1.19);
  d.triangle(center,v,u,i%2?'#632538':'#7f3543','flour');
  d.quad(a,b,at(i+1,.84,-.132),at(i,.84,-.132),tone,'flour');
 }
 d.block(x,y+.005,z,.253,.01,.18,ink,'board','rail');
}

export function mochiStand(d,w,index){
 const berries=index===0,cloth=berries?'#cd3c4c':'#657533';
 const step=(w-.18)/5;
 // Counter, rear riser and a narrow strip of contrasting urushi lacquer.
 d.block(0,.833,-.213,w-.109,.06,.243,ink,'board','rail');
 d.block(0,.931,-.475,w-.124,.256,.284,wood,'board','rail');
 d.panel(0,1.028,-.33,w-.145,.042,'linen',cloth);
 d.block(0,1.056,-.475,w-.101,.023,.3,ink,'board','rail');
 for(let j=-2;j<=2;j++){
  const x=j*step,tone=(berries?[rice,peach,rice,peach,rice]:[matcha,rice,'#e9b09f',matcha,rice])[j+2];
  d.block(x,.869,-.209,step*.9,.012,.2,'#fff3d9','linen','rail');
  const a=[x-step*.43,.878,-.257],b=[x+step*.424,.89,-.154];
  d.quad(a,[x+.041,.877,-.126],b,[x-.038,.878,-.291],leaf,'linen',.64,1.15);
  if(j===0){slicedCake(d,x,.879,-.199,tone);continue;}
  for(const s of [-1,1]){
   const u=x+s*step*.211,z=-.209+s*.009;
   daifuku(d,u,.88,z,.071,tone);
   if(berries&&j%2===0)strawberry(d,u,.96875,z,.041,'#fff4d1');
  }
 }
 for(const x of [-.34,.34])d.panel(x*w,.834,-.089,.202,.053,'cake');
 const rear=1.0675;
 for(const s of [-1,1]){
  const u=w*.36*s;
  steamer(d,u,rear,-.466,berries);
  if(!berries)steamer(d,u,rear+.111,-.466);
 }
 for(let j=-1;j<=1;j++){
  const x=j*.36;
  d.block(x,rear+.078,-.478,.328,.156,.188,berries?'#ffe1e4':'#ffefae','gift');
  if(!j)d.block(x,rear+.217,-.478,.293,.122,.184,berries?'#fff9e4':'#fcffe1','gift');
 }
 const sign=berries?'daifuku':'matcha',back=berries?'#ffedcb':'#f9ecbd';
 const x=-w*.042;
 d.block(x,1.769,-.745,.959,.307,.044,ink,'board','rail');
 d.panel(x,1.77,-.719,.913,.256,sign);
 for(const s of [-1,1])d.panel(x+s*.337,2.153,-.718,.014,.51,'linen',straw);
 d.panel(-w*.373,1.672,-.74,.202,.623,berries?'teahouse':'teaBag',back);
 // A tied noshi panel on the otherwise plain front of the case.
 d.panel(0,.396,-.078,w*.827,.474,'board',ink);
 d.panel(0,.396,-.071,w*.791,.418,'floral',berries?'#fff9ee':'#abce8a');
 d.block(0,.396,-.069,.946,.287,.027,ink,'board','rail');
 d.panel(0,.396,-.052,.909,.254,'mochi');
 for(const s of [-1,1])d.panel(s*w*.394,.398,-.067,.014,.439,'paper',straw);
}

export function foldedCake(d,x,y,z,half,tone){
 const p=(u,v,t)=>[x+u*half,y+v,z+t];
 const a=p(-1,0,.08),b=p(1,0,.08),c=p(0,.099,-.049),back=p(0,.024,-.094);
 d.triangle(a,b,c,tone,'flour');
 d.triangle(b,back,c,'#c68645','flour');
 d.triangle(back,a,c,'#dca95b','flour');
 d.triangle(p(-.84,.005,.085),p(.81,.005,.085),p(0,.035,.046),'#6d2f24');
 d.triangle(p(-.97,.01,.072),p(.95,.01,.072),p(0,.049,.02),tone,'flour');
}

// The low picket screen across the street is retained. Place the tasting
// trays above its top rail and step the wrapped gifts up behind them.
export function sweetWindow(d,w,i){
 const trim=[null,'#893932','#355c4b','#863921'][i];
 d.panel(0,1.28,-.764,w-.17,2.47,'lattice');
 d.panel(0,1.661,-.747,w-.39,.754,'screen','#ffedbf');
 d.block(0,.54,-.47,w-.31,1.03,.46,wood,'wall');
 d.panel(0,.738,-.231,w-.35,.584,'floral',i===2?'#abce8a':'#fff1dd');
 d.block(0,1.143,-.581,w-.31,.176,.238,wood,'board','rail');
 boxedStock(d,0,1.281,-.588,w-.37,7,[rice,trim,straw],i===2?'teaWrap':null,true);
 for(let j=-1;j<=1;j++){
  const x=j*(w-.40)/3;
  d.block(x,1.079,-.34,.616,.048,.227,ink,'board','rail');
  d.block(x,1.108,-.34,.602,.01,.212,rice,'linen','rail');
  for(const s of [-1,1])foldedCake(d,x+.143*s,1.113,-.35,.121,[rice,matcha,peach][(i+j+3)%3]);
  d.panel(x,1.082,-.223,.197,.054,'cake');
 }
 d.block(0,1.712,-.731,.911,.26,.026,ink,'board','rail');
 d.panel(0,1.712,-.715,.886,.219,i===2?'matcha':'yatsuhashi');
 for(const s of [-1,1]){
  d.panel(s*w*.318,1.737,-.734,.117,.507,'linen',trim);
  d.panel(s*w*.318,1.744,-.73,.088,.339,i===2?'uji':'teahouse');
 }
 d.block(0,2.499,-.12,w,.09,.14,'#693c2b','board','rail');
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
