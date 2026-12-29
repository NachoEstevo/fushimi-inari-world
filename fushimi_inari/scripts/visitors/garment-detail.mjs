const cream='#fff2dc';
export function drawKnit({rings,stroke,finish,oval}){
 rings('Torso',[.88,.87,.83],[[1.931,.17,.157,0],[2.016,.157,.14,.004],[2.047,.109,.11,.005],[2.039,.088,.088,.005]],16);
 finish('Thread');
 stroke('Torso',cream,[[-.25,1.781,.114],[-.133,1.743,.184],[0,1.736,.205],[.133,1.743,.184],[.25,1.781,.114]],.012,.008,6);
 for(let i=-2;i<=2;i++){
  const x=.085*i,y=1.813+.006*i*i,z=.192-.0065*i*i-.0005*i**4;
  stroke('Torso',cream,[[x-.031,y,z+i*.012],[x,y-.031,z+.008],[x+.031,y,z-i*.012]],.009,.008,6);
  oval('Torso','#feca7b',[x,y+.011,z],[.01,.013,.01],6,4);
 }
}

export function drawPrint({grid,rings,finish},torso){
 finish('Skin');
 // Printed flowers follow the same angular weighting as the cloth. Their
 // petals lie on the skirt, without requiring another texture or material.
 const placements=[[-.59,.007,.069],[-.86,.119,.056],[-.319,.132,.044],[.836,.112,.064],[.669,-.016,.042],[2,.077,.048],[2.38,-.02,.073],[3.4,.04,.062],[4.2,.023,.056]];
 for(const [angle,y,size]of placements){
  grid(2,20,(i,j,t)=>{
   const r=i*size*(.72+.28*Math.cos(5*t)),h=y+r*Math.cos(t),a=angle+r*Math.sin(t)/.357;
   const w=1+.028*Math.sin(a*7+.22),s=Math.sin(a);
   return [[s*.362*w,h,Math.cos(a)*.29*w-.023],i?'#fff6de':'#f3b768',['Foot.R','Foot.L',(s+1)*.5]];
  });
 }
 // Carry the hem pattern up one shoulder. Sample the robe's actual
 // cross sections so the thread follows its curve in the serving pose.
 const blossom=(x,y,size,petal)=>{
  const petalEdge=[.24,.86,1,.89,1,.86];
  grid(2,30,(i,j,t)=>{
   const r=i*size*petalEdge[j%6],u=x+r*Math.sin(t),v=y+r*Math.cos(t);
   const k=torso.findIndex(([h])=>h>v),[a,w,d,z]=torso[k-1],[b,W,D,Z]=torso[k];
   const f=(v-a)/(b-a);
   const depth=z+(Z-z)*f+(d+(D-d)*f)*Math.sqrt(1-(u/(w+(W-w)*f))**2);
   return [[u,v,depth+.009],i?petal:'#eda451','Torso'];
  });
 };
 blossom(.157,1.735,.057,cream);
 blossom(.226,1.803,.035,'#f6b183');
 blossom(.121,1.66,.028,'#ffb8a1');
 blossom(-.196,1.82,.03,'#ffe1b8');
 for(const s of [-1,1]){
  const side=s>0?'L':'R';
  const rows=[1.152,1.163,1.19,1.201];
  grid(rows.length,14,(i,j,t)=>[[s*rows[i],1.862-s*.137*Math.sin(t),-.021+.14*Math.cos(t)],
   i===0?'#9d5748':i===2?cream:'#d29452','LowerArm.'+side]);
 }
 rings('Abdomen',cream,[[1.394,.303,.208,-.017],[1.403,.303,.208,-.017]],18);
}

const waist=['Hips','Abdomen',.56],chest=['Abdomen','Torso',.55];
export function drawDayWear({rings,stroke,oval,finish,grid},male,style){
 const cardigan=style==='Cardigan';
 const shade=v=>[v,v,v];
 finish(style,cardigan?'#5b646b':male?'#4876a6':'#ce7055');
 const rows=[
  [cardigan?.888:.955,.279,.163,-.04,'Hips',shade(.56)],
  [cardigan?.896:.974,.343,.221,-.038,'Hips',shade(.76)],
  [1.033,.338,.224,-.034,'Hips'],[1.102,.328,.209,-.03,'Hips'],
  [1.196,.303,.201,-.026,waist],
  [1.326,.281,.178,-.026,'Abdomen'],[1.525,.292,.192,-.015,chest],
  [1.691,.32,.203,-.008],[1.842,.351,.183,-.014],[1.941,.321,.159,-.009],
  [1.983,.232,.124,-.005],[1.999,.104,.099,0]
 ];
 rings('Torso',shade(1),rows,18);
 if(!cardigan){
  // Rolled crew neck and small stitched patch pocket.
  rings('Torso',shade(.57),[[1.973,.166,.139,0],[1.996,.146,.133,.001],[2.014,.102,.098,.002],[2.007,.087,.085,0]],16);
  if(male){
   const points=[[.065,1.803,.184],[.071,1.689,.196],[.134,1.659,.18],[.187,1.693,.162],[.187,1.801,.153],[.119,1.8,.178],[.065,1.803,.184]];
   stroke('Torso',shade(.46),points,.006,.006,5);
   stroke('Torso',shade(.58),[[.065,1.787,.191],[.119,1.784,.181],[.187,1.784,.156]],.006,.006,5);
  }else for(let i=0;i<4;i++){
   const y=1.648+i*.053;
   rings('Torso',shade(.47),[[y,.315+.011*i,.207-.004*i,-.009],[y+.019,.321+.011*i,.207-.004*i,-.009]],18);
  }
  return;
 }
 // Folded lapels over a warm ecru blouse. Vary the panel lengths, cuffs
 // and neck construction, preserving the same shoulder and elbow pivots.
 for(const s of [-1,1]){
  stroke('Torso',shade(.66),[[.142*s,2.018,.085],[.137*s,1.949,.138],[.103*s,1.824,.18],[.065*s,1.702,.203],[.028*s,1.581,.201],[.01*s,1.529,.188]],.038,.023,8);
  stroke(waist,shade(.64),[[.113*s,1.229,.162],[.177*s,1.25,.132],[.234*s,1.281,.099]],.02,.018,7);
 }
 const opening=[[1.54,.013,.194],[1.673,.059,.209],[1.84,.111,.186],[1.958,.137,.144],[1.997,.138,.121]];
 const placket=rows.slice(1,7).map(([y,w,d,z,b])=>[0,y,z+d+.001,.022,.014,b]);
 stroke('Torso',shade(.62),placket,.023,.014,7);
 finish('Buttons');
 grid(opening.length,7,(i,j)=>{
  const [y,width,z]=opening[i],a=j/3-1;
  return [[a*width,y,z-a*a*width*.22+.006],cream,'Torso'];
 },false);
 for(const [y,z,b]of [[1.011,.191,'Hips'],[1.128,.18,'Hips'],[1.245,.17,waist],[1.362,.16,'Abdomen'],[1.479,.176,chest]]){
  oval(b,'#dbab6e',[0,y,z+.016],[.016,.016,.009],8,4);
  oval(b,'#915535',[.005,y,z+.024],[.003,.003,.002],5,3);
 }
 for(const s of [-1,1])stroke('Torso','#e8ba72',[[s*.131,2.006,.111],[s*.09,1.974,.15],[s*.052,1.955,.155],[0,1.942,.166]],.007,.007,5);
 finish(style);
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
