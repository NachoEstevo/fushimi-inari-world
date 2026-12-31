import {shopFrame} from './kyoto-shop-wares.mjs';
import {fabrics,marketAspect} from './kyoto-nishiki-paint.mjs';
import {offerings} from './kyoto-nishiki-plan.mjs';

const charcoal='#232326',silver='#a1988a',cream='#e9dfca',gold='#d5af76',green='#335445';
const colors=['#8c2a22','#d6bf96','#495849','#483136','#283b48'];

// North and south lengths are kept apart at each opening, including
// pedestrian ways 37278121 and 1561899896. The eastern stalls face the
// side of the shrine, not the central axis of the market.
const teramachi=[
 [-1,-4253.4,-4243.1,3.051,'fan'],[-1,-4242.94,-4234.16,3.999,'tea'],
 [-1,-4234.01,-4221.466,4.537,'urban'],[-1,-4214.19,-4206.19,4.069,'shoes'],
 [-1,-4206.07,-4197.34,4.064,'sweet'],[-1,-4192.519,-4181.04,2.9,'pottery'],
 [1,-4253.48,-4244.622,3.843,'kimono'],[1,-4244.492,-4235.828,3.952,'sake'],
 [1,-4235.657,-4229.678,4.338,'mochi'],[1,-4229.547,-4221.27,3.886,'fan'],
 [1,-4214.296,-4205.058,4.159,'chop'],[1,-4204.945,-4197.584,3.656,'cake'],
 [1,-4192.148,-4181.725,3.245,'tea']
];
const shinkyogoku=[
 [-1,-4252.078,-4242.294,2.776,'mochi'],[-1,-4242.181,-4230.791,2.947,'sake'],
 [-1,-4230.637,-4219.784,2.382,'kimono'],[-1,-4213.613,-4205.575,2.525,'udon'],
 [-1,-4205.399,-4197.914,2.302,'tea'],[-1,-4191.802,-4181.316,2.246,'fan'],
 [1,-4251.992,-4243.041,2.501,'grill'],[1,-4242.927,-4233.877,2.652,'pottery'],
 [1,-4233.749,-4219.692,2.613,'daiso'],[1,-4213.186,-4205.248,3.191,'hanko'],
 [1,-4205.063,-4197.166,3.023,'sweet'],[1,-4191.615,-4181.119,2.623,'tea']
];

function window(f,u,w,i,key){
 const {face}=f;
 if(key==='urban'){
  for(const h of [2.05,2.18])face(u,h,.134,w-.041,.047,gold);
  for(const d of [-1,1]){
   const x=u+d*w*.221,c=colors[(i+(d===1?1:0))%5];
   face(x,1.564,.151,.415,.819,c);
   face(x,1.839,.155,.588,.229,c);
   face(x,1.95,.16,.126,.069,silver);
   face(x,2.032,.163,.023,.151,silver);
  }
 }else if(key==='shoes'){
  for(let j=0;j<3;j++){
   const h=.843+j*.438;
   face(u,h,.137,w-.037,.076,cream);
   for(const d of [-1,1]){
    const x=u+d*w*.226,c=colors[(i+j)%5];
    face(x,h+.144,.154,.393,.136,c);
    face(x-.136,h+.223,.156,.144,.178,c);
    face(x,h+.081,.161,.438,.054,cream);
   }
  }
 }
}

function premises(p,ground,row,item,index,full){
 const [d,a,b,r,key]=item,x=row.x+d*r,z=(a+b)/2,w=b-a;
 const f=shopFrame(p,{x,z,a:-d*Math.PI/2},ground(x,z)+.042);
 const {face,panel,shelf,jamb}=f;
 const wide=row.r>3,goods=offerings[key]?.[1],up=wide?green:charcoal;
 const dark=key==='urban'||key==='shoes';
 const c=dark?charcoal:key==='daiso'?'#b32458':fabrics[goods];
 face(0,3.69,.014,w+.11,8.648,up);
 const n=full?Math.ceil(w/2.206):3,step=w/n;
 for(let i=0;i<n;i++){
  const u=(i+.5-n*.5)*step,door=i===Math.floor(n/2);
  panel(u,1.559,.063,step-.117,3.011,door?'lattice':dark?'shutter':'back',door?'#c3a886':'#ccaa82');
  if(full&&!door){
   if(dark)window(f,u,step,i,key);
   else panel(u,1.387,.119,step-.196,1.191,key==='daiso'?'shelf_tofu':'shelf_'+goods);
   face(u,.297,.137,step-.059,.59,up);
  }
 }
 const h=row.h-4.341;
 face(0,5.879,.062,w,h+.154,index%2?'#536367':'#47413d');
 if(full){
  for(let i=0;i<n;i++){
   const u=(i+.5-n*.5)*step;
   face(u,4.399+h*.5,.082,step-.144,h*.78,i%2?'#77644e':'#5b6465','room');
   if(i===1||i===3)face(u,4.211+h*.806,.103,step-.306,.066,'#ffdfad','lamp');
  }
  for(const side of [-w*.5,w*.5])jamb(side,3.141,-.632,6.979,1.392,c,'paper');
  face(w*.5-.037,3.673,.166,.174,7.981,silver);
 }
 face(0,3.554,.172,w,1.149,c);
 const width=Math.min(w*.695,marketAspect(key)*.887);
 panel(0,3.551,.198,width,width/marketAspect(key),key);
 shelf(0,3.04,.431,w,.775,up,'room');
 face(0,3.027,.832,w,.097,gold);
 if(full)shelf(0,3.008,.608,w-.562,.125,'#ffdeaa','lamp');
}

export function crossShops(p,ground,row,full){
 const shops=row.r>3?teramachi:shinkyogoku;
 shops.forEach((item,i)=>premises(p,ground,row,item,i,full));
 const w=row.r<3?2.338:3.213;
 const center=shopFrame(p,{...row,a:0},ground(row.x,row.z)+.134);
 const color=row.r<3?'#634d44':'#405e56';
 const arm=row.r<3?2.883:4.175;
 center.shelf(0,0,0,arm*2,4.233,'#af9c81','room',.9,.95);
 const diamond=(j,r,y)=>center.pt(r*Math.cos(j*Math.PI*.5),y,r*Math.sin(j*Math.PI*.5));
 for(let j=0;j<4;j++){
  p.quad(diamond(j,2.046,.008),diamond(j+1,2.046,.008),diamond(j+1,1.786,.008),diamond(j,1.786,.008),color);
  p.tri(diamond(j,.626,.011),diamond(j+1,.626,.011),center.pt(0,.011,0),color);
 }
 for(const d of [-1,1]){
  for(const sign of [-1,1]){
   const u=sign*(w-.042);
   const v=d*3.321;
   center.box(u,row.h*.5-.088,v,.127,row.h+.663,.127,color);
   center.box(u,.236,v,.272,.762,.267,silver);
   center.box(u,row.h-.221,v,.181,.476,.295,gold);
   if(full)center.shaft([u,row.h-1.572,v],[u*.678,row.h+.628,v],.087,color,4);
  }
 }
 for(const [start,end]of [[row.z-row.length/2,row.z-2.088],[row.z+2.088,row.z+row.length/2]]){
  const n=Math.ceil((end-start)/4.786);
  const at=(i,d)=>{
   const x=row.x+d*w,z=start+(end-start)*i/n;
   return [x,ground(x,z)+.127,z];
  };
  for(let j=0;j<n;j++)p.quad(at(j,-1),at(j+1,-1),at(j+1,1),at(j,1),'#e7e3da','floor');
 }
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
