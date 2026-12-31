import {shopFrame,vessel} from './kyoto-shop-wares.mjs';
import {paving} from './kyoto-shop-hachijo.mjs';

const ivory='#e9e2d1',rock='#bbb4a4',slate='#464950',joint='#777a80',ash='#766a5e';
const cedar='#60402f',beam='#39291e',gold='#dda251',red='#bb443e',lamp='#ffe7bd';

// Sōtoku-ji, the two gates opening onto Iwagami-dōri. The PLATEAU gate
// solids covered both OSM paths. The garden, lintels and temple eaves now
// stay clear of them. https://awashimado.jp/
function roof(f,w,d,y,rise,v){
 const {p,pt,box}=f;
 const ridge=y+rise;
 for(const side of [-1,1]){
  const b=v+side*d*.5,m=v+side*d*.295,h=y+rise*.228;
  for(const [l,r] of [[-w*.5,-w*.347],[-w*.347,w*.347],[w*.347,w*.5]]){
   const a=Math.abs(l)>w*.4?.119:0,z=Math.abs(r)>w*.4?.119:0;
   const start=pt(l,y+a,b),end=pt(r,y+z,b);
   const mid=pt(l,h+a*.5,m),next=pt(r,h+z*.5,m);
   p.quad(pt(l,y+a-.135,b),pt(r,y+z-.135,b),end,start,beam);
   p.quad(start,end,next,mid,slate);
   p.quad(mid,next,pt(r,ridge,v),pt(l,ridge,v),slate);
  }
  const n=Math.ceil(w/.454);
  for(let j=0;j<=n;j++){
   const u=(j/n-.5)*(w-.095),lift=.119*Math.max(0,(Math.abs(u/w)-.347)/.153);
   p.quad(pt(u-.034,y+lift+.015,b),pt(u+.034,y+lift+.015,b),
    pt(u+.034,h+lift*.5+.015,m),pt(u-.034,h+lift*.5+.015,m),joint);
  }
  const u=side*(w*.5-.322);
  p.tri(pt(u,y,v-d*.5),pt(u,y,v+d*.5),pt(u,ridge,v),ivory);
  f.shaft([u,y,v-d*.5],[u,ridge,v],.079,cedar,4);
  f.shaft([u,y,v+d*.5],[u,ridge,v],.079,cedar,4);
 }
 box(0,ridge+.042,v,w+.158,.173,.229,joint);
}

function gate(p,ground,block,main){
 const x=main?-1934.88:-1936.05,z=main?-2204.97:-2189.417;
 const w=main?5.958:4.223,half=main?1.568:1.208,h=main?3.339:2.944;
 const y=ground(x,z)+.032;
 const f=shopFrame(p,{x,z,a:Math.PI/2},y);
 const {box,panel,face}=f;
 for(const d of [-1,1]){
  const u=d*half;
  box(u,h/2-.094,0,.299,h+.369,.378,cedar);
  box(u,.157,0,.445,.477,.537,rock);
  box(u,h-.331,0,.507,.226,1.421,beam);
  box(d*(half+.22),1.312,-.527,.112,2.55,1.319,cedar);
  for(const k of [.544,2.34])box(d*(half+.22),k,-.533,.15,.086,1.324,beam);
  block(x-.285,z-u,1.87,.609);
 }
 box(0,h-.297,0,w-.231,.34,.431,cedar);
 box(0,h-.083,0,w-.17,.112,1.759,beam);
 if(main){
  box(0,h-.274,.235,1.334,.336,.076,beam);
  face(0,h-.283,.277,1.149,.056,gold);
  const u=-2.497;
  box(u,1.341,.95,.803,2.894,.758,rock);
  box(u,.124,.95,1.003,.384,.958,ash);
  face(u,1.687,1.34,.645,2.024,'#d6d0bf');
  for(let j=0;j<3;j++)panel(u,2.301-.619*j,1.354,.612,.601,'awa'+j);
  block(x+.95,z-u,.985,.991);
 }
 roof(f,w,main?3.953:3.012,h,main?1.668:1.145,0);
}

function wall(p,ground,block,x,z,w,a=Math.PI/2){
 const f=shopFrame(p,{x,z,a},ground(x,z));
 f.box(0,.944,0,w,2.334,.312,ivory);
 f.box(0,.101,0,w,.594,.415,rock);
 f.box(0,2.093,0,w,.122,.422,beam);
 f.box(0,2.22,0,w,.187,.663,slate);
 const n=Math.ceil(w/1.936);
 for(let i=0;i<=n;i++){
  const u=w*(i/n-.5);
  for(const d of [-1,1])f.face(u,1.213,d*.166,.136,1.774,cedar);
 }
 block(x,z,a?.377:w,a?w:.377);
}

function hall(p,ground,block){
 const x=-1946.169,z=-2204.63,w=9.177,d=13.22;
 const f=shopFrame(p,{x,z,a:1.565},ground(x,z)+.041);
 const {face,box,shaft,panel}=f;
 box(0,2.029,-d*.5,w,4.951,d,ivory);
 box(0,.121,-d*.5+.533,w+.168,.606,d+1.061,rock);
 block(x-d*.5+.477,z,d+1.014,w);
 face(0,2.201,.018,w,3.688,beam);
 for(let i=-3;i<=3;i++){
  const u=i*1.269;
  panel(u,1.784,.036,1.173,2.604,i===0?'wood':'lattice');
  face(u,.795,.042,1.188,.713,cedar);
  box(u,3.772,.944,.241,.239,2.109,cedar);
  shaft([u,3.634,1.681],[u,3.429,1.681],.023,beam,3);
  vessel(f,u,3.165,1.681,[[-.267,.116],[-.145,.209,lamp,'lamp'],[.145,.209,lamp,'lamp'],
   [.255,.116,lamp,'lamp']],beam,5);
  for(let j=0;j<3;j++)panel(u,3.281-.109*j,1.863,.111,.109,'awa'+j);
 }
 for(const u of [-4.075,-1.935,1.935,4.075]){
  box(u,2.057,.64,.261,3.716,.261,cedar);
  box(u,3.561,.64,.563,.154,.945,beam);
  face(u,3.561,1.118,.121,.12,gold);
 }
 box(0,3.937,.898,w+.452,.315,2.122,beam);
 box(0,4.169,1.99,w+.885,.267,.184,cedar);
 face(0,4.153,2.09,w+.875,.049,gold);
 f.shelf(0,3.734,1.333,w-.65,.118,lamp,'lamp');
 roof(f,w+1.381,d+3.219,4.372,3.608,-d*.5+.655);
 for(const u of [-1.824,1.824]){
  box(u,.723,1.052,1.316,.607,.53,red);
  box(u,1.047,1.056,1.379,.073,.581,beam);
  face(u,.771,1.327,.84,.075,gold);
  block(x+1.056,z-u,.581,1.387);
 }
}

export function awashima(p,ground,block){
 for(const [x,z,w,d]of [[-1940.891,-2208.943,6.61,12.026],[-1939.82,-2196.899,3.27,8.178],
  [-1942.95,-2212.756,2.916,3.813],[-1935.367,-2206.392,4.25,2.531]]){
  paving(p,ground,{x,z,a:0,w},d);
 }
 gate(p,ground,block,true);
 gate(p,ground,block,false);
 wall(p,ground,block,-1934.855,-2197.041,12.332);
 wall(p,ground,block,-1934.855,-2209.694,6.075);
 wall(p,ground,block,-1939.614,-2186.786,5.49,0);
 hall(p,ground,block);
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
