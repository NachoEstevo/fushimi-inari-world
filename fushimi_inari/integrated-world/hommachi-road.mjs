import {cornerGrade} from './hommachi-junction.mjs';
import {hommachiCorner} from './hommachi-corner.mjs';
import {cable,streetLines,streetLamp} from './inari-utility-lines.mjs';
import {omotesandoContextLayoutR96} from './omotesando-context-r96.mjs';

// The original crossing owns the central 26 metres. Pick up both lines at
// its terminal vertices, including the slight skew to the source street.
const clamp=v=>Math.max(0,Math.min(1,v));
const lerp=(a,b,u)=>a+(b-a)*u;
const rods=[[-154.772,-76.801,-1.059],[-154.209,-57.20,-1.186],[-154.26,-26.6,-1.328]];

function verges(p,layout,segments){
 const street=segments.filter(s=>(s.id==='way/79699850'||s.id==='way/944841272')&&s.width===6);
 const level=street.find(s=>s.hommachiLevel!=null)?.hommachiLevel;
 const axis=z=>{
  const s=street.find(s=>s.b[2]<=z&&s.a[2]>=z);
  if(!s)return null;
  const t=(z-s.a[2])/(s.b[2]-s.a[2]);
  return [lerp(s.a[0],s.b[0],t),lerp(s.ya,s.yb,t)];
 };
 if(!axis(-79.25)||!axis(55.29))return;
 for(const dir of [-1,1]){
  const [x0,z0]=layout.at(dir*layout.edgeU,13);
  const [x1,z1]=layout.at(dir*layout.edgeU,-13);
  function at(z,u,dy){
   const [x,h]=axis(z),fade=clamp((z0-z)*.172),south=clamp((z-z1)*.177);
   const narrow=clamp((-19-z)/17)*clamp((z+80)/10);
   const normal=x+dir*(dir<0?2.401:2.207-narrow*.317);
   // The southern bend already owns paint from the first joint beyond JR.
   // Meet the two edges before the break in the east line for the side street.
   const lead=lerp(2.482,dir>0?1.962:2.662,clamp((z-45)/7.688));
   const line=z<z0+.001?lerp(x0,normal,fade):lerp(x1,x+dir*lead,south);
   const a=u==='edge'?x+dir*2.998:line+u*dir;
   return [a,(level!=null?cornerGrade(a,z,h,level):h)+dy,z];
  }
  // The ochre walk strips are granular toward the shops, interrupting
  // across the drive mouth. The edge follows every paved grade change.
  const section=(start,end)=>{
   const cuts=[start,end,...street.flatMap(s=>s.a[2]>start&&s.a[2]<end?[s.a[2]]:[])];
   if(start===z1&&dir===1)cuts.push(28.81,35.892);
   cuts.sort((a,b)=>a-b);
   for(let j=1;j<cuts.length;j++){
    const a=cuts[j-1],b=cuts[j];
    if(b-a<.001)continue;
    const apron=start===z1&&dir===1&&a>=28.81&&b<=35.892;
    const strip=(u,v,h,tint,id='paper')=>p.quad(at(a,u,h),at(a,v,h),at(b,v,h),at(b,u,h),tint,id,.99,1);
    strip(-.055,.055,.021,apron?'#d8d2be':'#f1ecde');
    if(!apron){
     strip(.055,'edge',.012,dir===1?'#e5daca':'#c6b9aa','ochre');
     if(b-a>1)strip(.064,.083,.015,'#887769');
    }
   }
  };
  const join=street.find(s=>s.id==='way/944841272'&&(s.a[2]+s.b[2])*.5>=52&&s.b[2]<=53);
  section(-81.487,z0);section(z1,join?.b[2]??52.688);
  for(const z of [-74.448,-58.378,-43.144,-32.288,-14.221,-4.428,25.96,42.5,49.745]){
   const a=z+dir*.673,b=a+.443;
   p.quad(at(a,.169,.029),at(a,.414,.029),at(b,.414,.029),at(b,.169,.029),'#f2ebde','grate');
  }
 }
 for(const [z,u]of [[-71.772,.681],[-50.28,-1.58],[-34.873,.548],[-15.698,-1.474],[-4.801,-1.542],[26.909,-1.737],[45.699,.958]]){
  const at=(i,k)=>{
   const w=z+k*.333,[x,y]=axis(w);
   return [x+u+i*.333,y+.018,w];
  };
  p.quad(at(-1,-1),at(1,-1),at(1,1),at(-1,1),'#f2e5d1','cover');
 }
}

export function hommachiGlobes(p,pools){
 return geometry=>{
  const {position}=geometry.attributes,index=geometry.index;
  const v=i=>{
   const j=index.getX(i);
   return [position.getX(j),position.getY(j),position.getZ(j)];
  };
  for(let i=0;i<index.count;i+=3)p.tri(v(i),v(i+1),v(i+2),'#fffdf1','lamp');
  geometry.computeBoundingSphere();
  const {x,z}=geometry.boundingSphere.center;
  pools.push({x,z,nx:1,nz:0,w:1.95,power:.733});
  geometry.dispose();
 };
}

export function hommachiRoad(p,features,surfaces,colliders,pools){
 const layout=omotesandoContextLayoutR96(features);
 if(!layout||layout.arrival.sourceNode!==749327076||!layout.poleClear||
    Math.hypot(layout.poleRoot[0]+153.461,layout.poleRoot[1]-2.34)>.015)return;
 verges(p,layout,surfaces.segments);
 const ground=surfaces.height,d={quad:p.quad,triangle:p.tri};
 const orbs=hommachiGlobes(p,pools);
 const corner=hommachiCorner(p,d,surfaces,colliders,orbs);
 const ends=streetLines(d,rods,ground,false,-Infinity,Infinity);
 for(const pole of rods){
  const [x,z]=pole,y=ground(x,z);
  colliders.push({type:'cylinder',args:[x,z,.177,y-.26,y+9.16,'hommachi_utility']});
  streetLamp(d,orbs,ground,colliders,{pole});
 }
 const [x,z]=layout.poleRoot,y=ground(x,z);
 const socket=(u,h)=>[x+u,y+h,z];
 const pharmacy=streetLamp(d,orbs,ground,colliders,{foot:[-154.25,-4.29],dir:-1});
 const daily=streetLamp(d,orbs,ground,colliders,{foot:[-160.565,20.1]});
 for(const [i,u]of [-.82,.82,0].entries()){
  const h=i===2?6.767:7.963;
  cable(d,ends[i],socket(u,h),.021,.337+i*.087,6);
 }
 cable(d,socket(-.82,6.729),pharmacy,.019,.181,4);
 cable(d,socket(0,6.773),daily,.021,.381,6);
 return corner;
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
