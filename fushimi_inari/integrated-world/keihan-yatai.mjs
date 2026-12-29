import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {merchantLitPrint,merchantPrintTexture} from './keihan-merchant-print.mjs';
import {laneEdge,sakeKiosk} from './keihan-yatai-lane.mjs';
import {grilledBite} from './counter-food.mjs';
import {aisleCounter,barrelTable,iceCase,yubaDisplay} from './keihan-yatai-stock.mjs';

// The station-facing counters and the sweets case are visible together in
// Kyotanba release 437745, figures 1 and 3. Side menus further back are
// representative. Keep the live cooking anchor and the stone apron aligned.
export const yataiGrill=Object.freeze({x:-306.28,y:29.98,z:-116.50,width:2.10,depth:.64,height:.91});
export const marketExtent=Object.freeze({west:yataiGrill.x+yataiGrill.width/2+.12,east:-301.10,rear:-91.7,front:-111.74});
const {west,east,rear,front}=marketExtent;
const ink='#332725',oak='#a1623c',steel='#8a867e',plaster='#d6c8b9',paper='#fff3d4';
const westEnd=-309.2,eastEnd=-297.74,terraceStart=-112.14,deck=29.987,shops=30.16;
export const marketTables=['beef','nigiri','daifuku','seaStick','gyoza','tempura','yakitori','takoyaki'].map((menu,i)=>({
 x:(east+west)/2+.127*Math.sin(i*1.36),z:-110.799+i*2.38+.134*Math.cos(i*1.499),menu
}));
const sushiSide=['nigiri','seaStick','seaGrill','gyoza'],mochiSide=['daifuku','tempura','takoyaki','yakitori'];

function beefFront(d,lit){
 const {width,depth,height,x}=yataiGrill;
 const left=x-west,right=x-westEnd,post=width/2+.069,cheese=(right+post)/2,w=right-post-.22;
 d.panel((left+right)/2,1.25,-1.78,right-left,3.062,'board','#4e392e');
 d.panel(0,1.41,-1.749,width,1.58,'kitchen');
 d.panel(cheese,1.394,-1.722,w,1.59,'shelf');
 // Raised kitchen mat under the cook. Keep it off the public floor mesh.
 d.block(0,-.084,-1.175,width-.392,.168,1.127,'#403735','reed');
 // Keep the opening, cook and entire worktop clear for the serving owner.
 d.block(0,.298,-.32,width,1.102,.603,ink,'slats');
 d.block(0,height-.039,-depth/2,width,.078,depth,'#b18b65','board');
 for(let j=-1;j<=1;j++){
  d.panel(j*width/3,.418,-.011,width/3-.021,.703,'steak');
  d.panel(j*width/3,.775,-.01,width/3-.021,.059,'beef');
 }
 d.block(cheese,.314,-.36,w+.154,1.204,.625,'#b8aaa0','wall');
 d.block(cheese,height-.043,-.336,w+.21,.086,.671,oak,'board');
 yubaDisplay(d,cheese,w,height);
 for(const u of [left+.064,post,right-.063])d.block(u,1.266,-.633,.139,3.004,1.259,plaster,'wall','post');
 d.block((left+right)/2,2.427,-.134,right-left,.784,.279,plaster,'wall','rail');
 d.triangle([left,2.8,0],[right,2.8,0],[(left+right)/2,3.271,0],'#ab9a8d');
 for(const [u,span,id,tint]of [[0,width,'beef',ink],[cheese,w+.02,'yuba','#8d251b']]){
  d.block(u,2.406,.053,span,.444,.104,tint,'board');
  lit.panel(u,2.406,.108,span-.049,.402,id);
  for(let j=-2;j<=2;j++){
   d.block(u+j*span*.19,2.05,-.21,.045,.143,.056,ink,'paper','post');
   lit.block(u+j*span*.19,1.957,-.21,.085,.081,.088,'#ffdb87');
  }
 }
 for(let i=-12;i<=12;i++){
  const a=i*(width/24),b=a+width/24;
  d.quad([a,2.089,.403],[b,2.089,.403],[b,2.211,.041],[a,2.211,.041],i%2?'#aa3822':'#eac096','linen');
 }
 d.block(0,2.011,.338,width,.162,.154,'#352625','board');
 d.panel(0,2.011,.421,1.427,.146,'beef');
 for(const u of [left+.101,post-.045]){
  d.block(u,2.119,.036,.255,.207,.229,'#d7d6cd','shutter');
 }
 d.panel(post,1.377,.024,.12,.305,'yuba');
 d.panel(post,1.748,.026,.12,.297,'steak');
}

function sweetFront(d,lit,w){
 const x=-.22,span=w*.68;
 d.panel(0,1.303,-.878,w,3.059,'board','#513e39');
 d.panel(x,1.58,-.844,span,1.504,'shelf');
 for(const [sx,a]of [[-w/2+.205,.41],[w/2-.382,.764]]){
  d.block(sx,1.31,-.417,a,3.092,.84,'#e3d9d0','wall','post');
 }
 d.block(0,2.462,-.248,w,.747,.543,'#e1d6ca','wall','rail');
 iceCase(d,x,span,1.073);
 const count=17;
 for(let j=0;j<count;j++){
  const a=x+span*((j-.5)/(count-1)-.5),b=a+span/(count-1);
  const tint=j%2?'#b7453a':'#fff3e2';
  d.quad([a,2.071,.412],[b,2.071,.412],[b,2.276,.009],[a,2.276,.009],tint,'linen');
  d.panel((a+b)/2,2.03,.409,b-a,.095,'linen',tint);
 }
 d.noren(x,1.986,.091,span,.192,8,'#f5c7c9','floral');
 lit.panel(x,2.411,.027,span*.713,.214,'daifuku');
 for(let j=-3;j<=3;j++)lit.block(x+j*.298,1.847,-.137,.073,.097,.074,'#ffda85');
 d.panel(w/2-.391,1.129,.021,.597,.924,'board',ink);
 for(let i=0;i<3;i++)d.panel(w/2-.391,.854+i*.274,.026,.557,.252,['berries','sweets','daifuku'][i]);
 d.panel(w/2-.393,1.868,.021,.499,.322,'daifuku');
}

function grillReturn(d,lit){
 d.panel(0,1.237,-.932,2.428,2.975,'board',ink);
 d.panel(0,1.221,-.903,2.352,1.591,'kitchen');
 d.block(0,.24,-.278,2.431,1.208,.523,ink,'slats');
 d.block(0,.873,-.286,2.424,.086,.563,oak,'board');
 for(let j=-1;j<=1;j++){
  d.panel(.771*j,.449,.013,.753,.671,'steak');
  d.block(j*.729,.962,-.27,.619,.067,.415,ink);
  for(let k=-2;k<=2;k++){
   const u=j*.729+k*.107;
   d.block(u,1.015,-.223,.014,.017,.374,paper,'paper','rail');
   for(let i=0;i<2;i++)grilledBite(d,u,.9955,-.193-i*.124,.04,.057,j?'#e98f62':'#b55733','seared');
  }
 }
 for(const u of [-1.214,1.214])d.block(u,1.28,-.50,.099,3.008,1.021,plaster,'wall','post');
 d.block(0,2.42,-.16,2.575,.822,.352,'#ab9f91','wall','rail');
 lit.panel(0,2.311,.023,1.692,.328,'beef');
 d.noren(0,2.123,-.154,2.347,.189,6,'#a52f2b');
}

function corner(d,lit){
 d.block(0,1.192,.04,1.54,2.78,.115,'#50342a','slats');
 d.block(0,.865,.074,1.54,.099,.149,oak);
 d.block(0,.279,.088,1.52,1.094,.099,ink,'board');
 for(const u of [-.49,0,.49])d.panel(u,.438,.142,.466,.637,'steak');
 d.block(.257,1.421,.107,.89,.995,.063,ink);
 d.panel(.255,1.48,.148,.829,.619,'visitorMap');
 d.panel(.254,1.061,.146,.794,.161,'beef');
 d.panel(-.475,1.282,.111,.405,.336,'steak');
 d.panel(-.475,1.717,.112,.41,.31,'beef');
 for(const u of [-.58,.456]){
  d.block(u,2.573,.154,.058,.064,.426,ink);
  lit.lantern(u,2.275,.338,'#ffb998',.142,2.569);
 }
 d.block(.721,1.297,.06,.071,2.857,.097,ink,'board','post');
}

// Ridge, folded metal roof and exposed timber eaves. The low row along
// the neighbouring building has a single pitch and stepped red sections.
function pitched(d,x1,x2,z1,z2,top,low,color,ends){
 const a=[x1,top,z1],b=[x2,low,z1],c=[x2,low,z2],e=[x1,top,z2];
 d.quad(a,b,c,e,color,'board');
 const over=(p,t)=>[p[0],p[1]+t,p[2]];
 const outline=[a,b,c,e];
 for(const i of ends){
  const u=outline[i],v=outline[(i+1)%4];
  d.quad(over(u,-.119),over(v,-.119),over(v,-.042),over(u,-.042),oak,'board',.55,1);
  d.quad(over(u,-.042),over(v,-.042),v,u,ink);
 }
 const ribs=Math.ceil((z2-z1)/.549);
 for(let i=1;i<ribs;i++){
  const z=z1+(z2-z1)*i/ribs;
  d.quad([x1,top,z],[x2,low,z],[x2,low+.03,z],[x1,top+.03,z],color,'paper',.35,.94);
 }
}

function buildings(d){
 const ridge=(westEnd+west)/2,north=yataiGrill.z;
 pitched(d,ridge,westEnd-.132,north-.337,terraceStart,33.32,32.823,'#58413a',[0,1,2]);
 pitched(d,ridge,west+.287,north-.337,terraceStart,33.32,32.823,'#473736',[0,1,2]);
 // The corner has a projecting map and a short shelf facing the lane.
 d.block(west-.039,31.229,north+.81,.086,3.123,1.62,'#b8a9a0','wall','post');
 d.block(west-.039,31.21,terraceStart-.146,.086,3.127,.4,plaster,'wall','post');
 // The railway side and stair-end wall face away from the retail street.
 for(const [x,z,t,y,title]of [[westEnd,north,rear,32.793,'wall'],[eastEnd,front,rear,33.504,'slats']]){
  d.quad([x,29.61,z],[x,29.61,t],[x,y,t],[x,y,z],plaster,title,.48,.93);
  for(const end of [z,t])d.block(x,31.14,end,.091,3.20,.082,steel,'board','post');
 }
 d.panel(westEnd+2.045,31.318,rear,4.092,3.318,'wall','#afa597');
 d.panel(eastEnd-1.68,31.301,rear,3.36,3.314,'wall',plaster);
 d.panel(eastEnd-1.68,33.227,rear,3.36,.58,'board',oak);
 d.triangle([east,32.981,front],[eastEnd,32.981,front],[eastEnd,33.58,front],plaster);
 d.block(east+.031,31.406,front+1.753,.079,3.074,3.51,'#ad9585','wall','post');
 const roof=[front-.289,front+3.463,front+11.1,front+15.47,rear+.168];
 for(let j=1;j<roof.length;j++){
  const ends=j===1?[0,1,3]:j===roof.length-1?[1,2,3]:[1,3];
  pitched(d,eastEnd+.105,east-.464,roof[j-1],roof[j],33.599,33.059,j===3?'#ab594a':'#705752',ends);
 }
 // West terrace, open at the top. The parapet consists of lapped boards.
 const w=west-westEnd,u=(westEnd+west)/2,mid=(rear+terraceStart)/2,len=rear-terraceStart;
 d.quad([west,32.747,terraceStart],[westEnd,32.747,terraceStart],[westEnd,32.747,rear],[west,32.747,rear],ink,'board');
 for(const [x,z,b,l]of [[u,terraceStart,w,.15],[u,rear,w,.15],[west,mid,.15,len],[westEnd,mid,.15,len]]){
  const end=(a,y,r,tint)=>{
   d.block(x,y,z,b+a,r,l+a,tint,'board');
   d.panel(x,y,z-(l+a)/2,b+a,r,'board',tint);
  };
  end(.075,32.838,.161,ink);end(.06,33.915,.098,ink);
  for(let i=0;i<6;i++)end(.014,33.004+i*.157,.157,i%2?'#b5533a':'#b95b40');
 }
 for(let j=0;j<=9;j++)d.block(westEnd-.023,31.784,terraceStart+j*len/9,.11,4.077,.128,'#655653','board','post');
}

export function buildYatai(root,group,height,pending,emitters){
 const fixed=[],light=[];
 function face(x,y,z,n,build,...rest){
  const d=merchantDisplay([x,z],n,y),lit=merchantDisplay([x,z],n,y);
  build(d,lit,...rest);
  fixed.push(d.finish());light.push(lit.finish());
 }
 const d=merchantDisplay([0,0],[0,1],0),lit=merchantDisplay([0,0],[0,1],0);
 buildings(d);laneEdge(d,lit,height,pending,marketExtent);
 sakeKiosk(fixed,light,height,pending);
 const {x,y,z}=yataiGrill;
 face(x,y,z,[0,-1],beefFront);
 face(west,y,z+.819,[1,0],corner);
 face(west,y,z+2.86,[1,0],grillReturn);
 face((east+eastEnd)/2,30.259,front,[0,-1],sweetFront,eastEnd-east);
 for(const side of [1,-1]){
  const rail=side>0,u=rail?west:east,v=rail?westEnd:eastEnd,a=rail?z:front;
  const start=rail?terraceStart:front+3.47,items=rail?sushiSide:mochiSide;
  const w=(rear-start)/items.length;
  for(const [j,id]of items.entries())face(u,rail?deck:shops,start+w*(j+.5),[side,0],aisleCounter,id,w);
  pending.push({type:'box',args:[(u+v)/2,(rear+a)/2,Math.abs(v-u)/2,(rear-a)/2,0,29.6,34,rail?'yataimura_terrace':'yataimura_sweets']});
 }
 for(const [j,{x:u,z:v,menu:id}]of marketTables.entries()){
  const h=height(u,v);
  const table=merchantDisplay([u,v],[Math.sin(j*3.62),Math.cos(j*3.62)],h);
  barrelTable(table,id);fixed.push(table.finish());
  pending.push({type:'cylinder',args:[u,v,.382,h-.12,h+1.012,'yataimura_table']});
 }
 fixed.push(d.finish());light.push(lit.finish());
 const stock=new THREE.MeshStandardMaterial({map:merchantPrintTexture(root),vertexColors:true,roughness:.87,side:THREE.DoubleSide});
 for(const [parts,material,label]of [[fixed,stock,'stalls, terrace and cedar tubs'],[light,merchantLitPrint(root),'paper lanterns and counters']]){
  const mesh=new THREE.Mesh(mergeGeometries(parts),material);
  for(const g of parts)g.dispose();
  mesh.name='Yataimura · '+label;mesh.receiveShadow=true;mesh.castShadow=parts===fixed;group.add(mesh);
 }
 emitters.push([x+.471,31.984,z-1.203],[east-.629,32.368,front-.321],[west+1.82,32.35,-102.981]);
 return ['beef','yuba','sweets',...sushiSide,...mochiSide];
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
