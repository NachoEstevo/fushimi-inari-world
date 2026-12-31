export const shallows=[-469.83,-2440.14];

// Set the new crowns back from the stair landings, shop doors and the
// railway entrances. The same coordinates reserve the trunk footings.
export const riverTrees=[
 [-448.43,-2428,3.2],[-447.85,-2415,3.2],[-447.42,-2402,3.7],
 [-455.30,-2493.5,3.05],[-455.58,-2505.4,3.2],[-455.53,-2515.6,3.1],
 [-545.35,-2452,3.45],[-537.33,-2436.5,2.48],[-536.1,-2423.5,3.5],
 [-534.54,-2401.8,4.1],[-536.4,-2495.2,3.4],[-539.25,-2512,3.8]
];

// Small irregular sweeps of flowering grasses in the narrow dry strip
// between the retaining wall and the walking line.
export function verge(p,axis,foot,from,to){
 let seed=-from*126;
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let z=from;z<to;z+=.68+roll()*2.34){
  const x=axis(z)+1.59+roll()*.24,y=foot(z)-.042;
  for(let i=0;i<18;i++){
   const a=i*2.4,h=.11+roll()*.26,c=Math.cos(a),s=Math.sin(a);
   const u=x+roll()*.18*c,v=z+roll()*.49*s;
   const tip=[u+c*.197,y+h,v+s*.23];
   p.tri([u-.046*s,y-.043,v+.052*c],[u+.046*s,y-.043,v-.052*c],tip,i%2?'#98a95c':'#728744');
   if(i%5===3){
    const [r,b,d]=tip;
    p.tri([r-.036,b,d],[r+.027,b,d-.026],[r+.018,b+.065,d+.017],i%3?'#e4c858':'#f1e5ba');
   }
  }
 }
}

// Match the eastern edge of the 6 m cycleway on the opposite bank.
// Tuck the pitched stonework below the asphalt and leave the west steps
// at z=-2415 open. Short sections follow the changes of DEM slope.
export function westBank(p,ground){
 const stone='#b6ae9d',post='#536054';
 let last;
 for(let i=0;i<=28;i++){
  const z=-2452.869+i*2.25;
  const x=3.13+(z<=-2404.98?-535.577+(z+2452.869)*.136:-529.064+(z+2404.98)*.0294);
  const y=ground(x,z),u=z<=-2436.194?-540.221+(z+2436.194)*.102:-540.221+(z+2436.194)*.005;
  const a=u+2.095,h=ground(a,z);
  const row=[[x+1.47,ground(x+1.47,z)-.129,z],[x,y+.105,z],[x-.21,y+.108,z],[a,h+1.04,z],[a,h+.57,z]];
  if(last){
   p.quad(last[0],row[0],row[1],last[1],stone,'masonry',.56);
   p.quad(last[1],row[1],row[2],last[2],'#d4cebd','grit');
   if(z< -2417.8){
    p.beam(last[3],row[3],.051,post);
    p.beam(last[4],row[4],.026,post);
    p.beam([a,h-.13,z],row[3],.05,post);
   }
  }
  last=row;
 }
}

// Reserve the detailed folds for the low sightline from the towpath.
// A distant cobble has a single five-sided cap rather than a hidden base.
export function riverShore(p,rand){
 function cobble(x,y,z,r,near){
  const at=(i,t,h)=>[x+Math.sin(i*1.2566)*r*t,y+h*r,z+Math.cos(i*1.2566)*r*t*.69];
  const shade=rand()<.48?'#887f68':'#726e61';
  for(let j=0;j<5;j++){
   if(near){
    p.quad(at(j,1,-.37),at(j+1,1,-.37),at(j+1,.76,.17),at(j,.76,.17),shade);
    p.tri(at(j,.76,.17),at(j+1,.76,.17),at(.2,.34,.38),'#a19b85');
   }else p.tri(at(j,1,-.21),at(j+1,1,-.21),at(.2,.34,.48),shade);
  }
 }
 function sedge(x,y,z,near,h){
  for(let i=0;i<(near?15:6);i++){
   const t=rand()*6.28,c=Math.cos(t),s=Math.sin(t);
   const r=rand()*.43,u=x+r*c,v=z+r*s,a=h*(.51+rand()*.59);
   const w=near?.041:.078;
   const foot=[u-w*s,y-.12,v+w*c],heel=[u+w*s,y-.12,v-w*c];
   const tip=[u+.36*c,y+a,v+.32*s],tone=i%3?'#7e8f51':'#9c9e61';
   if(!near){p.tri(foot,heel,tip,tone);continue;}
   const fold=[u+.09*c,y+a*.7,v+.094*s],edge=[fold[0]+w*s,fold[1]-.007,fold[2]-w*c];
   p.quad(foot,heel,edge,fold,tone,'paper',.48);
   p.tri(edge,fold,tip,i%3?'#98a76b':'#bfb575');
   if(i%5===0)p.tri(tip,[tip[0]-.024,y+a+.11,tip[2]],[tip[0]+.021,y+a+.134,tip[2]],'#ded5a3');
  }
 }
 return function reach(before,line,side,level){
  const z=line[1][2],middle=Math.abs(z+2466)<26;
  const near=side>0&&z>=-2490&&z<=-2400;
  const n=near?5:1;
  let prior=before;
  for(let j=1;j<=n;j++){
   const t=j/n;
   const next=j===n?line:line.map(([x,y,v],k)=>{
    const [a,b,c]=before[k],bump=k===4?0:rand()-.5;
    return [a+(x-a)*t+bump*.84,b+(y-b)*t+bump*.18,c+(v-c)*t];
   });
   for(let k=0;k<4;k++){
    p.quad(prior[k],next[k],next[k+1],prior[k+1],['#8c8372','#c2b897','#ada979','#7f955e'][k],'grit',.78);
   }
   if(near){
    const [x,y,v]=prior[2],[u,h,w]=next[2];
    const at=.21+rand()*.56,depth=v+(w-v)*at;
    if(rand()>.21&&Math.abs(depth-shallows[1])>1.46)sedge(x+(u-x)*at,y+(h-y)*at,depth,true,.31+rand()*.45);
    for(let k=0;k<4;k++){
     const r=.18+.62*rand(),s=.28+.64*rand();
     const a=x+(u-x)*r,b=y+(h-y)*r,c=v+(w-v)*r;
     cobble(a+(prior[1][0]-x)*s,b+(prior[1][1]-y)*s-.016,c,.078+rand()*.23,false);
    }
   }
   prior=next;
  }
  const count=near?8:middle?2:4;
  for(let i=0;i<count;i++){
   const t=rand(),u=line[1][0]+(before[1][0]-line[1][0])*t,v=z+(before[1][2]-z)*t;
   const y=level+(z-v)*.0034,x=u-side*(.14+rand()*1.21);
   if(Math.abs(x-shallows[0])>.89||Math.abs(v-shallows[1])>.96)cobble(x,y+.035,v,.23+rand()*.56,near);
   if(!near&&!middle&&i%2===1)sedge(u+side*.46,y+.32,v,false,.68);
  }
 };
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
