import * as THREE from 'three/webgpu';
import {texture,uv,uniform} from 'three/tsl';

export const shopSigns=[
 ['tea','宇治茶','UJI TEA','#3f583d'],
 ['ramen','らーめん','R A M E N','#98382a'],
 ['store','くらしの店','DAILY MARKET','#237269'],
 ['fruit','青 果','FRUIT & VEGETABLES','#ac6031'],
 ['cafe','珈 琲 店','KISSA  ·  COFFEE','#60402c'],
 ['noodle','手打ちそば','S O B A','#252e47'],
 ['grill','炭火焼','YAKITORI','#692f26'],
 ['hotel','旅 館','RYOKAN','#473734']
];
export const streetUV={paper:[.995,.007,.995,.007]};
function tile(id,x,y,w,h){
 streetUV[id]=[(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024];
}
shopSigns.forEach(([id],i)=>tile(id,(i%2)*512,Math.floor(i/2)*100,508,96));
tile('banner',0,400,116,474);
tile('banner2',120,400,116,474);
tile('rows',240,400,592,165);
tile('lattice',240,572,264,436);
tile('glass',512,572,318,436);
tile('menu',840,400,176,268);
tile('cooler',840,680,176,176);
tile('lamp',844,866,80,80);
tile('round',932,869,82,82);
tile('map',0,881,231,132);

function paintSigns(){
 const canvas=globalThis.document?.createElement('canvas');
 if(!canvas?.getContext)return null;
 canvas.width=canvas.height=1024;
 const c=canvas.getContext('2d');if(!c)return;
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const text=(s,x,y,h,color,w)=>{
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
  c.font='650 '+h+'px "Hiragino Kaku Gothic ProN", "Noto Sans CJK JP", sans-serif';
  if(c.measureText(s).width>w)c.font='650 '+Math.floor(h*w/c.measureText(s).width)+'px sans-serif';
  c.fillText(s,x,y);
 };
 const disk=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,6.284);c.fill();};
 const white='#fffae7',gold='#ffcc79';
 rect(0,0,1024,1024,'white');
 shopSigns.forEach(([,ja,en,color],i)=>{
  const x=(i%2)*512,y=Math.floor(i/2)*100;
  rect(x,y,508,96,color);
  for(const v of [6,87])rect(x+9,y+v,490,2,'#f2d0aa');
  disk(x+54,y+48,30,white);disk(x+54,y+48,27,color);
  text(ja[0],x+54,y+48,34,gold,44);
  text(ja,x+194,y+48,46,white,201);
  text(en,x+399,y+49,21,white,176);
 });
 for(const [x,ink,title]of [[0,'#8c3624','京の味'],[120,'#186055','お茶']]){
  rect(x,400,116,474,ink);rect(x+9,409,98,454,'#fff6dc');rect(x+13,413,90,446,ink);
  title.split('').forEach((s,i)=>text(s,x+58,549+i*76,65,white,76));
  disk(x+58,469,29,gold);disk(x+58,469,24,ink);text('京',x+58,467,30,white,43);
 }
 // Recessed slats over shoji and dark reflected windows. The shopkeeper's
 // warm counter and jars sit just behind the plane of the aluminium frame.
 rect(240,572,264,436,'#201816');rect(251,582,240,416,'#e6c695');
 for(let i=0;i<18;i++)rect(248+14*i,576,8,424,'#52372b');
 for(let i=0;i<6;i++)rect(246,580+82*i,251,14,'#58382b');
 const tint=c.createLinearGradient(0,572,0,1008);
 tint.addColorStop(0,'#29606d');tint.addColorStop(.46,'#45626b');tint.addColorStop(1,'#242e2e');
 rect(512,572,318,436,tint);
 for(let i=0;i<11;i++){
  const x=512+i*29;
  rect(x,720-i%4*12,28,152+i%4*12,'#172d3369');
  for(let j=0;j<3;j++)rect(x+5,745+27*j,17,12,'#23313578');
 }
 for(const x of [535,564,723,781])rect(x,574,3,432,'#fff4d118');
 rect(517,588,308,7,'#fef1cc');rect(515,873,313,14,'#be9162');rect(516,887,313,8,'#1a2827');
 rect(240,400,592,165,'#443326');
 const colors=['#dd9950','#eed39a','#ab592f','#dcd3b2','#638764','#f1ca56'];
 for(let j=0;j<2;j++)for(let i=0;i<19;i++){
  const x=249+30*i,y=404+j*80,col=colors[(j*3+(i>>1))%6];
  const d=(i*3+j*4)%11;
  rect(x+6,y+5+d,12,11,col);rect(x+2,y+13+d,21,51-d,col);
  rect(x+3,y+24+d,19,19,'#ffe8b1');text(i%2?'酒':'茶',x+13,y+32+d,13,'#792e22',16);
  rect(x+4,y+13+d,3,49-d,'#ffffff48');rect(x,y+63,30,9,'#d1976c');
 }
 rect(840,400,176,268,'#faf0cf');text('本日の献立',928,426,25,'#473c2b',152);
 for(let i=0;i<4;i++){
  const y=470+i*54;
  disk(877,y,24,'#353736');disk(877,y,19,'#c47d4f');disk(878,y,12,'#f5d995');disk(882,y-3,6,'#63835c');
  rect(916,y-13,88,4,'#6b5442');text('¥'+[850,700,950,1200][i],955,y+7,17,'#8d3323',79);
 }
 rect(840,680,176,176,'#a5a5a0');disk(928,768,80,'#4d504c');
 for(let i=0;i<16;i++)rect(848+i*10,686,4,165,'#aeb1a7');
 for(let i=0;i<12;i++)rect(846,690+i*14,164,4,'#cbc8b9');
 rect(844,866,80,80,'#ffe5ae');
 rect(932,869,82,82,'#bf3526');text('味',973,910,57,white,70);
 rect(0,881,231,132,'#273f42');text('京 都',115,921,39,white,183);text('KYOTO',115,973,26,white,184);
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 return map;
}

export function avenuePaint(){
 const map=paintSigns(),brightness=uniform(.22);
 const material=new THREE.MeshLambertNodeMaterial({map,vertexColors:true,side:THREE.DoubleSide});
 if(map){
  const lit=uv().y.greaterThan(.61).or(uv().x.greaterThan(.824).and(uv().y.greaterThan(.06)).and(uv().y.lessThan(.155)));
  const shop=uv().x.greaterThan(.235).and(uv().x.lessThan(.811)).and(uv().y.lessThan(.61));
  material.emissiveNode=texture(map).rgb.mul(lit.select(brightness,shop.select(brightness.mul(.32),0)));
 }
 return {material,setLight(value){brightness.value=.14+value*.92;},dispose(){map?.dispose();material.dispose();}};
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
