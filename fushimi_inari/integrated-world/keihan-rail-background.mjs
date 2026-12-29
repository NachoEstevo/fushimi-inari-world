import {backgroundFace} from './mapped-background-face.mjs';
import {matchesStreetSurvey,stationParcel} from './keihan-street-survey.mjs';
import {railEdgeX} from './keihan-rail-traces.mjs';

// Only the faces visible from the station crossings. The raw OSM prisms
// already own every wall. Keep the base and top of those prisms intact.
// First corner, opposite corner, count, exposed edges, finish. See
// docs/keihan-merchants.md for the photograph and silhouette references.
const panels={
 'way/831207513':[-301.943,-60.691,-294.627,-53.778,4,[0,3],0],
 'way/831207514':[-302.034,-51.363,-294.955,-45.062,4,[0,3],3],
 'way/831207515':[-303.193,-38.884,-294.134,-33.051,4,[0,3],2],
 'way/831207516':[-303.074,-31.726,-297.227,-20.438,4,[0,3],1],
 'way/831207475':[-302.828,-19.281,-294.572,-15.919,4,[0,3],0],
 'way/831207458':[-299.544,-10.72,-295.402,-15.217,8,[1,2],3],
 'way/831207519':[-320.936,-19.648,-315.581,-10.353,4,[0,1],1],
 'way/831207517':[-319.832,-5.243,-314.952,.712,4,[0,1],2],
 'way/831207523':[-317.05,8.917,-312.762,16.62,4,[0,1],0],
 'way/831207534':[-316.621,18.646,-311.056,24.757,4,[0],1],
 'way/831207369':[-371.611,-160,-363.811,-157.951,4,[1],3],
 'way/831207322':[-367.551,-161.603,-368.947,-164.452,8,[6],1],
 'way/831207368':[-372.587,-156.393,-376.044,-149.925,6,[1,2],'riverside'],
 'way/223276582':[-434.556,-125.746,-396.013,-122.574,21,[8],'pearl']
};

// Follow the surveyed walls on each side. Interpolate across gaps between
// neighbours only if the complete source row is still present.
export function railYardLimits(buildings){
 const sides=[[],[]];
 for(const b of buildings){
  const survey=panels[b.id],palace=b.id==='way/162036102';
  if(!palace&&(!survey||survey[1]< -62))continue;
  const ring=b.points.slice(0,-1);
  const registered=palace?stationParcel(b.id,ring):matchesStreetSurvey(ring,survey);
  if(!registered)continue;
  const east=ring[0][0]> -305,edge=east&&ring.length===4?3:1;
  for(const i of palace?[0,1,2,3]:[edge,(edge+1)%ring.length]){
   const [x,,z]=ring[i];
   // The shallow step at the stairwell runs 10 cm north before turning
   // south again. Give the yard a single boundary across that overlap.
   sides[east?0:1].push([x,palace&&i===2?ring[1][2]+.001:z]);
  }
 }
 return sides.map(nodes=>{
  // Six pairs of corners in the east. Four pairs and the four corners
  // of the Palace Inari stair return in the west.
  if(nodes.length!==12)return null;
  nodes.sort((a,b)=>a[1]-b[1]);
  return {first:nodes[0][1],last:nodes.at(-1)[1],xAt:railEdgeX(nodes)};
 });
}

// The narrow strip between each rail and its row of houses can fall
// entirely between two 10 m DEM samples. Refine those cells once, using
// the ordinary 1 m ground mesh and its stitched edges.
export function keihanYardDetail({buildings=[]}){
 const [east,west]=railYardLimits(buildings);
 const bounds=[];
 if(east)bounds.push([-310,-300,-60,-10]);
 if(west)bounds.push([-320,-310,-60,20]);
 return bounds;
}

// Linear vertex factors over the existing mineral surface. A darker sill
// and underside of each projecting band give low-angle views real depth.
const ash=[105,98,87],tile=[47,42,39],cream=[252,239,205],shell=[230,230,223];
const glass=[[24,32,31],[66,76,75],[44,48,43],[34,43,46]],wood=[93,67,49];
const plaster=[shell,[221,196,160],[150,102,72],[185,207,199]];
// Carry the masonry through the 6 cm terrain offset and the small
// difference between a sampled footprint and the rendered triangle.
const footing=.19;

// A second panel wraps the exposed corners of nine houses. Meet at
// the true bisector of the measured walls, including the soffit.
export function cornerSlope(ring,i,edges){
 const n=ring.length,prev=(i+n-1)%n;
 if(!edges.includes(prev)||!edges.includes(i))return 0;
 const [a,,b]=ring[prev],[c,,d]=ring[i],[e,,f]=ring[(i+1)%n];
 const x=c-a,z=d-b,u=e-c,v=f-d;
 return (x*v-z*u)/(Math.hypot(x,z)*Math.hypot(u,v)+x*u+z*v);
}

export function railHouseWindows(w,h,style,visit){
 const n=Math.max(1,Math.round(w/3.84)),span=(w-.58)/n;
 const width=Math.min(span*.68,style===1?2.039:1.667),height=style===3?.964:1.355;
 for(let j=0;j<2;j++){
  const y=(j+.21)*h/2;
  for(let i=0;i<n;i++)visit(.29+(i+.5)*span,y,width,height,i,j);
 }
}

export function railHouseWall({w,panel,band,quad},h,style,edge,l,r){
 const shade=plaster[style],levels=2;
 for(const [d,y,t,bottom]of [[.047,-footing,h,ash],[.071,.59,h-.03,shade]]){
  quad([-l*d,y,d],[w+r*d,y,d],[w+r*d,t,d],[-l*d,t,d],bottom,shade);
 }
 for(const [d,y,t,c]of [[.392,h-.139,h,tile],[.209,h/levels-.057,h/levels+.074,style===3?ash:wood]]){
  const a=-l*d,b=w+r*d;
  quad([a,y,d],[b,y,d],[b,t,d],[a,t,d],c);
  quad([0,y,0],[w,y,0],[b,y,d],[a,y,d],tile,ash);
  if(t===h)for(const x of [0,w]){
   if(x===0?l:r)continue;
   quad([x,y,0],[x,y,d],[x,t,d],[x,t,0],tile);
  }
 }
 const pitch=style===2?.69:.43;
 quad([-l*.392,h,.392],[w+r*.392,h,.392],[w-r*.91,h+pitch,-.91],[l*.91,h+pitch,-.91],ash,tile);
 if(!edge||style===3){
  panel(.24,.37,.155,.103,h-.51,style===1?wood:ash);
  panel(.197,.37,.159,.019,h-.51,cream);
 }
 if(style===2&&w>=6)for(let j=0;j<15;j++)panel((j+.4)*w/15,.437,.078,.062,h-.561,wood);
 railHouseWindows(w,h,style,(x,y,width,height,i,j)=>{
  if(!j&&!i&&!edge){
   const door=Math.min(1.412,width);
   panel(x,.092,.132,door,2.281,tile);
   panel(x,.153,.149,door-.176,2.087,style===2?ash:glass[0]);
   panel(x+.247,.167,.167,.064,2.09,wood);
   band(x,2.439,.399,door+.53,.151,tile);
   return;
  }
  panel(x,y,.105,width+.146,height+.139,tile);
  panel(x,y+.072,.119,width,height,glass[(style+i+j)%4]);
  panel(x-.104,y+.043,.147,.081,height+.057,style===1?wood:shell);
  if((style+i+j)%3===1||j&&edge&&i===0)band(x,y-.047,.324,width+.312,.109,ash);
  if(j&&edge&&i===0){
   panel(x,y+.322,.282,width+.235,.055,tile);
   for(const dx of [-.46,0,.46])panel(x+dx*width,y-.032,.282,.047,.403,ash);
  }
 });
}

function riverside({w,panel,band},h,front){
 const k=w/2,storey=h/4;
 panel(k,-footing,.053,w,h+footing,ash,shell);
 for(let i=0;i<4;i++){
  const y=storey*i;
  if(!front){
   panel(w*.366,y+.676,.091,1.554,1.538,tile);
   panel(w*.366,y+.765,.114,1.395,1.374,glass[(i+1)%4]);
   panel(w*.366,y+.744,.129,.061,1.409,shell);
   band(w*.366,y+.652,.281,1.729,.088,ash);
   panel(w*.783,y+.405,.143,.712,1.986,glass[1]);
   band(k,y+.246,.181,w,.127,ash);
   continue;
  }
  const left=w*.345,span=w*.524;
  panel(left,y+.147,.113,span,storey-.422,tile);
  panel(left,y+.266,.128,span-.776,storey-.654,glass[i%4]);
  panel(left+.317,y+.146,.149,.112,storey-.337,ash);
  panel(w*.877,y+.654,.125,.914,storey-.741,tile);
  panel(w*.877,y+.71,.142,.727,storey-.91,glass[0]);
  if(i)band(left,y+.016,.41,span+.371,1.067,shell);
  band(left,y+storey-.272,.43,span+.417,.29,shell);
 }
 if(front)panel(w*.718,-footing,.213,w*.224,h+footing,ash,shell);
 else panel(w*.89,-footing,.184,.14,h+footing-.124,ash,shell);
 band(k,h-.183,.346,w+.308,.201,shell);
}

function pearl({w,panel,band},h){
 // Six white galleries and a vermilion cap seen along the western road.
 const k=w*.5,step=w/8;
 panel(k,-footing,.078,w,h+footing,ash,shell);
 for(let i=0;i<6;i++){
  const y=h*i/6;
  panel(k,y+.361,.112,w-.18,2.467,ash);
  for(let j=0;j<8;j++){
   const x=(j+.5)*step;
   panel(x,y+.703,.136,step-.324,1.867,glass[(i+j*3)%4]);
   panel(x+.31,y+.746,.161,.137,1.893,shell);
   if((j+i)%3===2)panel(x-.684,y+.732,.158,1.325,1.816,ash);
  }
  band(k,y+.074,.354,w,1.116,shell);
  panel(k,y+1.269,.355,w,.076,cream);
 }
 for(const u of [.124,.463,.756])panel(w*u,.492,.371,.253,h-.491,cream);
 band(k,h-.338,.473,w+.397,.358,[180,68,38]);
}

export function appendKeihanRailBackground(buildings,ground,append,omitted){
 let faces=0;
 for(const b of buildings){
  const survey=panels[b.id];
  if(!survey||omitted(b))continue;
  const ring=b.points.slice(0,-1);
  if(!matchesStreetSurvey(ring,survey))continue;
  const grades=ring.map(([x,,z])=>ground(x,z));
  if(!grades.every(Number.isFinite))continue;
  const style=survey[6],levels=style==='pearl'?6:style==='riverside'?4:2;
  if(b.tags?.height||Number(b.tags?.['building:levels']??2)!==levels)continue;
  // Match the ordinary prism's existing upper edge despite uneven ground.
  const bottom=Math.min(...grades),roof=Math.max(...grades)+3*levels;
  for(const i of survey[5]){
   // At Pearl Heights the remote rear corner is 2.4 m below the street.
   // Space all six galleries from the two street corners to the same cap.
   const j=(i+1)%ring.length;
   const base=style==='pearl'?Math.min(grades[i],grades[j]):bottom,h=roof-base;
   const face=backgroundFace(ring[i],ring[j],base,append);
   if(style==='pearl')pearl(face,h);
   else if(style==='riverside')riverside(face,h,i===2);
   else railHouseWall(face,h,style,i,cornerSlope(ring,i,survey[5]),cornerSlope(ring,j,survey[5]));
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
