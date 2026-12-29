import {caseBody} from './travel-kit.mjs';
import {shade} from './sculpture.mjs';

// One skinned batch with the daypack. Its brim rises over the brow and
// dips over the nape. The crown stays below the existing cap's bounds.
function canvasHat({grid,oval,stroke}){
 const head='Head',denim='#344969',rim='#8292a6',cord='#b38a57';
 const rows=[
  [.246,.27,2.484,'#1f3148'],[.358,.393,2.452,'#293551'],
  [.358,.393,2.466,rim],[.32,.353,2.486,denim],
  [.279,.313,2.506,denim],[.278,.312,2.52,cord],
  [.277,.311,2.549,cord],[.275,.309,2.558,denim],
  [.244,.267,2.69,denim],[.221,.249,2.718,'#435d7a'],[0,0,2.724,denim]
 ];
 grid(rows.length,21,(i,j,a)=>{
  const [w,d,y,base]=rows[i],side=Math.sin(a),front=Math.cos(a);
  const lift=(i<4?.072:i<8?.031:i<10?.004:0)*(front+.22*Math.sin(a*3+.75));
  const tone=.89+.07*Math.cos(a*9+.14*i);
  return [[w*side,y+lift-.014*side*(i<10?1:0),d*front-.003],shade(base,tone),head];
 });
 // Paired ginkgo leaves fastened to the woven band.
 stroke(head,'#fff2c7',[[-.151,2.541,.264],[-.168,2.594,.243]],.004,.004,4);
 oval(head,'#efb83c',[-.15,2.58,.262],[.026,.023,.011],7,4);
 oval(head,'#ffdc77',[-.183,2.593,.236],[.021,.032,.018],7,4);
}

function fieldVest({grid,rings,stroke,oval}){
 const torso='Torso',hips='Hips',waist=['Hips','Abdomen',.56],chest=['Abdomen',torso,.55];
 const shell='#cf792a',edge='#994b24',cream='#f0ce8c';
 const rows=[
  [.964,.351,.239,-.038,hips,edge],[1.007,.354,.241,-.036,hips,shell],
  [1.179,.331,.235,-.026,waist,shell],[1.358,.309,.199,-.026,'Abdomen',shell],
  [1.525,.315,.214,-.015,chest,shell],[1.727,.348,.228,-.009,torso,shell],
  [1.865,.362,.204,-.009,torso,shell],[1.951,.331,.169,-.009,torso,shell],
  [1.997,.225,.145,-.004,torso,edge]
 ];
 grid(rows.length,18,(i,j,t)=>{
  const [y,w,d,z,b,c]=rows[i];
  const a=t+.035*Math.sin(t);
  return [[Math.sin(a)*w,y,z+Math.cos(a)*d],c,b];
 });
 stroke(torso,'#8c431c',rows.map(([y,w,d,z,b])=>[0,y,d+z,.01,.009,b]),.009,.009,5);
 for(const s of [-1,1]){
  const panels=[[1.088,.103,hips],[1.12,.118,hips],[1.246,.122,waist],[1.258,.121,waist],[1.28,.12,waist],[1.288,.12,waist]];
  grid(panels.length,6,(i,j)=>{
   const [y,w,b]=panels[i],x=s*.162+w*(j/2.5-1),depth=(j===0||j===5||!i||i===5)?.202:i===3?.253:.227;
   return [[x,y,depth-.99*x*x],i<2?edge:i===3?cream:shell,b];
  },false);
  oval(waist,'#79492e',[s*.155,1.231,.21],[.015,.015,.008],6,3);
 }
 // Cloth tab and loop of the zip.
 stroke(torso,cream,[[-.004,1.977,.155],[.009,1.938,.179],[.017,1.865,.203]],.013,.007,5);
 // Short, open stand collar above a pale shirt.
 rings(torso,shell,[[1.953,.179,.152,0],[2.031,.163,.143,.003],[2.034,.139,.121,.003,torso,cream],[1.986,.129,.11,.005]],15);
}

export function drawSketcher(pen,joint){
 const {stroke,oval}=pen,bag='Daypack';
 const night='#243952',canvas='#526981',trim='#b77842';
 joint(bag,'Torso',[0,1.585,-.034]);
 canvasHat(pen);
 fieldVest(pen);
 caseBody(pen,bag,[0,1.504,-.306],[.25,.375,.124],night);
 caseBody(pen,bag,[0,1.37,-.425],[.209,.143,.053],canvas);
 caseBody(pen,bag,[0,1.766,-.349],[.267,.124,.119],canvas);
 for(const s of [-1,1]){
  const x=.217*s;
  const band=[[s*.203,1.237,-.272],[s*.292,1.298,-.155],[s*.335,1.38,-.023],[s*.286,1.494,.139],[x,1.683,.202],[x,1.863,.176],[x,1.959,.126],[x,1.989,-.017],[x,1.927,-.132],[x,1.778,-.256]];
  stroke(bag,night,band,.047,.022,6,[1,0,0]);
  stroke(bag,trim,[[s*.244,1.618,.201],[x,1.69,.216],[x,1.733,.209]],.033,.024,6,[1,0,0]);
  stroke(bag,trim,[[s*.114,1.275,-.486],[s*.114,1.468,-.486],[s*.114,1.519,-.462],[s*.114,1.623,-.456],[s*.114,1.764,-.48],[s*.114,1.852,-.469],[s*.114,1.886,-.411]],.026,.011,5);
  oval(bag,'#ebb874',[s*.114,1.706,-.487],[.023,.022,.009],6,3);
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
