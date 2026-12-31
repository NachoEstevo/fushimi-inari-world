import {templePrints,templeUV} from './kyoto-honganji-prints.mjs';
import {templeMaterial} from './kyoto-honganji-light.mjs';
import {frame,ink,oak,white,gold,lamp} from './kyoto-kiyomizu-timber.mjs';
import {courtHeight} from './kyoto-seiryuen-access.mjs';

// Shop list and the tea pavilion arrangement: https://seiryu-en.com/
// Lettering is drawn locally and the goods are unbranded. The small
// stagger between shops follows the grade of the old pedestrian street.
const labels=[
 ['matcha','伊藤久右衛門','#345135'],['yatsu','井筒八ッ橋','#9e562f'],
 ['nishiri','京つけもの 西利','#55365a'],['yoji','よーじや','#974536'],
 ['tea','阪 口 庵','#705334'],['cloth','くろちく','#37415c'],
 ['incense','香老舗 松栄堂','#555e4d'],['soba','手打ちそば 有喜屋','#344c55']
];
const cells=[[2,296,252,73],[2,375,252,73],[264,104,244,62],[260,296,248,73],
 [260,376,248,73],[2,455,118,44],[126,455,128,44],[260,466,136,38]];
export const seiryuenUV={...templeUV};
for(const [i,[x,y,w,h]] of cells.entries())seiryuenUV[labels[i][0]]=[(x+2)/512,1-(y+h-2)/512,(x+w-2)/512,1-(y+2)/512];

function sheet(){
 const map=templePrints();if(!map)return;
 map.name='Kyoto · Sannenzaka arcade, lanterns and textiles';
 const c=map.image.getContext('2d');
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h);};
 function title(str,x,y,width,size,tint){
  c.font='bold '+size+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';
  c.fillStyle=tint;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,width);
 }
 for(const [i,[,name,color]] of labels.entries()){
  const [x,y,w,h]=cells[i];
  rect(x-1,y-1,w+2,h+2,color);rect(x+3,y+3,w-6,h-6,'#daba7e');
  rect(x+5,y+5,w-10,h-10,color);title(name,x+w/2,y+h*.525,w-23,h*.612,white);
 }
 rect(264,170,244,84,'#c18d52');
 for(let j=0;j<29;j++)rect(264+(j%4)*13,171+2.83*j,184+17*Math.cos(j),1.41,j%2?'#b37f44':'#deb078');
 title('青 龍 苑',385,210,210,61,'#312820');
 rect(401,466,107,40,'#ffebbe');
 for(let j=0;j<10;j++)rect(405+j*10,466,1.51,40,'#d4a66a');
 title('青 龍 苑',455,487,84,22,'#71472f');
 return map;
}
export const shopFinish=()=>templeMaterial(sheet);

export function shopRoof(p,width,depth,h){
 const w=width*.5,d=depth*.5,rise=Math.min(2.37,d*.532);
 const rows=Math.max(2,Math.ceil(width/3.7));
 for(const side of [-1,1]){
  const low=x=>[x,h+.128*(x/w)**4,side*d];
  for(let i=0;i<rows;i++){
   const a=(2*i/rows-1)*w,b=(2*(i+1)/rows-1)*w;
   p.quad(low(a),low(b),[b,h+rise,0],[a,h+rise,0],'#eeece4','kawara',.836,1);
   p.quad([a,h-.216,d*side],[b,h-.216,d*side],low(b),low(a),'#efeadb','endTiles');
   p.quad([a,h-.21,.52*d*side],[b,h-.21,.52*d*side],[b,h-.216,d*side],[a,h-.216,d*side],'#e8c59d','soffit');
  }
  p.tri([side*w,h-.16,-d],[side*w,h-.16,d],[side*w,h+rise,0],'#9b7456');
  for(const k of [-1,1])p.beam([side*w,h,k*d],[side*w,h+rise,0],.139,ink);
 }
 p.box(0,h+rise+.077,0,2*w+.27,.28,.34,'#4e5354');
}

function wares(p,id,width){
 p.box(0,.49,.172,width,.84,.74,oak);
 p.box(0,.938,.172,width+.04,.071,.81,'#b18864');
 for(let j=-1;j<=1;j++){
  const x=j*.805;
  p.box(x,1.032,.138,.754,.139,.561,'#a87949');
  for(let i=0;i<3;i++){
   const u=x-.212+i*.205;
   if(id===0){
    p.beam([u,1.11,.19],[u,1.39,.19],.091,'#65804c',6,true);
    p.beam([u,1.38,.19],[u,1.423,.19],.096,gold,6,true);
   }else{
    p.box(u,1.18,.23,.181,.168,.303,[white,'#d5b065','#94564d','#819276'][(id+j+i+1)%4]);
    p.box(u,1.27,.23,.042,.014,.318,white);
   }
  }
 }
}

function shop(p,id,w,d,full){
 const [key,,dye]=labels[id];
 p.box(0,-1.51,-d/2,w,3.01,d,'#887b66');
 p.box(0,1.803,-d/2-.047,w,3.610,d,'#5f4434');
 const half=w/2,n=Math.max(2,Math.round(w/2.41));
 for(let j=0;j<n;j++)p.panel(w*((j+.5)/n-.5),1.57,0,w/n-.023,2.99,'lattice');
 for(let j=0;j<=n;j++)p.box(w*(j/n-.5),1.83,.03,.166,3.648,.2,ink);
 p.box(0,2.785,.052,w,.698,.19,oak);
 p.box(0,.132,.169,w,.266,.482,ink);
 p.panel(0,2.809,.165,Math.min(3.22,w*.72),.637,key);
 for(let i=-2;i<=2;i++){
  const x=i*.644;
  p.box(x,2.186,.414,.621,.615,.033,dye);
  if(full)p.box(x,1.949,.44,.621,.034,.024,white);
 }
 p.box(0,2.517,.399,3.43,.051,.072,'#b39766');
 shopRoof(frame(p,0,0,-d/2,0),w+.38,d+2.08,3.63);
 if(!full)return;
 for(const s of [-1,1]){
  const u=s*(half-.671);
  p.box(u,2.19,.412,.053,1.057,.055,ink);lamp(p,u,1.785,.396,.256);
  p.box(s*(half-.25),1.595,.646,.092,3.199,.09,ink);
 }
 wares(p,id,2.48);
}

export function arcade(p,ground,full){
 const entry=frame(p,767.42,courtHeight(767.42,-3341.3,ground),-3341.3,-Math.PI/2);
 for(const s of [-1,1]){
  entry.box(s*1.78,1.872,0,.21,4.47,.231,ink);
  entry.box(s*1.78,.161,0,.382,.714,.371,'#797a73');
  entry.box(s*1.78,3.59,0,.51,.213,.655,oak);
 }
 entry.box(0,3.33,0,4.76,.441,.32,ink);
 entry.box(0,3.157,.246,3.239,1.062,.175,oak);
 entry.panel(0,3.156,.348,3.207,1.052,'seal');
 shopRoof(entry,5.71,2.25,4.04);
 for(const [id,x,z,w,d,a] of [
  [0,766.85,-3348.46,10.14,8.82,-1.571],[6,767.64,-3358.88,10.13,9.63,-1.571],
  [1,766.91,-3334.13,9.42,9.61,-1.571],[2,766.47,-3325.22,8.15,11.12,-1.571],
  [5,777.1,-3343.56,6.66,8.13,0],[3,785.64,-3345.24,10.39,10.69,0],
  [7,777.42,-3339.04,6.38,7.87,Math.PI],[4,786.22,-3332.87,12.44,11.78,Math.PI]
 ]){
  const level=x<769?ground(x,z)+.287:courtHeight(x,z,ground)+.018;
  shop(frame(p,x,level,z,a),id,w,d,full);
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
