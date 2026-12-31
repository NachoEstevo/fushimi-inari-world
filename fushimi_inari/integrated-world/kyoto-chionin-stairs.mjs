import {gateAt,gateLevel} from './kyoto-chionin-access.mjs';

const grey='#b2aea5',warm='#dfdbd1',iron='#503c2d';
const cut=x=>Math.min(1,Math.max(0,x));

function stair(p,{ground,height},leg){
 const {id,width,d,at,n}=leg,r=width/2;
 const tall=id===179116801,wide=id===429300345;
 function pt(i,t,h=0,s=i){
  const [x,z]=at(i*d/n,t),a=at(s*d/n,t);
  const y=wide?height(...a):ground(...a)+.139;
  return [x,y+h,z];
 }
 // Follow the mapped rise continuously for walking, with each visible
 // tread supported at the midpoint. A small bead catches the sun on
 // the worn granite lip, above a darker recessed vertical face.
 const cols=Math.ceil(width/2.579);
 for(let i=0;i<n;i++){
  const h=i+.5;
  for(let j=0;j<cols;j++){
   const a=-r+j*width/cols,b=a+width/cols;
   const color=(i*27+j*49)%7<2?'#cac6b8':'#bbb9ad';
   p.quad(pt(i,a,0,h),pt(i,b,0,h),pt(i+1,b,0,h),pt(i+1,a,0,h),color,'gravel',.97,.871);
   const face=(t,k)=>pt(i,t,k,i?i-.5:0);
   p.quad(face(a,-.013),face(b,-.013),pt(i,b,0,h),pt(i,a,0,h),'#88877f','gravel',.66,.964);
   if(tall||wide)p.quad(pt(i,a,.003,h),pt(i,b,.003,h),pt(i+.079,b,.003,h),pt(i+.079,a,.003,h),warm);
  }
 }
 p.quad(pt(n,-r,0,n-.5),pt(n,r,0,n-.5),pt(n,r,.001),pt(n,-r,.001),grey);
 // Bent stair runs meet at their centre line. A shallow landing fills
 // the small fan left between the outside corners of adjacent treads.
 if(!wide)for(const s of [0,n]){
  const pad=n*Math.min(.521,d*.19)/d,c=Math.min(1.189,r-.241);
  p.quad(pt(s-pad,-c,-.073),pt(s-pad,c,-.073),pt(s+pad,c,-.073),pt(s+pad,-c,-.073),warm,'paver');
 }
 for(const sign of [-1,1]){
  const t=r*sign,b=t-.222*sign;
  // At the lower end of the bell stair the approach doubles back.
  // The outside handrail ends before the hairpin opens onto the path.
  const last=id===479511460&&leg.j===1&&sign>0?n*(d-3.294)/d:n;
  const parts=Math.max(1,Math.ceil(d/2.197));
  for(let k=0;k<parts;k++){
   const u=k*last/parts,v=(k+1)*last/parts;
   p.quad(pt(u,b,-.486),pt(v,b,-.486),pt(v,b,.232),pt(u,b,.232),grey,'stone',.56,.92);
   p.quad(pt(u,t,-.557),pt(v,t,-.557),pt(v,t,.232),pt(u,t,.232),grey,'stone',.57,.91);
   p.quad(pt(u,t,.232),pt(v,t,.232),pt(v,b,.232),pt(u,b,.232),warm,'gravel');
  }
  if(d<2.9)continue;
  const spans=Math.ceil(d/(tall?2.48:2.813));
  for(const rail of tall?[1.819,4.538]:[r-.36]){
   const at=(k,h)=>pt(k*last/spans,rail*sign,h);
   for(let j=0;j<spans;j++){
    p.beam(at(j,.897),at(j+1,.897),.051,iron,5);
    p.beam(at(j,.251),at(j+1,.251),.029,iron,4);
   }
   for(let j=0;j<=spans;j++){
    p.beam(at(j,-.144),at(j,.901),.052,iron,5);
    p.beam(at(j,-.159),at(j,.111),.084,'#78766e',5,true);
   }
  }
 }
}

function flags(p,ground,line,r,y,tone){
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z);
  const dx=(u-x)/d,dz=(v-z)/d,n=Math.ceil(d/(x>981&&z> -4177?1.118:2.41));
  const pt=(j,t,extra=0)=>{
   const a=x+(u-x)*j/n-t*dz,b=z+(v-z)*j/n+t*dx;
   return [a,ground(a,b)+y+extra,b];
  };
  for(let j=0;j<n;j++){
   const cols=x>981&&z> -4177?2:Math.max(1,Math.round(r*.67));
   for(let k=0;k<cols;k++){
    const a=2*r*k/cols-r,b=a+2*r/cols;
    p.quad(pt(j,a),pt(j,b),pt(j+1,b),pt(j+1,a),tone,'paver');
   }
   for(const side of [-1,1]){
    const t=r*side,c=t+side*.122;
    p.quad(pt(j,t),pt(j,c,-.012),pt(j+1,c,-.012),pt(j+1,t),grey,'gravel');
    p.quad(pt(j,c,-.012),pt(j,c,-.226),pt(j+1,c,-.226),pt(j+1,c,-.012),'#816e55');
   }
  }
 }
}

export function stairsFor(p,surface,plan,ids){
 for(const leg of plan.stairs)if(ids.includes(leg.id))stair(p,surface,leg);
}

export function gateFloor(p,surface,plan){
 const {ground}=surface;
 stairsFor(p,surface,plan,[429300345,179116801]);
 // A level porch under the gate. The wings and underside fade into
 // shadow as the view passes from the sunlit stone into the opening.
 const pt=(s,t,h=0)=>{
  const [x,z]=gateAt(s,t);
  return [x,gateLevel+h,z];
 };
 const n=12,w=14.856;
 for(let i=0;i<n;i++){
  const a=i*24.62/n-12.21,b=a+24.62/n;
  for(let j=-6;j<6;j++){
   const v=j*w/6,u=v+w/6;
   const shade=s=>.287+.657*cut((Math.abs(s)-4.86)/7.319);
   p.quad(pt(a,v),pt(a,u),pt(b,u),pt(b,v),warm,'paver',shade(a),shade(b));
  }
  for(const s of [-1,1]){
   const t=s*w;
   p.quad(pt(a,t,-1.774),pt(b,t,-1.774),pt(b,t),pt(a,t),grey,'stone');
   const k=s>0?12.41:-12.21;
   p.quad(pt(k,a,-1.745),pt(k,b,-1.745),pt(k,b),pt(k,a),grey,'stone',.329,.86);
  }
 }
 flags(p,ground,[[799.334,-4198.481],[812.178,-4195.988]],10.207,.114,warm);
 flags(p,ground,[gateAt(12.391,0),gateAt(18.563,0)],5.474,.125,warm);
}

// The planted areas and stairs are physically separate from the temple
// buildings. Retain the original service road outside the court.
export function court(p,surface,plan){
 const {ground}=surface;
 const at=(x,z)=>[x,ground(x,z)+.019,z];
 for(let x=895;x<1015;x+=5)for(let z=-4250;z< -4175;z+=5){
  if(z< -4215&&x>946&&x<1003||x<923&&z< -4215)continue;
  if(x<898&&z>=-4185)continue;
  const light=(x,z)=>{
   const near=Math.min(Math.max(z+4214,947-x,0),Math.max(z+4214,x-921,0));
   return .69+.241*cut(near/6);
  };
  p.quad(at(x,z),at(x+5,z),at(x+5,z+5),at(x,z+5),'#c0b9a8','gravel',light(x,z),light(x,z+5));
 }
 for(const [line,r,y]of [
  [plan.pondsPath,.909,.153],[plan.threshold,2.283,.13],
  [plan.approaches[0],2.213,.122],[plan.approaches[1],1.276,.115],
  [plan.approaches[2],1.721,.111],[plan.approaches[3],1.627,.131],
  [plan.approaches[4],1.622,.129],[plan.approaches[6],1.798,.119],
  [[[937.301,-4183.03],[975.296,-4201.287],[975.524,-4206.986]],2.293,.127],
  [[[975.524,-4206.986],[1011.257,-4205.751],[1013.847,-4245.102]],1.783,.123],
  [[[935.488,-4198.849],[937.94,-4198.893],[940.959,-4287.915]],2.085,.116],
  [[[938.989,-4224.875],[921.15,-4225.22]],1.587,.123]
 ])flags(p,ground,line,r,y,'#ddd9ce');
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
