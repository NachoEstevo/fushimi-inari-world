import {tiledRoof,elevation,plane} from './kyoto-toji-roofs.mjs';

// The main hall is distinguished by a second, open-fronted roof above
// the lower eaves. Other halls have a single irimoya and deep verandas.
const rise={kondo:9.7,kodo:8.35,jikido:7.31,mieido:4.91,hozo:3.77};
export function hall(p,name,site,ground,full){
 const {x,z,w,d}=site,y=ground(x,z),main=name==='kondo',shed=name==='hozo';
 const eave=rise[name],depth=shed?1.79:main?4.7:3.78,h=y+eave;
 const half=w*.5-depth,wall=d*.5-depth;
 const base=y+(shed?1.89:1.18);
 if(shed){
  for(const s of [-1,1])for(let j=-1;j<=1;j++)p.box(x+j*3,y+.61,z+s*2.99,.48,2.53,.54,0x6a5744);
 }else{
  p.box(x,y+.22,z,w-depth*1.34,1.27,d-depth*1.34,0xa5a198);
  p.box(x,y+.91,z,w-depth*1.28,.33,d-depth*1.28,0xc0bdb5);
 }
 p.box(x,base+.03,z,w-depth*1.14,.27,d-depth*1.14,0x795337);
 const pillars=main?0x87553a:name==='kodo'?0x98472f:0x80533a;
 const leaf=main||name==='kodo'?'lattice':'bay';
 const upper=h-(shed?.71:1.67);
 for(let side=0;side<4;side++){
  const at=elevation(x,z,side),face=side%2===0,b=face?half:wall,r=face?wall:half;
  const n=shed?3:face?7:5,span=2*b/n;
  const shelf=r+(shed?.38:1.6);
  for(let i=0;i<n;i++){
   const a=span*(i+.5)-b,entry=face&&Math.abs(a)<span*1.35;
   if(!shed)plane(p,at,a,y+.44,r+depth*.334,span+.01,.96,'stone',0xcac8be);
   plane(p,at,a,(base+upper)*.5,r,span+.02,upper-base+.03,shed?'wood':entry?'door':leaf,
    main||entry?0xd3b699:0xeeeee5,.97,.59);
   plane(p,at,a,upper+.49,r+.05,span+.03,1.24,shed?'wood':'plaster',0xd8cfbc,.81,.58);
   if(!shed){
    plane(p,at,a,upper+.42,r+1.23,span+.04,1.07,'trim',0xb7a087);
    if(!entry)plane(p,at,a,base+.65,shelf,span+.04,1.13,'balcony',0xe4b698);
   }
   if(!full&&i%2)continue;
   const u=a-span*.5;
   p.beam(at(u,base-.08,r),at(u,upper+.7,r),main?.394:.266,pillars,full?8:4);
   if(!full||shed)continue;
   p.beam(at(u,base-.02,r),at(u,base+.32,r),.41,0xa49177,8,true);
   p.beam(at(u,upper-.91,r),at(u,upper+.27,r+2.61),.28,pillars,5,true);
   for(let j=0;j<2;j++){
    const l=1.53+.35*j;
    p.beam(at(u-l,upper+j*.41,r+1+j*.74),at(u+l,upper+j*.41,r+1+j*.74),.193,0x78482a,4,true);
   }
  }
  p.beam(at(-b-.57,upper-.32,r+.42),at(b+.57,upper-.32,r+.42),.26,pillars,4,true);
  if(!shed){
   plane(p,at,0,upper-.21,r+.46,2*b,.51,'wood');
   if(face){
    const steps=6;
    for(let j=0;j<steps;j++){
     p.box(...at(0,y+.18+j*.17,shelf+2.92-j*.44),span*2.49,.195,.46,0xc1bbad,Math.PI*side/2);
    }
    for(const sign of [-1,1]){
     const u=span*1.25*sign;
     p.beam(at(u,y+.22,shelf+3.15),at(u,base+.21,shelf+.53),.29,0xa7a096);
    }
    if(name!=='mieido')plane(p,at,0,upper-.71,r+.74,1.12,2.35,name);
   }
  }
  if(main){
   const length=2*b-1.1;
   for(let j=0;j<n;j++){
    const a=(j+.5)*length/n-length*.5;
    plane(p,at,a,h+4.1,r-.35,length/n+.05,4.38,'plaster',0xefe1ca,.85,.61);
    plane(p,at,a,h+4.48,r-.32,length/n-.56,1.7,'lattice');
    plane(p,at,a,h+6.45,r+.65,length/n+.05,1.42,'trim');
    p.beam(at(a-length/n/2,h+1,r-.31),at(a-length/n/2,h+6.5,r-.31),.24,pillars);
   }
   p.beam(at(-b,h+5.66,r),at(b,h+5.66,r),.24,0x723926);
  }
 }
 if(main){
  tiledRoof(p,x,h,z,w,d,3.42,depth+1.19,full,{sweep:1.36,raised:true});
  tiledRoof(p,x,h+7,z,w-3.51,d-3.51,7.12,(d-3.51)/2,full,{sweep:1.1,gable:true});
  p.box(x,h+3.3,z+wall+.46,6.77,3.23,.46,0x573b2d);
  p.panel(x,h+3.42,z+wall+.71,5.26,3.06,'door');
  tiledRoof(p,x,h+5.3,z+wall+1.08,8.72,5.91,1.5,2.955,full,{gable:true,sweep:.24});
 }else{
  tiledRoof(p,x,h,z,w,d,shed?3.94:Math.min(8.79,d*.36),d/2,full,
   {gable:!shed,sweep:shed?.32:1.31,dark:name==='mieido'});
 }
}

function gateDimensions(name,site){
 const small=name==='kojitsu',great=name==='nandaimon',turn=Number(name==='keigamon'||name==='east');
 const w=turn?site.d:site.w,d=turn?site.w:site.d;
 return {w,d,turn,great,small,h:small?3.68:great?8.27:5.67,lane:great?3.32:small?1.56:2.23};
}

export function gateBoundary(name,site,ground,block,cover){
 const {x,z}=site,{w,d,h,lane,turn,small}=gateDimensions(name,site);
 const at=elevation(x,z,turn),floor=ground(x,z);
 const span=w*.41-lane;
 for(const sign of [-1,1]){
  const [u,,v]=at(sign*(lane+span*.5),0,0);
  const a=d*(small?.3:.53);
  block(u,v,turn?a:span,turn?span:a);
 }
 if(name==='east')block(x,z,1,w);
 const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>at(s*w*.46,floor,t*d*.45));
 cover.push({id:'toji-'+name,floor,roofY:floor+h-.87,points});
}

export function gate(p,name,site,ground,full){
 const {x,z}=site,y=ground(x,z),{w,d,turn,great,small,h,lane}=gateDimensions(name,site);
 const r=d*(small?.13:.235),a=w*.35,width=a-lane,top=y+h-.92;
 for(const s of [turn,turn+2]){
  const at=elevation(x,z,s);
  for(const sign of [-1,1]){
   const u=(a+lane)*.5*sign;
   for(const l of [lane+.08,a]){
    const wide=great?.44:small?.145:.32;
    p.beam(at(l*sign,y-.38,r),at(l*sign,y+.37,r),wide*1.42,0x9a968d,8,true);
    p.beam(at(l*sign,y+.26,r),at(l*sign,top+.33,r),wide,0x764832,full?9:5);
    if(!small&&full){
     p.beam(at(l*sign,top-.48,r-.86),at(l*sign,top+.27,r+1.52),.24,0x603d2b,5,true);
     p.beam(at(l*sign-1.09,top+.3,r+1.1),at(l*sign+1.06,top+.3,r+1.1),.18,0x774a34);
    }
   }
   plane(p,at,u,y+(h-1)*.5,r-.17,width,h-1,'door',0xc69e80);
   for(const v of [y+.54,top-1.04,top-.12])p.beam(at(sign*lane,v,r+.14),at(sign*a,v,r+.14),small?.079:.174,0x533628);
   if(!small){
    const l=a*sign;
    p.quad(at(l,y,-r),at(l,y,r),at(l,top,r),at(l,top,-r),0xb59171,'bay');
    const l2=(lane+.06)*sign;
    p.quad(at(l2,y,-r),at(l2,y,r),at(l2,top,r),at(l2,top,-r),0xbda084,'door');
   }
  }
  if(name==='east')plane(p,at,0,y+h*.5,r,2*lane,h,'door',0xa78971);
  plane(p,at,0,top+.33,r+.21,w*.78,.86,'trim');
  p.beam(at(-a-.61,top,r+.14),at(a+.61,top,r+.14),small?.119:.255,0x67402c,5);
  if(!small){
   plane(p,at,0,top-.31,r+.49,great?1.34:.75,great?2.37:1.64,name==='keigamon'?'keigamon':'toji');
   if(full)for(const sign of [-1,1]){
    const u=sign*(lane-.64);
    plane(p,at,u,top-.77,r+.38,.42,.69,'lantern');
    for(const j of [-1,1])p.beam(at(u-.23,top-.77+j*.36,r+.4),at(u+.23,top-.77+j*.36,r+.4),.056,0x413224);
   }
  }
 }
 tiledRoof(p,x,y+h,z,w,d,d*(small?.42:.47),d/2,full,{turn,gable:great,sweep:small?.25:great?.89:.53});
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
