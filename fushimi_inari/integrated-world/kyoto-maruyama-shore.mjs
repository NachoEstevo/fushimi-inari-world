import {channel,pondY} from './kyoto-maruyama-access.mjs';

export const islands=[
 [742.263,-4034.49,1.182,.789],[741.302,-4035.73,.693,.395],
 [743.08,-4034.99,.846,.394],[739.743,-4028.91,.678,.311],[744.28,-4023.761,.428,.232],
 [734.729,-4040.62,.386,.214],[733.937,-4040.95,.612,.367],[749.763,-4036.568,.851,.257]
];
export function besideBridge(plan,x,z,pad=1.035){
 for(const b of plan.bridges){
  const t=(x-b.x)*b.dx+(z-b.z)*b.dz;
  if(t< -pad||t>b.len+pad)continue;
  if(Math.abs((z-b.z)*b.dx-(x-b.x)*b.dz)<b.r+pad)return true;
 }
 return false;
}

// Build a soft lip inside the mapped shoreline. The pedestrian surface
// remains on its GSI grade and the abutments stay at their surveyed ends.
export function shoreProfile(plan){
 const {water,grade,pond}=plan;
 const n=channel.length;
 return water.map(([x,z],i)=>{
  const k=i-pond.length;
  const y=k<0||k>=2*n?pondY:channel[k<n?k:2*n-1-k][2];
  const [u,v]=water[(i+1)%water.length],[a,b]=water[(i+water.length-1)%water.length];
  const dx=b-v,dz=u-a,len=Math.hypot(dx,dz),h=grade(x,z),delta=Math.max(0,h-y);
  const lake=i<18,bridge=besideBridge(plan,x,z,.342);
  const reach=bridge?.063:lake?Math.min(2.784,delta*1.228+.287):Math.min(delta*.57+.253,.87);
  return {x,z,y,h,dx:dx*reach/len,dz:dz*reach/len,reach,lake};
 });
}

export function watersidePlants(plan,shore){
 const trees=[];
 for(const [i,{x,z,dx,dz,h,y,lake}] of shore.entries()){
  if(besideBridge(plan,x,z,1.12)||i%5===0||i===2||i===0||i===3)continue;
  const small=i%3===0,scale=small?.77:1.227;
  const r=Math.min(lake?1.415:1.116,scale*(.9+.199*Math.cos(i*1.91)));
  const k=small?.66:.232,a=h+(y-h)*k;
  trees.push({x:x+dx*k,y:a,z:z+dz*k,h:r*(.241+.277*Math.sin(i)),r,
   s:1661+i*313,species:'bank'});
  if(lake&&i%3===1){
   trees.push({x:x+dx*.83+.196,y:y+.034,z:z+dz*.83-.368,h:.146,r:.621,s:651+i*243,species:'bank'});
  }
 }
 return trees;
}

const sides=['#a19a81','#b0a996','#928d7d','#968373','#8f8a77','#9c947b'];
export function cobble(p,x,y,z,r,h,seed,full=false){
 const n=full?6:5,tilt=h*.128,lean=.119*Math.cos(seed),axis=.713+.221*Math.cos(seed*.375);
 const tip=[x+.041*r,y+h,z+.171*r*Math.sin(seed)];
 const scale=seed%3===0?.43:.617;
 function edge(i,layer){
  const a=i*2*Math.PI/n+seed;
  const dx=Math.cos(a),dz=Math.sin(a);
  const k=layer===0?.818:layer===1?1:scale;
  const spread=r*k*(1+.166*Math.sin(a*3+seed)+.061*Math.sin(a*7+seed*.497));
  const lift=layer===0?-Math.max(.376,.511*h):layer===1?h*.259:h*.817;
  return [x+spread*dx+lean*layer*r,y+lift+Math.cos(a*2+seed)*tilt,z+spread*axis*dz];
 }
 const id=Math.floor(Math.abs(seed))%sides.length,stone=sides[id],moss=seed%4===0;
 for(let i=0;i<n;i++){
  const a=edge(i,1),b=edge(i+1,1),c=edge(i,2),d=edge(i+1,2);
  p.quad(edge(i+1,0),edge(i,0),a,b,stone,'rock',.38,.759);
  if(full){
   p.quad(b,a,c,d,stone,'rock',.757,.976);
   p.tri(d,c,tip,moss?'#92a25f':stone,'rock');
  }else p.tri(b,a,tip,moss?'#78875c':stone,'rock');
 }
}

// Duplicated corners at a UV seam share a rounded lighting normal.
// Limit this to the boulders so the waterfall lips retain their creases.
export function smoothStone(geo){
 const {position,normal,uv}=geo.attributes;
 const faces=new Map();
 for(let i=0;i<position.count;i++){
  const u=uv.getX(i),v=uv.getY(i);
  if(u<.778||u>.995||v<.912)continue;
  const x=Math.round(position.getX(i)*128),z=Math.round(position.getZ(i)*128);
  const key=((x-90000)*16384+Math.round(position.getY(i)*128))*131072+z+530000;
  let d=faces.get(key);
  if(!d)faces.set(key,d=[]);
  d.push(i);
 }
 for(const corners of faces.values()){
  let x=0,y=0,z=0;
  for(const i of corners){x+=normal.getX(i);y+=normal.getY(i);z+=normal.getZ(i);}
  const k=1/Math.max(.001,Math.hypot(x,y,z));
  for(const i of corners)normal.setXYZ(i,x*k,y*k,z*k);
 }
}

function reeds(p,x,h,z,s){
 for(let j=0;j<8;j++){
  const t=j*2.39996+s,c=Math.cos(t),a=Math.sin(t);
  const point=(w,d,y)=>[x+w*a+d*c,h+y,z-w*c+d*a];
  const k=.229+.137*Math.sin(j*2.44+s);
  p.tri(point(-.023,.063,-.104),point(.023,.068,-.104),point(0,.246,k),j%3?'#90a349':'#6f883e');
 }
}
export function shoreRocks(p,plan,shore,east,full){
 for(const [i,a] of shore.entries()){
  const b=shore[(i+1)%shore.length];
  if((a.x+b.x>=1568)!==east)continue;
  const top=t=>[t.x,t.h-.01,t.z];
  const lip=t=>[t.x+t.dx*.517,t.h*.613+t.y*.387+.075,t.z+t.dz*.517];
  const wet=t=>[t.x+t.dx,t.y-.094,t.z+t.dz];
  p.quad(lip(a),lip(b),top(b),top(a),i%4?'#79854d':'#94905f','stone',.813,1);
  p.quad(wet(a),wet(b),lip(b),lip(a),i%3?'#9e9274':'#858065','stone',.486,.861);
  const len=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(len/(full?1.794:3.148));
  for(let j=0;j<n;j++){
   const t=(j+.49)/n,s=i*47+j*23;
   const lerp=k=>a[k]+t*(b[k]-a[k]);
   const k=.63+.254*Math.sin(s*.71),dx=lerp('dx'),dz=lerp('dz');
   const x=lerp('x')+dx*k,z=lerp('z')+dz*k,y=lerp('y');
   if(besideBridge(plan,x,z,.718))continue;
   const radius=.734+.246*Math.cos(s*.69)+(a.lake?.19:.026);
   const height=Math.min(1.247,(lerp('h')-y)*(.996-k)+.264+.149*Math.sin(s));
   cobble(p,x,y-.024,z,radius,Math.max(.241,height),s,full);
   if(!full)continue;
   if(s%3!==1)cobble(p,x+dx*.348+.34,y-.054,z+dz*.341-.061,radius*.631,.232+.126*Math.sin(s*.491),s+9);
   if(s%4===0)reeds(p,x+dx*.427,y+.046,z+dz*.423,s);
  }
 }
 if(!east)for(const [j,[x,z,r,h]] of islands.entries())cobble(p,x,pondY-.041,z,r,h,431+j,full);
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
