import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {shrinePanels} from './azumamaro-finishes.mjs';
import {ochayaRoof} from './ochaya-roof.mjs';
import {polygonArea} from './entrance-area-surfaces-layout.mjs';

// Roof directions and the darker west return of 305218187 follow the GSI
// aerial photo. These are anonymous elevations. The survey supplies neither
// doors nor storeys. All masonry stays on the OSM outline, including offsets.
const laneBuildings=[
 [305218187,14,5.04,'#dbd2bc',[[17.11,59.57,9.93,6,1.636,5.21,1.35,'gable'],
   [12.23,58.95,9.7,5.95,1.636,5.17,.92]]],
 [795552678,4,4.40,'#d5c4ad',[[12.47,69.80,8.64,8.37,.082,4.57,1.58]]],
 [795552672,4,4.91,'#dfdccc',[[12.52,91.16,7.75,9.33,.007,5.09,1.19,'gable'],
   [6.52,91.16,5.97,9.31,.007,5.086,1.16,'gable']]],
 [795552097,6,3.05,'#b8ac95',[[2.32,69.32,9.14,5.49,1.557,3.22,.92],[5.49,71.11,3.58,5.56,-.013,3.21,.87]]],
 [795552673,4,4.49,'#ccbdae',[[-.395,91.06,9.66,5.94,1.579,4.66,1.05,'gable']]]
];

function wall(d,a,b,sign,base,h,fill,index,id){
 const [x,z]=a,dx=b[0]-x,dz=b[1]-z,length=Math.hypot(dx,dz);
 const pt=(u,y,k)=>[x+(u*dx+k*dz*sign)/length,y,z+(u*dz-k*dx*sign)/length];
 const band=(l,r,b,t,k,tint,print='paper',light=.76,high=1)=>
  d.quad(pt(l,b,k),pt(r,b,k),pt(r,t,k),pt(l,t,k),tint,print,light,high);
 function box(l,r,b,t,k,tint,print){
  band(l,r,b,t,k,tint,print);
  for(const i of [l,r])d.quad(pt(i,b,0),pt(i,b,k),pt(i,t,k),pt(i,t,0),tint,'paper',.44,.64);
  const y=b>1.56?b:t;
  d.quad(pt(l,y,k),pt(r,y,k),pt(r,y,0),pt(l,y,0),tint,'paper',y===b?.46:1.19,.5);
 }
 const timber='#644737',dark='#41332d',metal='#726e65',closed=id===795552672&&index===0;
 band(0,length,base,.35,0,'#a29d91','tile',.3,.92);
 band(0,length,.35,h,0,fill,'paper',.8,.71);
 band(0,length,.35,.47,.007,'#887e6f');
 band(0,length,h-.26,h,.021,dark,'board');
 if(length<1.78)return;
 if(h>3.6){
  box(0,length,2.49,2.57,.155,'#766658','board');
  d.quad(pt(0,2.71,0),pt(length,2.71,0),pt(length,2.58,.29),pt(0,2.58,.29),'#636a6a','tile');
  band(0,length,2.5,2.58,.29,metal);
 }
 const front=(id===305218187&&index===13)||(id===795552678&&index===1)||closed;
 const n=Math.max(1,Math.floor(length/(front?2.2:2.68))),step=length/n;
 for(let j=0;j<n;j++){
  const c=step*(j+.5),w=Math.min(.96,step*.393),l=c-w,r=c+w;
  const door=front&&j===(closed?2:1);
  const a=(index+j)%3;
  if(door){
   const sill=id===305218187?.115:closed?.239:.362;
   box(l,r,sill,2.26,.078,dark,'board');
   band(l+.068,r-.068,sill+.028,2.19,.082,closed?'#c6c1b5':'#876552',closed?'shutter':'slats');
   if(!closed){
    box(c+.036,c+.073,sill+.73,sill+1.097,.151,'#d5b991');
    box(l-.052,r+.052,2.264,2.312,.48,timber);
    d.quad(pt(l-.087,2.454,0),pt(r+.087,2.454,0),pt(r+.087,2.32,.528),pt(l-.087,2.32,.528),'#556565','tile');
   }
   const steps=id===305218187?3:1;
   for(let k=0;k<steps;k++){
    const y=sill-.16*k;
    box(l-.08,r+.08,y-(k+1===steps?.68:.16),y,.18+k*.187,'#afa692','tile');
   }
  }else if(front||a===1||h<4){
   box(l,r,.82,2.18,.068,timber,'board');
   band(l+.046,r-.046,.89,2.13,.074,'#b4bfc0',a===2?'blinds':a?'glass':'window');
   box(c-.021,c+.021,.87,2.15,.1,dark);
   box(l-.05,r+.05,.77,.84,.149,dark,'board');
   if(a!==2)for(let k=-3;k<=3;k++)box(c+w*k/4-.016,c+w*k/4+.016,.89,2.1,.119,timber);
  }else if(n<4)band(l,r,.48,1.25,.015,'#977960','board');
  if(h<4||(!front&&a===2&&length<5))continue;
  const bottom=h-1.74;
  box(l,r,bottom,h-.49,.067,dark);
  band(l+.038,r-.038,bottom+.05,h-.54,.072,'#b6bcbc',a===1?'blinds':a?'window':'glass');
  box(c-.024,c+.024,bottom,h-.49,.102,metal);
  box(l-.034,r+.034,bottom-.07,bottom,.162,metal);
  if(front&&a!==1){
   for(const t of [bottom+.1,bottom+.48])box(l,r,t,t+.042,.223,metal);
   for(let k=-6;k<=6;k++){
    const u=c+w*k/6;
    band(u-.014,u+.014,bottom+.13,bottom+.48,.211,dark);
   }
  }
 }
 box(.072,.143,.27,h-.04,.11,metal);
 if(length>4){
  box(length-.165,length-.091,.43,h-.18,.112,metal);
  box(.17,.435,.95,1.28,.117,'#b4afa1');
  band(.218,.402,1.118,1.23,.12,'#514844');
 }
}

export function laneHouses(features,surfaces,colliders,append){
 for(const [n,count,h,fill,roofs]of laneBuildings){
  const id='way/'+n,b=features.buildings?.find(p=>p.id===id);
  if(b?.tags?.building!=='yes'||b.points?.length!==count+1)continue;
  const ring=b.points.slice(0,count).map(([x,,z])=>[x,z]),sign=Math.sign(polygonArea(ring));
  if(!sign||ring.some(([x,z],i)=>{
   const [a,b]=ring[(i+1)%count];
   return !Number.isFinite(x+z)||Math.hypot(a-x,b-z)<.32||
    !roofs.some(([cx,cz,l,w])=>Math.hypot(cx-x,cz-z)<Math.hypot(l,w)*.53);
  }))continue;
  const levels=ring.map(p=>surfaces.height(...p)).sort((a,b)=>a-b);
  if(!levels.every(Number.isFinite))continue;
  const floor=levels[Math.floor(count/2)]+.033,base=levels[0]-.63;
  const d=merchantDisplay([0,0],[0,1],floor);
  for(const [i,a]of ring.entries()){
   const b=ring[(i+1)%count],u=b[0]-a[0],v=b[1]-a[1];
   wall(d,a,b,sign,base-floor,h,fill,i,n);
   colliders.push({type:'box',args:[a[0]+u/2,a[1]+v/2,Math.hypot(u,v)/2,.101,Math.atan2(-v,u),base,floor+h,'south_lane_'+n]});
  }
  const cap=ring.map(p=>new THREE.Vector2(...p));
  for(const tri of THREE.ShapeUtils.triangulateShape(cap,[])){
   d.triangle(...tri.map(i=>[ring[i][0],h,ring[i][1]]),'#4c3b30');
  }
  function face(points,tint,light=1){
   if(points.length===3)d.triangle(...points,tint);
   else d.quad(...points,tint,tint===0x747c80?'tile':'paper',.88*light,light);
  }
  for(const spec of roofs)ochayaRoof(face,0,spec);
  append(d.finish(),'South service lane house '+n,id);
 }
}

// The tea garden sits on the uphill shoulder. Dress only its existing
// long retaining edge. Width stops before the service-road surface.
export function gardenFooting(features,surfaces,colliders){
 const house=features.buildings?.find(b=>b.id==='way/305214826');
 const road=features.paths?.find(p=>p.id==='way/223276650');
 if(house?.points?.length!==23||road?.points?.length!==2)return null;
 const [x,,z]=house.points[0],[a,,b]=house.points[21];
 if(Math.hypot(x-24.384,z-62.205,a-22.76,b-76.955)>.03)return null;
 const w=Math.hypot(a-x,b-z),nx=(z-b)/w,nz=(a-x)/w;
 const floor=surfaces.height(x+.56,z+.65);
 if(!Number.isFinite(floor))return null;
 const d=shrinePanels([x,z],[nx,nz],floor);
 for(let j=0;j<12;j++){
  const l=j*w/12,r=l+w/12;
  d.quad([l,-2.481,.663],[r,-2.481,.663],[r,-.102,.502],[l,-.102,.502],'#c5bcad','ashlar',.56,.91);
  d.block((l+r)/2,-.052,.125,r-l-.012,.192,.854,'#aba092','paper');
  d.quad([l,-.102,.502],[l,-.102,.555],[l,-2.481,.689],[l,-2.481,.663],'#77716b');
 }
 for(const u of [0,w])d.quad([u,-2.481,-.102],[u,-2.481,.663],[u,-.102,.502],[u,-.102,-.102],'#968f81','ashlar');
 colliders.push({type:'box',args:[(x+a)/2+nx*.311,(z+b)/2+nz*.311,w*.5,.343,Math.atan2(nx,nz),
  floor-2.52,floor+.024,'tea_garden_retaining_wall']});
 return d.finish();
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
