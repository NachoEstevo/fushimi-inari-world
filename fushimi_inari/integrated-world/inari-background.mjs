import {backgroundFace} from './mapped-background-face.mjs';
import {matchesStreetSurvey} from './keihan-street-survey.mjs';
import {cornerSlope,railHouseWall} from './keihan-rail-background.mjs';
import {polygonArea} from './entrance-area-surfaces-layout.mjs';

// The view down Hommachi and the second row behind the canal line.
// Only observed OSM edges receive a finish. No buildings or openings are
// added. First and opposite X/Z, open vertex count, edges, levels, palette.
const sites={
 'way/223276603':[-142.93,198.182,-139.391,178.122,4,[0,1,2],3,'cerema'],
 'way/795552389':[-142.775,199.095,-132.74,206.932,4,[0,3],2,1],
 'way/795552388':[-142.529,207.967,-131.399,215.615,4,[0,3],2,3],
 'way/1325600943':[-159.706,146.073,-155.081,142.088,5,[1,2,3],3,'corner'],
 'way/795552467':[-155.437,152.664,-176.336,164.452,4,[3,0],1,'seven'],
 'way/795552371':[-167.132,168.771,-154.287,171.532,8,[1,2,3],3,'freiheit'],
 'way/795552372':[-155.327,175.261,-167.059,175.484,7,[0,5],2,'machiya'],
 'way/795552461':[-164.55,186.56,-152.189,192.549,4,[0,1],2,0],
 'way/305286256':[-173.472,129.62,-165.718,120.882,4,[1,2,3],2,1],
 'way/305286280':[-174.557,132.771,-178.079,141.966,6,[0,5],2,2],
 'way/305286229':[-118.181,138.426,-135.623,155.881,12,[6,7,8,9,10,11],2,'timber'],
 'way/795552568':[-128.863,130.188,-123.016,136.834,4,[0,2,3],2,'gable'],
 'way/305215306':[-131.044,118.5,-126.017,126.08,4,[2],2,1],
 'way/305215294':[-124.968,119.09,-119.914,126.782,4,[1,2],2,3],
 'way/305215319':[-131.965,125.279,-136.508,118.655,8,[5,6,7],2,3],
 'way/829085587':[-173.846,-277.664,-162.042,-271.486,4,[2,3],2,1],
 'way/829085586':[-172.56,-285.49,-161.312,-278.644,4,[2,3],2,3],
 'way/829085540':[-191.096,-291.245,-160.199,-290.321,15,[8,10,12,14],2,0],
 // North of the public turn. The destination of the long perspective
 // stays with the mapped prisms, including the low confectionery and
 // the blue-green shuttered corner seen in the 2023 cycling sequence.
 'way/305218192':[-172.204,-127.984,-161.148,-133.16,4,[2],2,3],
 'way/305218191':[-175.579,-140.697,-161.932,-145.817,4,[2],2,'futaba'],
 'way/768795456':[-154.789,-152.118,-147.473,-156.638,4,[0,3],2,'storehouse'],
 'way/768795459':[-154.789,-157.027,-148.458,-160.434,4,[0],2,'awning'],
 'way/768795452':[-154.734,-161.024,-135.888,-164.975,4,[0],2,0],
 'way/829085428':[-150.173,-180.527,-150.228,-173.324,8,[3,4,7],2,3],
 'way/829085466':[-162.47,-170.13,-173.299,-166.033,8,[0,2],2,'service'],
 'way/829085468':[-168.217,-175.996,-162.288,-170.797,4,[1],2,3],
 'way/829085491':[-175.99,-192.093,-162.16,-187.618,4,[1,2],2,'service'],
 'way/776488804':[-160.691,-205.217,-174.63,-199.763,4,[3,2],2,2],
 'way/776487513':[-174.11,-211.975,-159.469,-205.83,4,[1,2],2,2],
 // Sight lines south across the crossing. The two little service volumes
 // beyond the houses have no reliable floor count or visible retail bays.
 'way/795552484':[-126.501,173.525,-114.55,182.865,4,[0,3],2,'house'],
 'way/795552384':[-118.546,225.489,-120.389,228.316,8,[0,6],2,3],
 'way/795552377':[-109.807,242.22,-107.234,244.369,4,[0],2,'service'],
 'way/795552379':[-105.948,249.745,-101.97,254.398,4,[0],2,'service'],
 'way/795552457':[-164.368,194.753,-151.46,204.973,4,[0,1],2,0],
 'way/795552453':[-162.352,205.83,-151.523,212.064,4,[1],2,'service'],
 'way/795552444':[-162.042,226.869,-150.602,231.823,4,[0,1],2,1],
 'way/795552443':[-163.145,233.726,-149.872,239.415,4,[0],2,3],
 // Returns glimpsed between the upright signs and wire runs. Keep weak
 // PLATEAU matches blind, including the narrow lot directly after the shop.
 'way/795552462':[-158.557,180.382,-154.826,183.254,4,[0,1],2,'screen'],
 'way/305286275':[-114.459,168.794,-118.82,157.617,6,[1],2,3],
 'way/795552482':[-114.578,195.8,-106.495,197.325,4,[3],2,1],
 'way/795552452':[-162.352,219.711,-152.381,225.767,4,[0,1],2,'service'],
 'way/795552376':[-167.734,241.185,-167.533,251.549,8,[0,1,2],2,1],
 'way/795552387':[-142.346,216.528,-131.637,221.181,4,[0,3],2,'service'],
 'way/795552386':[-141.425,222.828,-130.168,229.251,4,[0,3],2,'service'],
 'way/795552382':[-140.631,236.721,-129.557,242.465,4,[0,3],2,'service'],
 'way/305286242':[-131.892,243.077,-140.202,248.521,4,[0,1],2,'service'],
 // Narrow gaps between the return roofs of the visitor lot. The last
 // two have no reliable match to a single CityGML building. Keep them blind.
 'way/795552676':[-21.775,97.427,-14.806,106.6,4,[0,3],2,3],
 'way/795552099':[-44.964,101.535,-43.386,108.525,10,[0,7,9],2,1],
 'way/795552098':[-38.743,119.112,-38.843,111.498,8,[2,3],2,2],
 'way/795552617':[-110.965,98.963,-103.749,107.59,4,[0,1],2,'service'],
 'way/795552616':[-113.291,93.943,-108.767,97.249,4,[0,1],2,'service']
};

// Match the viewer's prism at both corners. PLATEAU verifies a three-level
// wedge at the bend and a low broad retail lot opposite. The render height
// still belongs to the original prism, including its slope allowance.
const wallColors={
 cerema:[93,96,99],corner:[146,139,131],seven:[227,206,185],freiheit:[189,163,142],
 timber:[199,154,113],house:[216,215,209],machiya:[123,91,67],screen:[136,112,91],gable:[230,231,220],
 futaba:[116,79,55],storehouse:[221,213,194],awning:[85,97,92]
};
function stationWall({w,quad,panel,band},height,levels,kind,left,right){
 const plaster=wallColors[kind]??[179,179,169];
 const dark=[46,43,38],stone=[122,118,111],metal=[69,74,75],cream=[236,232,217];
 const glass=[[31,41,45],[53,63,67],[38,44,39]];
 for(const [y,t,d,c]of [[-.18,.497,.05,stone],[.492,height-.19,.068,plaster],[height-.206,height,.244,metal]]){
  const a=-left*d,b=w+right*d;
  quad([a,y,d],[b,y,d],[b,t,d],[a,t,d],c,c===plaster&&kind==='gable'?cream:c);
  if(t===height)quad([0,y,0],[w,y,0],[b,y,d],[a,y,d],dark,stone);
 }
 if(kind==='service'){
  band(w*.5,height-.863,.253,w,.604,stone);
  panel(.209,.273,.137,.092,height-1.113,metal);
  return;
 }
 if(kind==='storehouse'){
  panel(w*.5,.317,.119,w,2.154,[152,121,103]);
  band(w*.5,2.47,.429,w,.171,dark);
  if(w<5.5)panel(w*.5,3.652,.127,w-.512,1.633,metal);
  return;
 }
 if(kind==='futaba'||kind==='awning'){
  const timber=kind==='futaba',body=timber?[53,37,25]:metal;
  panel(w/2,.325,.109,w-.262,2.356,timber?glass[0]:[136,129,120]);
  for(const f of [.08,.32,.73,.92])panel(w*f,.321,.223,.131,2.438,body);
  band(w/2,2.795,.491,w,.403,timber?dark:[28,75,78]);
  if(timber){
   panel(w*.46,2.972,.523,2.182,.463,[197,139,96]);
   panel(w*.5,3.214,.117,w-.237,height-3.47,[80,65,62],metal);
  }else for(let i=0;i<10;i++)panel((i+.5)*w/10,3.224,.232,w*.099,height-3.456,i%2?cream:[49,76,62]);
  return;
 }
 // The street atlas supplies shop glazing and rail-side joinery. Leave
 // those walls blind here so there is never a second pane behind a shutter.
 if(kind!=='gable')return;
 const step=height/levels,count=Math.max(1,Math.round(w/3.79)),bay=(w-.46)/count;
 for(let j=0;j<levels;j++){
  const y=(j+.232)*step,h=step*.513;
  if(j)band(w/2,step*j-.069,.201,w,.159,stone);
  for(let k=0;k<count;k++){
   const u=.23+(k+.5)*bay,width=Math.min(3.11,bay*.328);
   panel(u,y,.126,width+.126,h+.087,dark);
   panel(u,y+.045,.141,width,h,glass[(j+k)%3]);
   panel(u,y+.03,.152,.071,h+.047,metal);
  }
 }
 for(const x of [.135,w-.135])panel(x,.283,.173,.11,height-.531,stone,cream);
}

// The short white gable directly behind the chapel is clear in the west
// view from the crossing. The ridge follows the PLATEAU 9.7 m envelope.
function whiteGable({w,quad,panel},h,ridge){
 const plaster=[234,233,224],tile=[49,53,52],trim=[106,108,107];
 const y=ridge-1.427;
 for(const x of [0,w]){
  const side=x?-1:1,u=w*.5;
  quad([x,h-.039,.084],[u,h-.039,.084],[u,ridge-.074,.084],[x,y,.084],plaster);
  quad([x,h-.04,.083],[x,h-.04,-5.847],[x,y,-5.847],[x,y,.083],plaster);
  const a=x-side*.217;
  quad([a,y-.079,.239],[w/2,ridge,.239],[w/2,ridge,-5.967],[a,y-.079,-5.967],tile);
  quad([a,y-.239,.239],[w/2,ridge-.161,.239],[w/2,ridge,.239],[a,y-.079,.239],trim,tile);
 }
 panel(w/2,h+.229,.134,1.088,.946,tile);
 panel(w/2,h+.272,.148,.971,.836,[85,91,85]);
}

// Both passes use exactly the same edge direction, grade and roof datum.
export function inariShell(b,ground){
 const row=sites[b.id];
 if(!row||b.tags?.height||b.tags?.religion||b.tags?.amenity==='place_of_worship')return;
 const ring=b.points.slice(0,-1),[,,,,,edges,levels,style]=row;
 if(!matchesStreetSurvey(ring,row)||Number(b.tags?.['building:levels']??2)!==levels)return;
 const grades=ring.map(([x,,z])=>ground(x,z));
 if(!grades.every(Number.isFinite))return;
 const y=Math.min(...grades),h=Math.max(...grades)+levels*3-y;
 const reversed=polygonArea(ring.map(([x,,z])=>[x,z]))<0;
 return {ring,edges,levels,style,grades,y,h,reversed,tags:b.tags??{}};
}

export function appendInariBackground(buildings,ground,append,omitted){
 let faces=0;
 for(const b of buildings){
  if(!sites[b.id]||omitted(b))continue;
  const shell=inariShell(b,ground);
  if(!shell)continue;
  const {ring,edges,levels,style,y,h,reversed}=shell;
  for(const i of edges){
   const j=(i+1)%ring.length,[a,c]=reversed?[j,i]:[i,j];
   const sign=reversed?-1:1,l=sign*cornerSlope(ring,a,edges),r=sign*cornerSlope(ring,c,edges);
   const face=backgroundFace(ring[a],ring[c],y,append);
   if(face.w<1.4||!Number.isFinite(l+r))continue;
   if(typeof style==='number')railHouseWall(face,h,style,true,l,r);
   else stationWall(face,h,levels,style,l,r);
   if(style==='gable'&&i===3&&h<8.19)whiteGable(face,h,9.7);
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
