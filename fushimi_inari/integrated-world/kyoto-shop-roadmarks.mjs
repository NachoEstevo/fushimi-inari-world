// Paint over the surveyed road, leaving the existing zebra bars (h=.125)
// visible. The original paths also carry the bends on the way to the temple.
const stone='#f6f5ed',asphalt='#777d7c',white='#f6f2d9';

function strip(p,ground,[x,,z],[u,,v]){
 const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l;
 function point(s,t,h){
  const a=x+s*dx-t*dz,b=z+s*dz+t*dx;
  return [a,ground(a,b)+h,b];
 }
 function band(s,e,t,r,h,color,key='paper'){
  p.quad(point(s,t,h),point(e,t,h),point(e,r,h),point(s,r,h),color,key,.95,1);
 }
 return {point,band,l};
}

function tiles(p,ground,points,guide){
 for(let i=1;i<points.length;i++){
  const {l,band}=strip(p,ground,points[i-1],points[i]);
  const count=Math.max(1,Math.round(l/4.56));
  for(let j=0;j<count;j++){
   const s=l*j/count,e=l*(j+1)/count;
   band(s,e,-1.13,1.13,.106,stone,'paving');
   if(guide)band(s,e,-.154,.154,.119,'#fff','guide');
  }
 }
}

function crosswalk(p,ground,points,bike){
 const m=points.length-1;
 for(let i=1;i<=m;i++){
  const {point,band,l}=strip(p,ground,points[i-1],points[i]);
  const n=Math.ceil(l/6);
  for(let j=0;j<n;j++){
   const a=l*j/n,b=l*(j+1)/n;
   // The cycle lane has two continuous white edges beside the zebra.
   if(bike){
    band(a,b,-.775,.775,.101,'#677473');
    for(const d of [-1,1])band(a,b,d*.647,d*.762,.115,white);
   }else band(a,b,-1.79,1.79,.096,asphalt);
  }
  for(const d of [-1,1]){
   if(d===1?i!==1:i!==m)continue;
   const s=d===1?0:l;
   if(bike){
    band(s+3.71*d,s+4.56*d,-.49*d,.49*d,.123,'#fff','cycle');
    for(let j=0;j<2;j++){
     const a=s+1.28*d+j*.85*d;
     for(const k of [-1,1]){
      p.quad(point(a,k*.41,.122),point(a+.44*d,0,.122),
       point(a+.66*d,0,.122),point(a+.22*d,k*.41,.122),white);
     }
    }
   }else{
    for(let j=-2;j<=2;j++)band(s-.49*d,s+.07*d,j*.553-.271,j*.553+.271,.132,'#fff','tactile');
   }
  }
 }
}

// s follows the traffic. Japanese left-hand traffic puts the turn lane
// nearest the kerb on the left, with the through lane against the median.
function stop(p,ground,x,z,yaw,turn){
 const {point,band}=strip(p,ground,[x,0,z],[x+Math.sin(yaw),0,z+Math.cos(yaw)]);
 band(-.46,0,-2.84,2.84,.093,white);
 for(const t of [-1.45,1.45]){
  const at=(s,q)=>point(s,t+q,.092);
  const bar=(s,q,b,h)=>band(s,b,t+q,t+h,.092,white);
  bar(-8,-.137,-4.086,.137);
  p.tri(at(-2.84,0),at(-4.814,-.58),at(-4.814,.58),white);
  if(!turn||t>0)continue;
  p.quad(at(-6.466,.069),at(-6.064,-.079),at(-5.842,-.744),at(-6.128,-.773),white);
  p.tri(at(-5.94,-1.144),at(-6.512,-.58),at(-5.647,-.467),white);
 }
}

function mainCrossing(p,ground){
 // Fill the intersection between the four separately mapped carriageways,
 // including the small gap between their two inner white lines.
 for(let z=-2475;z< -2436;z+=4){
  const a=strip(p,ground,[-1186.03,0,z],[-1168.73,0,z]);
  const inside=z>=-2467&&z<=-2455;
  const left=inside?-2:6.87,right=inside?19.2:10.32;
  for(let j=0;j<3;j++)a.band(left+j*(right-left)/3,left+(j+1)*(right-left)/3,0,4,.081,asphalt);
 }
 stop(p,ground,-1182.25,-2434.82,Math.PI,true);
 stop(p,ground,-1172.31,-2476.89,0,true);
 stop(p,ground,-1204.13,-2463.24,Math.PI/2,true);
 stop(p,ground,-1151.71,-2457.21,-Math.PI/2,true);
}

// Retain only one copy of each 256 m sector's markings. The points come
// from survey.json. Never mutate its paths, shared by walking and traffic.
const sidewalks={
 18:[[1119299574,0,7,true],[536429011,0,6]],
 26:[
  [891757277,0,4,true],[891757287,0,4,true],[891757273,12,21,true],
  [891757267,0,7,true],[891757265,10,14,true],[891757282,0,3],[891757285,0,7],[370684029,0,15]
 ],
 34:[[370684041,2,5,true]]
};
const crossings={
 18:[891757278,891757279,891757280,891757281],
 26:[891757263,891757264,891757283,891757284,891757266,891757276,891757286,891757288,
  1315625391,1315625392,1315625393,370684033]
};

export function karasumaPaint(p,k,ground,paths){
 if(!paths||!sidewalks[k])return;
 const way=id=>paths.find(t=>t.id==='way/'+id)?.points??[];
 for(const [id,a,b,guide]of sidewalks[k])tiles(p,ground,way(id).slice(a,b),guide);
 if(k===18){
  stop(p,ground,-1181.54,-2295.45,Math.PI,false);
  stop(p,ground,-1172.15,-2312.72,0,false);
 }
 if(k===26)mainCrossing(p,ground);
 for(const id of crossings[k]??[])crosswalk(p,ground,way(id),id>=1315625391);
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
