import {merchantDisplay} from './keihan-merchant-display.mjs';

// The two narrow service roofs are separate from the brick lamp hut.
// The weathered sheet enclosure and red rail follow the January 2024
// view towards the station. No new passage onto the platform.
export function stationShed(d,w,h,i){
 const metal='#72736f',ivory='#cfcfc6',red='#a34631';
 d.panel(0,h*.5,.024,w,h-.022,'linen',ivory);
 d.block(0,h-.041,.149,w+.058,.142,.317,metal,'shutter');
 d.block(0,h*.586,.142,w,.159,.351,metal,'board');
 d.panel(0,h*.319,.043,w-.026,h*.468,'linen','#c1beb4');
 d.block(0,.103,.049,w,.571,.12,'#817c73','tile','rail');
 if(i===1){
  for(const s of [-1,1])d.block(s*(w/2-.127),h*.5,.084,.127,h,.171,red,'board','post');
  d.panel(0,h*.751,.052,w-.386,h*.257,'blinds');
  d.block(0,h*.89,.125,w-.33,.116,.209,metal,'board');
  for(let j=0;j<4;j++)d.block((j-1.5)*(w-.577)/3,h*.752,.15,.062,h*.288,.052,ivory);
  d.block(0,h*.385,.153,w-.278,.173,.348,ivory,'board');
 }
}

// Node 6632608187 and the narrow iron pickets below the east window.
export function southRail(parts,features,ground){
 const hut=features.buildings.find(b=>b.id==='way/360055803');
 if(hut?.points.length!==5||Math.hypot(hut.points[2][0]+161.12,hut.points[2][2]-55.626)>.015)return;
 const x=-160.734,z=55.801,d=merchantDisplay([x,z],[1,0],ground(x,z));
 for(const sign of [-1,1]){
  d.block(sign*.551,.872,-.341,.098,2.001,.097,'#64594b','board','post');
  d.block(sign*.551,.014,-.341,.23,.311,.25,'#7d766e','tile');
 }
 d.block(0,1.293,-.341,1.261,1.267,.111,'#665746','wall');
 d.block(0,1.918,-.284,1.467,.13,.311,'#6c6154','board');
 d.panel(0,1.612,-.274,1.137,.322,'oldLine');
 d.panel(0,1.104,-.272,1.132,.679,'lampYear');
 parts.push(d.finish());
 for(const [a,b,u,v,high]of [
  [-160.812,51.567,-160.625,56.46,1.008],[-160.625,56.46,-160.001,68.678,1.731]
 ]){
  const w=Math.hypot(u-a,v-b),y=ground(a,b),dy=ground(u,v)-y;
  const red='#c1462e',part=merchantDisplay([(a+u)/2,(b+v)/2],[(v-b)/w,(a-u)/w],y);
  const n=Math.ceil(w/1.84);
  for(let j=0;j<=n;j++){
   const x=w*(j/n-.5),level=dy*j/n;
   part.block(x,level+high/2-.05,.024,.072,high+.249,.096,red,'board','post');
   part.block(x,level-.046,.012,.17,.352,.211,'#868277','tile');
  }
  const rail=(h,t,z,color)=>{
   const l=-w/2,r=w/2;
   part.quad([l,h,z],[r,h+dy,z],[r,h+dy+t,z],[l,h+t,z],color,'board');
   part.quad([l,h+t,z],[r,h+dy+t,z],[r,h+dy+t,z-.068],[l,h+t,z-.068],color);
  };
  rail(.061,.063,.053,red);rail(high,.065,.066,red);
  if(high>1.4){
   const l=-w/2,r=w/2;
   part.quad([l,.095,.023],[r,dy+.095,.023],[r,dy+high,.023],[l,high,.023],red,'linen');
   rail(1.755,.687,.024,'#cdc9bc');
  }else{
   const bars=Math.round(w/.133);
   for(let j=0;j<bars;j++){
    const t=(j+.5)/bars;
    part.block(w*(t-.5),dy*t+high*.531,.028,.041,high-.081,.046,red,'paper','post');
   }
  }
  parts.push(part.finish());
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
