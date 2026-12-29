import * as THREE from 'three';
import {okumiyaLayout as layout} from './okumiya-layout.mjs';

// IMG_6628 (2021-03-09). The black-and-white lower screen is divided
// from the dark upper doors by white panels. There is a second, tilted
// grille in front of the doors. Keep true reveals at the oblique views.
export function okumiyaScreens({box,beam,wood,trim,pale,gold}){
  for(const x of layout.frontBayCentres){
    box(1.563,1.48,.033,x,2.35,1.924,wood);
    for(let j=-8;j<=8;j++)box(.026,1.39,.043,x+j*.086,2.339,1.963,trim);
    for(const y of [1.71,1.95,2.194,2.437,2.68,2.923,3.037])
      box(1.586,.022,.04,x,y,1.99,trim);
    for(const dx of [-.753,0,.753])box(.046,1.388,.049,x+dx,2.388,2.002,wood);
    for(const handle of [-.043,.043])box(.032,.093,.016,x+handle,2.246,2.031,gold);
    box(1.6,.188,.05,x,1.543,2.211,wood);
    box(1.54,.1,.024,x,1.555,2.242,pale);
    for(const dx of [-.748,0,.748]){
      beam([x+dx,1.394,2.274],[x+dx,2.163,2.134],.037,.045,wood);
      box(.054,.067,.059,x+dx,1.417,2.276,wood);
    }
    box(1.52,.036,.046,x,1.664,2.221,wood);
    box(1.532,.047,.049,x,2.151,2.137,trim);
  }
}

// The wide header shows a pale ground, curling dark edges, a painted
// green band and a polychrome relief above each bay. Small pigment
// shapes are interpretive, all three fit the original header batch.
export function paintedHeaders(){
  const xyz=[],rgb=[],uv=[],palette=new Map();
  const ink=0x321e20,shadow=0x712610,red=0xde441d,sun=0xffba59;
  const mint=0x55a590,pine=0x126255,light=0xfde8ce,sienna=0xb83921;
  function face(poly,tint,shade=1){
    if(!palette.has(tint))palette.set(tint,new THREE.Color(tint));
    const c=palette.get(tint);
    for(const i of poly.length===4?[0,1,2,0,2,3]:[0,1,2]){
      const p=poly[i],gain=shade*(i<2?.932:1.065);
      xyz.push(...p);uv.push(p[0],p[1]);rgb.push(c.r*gain,c.g*gain,c.b*gain);
    }
  }
  for(const x of layout.frontBayCentres){
    const at=(u,h,d)=>[x+u,h,d];
    const strip=(l,r,b,h,d,tint)=>face([at(l,b,d),at(r,b,d),at(r,h,d),at(l,h,d)],tint);
    strip(-.71,.71,2.945,3.366,2.152,ink);
    strip(-.688,.688,3.19,3.353,2.157,light);
    strip(-.699,.699,3.111,3.218,2.181,sienna);
    strip(-.62,.62,2.989,3.058,2.193,pine);
    strip(-.592,.592,2.989,3.008,2.198,mint);
    strip(-.643,.643,3.071,3.124,2.2,red);
    for(const sign of [-1,1]){
      const pt=(u,h,d=2.217)=>at(sign*u,h,d);
      face([pt(.474,3.132),pt(.716,3.162),pt(.651,2.949),pt(.579,3.013)],red);
      face([pt(.662,2.949),pt(.693,3.086),pt(.715,3.214),pt(.745,3.181)],shadow);
      face([pt(.451,3.12),pt(.55,3.108),pt(.557,3.054),pt(.454,3.087)],sun);
      const curl=[[.586,3.099],[.61,3.071],[.645,3.113],[.682,3.081],[.664,3.052],[.623,3.048],[.631,3.019]];
      for(let i=1;i<curl.length;i++){
        const [a,b]=curl[i-1],[c,d]=curl[i];
        face([pt(a,b-.009,2.226),pt(c,d-.008,2.226),pt(c+.004,d+.009,2.226),pt(a+.004,b+.009,2.226)],ink);
      }
      for(let i=0;i<4;i++){
        const u=.045+i*.061,h=3.318-.012*i;
        face([pt(u-.024,3.21,2.17),pt(u+.073,h-.049,2.17),pt(u+.076,h,2.17),pt(u,h-.005,2.17)],ink);
        face([pt(u-.017,3.214,2.175),pt(u+.062,h-.048,2.175),pt(u+.059,h-.01,2.175),pt(u+.013,h-.024,2.175)],i%2?mint:pine);
      }
      for(let i=0;i<4;i++){
        const t=i*.755-1.1325,u=Math.cos(t),w=Math.sin(t);
        face([pt(0,3.281,2.198),pt(.093*u-.034*w,3.28+.066*w+.027*u,2.198),
          pt(.126*u,3.28+.078*w,2.198),pt(.093*u+.034*w,3.28+.066*w-.027*u,2.198)],i%2?red:light);
      }
      if(sign<0)for(let j=0;j<6;j++){
        const t=j/6;
        const tip=t=>2.147+.082*t;
        face([pt(.748,1.664+t*.487,tip(1-t)),pt(-.748,1.664+t*.487,tip(1-t)),
          pt(-.748,1.671+t*.487,tip(1-t)),pt(.748,1.671+t*.487,tip(1-t))],0x5d5850,.8);
      }
    }
    face([at(-.051,3.288,2.20),at(0,3.248,2.20),at(.051,3.288,2.20),at(0,3.342,2.20)],sun);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();return g;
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
