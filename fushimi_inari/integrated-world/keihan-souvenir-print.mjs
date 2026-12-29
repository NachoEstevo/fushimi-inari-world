import * as THREE from 'three';

// Each mask fills a 128×192 cell. The ears, nose and openings follow the
// surface geometry below. The motifs are original.
function maskArt(c,i){
 const ink=['#b72424','#215682','#963033'][i],gold='#d49231',dark=i===2;
 const oval=(x,y,w,h,tint,r=0)=>{
  c.beginPath();c.ellipse(x,y,w,h,r,0,Math.PI*2);c.fillStyle=tint;c.fill();
 };
 const stroke=(color,width,x,y,a,b,u,v)=>{
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,u,v);
  c.lineWidth=width;c.strokeStyle=color;c.stroke();
 };
 c.fillStyle=dark?'#212026':'#fff9e6';c.fillRect(0,0,128,192);
 for(const side of [-1,1]){
  c.save();c.translate(64,0);c.scale(side,1);
  c.beginPath();c.moveTo(29,60);c.lineTo(52,15);c.lineTo(53,78);c.fillStyle=ink;c.fill();
  stroke(gold,2,28,56,42,37,50,24);
  stroke(ink,5,5,89,21,67,47,73);
  stroke(gold,2,9,80,20,68,35,65);
  for(let j=0;j<3;j++){
   stroke(j===1?gold:ink,4-j*.57,15+j*3,131+j*6,34,133+j*4,53-j*4,118+j*6);
  }
  stroke(dark?gold:'#231b22',3,12,115,29,120,48,99);
  stroke(ink,4,15,107,35,108,46,92);
  stroke(ink,2.3,0,150,9,159,18,149);
  if(i===1)for(let k=0;k<4;k++)oval(41-5*k,89-3*k,1.5,1.5,ink);
  c.restore();
 }
 oval(64,62,6,14,ink);
 if(dark)oval(64,61,3.2,8,gold);
 else oval(64,61,3.2,8,'#ffeede');
 if(i===1)oval(64,62,11,2,gold);
 oval(64,142,7,4,dark?gold:'#271925');
 oval(65,140,3,1,'#fff1c0');
}

function fanArt(c,i){
 const bg=i?'#1f5966':'#ac2929';
 c.fillStyle=bg;c.fillRect(0,0,128,124);
 for(let j=0;j<11;j++){
  const x=(j*79)%107+10,y=13+j%3*16,r=2+j%3;
  c.fillStyle=j%3===1?'#e39c52':'#ffedc7';
  for(let k=0;k<5;k++){
   const a=2*Math.PI*k/5;
   c.beginPath();c.ellipse(x+Math.cos(a)*r,y+Math.sin(a)*r,r*.88,r*.62,a,0,Math.PI*2);c.fill();
  }
 }
 for(let j=0;j<=12;j++){
  const a=-1.21+j*2.42/12;
  c.beginPath();c.moveTo(64,120);c.lineTo(64+Math.sin(a)*57,120-Math.cos(a)*110);
  c.lineWidth=1;c.strokeStyle='#fcd097aa';c.stroke();
 }
 c.fillStyle='#d0934b';c.fillRect(0,83,128,41);
}

export function paintSouvenirs(c){
 for(let i=0;i<3;i++){
  c.save();c.translate(i*128,0);maskArt(c,i);c.restore();
 }
 for(let i=0;i<2;i++){
  c.save();c.translate(384,i*124);fanArt(c,i);c.restore();
 }
 for(let i=0;i<3;i++){
  c.save();c.translate(i*128,192);
  c.fillStyle=['#ac3024','#24476a','#3e7565'][i];c.fillRect(0,0,128,64);
  c.fillStyle='#ffe3aa';
  for(let k=0;k<8;k++){
   const x=9+k*16,y=31+Math.sin(k*4.1)*12;
   for(let j=0;j<5;j++){
    c.beginPath();c.ellipse(x+5*Math.sin(j*1.257),y+5*Math.cos(j*1.257),2.5,4.5,-j*1.257,0,Math.PI*2);c.fill();
   }
  }
  c.fillRect(0,7,128,2);c.fillRect(0,54,128,2);c.fillRect(83,0,17,64);
  c.fillStyle='#8b251d';c.fillRect(89,19,5,26);c.restore();
 }
}

function printed(points,indices){
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(points.flatMap(p=>p.slice(0,3)),3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(points.flatMap(p=>[p[3]/512,1-p[4]/512]),2));
 g.setIndex(indices);g.computeVertexNormals();
 return g;
}

export function foxMask(b,x,y,variant){
 // Half of a moulded face, in millimetres. The narrow diamond between
 // brow and cheek is the actual dark eye, with no decal floating over it.
 const points=[
  [0,114,290],[52,100,286],[108,184,337],[117,39,288],[103,-34,270],
  [67,-91,273],[0,-139,282],[0,-51,195],[0,22,225],[57,55,232],
  [20,-7,231],[45,8,235],[82,25,249],[46,-7,235],[53,-42,236],
 ];
 const faces=[
  0,1,9,0,9,8,1,2,3,1,3,9,9,3,12,3,4,12,12,4,14,4,5,14,
  5,6,14,6,7,14,14,7,10,7,8,10,10,8,11,8,9,11,9,12,11,
  10,13,14,13,12,14
 ];
 for(const sign of [-1,1]){
  const p=points.map(([u,v,z])=>[u*sign*.001,v*.001,z*.001,variant*128+64+sign*u*.495,109-v*.56]);
  b.shape(printed(p,faces),x,y,0,'#fff','print');
  const eye=printed(p,sign===1?[10,11,12,10,12,13]:[10,12,11,10,13,12]);
  b.shape(eye,x,y,0,'#241820');
 }
}

export function openFan(b,x,index){
 const p=[[0,0,0,448,120+index*124]],faces=[];
 for(let i=0;i<=12;i++){
  const a=-1.21+i*2.42/12,u=Math.sin(a),v=Math.cos(a);
  p.push([.185*u,.202*v,i%2?-.012:.006,448+57*u,120-110*v+index*124]);
  if(i)faces.push(0,i,i+1);
 }
 b.shape(printed(p,faces),x,.743,.186,'#fff','print');
 b.box(.015,.165,.018,x,.6665,.192,'#bda773');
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
