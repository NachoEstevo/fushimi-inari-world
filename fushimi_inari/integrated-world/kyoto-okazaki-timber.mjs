import {frame,footprint,lotFrame} from './kyoto-chionin-timber.mjs';
export {frame,footprint,lotFrame};
export const red='#d94927',lacquer='#ad311b',oxblood='#6a271e',gold='#e7bc62';
export const jade='#366954',pine='#264539',cream='#fff2da',edge='#82987b',granite='#b4ada1';
export const ink='#1e2f2b',timber='#694731';

// Local X points out of the facade. The ceramic skin and its white
// rafter ends share the same rise along each swept corner.
export function palaceRoof(q,x,y,z,w,d,h,full=false,finials=false){
 const hip=Math.min(.276*d,.319*w),ridge=w/2-hip;
 const rise=Math.min(d*.077,1.118),rim=Math.min(.319,d*.031);
 const pt=(face,sign,u,t,drop=0)=>{
  const a=(1-t)*d/2,b=w/2-hip*Math.min(1,t*2);
  const dy=h*t*(.519+.481*t)+rise*Math.abs(u)**3*(1-t)**1.7;
  return [x+(face?sign:u)*a,y+dy-drop,z+(face?u:sign)*b];
 };
 for(const s of [-1,1]){
  for(const face of [true,false]){
   const n=Math.ceil((face?w:d)/(full?3.891:6.772));
   const layers=full?4:2;
   const at=(u,t,h=0)=>pt(face,s,u,t,h);
   for(let i=0;i<n;i++){
    const a=2*i/n-1,b=2*(i+1)/n-1;
    for(let k=0;k<(face?layers:layers/2);k++){
     const u=k/layers,v=(k+1)/layers;
     q.quad(at(a,u),at(b,u),at(b,v),at(a,v),'#eefcf5','teal',.91,1);
    }
    q.quad(at(a,0,rim),at(b,0,rim),at(b,0),at(a,0),cream,'fringe');
    const inner=u=>[x+(face?s:u)*d*.309,y-rim-.178,z+(face?u:s)*w*.309];
    q.quad(inner(a),inner(b),at(b,0,rim),at(a,0,rim),cream,'rafter',.482,.97);
    if(full)q.beam(at(a,0,rim+.037),at(b,0,rim+.037),.076,lacquer);
   }
  }
  const top=pt(true,1,s,1),a=pt(true,-1,s,.5),b=pt(true,1,s,.5);
  q.tri(a,b,top,cream);
  q.box(x,a[1],a[2],d*.516,.202,.209,red);
  q.box(x,(top[1]+a[1])*.5,a[2],.163,top[1]-a[1],.213,lacquer);
  for(const sign of [-1,1]){
   const corner=u=>pt(true,sign,s,u,-rim*.234);
   const n=full?3:1;
   for(let i=0;i<n;i++)q.beam(corner(.5*i/n),corner(.5*(i+1)/n),rim*.694,jade,5);
   if(full){
    q.beam(corner(.5),top,rim*.654,jade,5);
    q.beam(corner(0),corner(.011),rim*.863,gold,6,true);
   }
  }
 }
 const cap=Math.max(.281,d*.025);
 q.box(x,y-rim-.173,z,d*.648,.214,w*.648,oxblood);
 q.box(x,y+h+.081,z,cap,.316,ridge*2+.487,jade);
 if(!finials)return;
 for(const s of [-1,1]){
  const a=z+s*ridge;
  q.box(x,y+h+.07,a,cap+.353,.334,.691,ink);
  // Curved gilded shibi on the halls facing the white court.
  const t=(i,k)=>[x+k*.16,y+h+.218+1.054*i,a+s*(.367*i*i+.095*i)];
  for(let i=0;i<4;i++){
   const u=i/4,v=u+.25;
   q.beam(t(u,0),t(v,0),.244-.109*u,gold,6,true);
   if(full)for(const j of [-1,1]){
    q.beam(t(u,j),[x+.137*j,y+h+.365+u*.884,a+s*(.367*u*u-.279)],.065,gold,5);
   }
  }
 }
}

export function post(q,x,z,base,h,r,full){
 q.box(x,base+.109,z,r*2.457,.221,r*2.457,granite);
 q.beam([x,base+.184,z],[x,base+h,z],r,red,full?10:6);
 if(full){
  q.beam([x,base+.178,z],[x,base+.369,z],r*1.109,pine,10);
  q.beam([x,base+.348,z],[x,base+.41,z],r*1.136,gold,10);
  q.box(x,base+h-.277,z,r*2.634,.189,r*2.631,lacquer);
 }
 q.box(x,base+h-.047,z,r*3.648,.217,r*3.251,red);
}

export function capitals(q,x,y,z,size,side,full){
 const layers=full?3:1;
 for(let i=0;i<layers;i++){
  const u=x+(i+.392)*side*size,v=y+i*size*.564;
  q.box(u,v,z,size*2.179,.463*size,.767*size,i===1?lacquer:red);
  q.box(u+side*.694*size,v+.3*size,z,.63*size,.282*size,(1.773+i*.687)*size,red);
  if(full)q.box(u+side*1.139*size,v,z,.106*size,.328*size,.61*size,cream);
 }
}

export function inscription(q,x,y,z,w,h,print,side=1){
 q.box(x,y,z,.111,h+.107,w+.113,ink);
 q.panel(x+.06*side,y,z,w,h,print,'#fff8d8',side*Math.PI/2);
 for(const j of [-1,1])q.box(x+.064*side,y+(h*.5+.027)*j,z,.076,.039,w+.115,gold);
}

// A lit four-sided bonbori. Retain just two planes of light at distance.
export function pendant(q,x,y,z,full,r=.223){
 q.beam([x,y+.08,z],[x,y+.731,z],.021,ink);
 if(full)q.box(x,y,z,r*1.573,r*1.993,r*1.573,ink);
 for(const s of [-1,1]){
  q.panel(x+r*.796*s,y,z,r*1.42,r*1.776,'lantern',cream,s*Math.PI/2);
  if(full){
   q.panel(x,y,z+r*.802*s,r*1.386,r*1.766,'lantern',cream,s>0?0:Math.PI);
   q.box(x,y+s*r*1.118,z,r*2.407,.067,r*2.403,pine);
  }
 }
 if(full)q.beam([x,y-r*1.174,z],[x,y-r*1.639,z],.039,gold,6,true);
}

export function balcony(q,x,y,z,w,full){
 const n=Math.max(2,Math.ceil(w/(full?1.769:3.697)));
 q.box(x,y+.182,z,.116,.165,w,red);
 q.box(x,y+.813,z,.122,.116,w,red);
 q.box(x,y+.888,z,.144,.039,w+.154,pine);
 for(let i=0;i<=n;i++){
  const b=z+(i/n-.5)*w;
  q.box(x,y+.473,b,.143,1.013,.137,red);
  if(full)q.box(x,y+.992,b,.187,.112,.178,gold);
 }
}

export function ashlar(q,x,z,base,w,d,thick=2.711){
 q.box(x,base-thick*.5,z,d,thick,w,'#a49e8e');
 q.box(x,base-.187,z,d+.231,.372,w+.231,granite);
 const n=Math.ceil(w/3.641);
 for(let i=0;i<n;i++)q.panel(x+d*.5+.016,base-.929,z+((i+.5)/n-.5)*w,
  w/n,1.118,'granite',cream,Math.PI/2);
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
