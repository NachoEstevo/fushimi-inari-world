// The second quarter of the shared cloth map. Keep the lettered patches
// close to their proportions in metres, including the one-texel inset.
export const clothWidth=768,clothHeight=384;
export const shopPrints={
 amazake:[194,2,60,207],udon:[257,2,69,207],suginoya:[329,2,47,207],
 hyotei:[194,212,58,85],ganriki:[255,212,42,85],kyoya:[300,212,41,85],
 otabe:[344,212,37,43],soba:[344,257,38,42],
 notices:[194,301,110,60],cards:[307,301,75,54],
 straw:[194,364,20,18],cord:[217,364,20,18],cushion:[240,364,20,18],tea:[263,364,20,18],
};

export const shopTypeface='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';

export function paintTrailShopSigns(ctx){
 const panel=(name,color)=>{
  const [x,y,w,h]=shopPrints[name];
  ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
  return {x,y,w,h};
 };
 const column=(text,x,cy,size,pitch)=>{
  ctx.font='bold '+size+'px '+shopTypeface;
  [...text].forEach((glyph,i)=>ctx.fillText(glyph,x,cy+(i-(text.length-1)/2)*pitch));
 };
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(const [id,label,number] of [['hyotei','瓢亭','4'],['ganriki','眼力亭','9'],['kyoya','京屋','3']]){
  const {x,y,w,h}=panel(id,'#aa843c'),cx=x+w/2;
  ctx.fillStyle='#efe7cc';ctx.fillRect(x+3,y+3,w-6,h-6);
  ctx.fillStyle='#802d29';ctx.beginPath();ctx.ellipse(cx,y+20,14,14,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fff7e6';ctx.font='bold 20px sans-serif';ctx.fillText(number,cx,y+21);
  ctx.fillStyle='#44241c';
  column(label,cx,y+58,label.length===3?14:19,label.length===3?14:21);
 }
 const board=panel('suginoya','#997650');
 ctx.fillStyle='#c2a47a';ctx.fillRect(board.x+4,board.y+2,board.w-8,board.h-4);
 ctx.fillStyle='#322a22';column('杉乃家',board.x+board.w/2,board.y+board.h/2,35,56);
 const {x,y,w}=panel('notices','#41342c');
 const step=(w-2)/3;
 for(let i=0;i<3;i++){
  const left=x+2+i*step;
  ctx.fillStyle='#b28d59';ctx.fillRect(left,y+2,step-2,56);
  ctx.fillStyle=i===1?'#e5d7b9':'#e8e2d1';ctx.fillRect(left+1,y+3,step-4,54);
  ctx.fillStyle=i===2?'#933e32':'#3c3730';ctx.font='bold '+(i===2?10:13)+'px '+shopTypeface;
  ctx.fillText(['眼力','祈願','御案内'][i],left+17,y+12);
  for(let line=0;line<7;line++)ctx.fillRect(left+6,y+21+line*3.5,17+((line*3+i)%6),1.3);
  ctx.fillStyle='#9a6d55';ctx.fillRect(left+10,y+47,14,6);
 }
 for(const [id,lines,ground] of [['otabe',['抹茶と','おたべ'],'#ead78e'],['soba',['にしん','そば'],'#fcf2d8']]){
  const {x,y,w,h}=panel(id,ground),size=12;
  ctx.fillStyle='#442924';
  lines.forEach((s,i)=>column(s,x+w*(.7-.4*i),y+h/2,size,size));
 }
 for(const [patch,label,paper,ink] of [['udon','きつねうどん','#9f3028','#fff5dd'],['amazake','あまざけ','#e4dac6','#2e261c']]){
  const {x,y,w,h}=panel(patch,paper);
  ctx.fillStyle=ink;
  const pitch=(h-16)/label.length;
  column(label,x+w/2,y+h/2,patch==='amazake'?37:30,pitch);
 }
 const cards=panel('cards','#6b543e');
 for(let i=0;i<6;i++){
  const px=cards.x+3+(i%2)*36,py=cards.y+3+Math.floor(i/2)*16;
  ctx.fillStyle=['#d0ac74','#e0c79d','#caa779'][i%3];ctx.fillRect(px,py,32,14);
  ctx.fillStyle='#6d7a55';ctx.fillRect(px+6,py+4,1.6,7);ctx.fillRect(px+4,py+7,5.4,2);
  ctx.fillStyle='#805e41';ctx.fillRect(px+14,py+6,12,1);ctx.fillRect(px+14,py+9,8,1);
 }
 const straw=panel('straw','#c49a41');
 ctx.fillStyle='#d6b05c';for(let i=0;i<4;i++)ctx.fillRect(straw.x+3+i*4,straw.y+2,1,straw.h-4);
 panel('cord','#896824');panel('cushion','#a12e26');panel('tea','#796445');
}

// Iseya hangs the same four letters as Hyotei on a narrower strip. Trim
// only the plain margins so each character stays square on both boards.
export function shopPrintUv(name,u,v,aspect){
 const [x,y,w,h]=shopPrints[name];
 const span=name==='amazake'&&aspect?Math.min(w-2,(h-2)*aspect):w-2;
 return [(x+w/2+(u-.5)*span)/clothWidth,1-(y+1+(1-v)*(h-2))/clothHeight];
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
