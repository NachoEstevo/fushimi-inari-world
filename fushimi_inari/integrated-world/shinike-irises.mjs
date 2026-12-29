import {Color} from 'three';
import {pondPoint} from './shinike-landing.mjs';

// Small fans of sword leaves with folded standards and three drooping
// falls. Share the shore's vertex colours and neutral granite texel.
export function listeningGarden({terrain,clearLand,level,vertex,triangle,count}){
 if(!terrain)return 0;
 let blooms=0;
 const tint=new Color();
 const groups=[[1.67,1.12,.41],[2.19,1.22,.57],[3.23,-1.08,.46],
  [4.21,-1.49,.58],[4.51,-1.41,.66],[5.13,1.53,.52],[5.47,1.42,.68],[5.65,1.81,.53]];
 for(const [t,u,height] of groups){
  const [x,z]=pondPoint(t,u),y=terrain(x,z);
  if(!(y>level+.3)||!clearLand(x,z,.28))continue;
  function point(a,r,w,h,color,light){
   const c=Math.cos(a),s=Math.sin(a);
   vertex(x+c*r-s*w,y+h,z+s*r+c*w,tint.setHex(color),light);
  }
  for(let i=0;i<10;i++){
   const a=i*2.4+t,h=height*(.49+.38*Math.cos(a*9)**2);
   const lean=.13+.18*Math.sin(a*17)**2,b=count();
   for(const side of [-1,1])point(a,.045,side*.017,-.048,0x39511f,.41);
   for(const side of [-1,1])point(a,lean*.59,side*.014,h*.59,side===1?0x729435:0x425e2b,.82);
   point(a,lean,0,h,0x97ac4c,.93);
   triangle(b,b+1,b+2);triangle(b+2,b+1,b+3);triangle(b+2,b+3,b+4);
  }
  const stem=count();
  for(const h of [-.06,height])for(const s of [-1,1])point(t,0,s*.006,h,0x628438,h<0?.18:.94);
  triangle(stem,stem+1,stem+2);triangle(stem+2,stem+1,stem+3);
  for(let i=0;i<3;i++){
   const a=i*Math.PI*2/3+t,b=count(),petal=u>0?0x9172ee:0xb293fa;
   point(a,0,0,height,0xf3d984,1);
   point(a,.047,-.029,height+.018,petal,.93);
   point(a,.05,.026,height+.012,petal,.81);
   point(a,.088,.006,height-.018,0x5936aa,1);
   point(a,.027,0,height+.011,0xffdf4b,1);
   point(a,-.022,-.017,height+.032,petal,.89);
   point(a,-.017,.021,height+.038,petal,.77);
   point(a,-.034,.004,height+.069,0xc3adff,1);
   triangle(b,b+1,b+4);triangle(b,b+4,b+2);triangle(b+1,b+3,b+4);triangle(b+4,b+3,b+2);
   triangle(b,b+5,b+6);triangle(b+5,b+7,b+6);
  }
  blooms++;
 }
 return blooms;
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
