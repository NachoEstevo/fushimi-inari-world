// Original seasonal leaded-glass scenes for the arches along Karasuma.
// The masonry covers the two top corners of each rectangular print.
export const seasons=['sakura','matsuri','momiji','snow'];

export function karasumaPrints({c,area,disk,rect,text}){
 const cream='#fff0c9',gold='#efbf75',dark='#202735',red='#b4321d';
 const polygon=(pts,ink,stroke=dark)=>{
  c.beginPath();c.moveTo(...pts[0]);
  for(const q of pts.slice(1))c.lineTo(...q);
  c.closePath();c.fillStyle=ink;c.fill();c.lineWidth=1.42;c.strokeStyle=stroke;c.stroke();
 };
 for(const [j,key]of seasons.entries()){
  const sky=['#59899f','#245b8a','#ce734a','#465377'][j];
  const petal=['#f0a4b3','#58a870','#ce4530','#dae8e4'][j];
  const deep=['#9f477b','#386856','#893d33','#87a6c1'][j];
  area(key,sky,(w,h)=>{
   const x=w*.5;
   for(let i=0;i<16;i++){
    const a=Math.PI*i/16,b=Math.PI*(i+1)/16;
    polygon([[x,h],[x+Math.cos(a)*w,h-Math.sin(a)*w],[x+Math.cos(b)*w,h-Math.sin(b)*w]],i%2?sky:'#ffefd522');
   }
   disk(x,27,16,dark);disk(x,27,14,j===3?cream:gold);
   polygon([[0,51],[32,41],[46,53],[92,26],[126,51],[157,34],[160,h],[0,h]],deep);
   polygon([[0,71],[51,52],[92,59],[112,49],[161,66],[160,h],[0,h]],'#397572');
   polygon([[0,h],[71,63],[109,60],[155,h]],'#81b4be');
   const u=j%2?65:94;
   rect(u-2,21,4,47,dark);
   for(let k=0;k<3;k++){
    const l=10+k*4,y=31+k*11;
    rect(u-l*.53,y,l*1.06,10,'#d29150');
    polygon([[u-l,y+4],[u,y-5],[u+l,y+4]],dark);
    rect(u-2,y+5,4,6,dark);
   }
   for(const d of [-1,1]){
    const a=x+d*49;
    polygon([[a-10,h],[a-4,47],[a+8,34],[a+1,55],[a+5,h]],'#432d2d');
    for(let i=0;i<10;i++){
     const l=a+Math.cos(i*2.339)*15,t=44+Math.sin(i*2.339)*13;
     disk(l,t,7,dark);disk(l,t,5.63,i%3?petal:deep);
    }
   }
   for(const i of [52,80,108])rect(i,0,1.3,h,'#22243c');
   rect(0,54,w,1.25,'#252b30');
  });
 }
 area('yodobashi','#272328',(w,h)=>{
  rect(4,4,w-8,h-8,cream);rect(6,6,w-12,h-12,red);
  text('ヨドバシカメラ',w*.5,27,36,cream,w-18);
  text('Y O D O B A S H I    ·    K Y O T O',w*.5,56,15,cream,w-29);
 });
 area('karasuma','#204067',(w,h)=>{
  rect(5,5,w-10,h-10,cream);rect(7,7,w-14,h-14,'#204067');
  text('烏 丸 通',w/2,26,30,cream,w-27,true);
  text('KARASUMA-DORI',w/2,54,16,cream,w-23);
 });
 area('shichijo','#204067',(w,h)=>{
  rect(5,5,w-10,h-10,cream);rect(7,7,w-14,h-14,'#204067');
  text('七条通',w/2,26,29,cream,w-26,true);
  text('SHICHIJO',w/2,54,15,cream,w-21);
 });
 area('daiwa','#472f26',(w,h)=>{
  for(const y of [6,h-8])rect(8,y,w-16,2,gold);
  text('ダイワロイネットホテル',w/2,28,17,cream,w-25,true);
  text('DAIWA ROYNET HOTEL',w/2,51,17,gold,w-25,true);
 });
 area('camera','#eee6d1',(w,h)=>{
  rect(0,0,w,17,red);text('カメラ    CAMERAS',w/2,10,12,cream,w-22);
  rect(26,31,80,37,dark);rect(49,25,36,12,dark);
  rect(34,26,13,6,'#797f7a');rect(30,34,12,9,'#48463d');
  for(const [r,col]of [[24,'#5c6665'],[22,dark],[19,'#e4bf8e'],[18,dark],[13,'#3e6377'],[10,'#232e49']])disk(69,47,r,col);
  disk(64,43,4,'#8fbac0');disk(76,50,2,'#83728e');disk(96,38,3,red);
  for(let i=0;i<3;i++){
   const x=122+i*21,h=25+i*5;
   rect(x,65-h,17,h,dark);
   rect(x,69-h,17,4,i===1?'#b09a68':red);rect(x,59,17,2,'#677179');
  }
 });
 area('directions','#292b28',(w,h)=>{
  text('東本願寺　↑',w/2,19,17,cream,w-20,true);
  text('Higashi Hongan-ji',w/2,37,11,gold,w-12);
  rect(9,46,w-18,1,gold);text('京都駅　↓',w/2,59,14,cream,w-23,true);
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
