import * as THREE from 'three';
import {markGlazing} from './glazing-mark.mjs';

// Views through the closed sliding panes. One opaque eight-tile plate for
// both tea houses, so there is no extra transparency or reflection pass; the
// shared glass response (architectural-glass.mjs) mirrors the sky over it.
// References for the screens, cups and cabinet: yotsutsuji13/14, Zekkeikana.
function pane(ctx,index){
 const upstairs=index>3;
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
 const shade=(a,b,c,d,...colors)=>{
   const g=ctx.createLinearGradient(a,b,c,d);
   colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
 };
 const oval=(x,y,w,h,color)=>{
   ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,2*Math.PI);ctx.fill();
 };
 rect(0,0,256,256,shade(0,0,0,256,'#1d1919','#655241','#967451','#4d3730','#211c19'));
 if(index===7){
   // Chilled drinks seen behind wire shelves. Each bottle has its own
   // shoulder, cap, stripe, meniscus and specular edge at close range.
   const labels=['#c1432c','#4266a2','#d99e2a','#e7ebe4','#587b45','#55a8bd'];
   rect(2,2,252,252,'#262e31');
   for(let i=0;i<3;i++){
     const y=i*81+8;
     rect(6,y,244,73,shade(0,y,0,y+73,'#b1c3ba','#606966','#282c2b'));
     for(let j=0;j<9;j++){
       const x=j*26+14,t=(j+i*2)%6,c=labels[t],bottle=t!==3&&t!==1;
       rect(x,y+21,19,46,shade(x,y,x+19,y,'#393e2d',c,c,'#202422'));
       if(bottle){oval(x+9,y+22,9.4,9,c);rect(x+4,y+6,10,11,c);rect(x+3,y+5,12,5,'#efeee1');}
       else rect(x+1,y+18,17,3,'#c4c4ba');
       rect(x,y+29,19,21,c);rect(x,y+31,19,2,'#f1dbb9');
       oval(x+10,y+40,5.8,4.3,t===3?'#38639b':'#ffefb6');
       rect(x+3,y+21,3,40,'#ffffff84');rect(x+15,y+27,1,31,'#260e0688');
     }
     rect(6,y+68,244,7,'#dcdcd3');rect(6,y+75,244,3,'#574a3f');
     for(let j=0;j<9;j++)rect(j*26+16,y+69,12,4,j%3?'#ffc047':'#cca8a3');
   }
 }else{
   const sx=(index*59)%123-56;
   // Back wall, sliding shoji, wooden jambs and ceiling joists.
   rect(0,56,256,135,shade(0,56,0,180,'#746450',upstairs?'#dbd7bd':'#e4c29a','#bea881'));
   for(let j=-1;j<12;j++)rect(j*32+sx,55,j%4?2:6,140,j%4?'#86735c':'#4f4032');
   for(let j=0;j<6;j++)rect(0,62+j*22,256,2,'#56483798');
   for(let j=0;j<3;j++)rect(0,10+j*17,256,6,'#211d19');
   rect(0,47,256,13,'#403026');
   if(upstairs){
     rect(0,158,256,98,shade(0,158,0,256,'#afa780','#8b957e','#5a6e62'));
     for(let i=0;i<256;i+=5)rect(i,158,1.4,98,'#2a492e4d');
   }else{
     const x=[42,179,79,149][index];
     rect(x,10,2,52,'#382c1d');
     oval(x,75,22,26,'#fdde99');
     for(let i=0;i<10;i++)rect(x-18,54+i*4.6,36,1,'#d1a568');
     rect(x-10,49,20,5,'#433328');rect(x-11,98,22,4,'#433328');
     if(index%2===0){
       for(let j=0;j<2;j++){
         const y=139+j*40;
         rect(0,y,256,8,'#4e3421');rect(0,y+8,256,5,'#251d17');
         for(let i=0;i<7;i++){
           const dx=i*36+11;
           oval(dx,y-1,15,3,'#43271e');
           for(let k=0;k<1+(i+index+j)%3;k++){
             oval(dx,y-7-k*6,12,7,k%2?'#bac7bb':'#e3d8bf');
             oval(dx,y-11-k*6,13,2,k%2?'#5c625c':'#535052');
           }
         }
       }
     }else{
       rect(0,174,256,14,'#523a26');rect(0,155,256,19,'#a17f56');
       rect(0,198,256,34,'#782f29');
       for(let j=0;j<3;j++)rect(12+j*104,187,78,11,'#eee0c4');
     }
   }
   rect(84+sx,54,13,202,'#443123');
   rect(0,0,256,256,shade(0,0,0,256,'#080d1480','#152d331a','#1009056e'));
 }
 // The outer pane's sky and canopy are live reflections, never painted here.
 for(const x of [0,249])rect(x,0,7,256,'#201d18aa');
 for(const y of [0,249])rect(0,y,256,7,'#211d19aa');
}

export function teaPanelUV(geometry,index){
 const uv=geometry.attributes.uv;
 for(let i=0;i<uv.count;i++){
   uv.setXY(i,(index%4+.012+.976*uv.getX(i))/4,(1-Math.floor(index/4)+.012+.976*uv.getY(i))/2);
 }
 return geometry;
}

export function teaHouseGlazing(){
 const canvas=globalThis.document?.createElement?.('canvas');
 let map=null;
 if(canvas?.getContext){
   canvas.width=1024;canvas.height=512;
   const ctx=canvas.getContext('2d');
   for(let i=0;i<8;i++){
     ctx.save();ctx.translate(i%4*256,Math.floor(i/4)*256);
     ctx.beginPath();ctx.rect(0,0,256,256);ctx.clip();pane(ctx,i);ctx.restore();
   }
   map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
   map.name='Yotsutsuji · tea rooms and cold case';
 }
 const material=new THREE.MeshStandardMaterial({map,color:map?'#ebfaff':'#807c6b',
   roughness:.29,metalness:.16,emissiveMap:map,emissive:'#ffffff'});
 markGlazing(material,'facade','Tea room glazing');
 function setMode(mode){
   material.emissive.set(mode==='gold'?'#ffbb78':mode==='night'?'#ffc78a':'#e9f4ff');
   material.emissiveIntensity=mode==='gold'?.87:mode==='night'?.51:.29;
 }
 setMode('day');return {material,setMode};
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
