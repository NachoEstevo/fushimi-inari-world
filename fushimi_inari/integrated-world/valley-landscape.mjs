import {hillsideLeaves} from './forest-hillsides.mjs';
import {segmentDistance} from './forest-floor.mjs';
import {precinctPanels} from './precinct-timber-panels.mjs';

// Heights and positions estimated from the views at each of the three
// entrances. The Gozendani office faces the approach across the stairs.
const plantings={
 ainomine:[[1.56,-8.32,7.2],[5.81,-6.1,7.82],[8.7,-.32,6.6],[-1.07,-6.25,5.51],
  [1.29,-4.85,2.09],[2.68,-3.49,2.99],[4.22,-1.43,2.53],[5.41,.53,1.83],[6.46,1.05,2.61],
  [.46,-3.72,1.62],[-1.24,-3.32,1.89],[2.71,-1.48,1.36],[3.63,.33,1.48]],
 office:[[-6.61,-11.15,8.68],[-1.21,-13.4,9.13],[4.97,-11.49,7.23],[10.5,-7.48,6.9],
  [-10.412,-5.99,3.02],[-9.83,.42,1.72],[9.65,-2.14,2.62],[9,-4.15,2.11],[10.38,.42,2.21]],
 kito:[[-9.09,-13.22,8.78],[-5.76,-11.23,6.03],[3.43,-12.79,7.11],[8.92,-14.39,6.56],
  [12.07,-14.88,7.48],[-6.15,-8.78,2.67],[-3.4,-8.73,2.98],[3.06,-8.63,2.71],
  [6.71,-9.66,3.38],[8.53,-10.14,2.16],[13.31,-13.4,1.86],[17.14,-8.57,1.78],
  [-3.43,-14.24,2.18],[.29,-16.47,2.91],[2.81,-14.48,1.81]]
};

// The stone rows stop short of the footways to leave a separate gap
// behind each curtain. No donated names were inferred for these stones.
function votive({box,face},x,z,base,y,h,i){
 const w=.201+.02*Math.sin(i*5.22),edge=i%2?0x858178:0x9b9a8e;
 box(x,(base+y+.339)/2,z,.564,y+.339-base,.501,0x625e50);
 box(x,y+.346,z,.548,.073,.483,edge);
 const a=y+.342,b=y+h,c=b-.15;
 const pt=(u,v,t)=>[x+u*w,v,z+t*.102];
 for(const s of [-1,1]){
  face([pt(-1,a,s),pt(1,a,s),pt(1,c,s),pt(-1,c,s)],edge);
  face([pt(-1,c,s),pt(1,c,s),pt(.47,b,s),pt(-.47,b,s)],edge);
  face([pt(s,a,-1),pt(s,a,1),pt(s,c,1),pt(s,c,-1)],0x6b7064);
  face([pt(s,c,-1),pt(s,c,1),pt(.47*s,b,1),pt(.47*s,b,-1)],0xb0ad9e);
 }
 face([pt(-.47,b,-1),pt(-.47,b,1),pt(.47,b,1),pt(.47,b,-1)],edge);
 if(i%3===2)return;
 const v=z-.174,r=0xc13b22;
 for(const s of [-1,1])box(x+s*.091,y+.536,v,.031,.323,.023,r);
 box(x,y+.659,v,.277,.025,.036,r);box(x,y+.726,v,.318,.043,.038,0x433530);
}

export function valleyLandscape(zone,root,materials,surfaces,world){
 const ground=surfaces.renderedFloor;
 if(!ground||!surfaces.segments)return null;
 const [x,z]=world(0,0),panels=precinctPanels(world);
 const paths=surfaces.segments.filter(({a,b})=>Math.min(a[0],b[0])<x+24&&Math.max(a[0],b[0])>x-24&&Math.min(a[2],b[2])<z+24&&Math.max(a[2],b[2])>z-24)
  .map(({a,b,width})=>[[a[0],a[2]],[b[0],b[2]],(width??2)*.5]);
 const near=(x,z,r)=>paths.some(([a,b,w])=>segmentDistance(x,z,a,b)<w+r);
 const name=zone+' · cedar bank and stone rows';
 const {plants,triangles}=hillsideLeaves(root,panels.face,ground,near,plantings[zone].map(([u,v,h])=>[...world(u,v),h]),name);
 let stones=0;
 function row(u,v,count){
  for(let j=0;j<count;j++){
   const [x,z]=world(u+.671*j,v+.092*Math.sin(j*2.714));
   if(near(x,z,.674))continue;
   const y=ground(x,z);if(!Number.isFinite(y))continue;
   votive(panels,x,z,y-.364,y,1.201+.258*Math.sin(j*2.72),j);
   stones++;
  }
 }
 if(zone==='ainomine')row(-1.361,-2.107,6);
 if(zone==='kito'){
  row(-3.82,-7.14,5);row(2.45,-7.5,5);row(6.36,-8.9,6);
  row(-2.36,-14.79,7);row(-2.54,-11.95,2);row(1.62,-11.93,2);
 }
 const detail=stones||plants.some(p=>p.height>3.7)?panels.finish(root,materials,name+' trunks'):0;
 return {treesAndShrubs:plants.length,stones,foliage:triangles,detail};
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
