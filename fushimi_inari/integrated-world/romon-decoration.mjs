import * as THREE from 'three';

// The photographed hengaku (yaokami.jp/1260222/photo/2cRMxIvy) has a
// gilded, scalloped surround, small floral insets and a dark blue field.
// The lettering is typeset. The scrollwork is drawn here, not photo-mapped.
function drawHengaku(ctx){
  const fill=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const stroke=(x,y,w,h,color,width)=>{
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.strokeRect(x,y,w,h);
  };
  const gilt=ctx.createLinearGradient(0,0,360,720);
  for(const [t,c] of [[0,'#a25d1b'],[.22,'#ffe193'],[.41,'#dba041'],[.63,'#ffefb0'],[.85,'#bd802f'],[1,'#ffce62']])gilt?.addColorStop(t,c);
  const gold=gilt??'#e9bc61';
  fill(0,0,512,768,'#241916');
  stroke(256-240,18,480,732,gold,26);
  fill(30,31,452,706,'#122125');stroke(41,42,430,684,'#5a8978',6);
  // Mirrored foliate tendrils run up both stiles of the frame.
  for(const side of [-1,1]){
    ctx.save();ctx.translate(256,384);ctx.scale(side,1);
    for(let i=0;i<7;i++){
      const y=-264+i*88;
      ctx.strokeStyle=i%2?'#f3ce7b':'#8dbb9c';ctx.lineWidth=4;
      ctx.beginPath();ctx.moveTo(164,y-49);ctx.bezierCurveTo(216,y-37,221,y+35,177,y+45);
      ctx.bezierCurveTo(143,y+55,132,y+8,163,y+8);ctx.bezierCurveTo(180,y+8,185,y+28,166,y+23);ctx.stroke();
      ctx.fillStyle='#89a985';ctx.beginPath();ctx.ellipse(158,y-15,10,19,.66,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#974331';ctx.beginPath();ctx.arc(190,y-6,8,0,Math.PI*2);ctx.fill();
    }
    for(const y of [-314,314])for(const x of [45,162]){
      ctx.save();ctx.translate(x,y);ctx.fillStyle=gold;
      for(let n=0;n<8;n++){
        ctx.rotate(Math.PI/4);ctx.beginPath();ctx.ellipse(0,18,6,13,0,0,Math.PI*2);ctx.fill();
      }
      ctx.fillStyle='#b44531';ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    ctx.restore();
  }
  fill(134,102,244,564,'#07122b');stroke(121,91,270,586,'#84431a',25);
  stroke(123,93,266,582,gold,16);stroke(137,108,238,552,'#ffdd8d',3);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 84px "Yu Mincho", "Hiragino Mincho ProN", serif';
  for(const [n,glyph] of [...'伏見稲荷大社'].entries()){
    const y=157+n*90;
    ctx.fillStyle='#7c4818';ctx.fillText(glyph,258,y+4);
    ctx.fillStyle='#ffe29b';ctx.fillText(glyph,256,y);
  }
}

// The other half of the atlas is a reed screen with patterned indigo tape.
// Approximate spacing from the gate walk pzqrZKD0eR8, at 11:43.
function drawSudare(ctx){
  for(let y=0;y<256;y++){
    ctx.fillStyle=['#9b5c20','#e8b467','#dfa954','#cc913a'][y%4];ctx.fillRect(512,y,512,1);
  }
  for(let x=522;x<1024;x+=18){
    ctx.fillStyle='#795127';ctx.fillRect(x,0,1,256);
  }
  for(let x=512;x<=1024;x+=128){
    ctx.fillStyle='#323351';ctx.fillRect(x-9,0,18,256);
    for(let y=28;y<256;y+=17){
      ctx.strokeStyle='#7582a2';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.stroke();
    }
  }
  ctx.fillStyle='#2a2749';ctx.fillRect(512,0,512,28);
  for(let x=524;x<1024;x+=25){
    ctx.strokeStyle='#777d99';ctx.beginPath();ctx.arc(x,14,10,0,Math.PI*2);ctx.stroke();
  }
  ctx.fillStyle='#49331f';ctx.fillRect(512,250,512,6);
}

function rosette(ctx,gilt){
  // Dark forged nail plates inside the passage, gilded versions on the
  // pillars. Reuse the bottom right of the plaque atlas for both finishes.
  ctx.save();ctx.translate(gilt?896:640,384);
  const metal=ctx.createLinearGradient(-92,-96,96,110);
  for(const [i,c] of ['#9c5b22','#ffe7a7','#c5812b','#ffce65','#a16322'].entries())metal?.addColorStop(i/4,c);
  const gold=metal??'#e9bc61',dark='#29221e';
  ctx.fillStyle=gilt?gold:'#302929';ctx.fillRect(-128,-128,256,256);
  ctx.strokeStyle=gilt?dark:gold;ctx.lineWidth=3;ctx.strokeRect(-111,-111,222,222);
  for(const side of [-1,1])for(const top of [-1,1]){
    ctx.fillStyle=gilt?'#8b5719':gold;ctx.beginPath();ctx.arc(95*side,95*top,5,0,Math.PI*2);ctx.fill();
  }
  for(let i=0;i<12;i++){
    ctx.rotate(Math.PI/6);
    ctx.fillStyle=gilt?'#764717':'#17100e';ctx.beginPath();ctx.ellipse(0,57,17,46,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=gilt?gold:'#9e8058';ctx.beginPath();ctx.ellipse(0,57,13,39,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=gilt?'#8a5e19':'#533824';ctx.beginPath();ctx.ellipse(0,57,5,27,0,0,Math.PI*2);ctx.fill();
  }
  for(const [r,c] of [[46,dark],[41,gold],[31,'#714727'],[23,'#ffdd8a']]){
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}

function hinge(ctx){
  ctx.save();ctx.translate(512,512);
  ctx.fillStyle='#1c1b1f';ctx.fillRect(0,0,512,64);
  for(const y of [15,46]){
    ctx.fillStyle='#78624a';ctx.fillRect(0,y,512,2);
    ctx.fillStyle='#403631';ctx.fillRect(0,y+2,512,2);
  }
  // Keep the two outer rivets clear of the raised diamond end caps.
  for(let i=0;i<5;i++){
    const x=66+95*i;
    for(const [r,c] of [[13,'#684327'],[11,'#d5a964'],[9,'#392821'],[6,'#d9b777']]){
      ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,31,r,0,Math.PI*2);ctx.fill();
    }
  }
  ctx.restore();
}

export function romonAtlas(){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=768;
  const ctx=canvas.getContext('2d');drawHengaku(ctx);drawSudare(ctx);
  rosette(ctx,false);rosette(ctx,true);hinge(ctx);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
  const material=new THREE.MeshStandardMaterial({map,roughness:.67,metalness:.13});
  material.name='Rōmon · enamel, hardware and blinds';
  return material;
}

const rects={hengaku:[2,2,508,764],blind:[514,2,508,252],stud:[519,263,242,242],
  gilt:[775,263,242,242],hinge:[518,525,500,36]};
export function reliefTile(kind,w,h,rise=0){
  const divisions=rise?3:1;
  const [u,v,du,dv]=rects[kind],geo=new THREE.PlaneGeometry(w,h,divisions,divisions),{uv,position:p}=geo.attributes;
  for(let i=0;i<uv.count;i++){
    const x=uv.getX(i),y=uv.getY(i);
    if(rise&&x>0&&x<1&&y>0&&y<1)p.setZ(i,rise);
    uv.setXY(i,(u+du*x)/1024,1-(v+dv*(1-y))/768);
  }
  if(rise)geo.computeVertexNormals();
  return geo;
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
