// Local +z faces the worshipper. The swept copper roof has its own soffit,
// gable fascia and turns under the end walls. No reversed transparent faces.
const red='#d24a28',shadow='#76301f',copper='#48746a',bronze='#253b39',gold='#dda74c';

export function shrineGable(d,width,front,back,eave,rise,scale){
 const w=width/2;
 const y=t=>eave+rise*((1-t)**1.43+.022*t**9);
 const layers=[[-.201,-.077,red],[-.077,0,bronze],[0,.042,copper]];
 for(const sign of [-1,1]){
  for(let j=0;j<6;j++){
   const a=j/6,b=(j+1)/6;
   const p=(t,z,h=0)=>[sign*w*t,y(t)+h*scale,z];
   d.quad(p(a,front,.043),p(a,back,.043),p(b,back,.043),p(b,front,.043),copper,'copper');
   d.quad(p(a,front,-.201),p(b,front,-.201),p(b,back,-.201),p(a,back,-.201),'#c9ad91','paper',.82,.45);
   for(const z of [front,back]){
    for(const [lo,hi,tint]of layers)d.quad(p(a,z,lo),p(b,z,lo),p(b,z,hi),p(a,z,hi),tint);
    const inner=z+(z===front?-.21:.21)*scale;
    d.quad(p(a,inner,-.21),p(b,inner,-.21),p(b,inner,-.31),p(a,inner,-.31),shadow,'timber');
    const wall=z+(z===front?-.42:.19)*scale;
    d.quad(p(a,wall,-.2),p(b,wall,-.2),[sign*w*b,eave-.264*scale,wall],[sign*w*a,eave-.264*scale,wall],red);
   }
   if(j===5)d.quad(p(b,front,-.201),p(b,back,-.201),p(b,back,.043),p(b,front,.043),bronze);
  }
  d.block(sign*width*.213,eave+(rise-.14*scale)*.43,front-.271*scale,
   .105*scale,.43*scale,.46*scale,red,'timber','post');
 }
 d.block(0,eave+rise+.063*scale,(front+back)/2,.154*scale,.193*scale,front-back+.073*scale,bronze);
 d.block(0,eave+rise-.069*scale,front+.025*scale,.236*scale,.145*scale,.092*scale,gold);
 d.block(0,eave+rise*.39,front-.348*scale,.14*scale,rise+.03*scale,.14*scale,red);
 d.block(0,eave-.121*scale,front-.238*scale,width*.923,.132*scale,.16*scale,red,'timber');
}

export function shimenawa(d,w,y,z,scale){
 const rope='#cda66d',ivory='#fffbef';
 let end=0;
 for(let i=0;i<24;i++){
  const a=i/24-.5,b=(i+1)/24-.5;
  const right=scale*(.058*Math.sin(b*7)+.24*b*b);
  const lo=y+end,hi=y+right;
  d.quad([a*w,lo,z],[b*w,hi,z],[b*w,hi+.058*scale,z],[a*w,lo+.058*scale,z],i%2?'#e0bd80':rope);
  end=right;
 }
 for(const s of [-1,1]){
  for(const k of [-1,1]){
   const x=s*w*.192+.056*k*scale;
   for(let j=0;j<4;j++){
    const a=x+.047*scale*(j%2?1:-1),b=x+.047*scale*(j%2?-1:1);
    const top=y+scale*(.082-j*.114),v=z+.043*scale;
    d.quad([a-.038*scale,top,v],[a+.038*scale,top,v],[b+.038*scale,top-.119*scale,v+.018],[b-.038*scale,top-.119*scale,v+.018],ivory);
   }
  }
  for(const t of [.2,.36]){
   const x=s*t*w;
   d.triangle([x,y,z-.018],[x-.058*scale,y-.51*scale,z],[x+.058*scale,y-.49*scale,z],rope);
  }
 }
}

export function offeringBox(d,w,y,z,scale){
 const wood='#533527',ink='#291e19',trim='#8e6441';
 d.block(0,y+.226*scale,z,w,.386*scale,.35*scale,wood,'timber');
 for(const s of [-1,1])d.block(w*.426*s,y+.235*scale,z+.176*scale,.052*scale,.455*scale,.05*scale,ink);
 for(const k of [0,1,2])d.block(0,y+(.385+k*.047)*scale,z,w+(.041+k*.043)*scale,.046*scale,.444*scale,k===1?trim:ink);
 d.panel(0,y+.22*scale,z+.18*scale,.266*scale,.266*scale,'crest');
 const n=Math.ceil(w/(.064*scale));
 for(let j=0;j<n;j++){
  const a=(j/n-.5)*w;
  d.quad([a,y+.504*scale,z-.17*scale],[a+w/n*.49,y+.504*scale,z-.17*scale],[a+w/n*.49,y+.504*scale,z+.17*scale],[a,y+.504*scale,z+.17*scale],trim);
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
