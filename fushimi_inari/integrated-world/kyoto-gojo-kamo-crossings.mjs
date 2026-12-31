import {clamp,points} from './kyoto-gojo-kamo-profile.mjs';

// Positions from the project OSM survey. Deck dimensions from the
// municipal bridge inventory and the Kyoto National Highway Office.
// https://www.city.kyoto.lg.jp/kensetu/cmsfiles/contents/0000296/296183/R712bessatu04.pdf
// https://www.city.kyoto.lg.jp/kensetu/cmsfiles/contents/0000149/149842/hashishirube04.pdf
// https://www.kkr.mlit.go.jp/kyoto/project/kyougikaiiinkai/maintenancekaigi/grt3670000002a20-att/h28-con02-05.pdf
const spans=[
 ['Gojō',28144474,36,13.23,3],
 ['Matsubara',28412290,6.7,2.166,4],
 ['Donguri',28143795,10.2,2.92,3],
 ['Shijō',28322073,25,7.41,3]
];
function ends(paths,id){
 const line=points(paths,id);
 if(line[0][0]>line.at(-1)[0])line.reverse();
 return [line[0],line.at(-1)];
}

export function bridgeData(paths){
 return spans.map(([name,id,width,road,n],index)=>{
  const line=ends(paths,id);
  if(!index){
   const south=ends(paths,28144477);
   for(let i=0;i<2;i++)for(let k=0;k<2;k++)line[i][k]=(line[i][k]+south[i][k])*.5;
  }
  const lo=-width*.5-(index===2?.19:0),hi=index===1?4.19:lo+width;
  const a=index===3?-.14:index===0?-.062:index===1?-.23:0;
  const b=index===3?-.136:index===0?-.075:index===1?-.24:0;
  return bridgeSpan(line,{name,index,id,n,road,lo,hi,a,b});
 });
}
export function bridgeSpan(line,options){
  const {a=0,b=0}=options;
  const [[x,z],[u,v]]=line,d=Math.hypot(x-u,z-v),dx=(u-x)/d,dz=(v-z)/d;
  function axes(x0,z0,out){
   const t=(z0-z)*dx-(x0-x)*dz;
   out.t=t;
   out.s=((x0-x)*dx+(z0-z)*dz-a*t)/(1+t*(b-a)/d);
   return out;
  }
  function pt(s,t){
   const k=s+(a+(b-a)*s/d)*t;
   return [x+k*dx-t*dz,z+k*dz+t*dx];
  }
  function height(x0,z0,s,ground){
   return ground(x0,z0)+.09+.234*Math.sin(Math.PI*clamp(s/d));
  }
  return {...options,d,x,z,u,v,dx,dz,a,b,axes,pt,height};
}
export function roadHeight(b,t){
 if(b.index===0&&Math.abs(t)<.8)return .042;
 if(b.index===1&&t<0)return -.065;
 return Math.abs(t)>=b.road?0:-.065;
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
