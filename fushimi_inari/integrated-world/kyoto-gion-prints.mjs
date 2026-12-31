// The river balconies and Hanamikoji use the same tile, stone, plaster
// and joint coordinates as the hill houses. Replace only the frontages
// for this district. This keeps signs and lamps in the row's single draw.
export function gionPrints({rect,ellipse,fade,joint,tile,grain,mark}){
 const wood=['#443127','#593929','#693825','#341f19'];
 for(let i=0;i<4;i++)tile('display'+i,'#38271e',(w,h)=>{
  const walls=['#efd9b6','#332d2a','#deb675','#bc9164'];
  rect(0,0,w,h,fade(0,h,'#2b1712',walls[i]));
  for(let j=0;j<5;j++){
   const x=4+j*76;
   for(let y=42;y<h-40;y+=36)joint(x,y,79,3);
   const pitch=i===0?15:i===1?9:i===2?8:19;
   for(let u=x;u<x+74;u+=pitch){
    const skip=i===0&&(u-x)%30;
    joint(u,skip?84:3,pitch<10?4:5,h-12-(skip?84:0));
   }
   joint(x,0,7,h);joint(x,h-36,77,30);
  }
  joint(0,3,w,13);joint(0,40,w,8);joint(0,h-49,w,8);
  if(i===3){
   rect(3,5,w-6,54,'#423127');
   for(let x=4;x<w;x+=6)joint(x,4,3,51);
   for(let x=12;x<w;x+=76)joint(x,3,6,h);
  }
  rect(0,0,w,75,fade(0,75,'#120d0acd','#160b0300'));grain(w,h,590,19);
 });
 // Reed blinds and bamboo splash guards, with a distinct cross binding.
 tile('mat','#a27448',(w,h)=>{
  for(let y=2;y<h;y+=4){
   rect(0,y,w,2,y%12===2?'#e1bb85':'#c99c63');rect(0,y+2,w,.9,'#4a382672');
  }
  for(let x=9;x<w;x+=31)rect(x,3,1.7,h-5,'#3b2e20');
  rect(0,0,w,h,fade(0,h,'#1a1006b5','#1a0a0011'));grain(w,h,410,14);
 });
 tile('basket','#35251a',(w,h)=>{
  for(let x=0;x<w;x+=9){
   rect(x,0,7,h,'#836141');rect(x+1,0,2,h,'#b78d5e');
   for(let y=32+(x%5)*12;y<h;y+=102)rect(x,y,7,3,'#60462a');
  }
  for(const y of [10,149,239]){
   rect(0,y,w,11,'#33261e');rect(0,y,w,7,'#765436');rect(0,y,w,1,'#bf905a');
   for(let x=3;x<w;x+=27)rect(x,y-4,5,14,'#2d231c');
  }
 });
 // The small red lanterns are painted twice around the cylinder.
 tile('lamp','#cd3b23',(w,h)=>{
  rect(0,0,w,h,fade(0,h,'#ae2319','#f04421'));
  for(let y=1;y<h;y+=6.2){
   rect(0,y,w,1.7,'#4c190e80');rect(0,y+2,w,1,'#ffddac56');
  }
  for(const y of [57,132,207]){
   ellipse(76,y,28,27,'#ffeed1');ellipse(76,y,15,14,'#d33a1d');
  }
  rect(0,0,w,14,'#241b17');rect(0,h-13,w,13,'#241b17');
 });
 const names=['一力','祇園','ぎをん','茶寮','京料理','祇園町','茶屋','路地','御料理','末吉町','割烹','お茶屋','花見小路','新橋','町家','石畳'];
 for(const [i,s]of names.entries())tile('sign'+i,i%3?wood[i%4]:'#dcbd87',(w,h)=>{
  grain(w,h,340,28);
  for(let j=0;j<s.length;j++)mark(s[j],w*.5,h*.47+(j-(s.length-1)*.5)*59,51,i%3?'#fff3cb':'#292219');
  rect(31,h-39,18,19,'#b3351e');mark('京',40,h-29,15,'#ffebcf');
 });
 for(let i=0;i<6;i++)tile('curtain'+i,['#9b362c','#402b39','#352e27','#312f47','#e6d5b6','#30494c'][i],(w,h)=>{
  grain(w,h,420,9);
  for(let j=0;j<4;j++){
   const x=w*(j+.5)/4;
   const col=i===4?'#31252a':'#f5e4c9';
   if(i!==0){
    ellipse(x,92,15,15,col);ellipse(x,92,10,10,wood[i%4]);
    mark(['京','花','里','都','祇','茶'][i],x,93,13,'#f7ebda');
   }else if(j===1||j===2)mark(j===1?'一':'力',x,73,58,col);
   rect(x-w/8,0,3,h,'#17140f');
   rect(x-w/8+3,0,3,h,'#ffffff1a');
  }
  rect(0,0,w,68,fade(0,68,'#0e0a088c','#0b050200'));
 });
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
