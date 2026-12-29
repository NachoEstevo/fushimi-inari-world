import {plantingMesh} from './omotesando-planting.mjs';
import {shrineCornerFence} from './inari-street-corner.mjs';

// The 00:35–00:57 approach and 12:37–13:15 reverse walk show the long
// south rock bed, clipped shrubs and low bowed bamboo rail. The north hedge
// has two heights. Keep both within the measured space outside the paving.
export function buildAvenueBeds(group,ways,ground,colliders){
 const south=ways.find(w=>w.id==='way/1133052410')?.points;
 const north=ways.find(w=>w.id==='way/1133052412')?.points;
 if(south?.length!==5||north?.length!==2)return;
 const a=south[1],b=south[2],c=south[3],[d,e]=north;
 if(Math.hypot(a[0]+144.846,a[1]-16.564,b[0]+70.899,b[1]-12.156,c[0]+64.915,c[1]-11.8)>.08||
    Math.hypot(d[0]+122.797,d[1]-4.898,e[0]+80.861,e[1]-2.327)>.08)return;
 const zAt=x=>{
  const [p,q]=x<b[0]?[a,b]:[b,c];
  return p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0]);
 };
 const lamps=colliders.filter(o=>o.args.at(-1)==='omotesando_narrow_light');
 const planting=plantingMesh('Omotesando stone-edge planting and bamboo rails');
 const green=['#69853f','#647c40','#5c7645','#728642'],stone=['#858178','#9b8e84','#91857e','#8d9587'];
 const start=-108.10,end=-66.36,n=86;
 const seat=(x,inset,level)=>{
  const z=zAt(x)-inset;
  return [x,ground(x,z)+level,z];
 };
 for(let i=0;i<n;i++){
  const x=start+(end-start)*(i+.5)/n;
  const [px,py,pz]=seat(x,.91,.012);
  planting.rock(px,py-.05,pz,.32,.49+.085*Math.cos(i*2.7),.237,stone[i%4],Math.sin(i*1.99)*.04,5);
  const [u,y,v]=seat(x,.563,.275);
  if(!lamps.some(o=>Math.abs(u-o.args[0])<.54&&Math.abs(v-o.args[1])<.64)){
   planting.shrub(u,y,v,.38,.55+.064*Math.sin(i*1.71),.36,green[i%4],10);
  }
  const left=x-(end-start)/(2*n),right=x+(end-start)/(2*n);
  planting.strip(seat(right,.24,.33),seat(left,.24,.33),seat(left,.99,.36),seat(right,.99,.36),'#51442d',.42,.82);
  planting.strip(seat(left,.91,-.05),seat(right,.91,-.05),seat(right,.91,.39),seat(left,.91,.39),'#534d3f',.34,.65);
 }
 for(let i=0;i<28;i++){
  const x=start+(end-start)*i/28,step=(end-start)/28;
  const beam=(t,h)=>seat(x+step*t,1.062,h);
  planting.stem(beam(0,.49),beam(1,.49),.019,.019,'#b69563',4);
  for(let j=0;j<5;j++){
   const point=t=>beam(t,.37+.36*Math.sin(Math.PI*t));
   planting.stem(point(j/5),point((j+1)/5),.013,.013,'#ac8658',3);
  }
 }
 for(let i=0;i<3;i++){
  const x=start+(end-start)*(i+.5)/3,z=zAt(x)-.637,width=(end-start)/3;
  const ya=seat(x-width/2,.637,0)[1],yb=seat(x+width/2,.637,0)[1];
  colliders.push({type:'box',args:[x,z,width/2,.527,-Math.atan2(c[1]-a[1],c[0]-a[0]),Math.min(ya,yb)-.15,Math.max(ya,yb)+.90,'omotesando_stone_bed']});
 }
 // The taller layer is behind the existing northern hedge. Keep the opening
 // at the clinic and the separate shrine basin clear.
 for(let i=0;i<23;i++){
  const x=-121.18+i*.776,z=d[1]+(e[1]-d[1])*(x-d[0])/(e[0]-d[0])-.69;
  planting.shrub(x,ground(x,z)-.025,z,.613,1.84+.106*Math.sin(1.1*i),.466,green[(i+2)%4],25);
 }
 // The gravel bed behind the granite name pillar and the shrubs ending
 // behind the visitor notice share the existing clipped-leaf batch.
 if(shrineCornerFence(ways)){
  for(let i=0;i<12;i++){
   const x=-148.95+i%3*1.184,z=21.23+Math.floor(i/3)*1.246;
   if(i%3===0&&Math.abs(z-23.139)<1.35)continue;
   planting.shrub(x,ground(x,z)+.51,z,.81,.483+.129*Math.sin(i*2),.834,green[i%4],14);
  }
  for(let i=0;i<8;i++){
   const x=-152.37+i*.857,z=27.19+.133*Math.sin(i*4);
   planting.shrub(x,ground(x,z)-.059,z,.704,i===0?.576:1.319+Math.sin(i*4)*.254,.842,green[i%4],18);
  }
 }
 group.add(planting.finish());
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
