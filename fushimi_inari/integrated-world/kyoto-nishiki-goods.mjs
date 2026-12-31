// The goods in a rear case are paintings rather than thousands of tiny
// separate meshes. The front displays add actual trays, jars and wares.
const ink='#2e221c',cream='#f8e5bb',bamboo='#bc803f',sea='#34455b',red='#ac3f32';
const green='#567142',white='#fff5d7';

export function paintGoods({area,rect,oval,text,band,c},types){
 function label(x,y,w,name){
  rect(x+2,y+3,w,13,'#29151268');rect(x,y,w,13,cream);
  text(name,x+w*.5,y+7,10,red,w-4,true);
 }
 function tray(x,y,w,h,color){
  rect(x,y,w,h,bamboo);rect(x+2,y+3,w-4,h-6,color);
  rect(x+2,y+h-3,w-3,1,cream);
  rect(x+5,y+5,1,h-12,'#ffe1a348');
 }
 function fish(x,y,d){
  c.save();c.translate(x,y);c.rotate(-.146);
  c.beginPath();c.moveTo(-21,0);c.lineTo(-37,9);c.lineTo(-37,-9);c.fillStyle=d; c.fill();
  oval(2,1,29,9,'#343944');oval(2,-1,29,9,d);
  oval(1,2,27,5,'#d5ddd7');oval(19,-2,3,3,white);oval(19,-2,1.8,1.8,ink);
  for(let j=0;j<5;j++)rect(-19+6*j,-5,1.2,6,'#3a3b42a0');
  c.restore();
 }
 function bottles(x,y,i){
  const color=['#485429','#784622','#32413e','#59401a'][i%4];
  rect(x+6,y,8,13,color);rect(x+4,y,12,5,'#ddbb64');
  oval(x+10,y+16,10,9,color);rect(x,y+15,20,32,color);
  rect(x+2,y+13,3,31,'#eefeeb3f');rect(x+1,y+21,18,16,cream);
  text(['京','櫻','鶴','錦'][i%4],x+10,y+30,14,i%3?ink:red,16,true);
 }
 function knife(x,y,k){
  rect(x,y,38,7,k%2?bamboo:'#773e22');rect(x+34,y,6,7,'#cbc398');
  rect(x+40,y-6,86,14,'#a0a9ae');rect(x+40,y+5,87,3,'#dfe0d7');
  c.beginPath();c.moveTo(x+125,y-6);c.lineTo(x+141,y-6);
  c.lineTo(x+125,y+8);c.fillStyle='#a0a9ae';c.fill();
  text('有',x+50,y+1,9,ink,10,true);
 }
 function dish(x,y,i){
  const rim=i%2?sea:'#4f645c';
  oval(x,y+3,17,16,ink);oval(x,y,17,16,rim);oval(x,y,15,14,cream);
  oval(x,y,11,10,'#a9b7b6');oval(x,y,10,9,'#fef3d7');
  for(let j=0;j<6;j++)oval(x+4*Math.sin(j*1.047),y-4*Math.cos(j*1.047),2,2,rim);
 }
 for(const type of types)area('shelf_'+type,ink,(w,h)=>{
  if(type==='fish'){
   tray(0,0,w,h,'#b9cece');
   for(let j=0;j<108;j++)rect(j*73%158,j*33%116,6,4,'#f4ffff4d');
   for(let j=0;j<5;j++)for(let i=0;i<2;i++)fish(48+i*73,15+j*24,(i+j)%3?'#637888':red);
   label(43,31,34,'鮮魚');label(112,89,33,'天 然');
  }
  if(type==='sake'){
   for(let j=0;j<2;j++){
    for(let i=0;i<7;i++)bottles(5+i*23,9+j*59,i+j);
    rect(0,56+j*59,w,6,'#7f4529');
   }
  }
  if(type==='knife'){
   for(let j=0;j<5;j++)knife(10,13+24*j,j);
   label(111,96,41,'手 打');
  }
  if(type==='ceramic')for(let j=0;j<3;j++)for(let i=0;i<4;i++)dish(23+40*i,22+40*j,i+j);
  if(type==='fans'){
   for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const x=i*52+32,y=j*59+59;
    for(let k=0;k<12;k++){
     c.save();c.translate(x,y);c.rotate((k-5.5)*.108);
     rect(-1,-48,2,48,bamboo);
     rect(-2.7,-50,5.4,27,k%2?cream:[red,green,sea][(j+i)%3]);
     c.restore();
    }
   }
  }
  if(type==='veg'||type==='pickle'){
   const pick=type==='pickle',tones=pick?['#9e4657','#718035','#dca737','#a88c58','#728035','#ae5e37']:
    ['#879446','#a52b15','#4d672f','#c87824','#715672','#e3d5a7'];
   for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const x=2+55*i,y=3+j*60,color=tones[i+3*j];
    tray(x,y,54,59,'#43301c');
    for(let k=0;k<15;k++){
     const u=x+9+k%3*15,v=y+9+Math.floor(k/3)*10;
     oval(u+.8,v+1.5,7.7,5.8,'#362116',-.21);
     oval(u,v,7.1,5.7,color,-.21);oval(u-1,v-2,3,1,'#fffcce70',-.21);
    }
    if(j!==1||i===1)label(x+11,y+43,34,pick?['しば','菜','沢庵'][i]:'京野菜');
   }
  }
  if(type==='tea'||type==='dry'){
   for(let j=0;j<2;j++)for(let i=0;i<5;i++){
    const x=6+31*i,y=6+58*j,tea=type==='tea';
    rect(x,y,27,51,tea?i%2?green:'#305041':i%2?'#9c6636':'#a97245');
    rect(x+1,y+3,25,2,cream);rect(x+2,y+6,3,41,'#fff5c741');
    rect(x+8,y+9,14,32,white);text(tea?'宇':'乾',x+15,y+18,12,ink,12,true);
    text(tea?'治':'物',x+15,y+32,12,ink,12,true);
   }
  }
  if(type==='egg'||type==='tofu'||type==='mochi'){
   for(let j=0;j<3;j++)for(let i=0;i<2;i++){
    const x=3+i*82,y=4+j*40;
    tray(x,y,80,38,'#613a22');
    for(let k=0;k<4;k++){
     const u=x+k*18+5;
     if(type==='mochi'){
      for(const v of [y+12,y+26]){
       oval(u+8,v,8,7,i===j?'#e8bdb3':j===1?'#91a567':white);
       oval(u+8,v-3,4,4,red);
      }
     }else{
      rect(u,y+5,16,28,type==='egg'?band(y+5,27,'#e9981d','#ffe05c'):cream);
      rect(u+2,y+6,13,3,'#ffefb9');
      if(type==='egg')rect(u+2,y+26,11,2,'#c25f10');
     }
    }
   }
  }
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
