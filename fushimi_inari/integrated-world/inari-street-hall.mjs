import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {merchantPrintTexture} from './keihan-merchant-print.mjs';

const cream='#edece1',red='#cf391a',brown='#753521',dark='#343132',slate='#736f6d',steel='#acb1af';

// Townphoto k01101 (2016) and pzqrZKD0eR8 14:20. The projecting sign
// has a cream lip, a blue railway panel and dark lettering on a pale plate.
export function ticketHallSign(w){
 const material=new THREE.MeshStandardMaterial({color:'#ebece6',roughness:.64,emissive:'#ffffff',emissiveIntensity:.15});
 material.userData.label='JR  稲荷駅  Inari';
 const canvas=globalThis.document?.createElement?.('canvas');
 if(canvas){canvas.width=384;canvas.height=192;}
 const c=canvas?.getContext?.('2d');
 if(c){
  c.fillStyle='#9e9f99';c.fillRect(0,0,384,192);
  c.fillStyle='#f8faf2';c.fillRect(7,7,370,178);
  c.fillStyle='#1656a0';c.fillRect(7,7,92,178);
  c.textAlign='center';c.textBaseline='middle';
  c.font='bold 54px sans-serif';c.fillStyle='#ffffff';c.fillText('JR',54,95,80);
  c.font='bold 73px sans-serif';c.fillStyle='#282c34';c.fillText('稲荷駅',238,77,244);
  c.font='bold 27px sans-serif';c.fillText('Inari Station',238,140,232);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  material.color.set('#ffffff');material.map=map;material.emissiveMap=map;
 }
 const g=new THREE.BoxGeometry(1.46,.71,.14);
 for(let i=0;i<16;i++)g.attributes.uv.setXY(i,.003,.35);
 const sign=new THREE.Mesh(g,material);
 sign.name='JR Inari station sign';sign.position.set(w/2+.84,3.568,1.473);
 return sign;
}

// Open, folded tile covers above a continuous deck. These replace cylinders
// with hidden undersides and end caps. Rows run across the slope.
function roofCourses(d,span,back,ridge,front,eave){
 const cap=span/2,count=Math.round(span/.276),slope=(eave-ridge)/(front-back);
 for(let i=0;i<=count;i++){
  const x=span*(i/count-.5),shade=i%5===1?'#9b9c96':'#898d8a';
  for(const s of [-1,1]){
   const u=x+s*.047;
   d.quad([x,eave+.064,front],[u,eave+.006,front],[u,ridge+.006,back],[x,ridge+.064,back],shade);
  }
 }
 const rows=Math.ceil(Math.abs(front-back)/.32);
 for(let j=1;j<rows;j++){
  const z=back+(front-back)*j/rows,y=ridge+slope*(z-back);
  d.quad([-cap,y+.009,z],[cap,y+.009,z],[cap,y+.031,z],[-cap,y+.031,z],slate);
 }
}

function stationWindow(d,s){
 const x=s*4;
 for(const side of [-1,1]){
  const u=x+.555*side;
  d.panel(u,1.608,.145,1.024,1.715,side===s?'blinds':'glass',side===s?'#cacac4':'#f4f6ef');
  d.panel(u,2.778,.146,1.024,.176,'glass');
  d.block(u,1.942,.172,1.064,.037,.048,steel,'paper','rail');
 }
 d.block(x,1.615,.153,.058,1.763,.068,steel,'paper','post');
 d.block(x,.674,.176,2.391,.056,.285,steel,'paper','rail');
 d.block(x,2.991,.171,2.916,.11,.243,red,'paper','rail');
 if(s>0){
  d.panel(x-.532,1.504,.165,.867,.661,'jrPlan');
  d.panel(x+.438,1.332,.161,.494,.737,'guide');
 }else{
  d.panel(x+.549,2.207,.163,.582,.385,'tickets');
  d.panel(x+.532,1.651,.165,.391,.353,'jrPlan');
 }
 for(const y of [.12,.284,.456])d.block(x,y,.115,2.095,.048,.085,steel,'paper','rail');
 d.block(s*2.161,1.45,.105,.224,2.961,.234,red,'paper','post');
 d.block(s*2.161,.171,.112,.247,.355,.253,dark,'paper','post');
 d.block(s*2.161,2.779,.115,.315,.113,.312,brown);
 d.block(s*5.436,1.562,.115,.156,3.13,.17,red,'paper','post');
 d.block(s*5.436,.177,.13,.175,.371,.185,dark,'paper','post');
 const a=s*3.31,b=s*5.719;
 d.quad([a,3.019,.594],[b,3.019,.594],[b,3.19,.042],[a,3.19,.042],'#a3a3a1','slats');
 d.block(s*4.512,2.975,.562,2.431,.098,.112,slate,'paper','rail');
 for(let i=0;i<9;i++)d.block(s*(3.38+.279*i),3.027,.51,.082,.056,.24,'#91948d');
}

function serviceBay(d,s,edge){
 const width=edge-7,center=(edge+7)/2*s;
 d.panel(center,1.808,.084,width-.073,3.733,'linen','#efede2');
 d.block(center,-.183,.055,width,.565,.094,'#948e84','tile','rail');
 d.block(center,3.363,.235,width,.142,.498,steel,'paper','rail');
 d.quad([center-width/2,3.42,.49],[center+width/2,3.42,.49],
  [center+width/2,3.6,.07],[center-width/2,3.6,.07],'#a6a6a0','slats');
 for(const x of [s*7.252,s*(edge-.342)]){
  d.block(x,1.485,.169,.095,3.814,.13,'#bcb2a0','paper','post');
  for(const y of [.21,1.693,3.01])d.block(x,y,.166,.13,.054,.186,slate);
 }
 if(s>0){
  // The grille visible to the north of the booth is shut. The inherited
  // 2016 hall solid and its collision owner remain continuous in this wing.
  d.block(8.943,1.252,.12,2.82,3.268,.106,brown);
  d.panel(8.943,1.212,.186,2.593,3.026,'lattice','#6f7575');
  d.block(8.943,2.906,.156,3.146,.178,.266,red,'paper','rail');
  d.block(11.915,1.21,.148,1.432,3.041,.093,'#c1c1b9','shutter');
  d.block(11.914,2.864,.14,1.22,.264,.151,slate,'blinds');
 }else{
  for(let i=0;i<4;i++){
   const x=-8.462-1.25*i;
   d.block(x,1.672,.123,1.244,1.734,.102,steel,'paper','post');
   d.panel(x,1.672,.179,1.144,1.584,'blinds','#959d9c');
   d.block(x,1.891,.17,1.195,.043,.066,steel,'paper','rail');
  }
  d.block(-10.331,.801,.158,5.147,.092,.193,slate,'paper','rail');
 }
}

// East elevation in building coordinates. Each return closes the gable all
// the way to the roof soffit and carries the exposed red barge boards.
function gable(d,s,w,edge){
 const l=-w-.066,r=.066;
 const wall=(x,y)=>[s*(edge+.096),y,x];
 d.quad(wall(l,3.85),wall(r,3.85),wall(r,4.19),wall(l,4.19),cream,'linen');
 d.triangle(wall(l,4.185),wall(r,4.185),wall(-w/2,5.265),cream);
 for(const side of [-1,1]){
  const x=-w/2+side*(w/2+.633),at=(z,h)=>[s*(edge+.651),h,z];
  d.quad(at(x,3.823),at(x,4.033),at(-w/2,5.293),at(-w/2,5.09),cream);
  const strip=(q,h)=>[s*(edge+.108),h,q];
  d.quad(strip(x,3.828),strip(x,3.942),strip(-w/2,5.177),strip(-w/2,5.028),red);
  const u=-w/2+side*1.64;
  d.quad(strip(u-.081,.04),strip(u+.081,.04),strip(u+.081,3.732),strip(u-.081,3.732),red);
  const face=(z,y)=>[s*(edge+.122),y,z];
  d.quad(face(u-.485,2.747),face(u+.485,2.747),face(u+.485,3.256),face(u-.485,3.256),slate,'blinds');
 }
 for(const h of [.094,2.588,3.709]){
  d.quad(wall(l,h-.065),wall(r,h-.065),wall(r,h+.065),wall(l,h+.065),h<1?slate:red);
 }
 const vent=(q,y)=>[s*(edge+.111),y,-w/2+q];
 d.quad(vent(-.513,4.058),vent(.513,4.058),vent(.513,4.437),vent(-.513,4.437),slate,'blinds');
}

export function ticketHallTrim(root,parts,b,palette){
 const w=b.width,edge=b.length/2,overhang=w/2+.65;
 const d=merchantDisplay([w/2,0],[1,0],0);
 for(const side of [-1,1]){
  roofCourses(d,b.length+1.30,-w/2,b.roofRidge,-w/2+side*overhang,b.roofEave);
  serviceBay(d,side,edge);
  gable(d,side,w,edge);
  stationWindow(d,side);
 }
 roofCourses(d,6.6,-.10,3.15,1.16,2.90);
 d.block(0,3.334,.005,4.129,1.061,.168,cream,'linen','rail');
 d.block(0,2.779,.102,4.312,.164,.251,red,'paper','rail');
 d.block(0,3.69,.166,14,.115,.226,red,'paper','rail');
 d.block(0,3.843,.269,b.length+.7,.117,.683,cream,'paper','rail');
 for(let i=-9;i<=9;i++){
  if(i===-1)continue; // Nameplate occupies this cantilever.
  const x=i*1.46;
  d.block(x,3.681,.328,.158,.243,.586,i%2===0?red:brown);
  d.block(x,3.619,.429,.212,.099,.244,cream);
 }
 d.block(0,2.84,1.123,6.711,.094,.263,cream,'paper','rail');
 for(const x of [-2.147,2.147]){
  d.quad([x,2.325,.162],[x,2.426,.146],[x,2.86,1.037],[x,2.783,1.052],cream);
  parts.box(.055,.041,1.382,w/2+.504,2.851,x*.747,palette.light);
 }
 // Telephone frame. The printed street-facing mail slots are on the
 // concourse sheet, clear of the cabinet and both sides of its pole.
 d.block(4.70,1.472,.97,.829,.285,.101,dark,'paper','rail');
 d.panel(4.70,1.474,1.024,.709,.171,'blinds','#99af9c');
 for(const x of [4.426,4.936])d.block(x,.532,.952,.028,1.583,.033,steel,'paper','post');

 // The concourse atlas covers both faces of the suspended board.
 d.block(0,2.684,.28-w/2,3.618,.791,.174,dark,'paper','rail');
 for(const x of [-1.194,1.194])d.block(x,3.241,.258-w/2,.066,.582,.081,steel,'paper','post');
 d.quad([-5.81,3.404,-w],[5.81,3.404,-w],[5.81,3.404,0],[-5.81,3.404,0],cream,'reed');
 for(const x of [-3.192,3.192])parts.box(4.4,.05,.157,0,3.362,x,palette.light);

 const material=new THREE.MeshStandardMaterial({vertexColors:true,map:merchantPrintTexture(root),side:THREE.DoubleSide,roughness:.88});
 parts.put(d.finish(),material,false);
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
