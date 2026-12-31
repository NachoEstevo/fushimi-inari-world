import {railParts} from './keihan-rail-parts.mjs';
import {machiyaUV,shopLighting} from './kyoto-machiya-prints.mjs';
import {wayLine} from './kyoto-aeon-walk.mjs';

const faces=[0xd8d4ce,0xc4c2bb,0xd2cdc8,0xded9ce];
function steps(p,leg,level){
 const {x,z,dx,dz,length,n}=leg;
 const at=(i,d,y)=>[x+dx*i-dz*d,y,z+dz*i+dx*d];
 const count=n||Math.max(1,Math.ceil(length/1.9));
 const h=t=>level(x+dx*t,z+dz*t)-.018;
 for(let k=0;k<count;k++){
  const a=k*length/count,b=(k+1)*length/count;
  const left=h(a),right=h(b),y=n?h((a+b)/2):left,u=n?y:right;
  const color=faces[(k*7+n)%4];
  p.quad(at(a-.012,-2,y),at(a-.012,2,y),at(b+.012,2,u),at(b+.012,-2,u),color,'pavers',.79,1);
  if(n){
   p.quad(at(b,-2,right-.135),at(b,2,right-.135),at(b,2,y),at(b,-2,y),0x928c82,'masonry',.63,.96);
   p.quad(at(b-.066,-2,y+.004),at(b-.066,2,y+.004),at(b+.003,2,y+.004),at(b+.003,-2,y+.004),0xdfd6c3);
  }
  for(const sign of [-1,1]){
   const w=sign*1.91,v=sign*2.112;
   p.quad(at(a-.054,w,left+.13),at(a-.054,v,left+.13),at(b+.054,v,right+.13),at(b+.054,w,right+.13),0xbeb3a1,'pavers');
   p.quad(at(a-.054,w,left-.1),at(b+.054,w,right-.1),at(b+.054,w,right+.14),at(a-.054,w,left+.14),0x8d877e);
   p.quad(at(a-.054,v,left-2.1),at(b+.054,v,right-2.1),at(b+.054,v,right+.13),at(a-.054,v,left+.13),0x988c7e,'masonry');
   p.quad(at(a-.07,v,left+.095),at(a-.07,sign*4.05,left+.095),at(b+.07,sign*4.05,right+.095),at(b+.07,v,right+.095),0xb5a994,'masonry');
  }
 }
}
function pave(p,lane,ground){
 const {path,width}=lane,edge=width/2;
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],len=Math.hypot(u-x,v-z);
  if(len<.08)continue;
  const dx=(u-x)/len,dz=(v-z)/len;
  const point=(d,s,h)=>{
   const a=x+d*dx-s*dz,b=z+d*dz+s*dx;
   return [a,ground(a,b)+h,b];
  };
  // Keep the joints in the walking stone perpendicular to the slope.
  const count=Math.ceil(len/2.07);
  for(let j=0;j<count;j++){
   const a=j*len/count-.009,b=(j+1)*len/count+.01;
   p.quad(point(a,-edge,.108),point(a,edge,.108),point(b,edge,.108),point(b,-edge,.108),
    faces[(i+j)%4],'pavers',.978,1);
   for(const sign of [-1,1]){
    const near=sign*edge,lip=sign*(edge+.255);
    p.quad(point(a,near,.114),point(a,lip,.114),point(b,lip,.114),point(b,near,.114),
     0x9c978d,j%6?'masonry':'under',.69,.89);
    p.quad(point(a,lip,.099),point(a,lip+sign*.79,.104),point(b,lip+sign*.79,.104),point(b,lip,.099),0xc7bba7,'pavers',.82,.9);
   }
  }
 }
}

const hillWays=[
  [[28514434],5.87],[[1251544286],3.87],[[-1569088147,526198271],4.12],
  [[710696944],4.36],[[-550360170],3.7],[[-1491152444,157527438],3.51]
];
export function lanePaving(paths,lanes,ways=hillWays){
 const groups=new Map();
 function add(x,z){
  const a=Math.floor(x/86),b=Math.floor(z/86),k=a*4096+b;
  if(!groups.has(k))groups.set(k,{x:a*86+43,z:b*86+43,w:65,d:65,r:93,tracks:[],lanes:[]});
  return groups.get(k);
 }
 for(const track of lanes.tracks)for(const leg of track.legs)add(leg.x,leg.z).tracks.push(leg);
 for(const [keys,width]of ways){
  const line=wayLine(paths,keys);
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i];
   add((x+u)/2,(z+v)/2).lanes.push({path:[line[i-1],line[i]],width});
  }
 }
 return Array.from(groups.values());
}

export function buildLanePaving(root,material,section,lanes){
 const p=railParts(machiyaUV);
 for(const leg of section.tracks)steps(p,leg,lanes.level);
 for(const lane of section.lanes)pave(p,lane,lanes.ground);
 const mesh=p.flush(root,material,'Kyoto · stone paving and drainage');
 shopLighting(mesh.geometry);
 mesh.castShadow=false;
 return mesh;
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
