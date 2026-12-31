const ivory='#fff2d7',gold='#e8b660',dark='#382319',teal='#28584c',red='#ad3524',blue='#234364';
const inks=[teal,red,blue,gold,'#814460','#d6c4aa'];

function bank({rect,text,oval,area,band}){
 area('brick','#cfa892',(w,h)=>{
  const colors=['#a34937','#a74b34','#92402f','#963829','#974731','#ab593c'];
  for(let j=0;j<14;j++){
   const y=j*8.3;
   for(let i=-1;i<11;i++){
    const x=i*18.8+(j%2)*9.4;
    const k=37*j+11*i+97;
    rect(x,y,18.1,7.6,colors[(k*k+3*k+j*i+19)%6]);rect(x,y,18.1,.8,'#521c1466');
    rect(x+1,y+2,13,1,'#f1a6861a');
   }
  }
 });
 area('slate','#484444',(w,h)=>{
  for(let j=0;j<18;j++)for(let i=-1;i<10;i++){
   const x=i*12+6*(j%2),y=j*7;
   rect(x,y,11.2,6.5,(i+j)%3?'#656567':'#717171');rect(x,y+5,11.2,1,'#938a7d');
  }
 });
 area('timber','#55362a',(w,h)=>{
  for(let j=0;j<12;j++)for(let i=-1;i<3;i++){
   const x=i*58.5+29*j%59,y=2+j*9.7;
   rect(x,y,58,9.25,['#b77c49','#ae7848','#ba8758','#c58f55'][(i+5+j*7)%4]);
   rect(x+3,y+3,47,1,'#6f381e32');rect(x+15,y+6,31,.7,'#ffe7ba38');
  }
 });
 area('coffer',dark,(w,h)=>{
  for(const [k,col]of [[4,'#734a2b'],[9,'#c28b4e'],[11,'#55301d'],[20,'#9b6335'],[22,'#6a4024']])
   rect(k,k,w-2*k,h-2*k,col);
  for(let j=0;j<8;j++)oval(w/2,h/2,24,6,'#8b542d',j*.393);
  oval(w/2,h/2,9,9,gold);oval(w/2,h/2,6,6,dark);
 });
 area('grille',dark,(w,h)=>{
  rect(0,7,w,h-13,'#efe1b3');
  for(let i=0;i<13;i++){
   const x=i*13;
   rect(x-4,8,8,48,'#744325');rect(x-1,7,3,50,dark);
   for(const d of [-1,1]){
    rect(x-6,30+d*18,12,4,dark);oval(x,32+d*9,5,6,'#60361f');
   }
  }
  rect(0,5,w,1,gold);rect(0,h-8,w,2,'#ba7e46');
 });
 for(const [id,lit]of [['sash',false],['amber',true]])area(id,teal,(w,h)=>{
  rect(5,4,w-10,h-8,lit?band(0,h,'#fff5d7','#d39657'):band(0,h,'#839b9b','#293738'));
  for(let j=1;j<5;j++){
   rect(w*j/5,0,3,h,'#29463d');rect(w*j/5,0,1,h,'#668274');
  }
  for(let j=1;j<6;j++)rect(0,h*j/6,w,3,teal);
  rect(0,h*.48,w,7,'#253b30');rect(0,h*.49,w,2,'#6d9a83');
 });
 area('display','#fff0ca',(w,h)=>{
  rect(4,4,w-8,h-8,red);rect(5,5,w-10,h-10,'#f4e6bf');
  text('旧日本銀行京都支店',w/2,18,14,dark,w-19,true);
  rect(12,31,w-24,60,'#ded7ba');
  for(const x of [16,55,107]){
   rect(x,49,30,38,red);rect(x-1,45,32,7,dark);
   for(let j=1;j<5;j++){rect(x+6*j-3,57,4,8,teal);rect(x+6*j-3,71,4,11,teal);}
  }
  for(let j=0;j<8;j++)rect(83+j*2,40+j*4,1,43,dark);
  text('京都文化博物館　別館',w/2,105,13,dark,w-16,true);
 });
}

function urban({rect,text,oval,area,band,c,checker}){
 area('seiganBoard',ivory,(w,h)=>{
  text('誓 願 寺',w/2,10,11,dark,w-10,true);
  rect(7,18,w-14,1,'#a2743f');
  for(let j=0;j<7;j++)for(let i=0;i<6;i++)rect(7+i*8,24+j*4,(i*j)%4?5:3,2,'#63402a');
 });
 area('manga','#f2d64c',(w,h)=>{
  text('京都国際',w/2,12,13,dark,w-8);
  text('マンガ',w/2,32,18,dark,w-8);
  text('ミュージアム',w/2,49,11,dark,w-8);
 });
 area('night','#b73a22',(w,h)=>{
  [...'寺町京極'].forEach((g,j)=>text(g,w*.5,16+23*j,21,ivory,w-6,true));
 });
 for(const [id,label,bg,fg]of [
  ['museum','京都文化博物館　別館',dark,'#f0d39a'],['tera','寺町京極',teal,ivory],
  ['shin','新京極','#283842',ivory],['sanjo','三条名店街','#ab4b50',ivory],
  ['park','ろっくんプラザ','#176861',ivory],['post','中京郵便局','#dc492b',ivory],
  ['sacra','SACRA','#163439',gold],['modern','１９２８','#302621',ivory]
 ])area(id,bg,(w,h)=>{
  rect(5,4,w-10,1,fg);rect(5,h-5,w-10,1,fg);
  const roman={tera:'TERAMACHI  KYOGOKU',shin:'SHINKYOGOKU',sanjo:'SANJO  MEITENGAI'}[id];
  if(roman){
   text(label,w*.5,15,19,fg,w-27);text(roman,w*.5,30,10,fg,w-27);
  }else text(label,w*.5,h*.538,26,fg,w-22,id!=='park'&&id!=='post');
 });
 for(const [id,name]of [['hall','別館'],['seigan','誓願寺']])area(id,dark,(w,h)=>{
  [...name].forEach((s,j)=>text(s,w/2,h*(j+.5)/name.length+2,34,gold,w-12,true));
 });
 area('glass','#38403e',(w,h)=>{
  rect(5,4,w-10,h-8,band(7,h,'#91a4ab','#243233'));
  rect(8,8,w-16,3,'#cdded8');rect(6,h*.3,w-12,4,'#293436');
  rect(10,h*.66,w-17,3,'#cda16f9c');rect(10,h*.76,w-17,14,'#ffffff19');
  rect(w*.49,0,4,h,'#314041');rect(6,5,4,h-10,'#effff527');
 });
 area('lattice','#f1d8ae',(w,h)=>{
  for(let i=0;i<21;i++){rect(i*8,0,4,h,dark);rect(i*8,0,1,h,'#856450');}
  rect(0,h/2,w,3,dark);rect(0,0,w,5,dark);rect(0,h-6,w,5,dark);
 });
 area('vault','#d7e1de',(w,h)=>{
  for(let i=0;i<10;i++)rect(0,i*12,w,11.2,band(i*12,12,'#bdccce','#eff4ed'));
  for(const x of [2,58,115]){rect(x,0,3,h,'#838c8b');rect(x,0,1,h,'#f7f6e9');}
 });
 for(const [id,t]of [['floor',24],['street',20]])area(id,'#8c8984',(w,h)=>{
  const palette=id==='floor'?['#f0eadb','#eae4d8','#ebe2d4','#e3e0d7']:['#b0a999','#a7a6a1','#aaa298','#b3aca6'];
  const xo=(w-4)/7,yo=(h-4)/5;
  for(let j=-1;j<6;j++)for(let i=-1;i<9;i++){
   const x=i*xo+2,y=j*yo+2;
   rect(x,y,xo-.74,yo-.79,palette[(j*7+i*i+3*i+32)%4]);
   rect(x+1,y+1,xo-2,1,'#ffffff34');
   for(let k=1;k<12;k++)rect(x+(k*k*19+7)%t,y+(k*13+j+17)%21,1.1,.85,'#291b1212');
  }
 });
 for(const [id,color,word]of [['film','#134b5c','川 の 音'],['film2','#923c34','落 葉']])area(id,color,(w,h)=>{
  oval(39,62,25,25,gold);oval(44,57,19,19,color);
  for(let i=0;i<30;i++){
   const x=i*31%82,y=44+i*i%55;
   if(id==='film')rect(x,y,23,.9,'#f2e7ce92');
   else oval(x,y,2,5,inks[i%4],i);
  }
  text(word,w*.5,23,15,ivory,w-10,true);text('上映中',w/2,110,12,ivory,w-9);
 });
 area('shelf_shoes','#817569',(w,h)=>{
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const x=i*41+6,y=5+j*30,col=inks[(i+3*j)%6];
   rect(x,y+11,31,9,ivory);rect(x,y+5,15,11,col);oval(x+16,y+12,16,5,col,.149);
   for(let k=0;k<3;k++)rect(x+13+2*k,y+6+k,1,4,ivory);
   rect(x-6,y+20,42,4,dark);
  }
 });
 area('shelf_style','#302c2b',(w,h)=>{
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
   const x=20+i*32,y=10+j*57,tone=inks[(i+2*j)%6];
   rect(x-10,y+7,21,38,tone);rect(x-15,y+7,31,15,tone);
   oval(x,y+6,6,4,'#312125');rect(x-3,y+17,7,3,ivory);
   rect(x-8,y+20,2,22,'#ffffff24');rect(x+6,y+20,2,23,'#00000022');rect(x-20,y+47,42,3,'#170e0b');
  }
 });
 area('shelf_crane','#75c5d8',(w,h)=>{
  for(let j=0;j<6;j++)for(let i=0;i<7;i++){
   const x=i*26+8+(j%2)*11,y=13+j*21,tone=[red,ivory,'#f0ac32','#efaec4'][i*j%4];
   oval(x,y,12,11,tone);oval(x-7,y-7,4,5,tone);oval(x+7,y-7,4,5,tone);
   oval(x-4,y,1.4,1.9,dark);oval(x+4,y,1.4,1.9,dark);oval(x,y+3,1.8,.9,dark);
  }
  checker(0,114,w,14,16,ivory);
 });
}
export function cityPrints(art){bank(art);urban(art);}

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
