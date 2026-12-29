import {matchesStreetSurvey} from './keihan-street-survey.mjs';
import {daidokyoFront} from './suehiro-daidokyo.mjs';
import {backgroundFace} from './mapped-background-face.mjs';

// From the Suehiro stone gate, the Araki trail and the upper dogleg.
// First/opposite OSM corners, ring size, visible sides, inferred window
// tiers, finish. Keep the mapped prism under the eaves of each face.
// PLATEAU Kyoto 2025 52353661/62 and GSI seamlessphoto 18/229940/103861.
const survey={
 'way/718038132':[216.73,-258.027,207.918,-247.508,8,[0,1,3,6],2,0],
 'way/718038136':[195.129,-224.932,204.479,-210.817,4,[0,1],1,2],
 'way/718038137':[193.112,-232.58,199.781,-226.78,4,[0,1],1,1],
 'way/718038138':[184.793,-217.774,194.025,-209.303,4,[0,1],2,3],
 'way/718038139':[182.412,-229.585,191.735,-220.234,4,[0,1],2,3],
 'way/718038140':[193.295,-237.968,204.178,-236.465,4,[0,1],1,2],
 'way/718038141':[190.239,-256.068,201.56,-247.341,4,[1,2],1,0],
 'way/718038142':[189.08,-260.721,196.533,-270.217,4,[2,3],2,0],
 'way/718038143':[204.552,-272.588,212.571,-264.963,4,[1,2],2,1],
 'way/718038144':[185.714,-286.102,196.068,-277.241,4,[1,2],2,0],
 'way/718038145':[201.742,-285.557,208.812,-276.729,4,[1,2],3,2],
 'way/718038149':[190.668,-321.157,219.057,-326.856,4,[2,3],2,3],
 'way/718056023':[231.281,-344.278,240.139,-337.176,4,[2,3],1,1],
 'way/626313836':[279.055,-187.863,262.47,-190.189,6,[4,5],3,1],
 'way/626313838':[303.375,-185.358,283.707,-190.557,8,[2,4,5,6,7],2,0],
 'way/626313840':[316.438,-179.547,293.459,-173.358,10,[6,7,8,9],2,3],
 'way/626313843':[317.597,-178.389,333.05,-193.841,4,[0,1],2,1],
 'way/223276606':[180.159,-271.586,175.132,-245.615,6,[0,1],2,0]
};

const plaster=[[249,242,224],[222,193,142],[176,167,153],[198,206,192]];
const roof=[[49,53,57],[80,71,61],[67,69,75],[91,97,90]];
const stone=[126,119,104],post=[79,61,49],ink=[29,31,33];
const glass=[[41,53,52],[68,79,75],[51,55,48],[38,47,51]];

function returnWall({w,panel,band,quad},h,rows,k,side,close){
 const mid=w/2,eave=roof[k],frame=k===2?stone:post;
 panel(mid,0,.043,w,h,stone,plaster[k]);
 panel(mid,.71,.076,w,h-.724,plaster[k]);
 band(mid,h-.173,.351,w+.392,.173,eave);
 // The low slope bridges the eave to the original roof. Steeper returns
 // mark the dark tiled houses just north of the larger pale roof.
 const lift=k===3?.386:.631;
 quad([-.196,h,.351],[w+.196,h,.351],[w-.416,h+lift,-1.49],[.416,h+lift,-1.49],eave,stone);
 if(close){
  for(const [l,r]of [[-.196,.416],[w+.196,w-.416]]){
   quad([l,h,.351],[r,h+lift,-1.49],[r,h,-1.49],[l,h-.161,.351],eave);
  }
  quad([.416,h,-1.49],[w-.416,h,-1.49],[w-.416,h+lift,-1.49],[.416,h+lift,-1.49],eave);
  // Timber weatherboards below the windows follow the high side of
  // each house, where it emerges from the descending road.
  const base=h-5.941;
  panel(mid,0,.104,w,base,ink,frame);
  for(let j=0;j<3&&base>.082+.163*j;j++)panel(mid,base-.058-.163*j,.118,w,.027,ink);
  for(const k of [.021,w-.021])panel(k,0,.126,.119,h-.172,frame);
 }
 for(const u of [.117,w-.117])panel(u,.38,.144,.104,h-.475,frame);
 const spacing=rows===1?h*.73:Math.min(3.245,h/rows);
 const count=Math.max(1,Math.round((w-.418)/(k===3?2.961:3.65)));
 const span=(w-.462)/count;
 for(let j=0;j<rows;j++){
  const height=Math.min(1.359,spacing*.473),y=h-(rows-j-.24)*spacing;
  if(j||rows===1)band(mid,y-.186,.261,w,.104,frame);
  for(let i=0;i<count;i++){
   const x=.231+(i+.5)*span,width=Math.min(2.316,span*.664);
   panel(x,y,.121,width+.159,height+.104,ink);
   panel(x,y+.052,.157,width,height,glass[(j+i+k+side)%4]);
   panel(x,y+.037,.182,.091,height+.058,frame);
   if(close||k===1){
    panel(x,y+height*.666,.186,width,.046,frame);
    panel(x,y-.026,.188,width+.254,.083,frame===post?stone:ink);
   }
   if(close&&j===0&&i%2===0){
    for(let n=-3;n<=3;n++)panel(x+n*width*.143,y+.022,.237,.047,height+.065,post);
    for(const t of [.234,.774])panel(x,y+height*t,.258,width+.052,.053,post);
   }else if((i+2*j+side)%3===0)panel(x-width*.31,y+.047,.173,width*.354,height,stone);
   if((i+side)%3===1)band(x,y+height+.124,.358,width+.368,.091,eave);
  }
 }
}

export function appendSuehiroBackground(buildings,ground,append,omitted){
 let faces=0;
 for(const b of buildings){
  const row=survey[b.id];
  if(!row||omitted(b)||b.tags?.building!=='yes'||b.tags.height||b.tags['building:levels'])continue;
  const ring=b.points.slice(0,-1);
  if(!matchesStreetSurvey(ring,row))continue;
  const levels=ring.map(([x,,z])=>ground(x,z));
  if(!levels.every(Number.isFinite))continue;
  const base=Math.min(...levels),h=Math.max(...levels)+6-base;
  for(const i of row[5]){
   const a=ring[i],end=ring[(i+1)%ring.length];
   if(Math.hypot(a[0]-end[0],a[2]-end[2])<1.5)continue;
   const wall=backgroundFace(a,end,base,append);
   if(b.id==='way/626313838'&&i===6){
    if(b.tags.name!=='大日本大道教'||Math.hypot(a[0]-293.322,a[2]+189.7,end[0]-298.048,end[2]+192.995)>.018)continue;
    daidokyoFront(wall,h);
   }else returnWall(wall,h,row[6],row[7],i,b.id.startsWith('way/626313'));
   faces++;
  }
 }
 return faces;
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
