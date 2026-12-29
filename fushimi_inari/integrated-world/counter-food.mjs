// Stock sits on the same supports as the serving windows. Keep the backs
// of the counters free for the cook. All dimensions below are in metres.
const tau=Math.PI*2;

export function strawberry(d,x,y,z,r,tint){
 for(const s of [-1,1])d.triangle([x,y+.001,z],[x+s*r*1.37,y+r*.47,z+r],[x+s*r*.81,y+.001,z-r*.47],'#70983f');
 const at=(i,size,h)=>[x+r*(.13*h+size*Math.sin(i*tau/5)),y+h*r,z+r*size*Math.cos(i*tau/5)];
 for(let i=0;i<5;i++){
  const s=i%3;
  d.quad(at(i,.86,0),at(i+1,.86,0),at(i+1,1,.75),at(i,1,.75),tint,'berrySkin',.81,1.17,tint,s/3,(s+1)/3);
  d.triangle(at(i,1,.75),at(i+1,1,.75),at(0,0,1.8),tint,'berrySkin');
 }
}

// Raw fish drapes over the rice with two short folded ends.
// One broad upper swatch carries the grain along the length of the fillet.
export function nigiri(d,x,y,z,index){
 const tone=['#ff9563','#bd3931','#ffcf58','#f26c52'][index%4];
 const turn=.092*Math.sin(index*9+x*3),p=(u,h,v)=>[x+u+v*turn,y+h,z+v-u*turn];
 const low=(u,v)=>p(.048*u,0,.084*v),high=(u,v)=>p(.058*u,.056,.093*v);
 const roof=(u,v)=>p(.064*u,.096,.089*v),end=(u,v)=>p(.058*u,.066,.122*v);
 for(const s of [-1,1]){
  d.quad(low(-s,s),low(s,s),high(s,s),high(-s,s),'#fffcef','riceGrain',.53,1);
  d.quad(low(s,s),low(s,-s),high(s,-s),high(s,s),'#ffeec9','riceGrain',.57,.9);
  d.quad(end(-s,s),end(s,s),roof(s,s),roof(-s,s),tone,'salmonCut',.66,1.14);
  d.quad(p(-s*.053,.047,.119*s),p(s*.053,.047,.119*s),end(s,s),end(-s,s),tone,'salmonCut',.66,.94);
  d.quad(high(s,s),high(s,-s),roof(s,-s),roof(s,s),tone,'salmonCut',.68,.92);
  d.triangle(roof(s,s),end(s,s),high(s,s),tone);
  d.triangle(roof(-s,s),high(-s,s),end(-s,s),tone);
 }
 d.quad(roof(-1,1),roof(1,1),roof(1,-1),roof(-1,-1),tone,index%4===2?'flour':'salmonCut',1.1,1.04);
 if(index%4===2){
  d.quad(p(-.066,.098,.023),p(.066,.098,.023),p(.066,.098,-.023),p(-.066,.098,-.023),'#28392c','flour');
 }
}

// A baked sample needs a top, front and two cut sides. Taper the bottom,
// pitch the cut and seat each piece on the skewer.
export function grilledBite(d,x,y,z,rx,rz,tint,id){
 const twist=.12*Math.sin(154*x+z*86),k=.92+twist*.57;
 const at=(u,v,h)=>[x+rx*(u+v*twist),y+h,z+rz*(v-u*twist)];
 const left=at(-.83,1,.065*k),right=at(.94,.91,.072*k),backL=at(-1,-1,.079*k),backR=at(.85,-.87,.068*k);
 const a=at(-1,.80,.003),b=at(.88,.76,.001),c=at(.87,-.69,.004),e=at(-.82,-.8,.002);
 d.quad(a,b,right,left,tint,id,.52,.97);
 d.quad(b,c,backR,right,tint,id,.5,1);
 d.quad(e,a,left,backL,tint,id,.56,.87);
 d.quad(left,right,backR,backL,tint,id,1.23,1.02);
}

export function daifuku(d,x,y,z,r,tint,finish='flour'){
 const p=(i,a,h)=>[x+r*a*Math.sin(i*tau/5),y+r*h,z+r*a*Math.cos(i*tau/5)];
 for(let j=0;j<5;j++){
  // The lower rear facet faces down into the shelf behind the sample.
  if(j!==2)d.quad(p(j,.73,0),p(j+1,.73,0),p(j+1,1,.65),p(j,1,.65),tint,finish,.42,.89);
  d.quad(p(j,1,.65),p(j+1,1,.65),p(j+1,.56,1.25),p(j,.56,1.25),tint,finish,.88,1.11);
 }
 for(let i=1;i<4;i++)d.triangle(p(0,.56,1.25),p(i,.56,1.25),p(i+1,.56,1.25),tint,finish);
}

// Half-moon gyoza. Alternating folds meet along the pinched top seam.
export function gyoza(d,x,y,z){
 const p=(i,s,top)=>{
  const t=i/5,w=Math.sin(Math.PI*t);
  return [x+.043*(t-.5)+s*(.009+.044*w)*(top?.26:1),y+(top?.027+.061*w+(i%2)*.008:0),z+.246*(.5-t)];
 };
 for(const j of [0,5]){
  const s=j===0?1:-1;
  d.quad(p(j,-s,false),p(j,s,false),p(j,s,true),p(j,-s,true),'#ffd99e','flour',.48,.91);
 }
 for(let i=0;i<5;i++){
  for(const sign of [-1,1]){
   const a=sign>0?i:i+1,b=sign>0?i+1:i;
   d.quad(p(a,sign,false),p(b,sign,false),p(b,sign,true),p(a,sign,true),i%2?'#f3d79a':'#ffe9c0','flour',.48,1);
  }
  d.quad(p(i,-1,true),p(i,1,true),p(i+1,1,true),p(i+1,-1,true),'#d59b52','soyGlaze');
 }
}

// Fried tofu pockets show a pale rice seam between warm crimped folds.
export function inariSushi(d,x,y,z,width,i){
 const tone=['#f1bc75','#c97538','#e69749'][i%3];
 const p=(j,k,h)=>{
  const a=j*tau/4+Math.PI*.25,v=1.31*Math.cos(a),u=1.28*Math.sin(a)+.13*v*Math.sin(i*8);
  return [x+u*width*k,y+h+.006*Math.sin(a*2+i)*h/.09,z+v*k*.121];
 };
 for(let j=0;j<4;j++){
  const a=p(j,1,.056),b=p(j+1,1,.056);
  d.quad(p(j,.73,0),p(j+1,.73,0),b,a,tone,'flour',.5,1.12);
  d.quad(a,b,p(j+1,.54,.092),p(j,.54,.092),tone,'flour',.96,1.25);
 }
 d.quad(p(0,.54,.092),p(1,.54,.092),p(2,.54,.092),p(3,.54,.092),'#fff9de','riceGrain');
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
