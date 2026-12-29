import {railParts} from './keihan-rail-parts.mjs';
import {lotUV} from './inari-parking-art.mjs';
import {hommachiGlobes} from './hommachi-road.mjs';
import {streetLamp,streetLines,cable} from './inari-utility-lines.mjs';
import {roadStrips,vergeSection} from './hommachi-verge.mjs';

// End of the paired lights at the service lane on the Higashiyama side.
// The two openings are on different sides. Pick up the last complete
// strip from the tea house. The distant stretch is drawn independently.
export function districtTrace(features,surfaces){
 const main=features.paths?.find(p=>p.id==='way/57832384');
 const drive=features.paths?.find(p=>p.id==='way/223276772');
 if(main?.points?.length!==32||drive?.points?.length!==7)return;
 const same=(p,x,z)=>Math.hypot(p[0]-x,p[2]-z)<.02;
 const [corner,junction,bend,end]=main.points.slice(3);
 if(!same(corner,-157.024,-264.428)||!same(junction,-155.61,-317.895)||
    !same(bend,-155.309,-329.239)||!same(end,-159.706,-387.503)||
    !same(drive.points[0],-155.61,-317.895)||!same(drive.points[1],-209.797,-322.927))return;
 const road=surfaces?.segments?.filter(s=>s.id===main.id&&s.a[2]<=-258.8&&s.a[2]>-536);
 if(!road||road.length<81||road.some(s=>s.width!==6||s.stair||!Number.isFinite(s.ya+s.yb)))return;
 const all=road.map(s=>[s.a[0],s.ya,s.a[2]]);
 const nodes=all.filter(p=>p[2]>-386);
 if(nodes[0][2]<-261||nodes.at(-1)[2]>-380)return;
 const distance=all.slice(nodes.length-1).filter(p=>p[2]>=-533.6);
 const axis=z=>{
  const s=road.find(s=>s.a[2]>=z&&s.b[2]<=z)??road.at(-1);
  const t=(z-s.a[2])/(s.b[2]-s.a[2]);
  return [s.a[0]+(s.b[0]-s.a[0])*t,s.ya+(s.yb-s.ya)*t];
 };
 return {nodes,axis,distance};
}

function lanes(p,{nodes,axis}){
 const line=roadStrips(p,axis),{strip}=line;
 const cuts=[-262.021,-266.738,-316.134,-320.104,...nodes.map(q=>q[2])].sort((a,b)=>b-a);
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],b=cuts[i],mid=(a+b)/2;
  if(mid>-316.134||mid< -320.104)vergeSection(p,line,-1,a,b);
  if(mid>-262.021||mid< -266.738)vergeSection(p,line,1,a,b);
  if(mid< -316.134&&mid>-320.104){
   // Vermilion aggregate across the T with a small return at the west kerb.
   strip(a,b,-3.067,2.001,.027,'#dc8176','ochre');
  }
 }
 for(const [u,z]of [[-1.2,-275.46],[.85,-291.67],[.61,-306.41],[-1.225,-318.55],[.843,-329.11],[-1.105,-340.699],[.923,-354.632],[-.587,-372.357]]){
  strip(z+.29,z-.29,u-.29,u+.29,.035,'#d6cec4','cover');
 }
 for(const side of [-1,1])for(const d of [271,281,292,303,312,324,332,346,355,369,377]){
  const z=-d+side*.8;
  strip(z+.344,z-.344,side*2.62,side*2.996,.023,'#bab5ac','grate');
 }
}

// Both little wine-red plaques can be read from either direction.
// Mount them on the shop batch and reuse the existing printed sheet.
export const districtLamps=[
 [-159.855,-274.833],[-153.632,-284.66],[-159.117,-294.537],
 [-153.072,-303.91],[-158.65,-313.39],[-152.884,-315.952]
];
export function endPlaques(d,ground){
 for(const [x,z]of districtLamps.slice(-2)){
  const y=ground(x,z)+3.155,s=x<-156?1:-1,u=x+s*.424;
  for(const v of [-.221,.221])d.block(u-s*.032,y+v,z,.776,.036,.063,'#363137');
  d.block(u,y,z,.703,.425,.066,'#392827');
  d.panel(u,y,z+.035,.691,.415,'haneikai');
  const k=z-.036;
  d.quad([u+.345,y-.208,k],[u-.345,y-.208,k],[u-.345,y+.208,k],[u+.345,y+.208,k],'#fff','haneikai');
 }
}

const poles=[
 [-154.058,-269.11,-1.208],[-159.218,-289.874,1.232],[-152.962,-307.28,-1.287],
 [-158.336,-321.645,1.172],[-153.244,-341.152,-1.142],[-160.489,-355.568,1.168],[-156.125,-382.18,-1.235]
];

export function boundaryLanes(group,trace,parking,surfaces,colliders){
 const p=railParts(lotUV),d={quad:p.quad,triangle:p.tri},ground=surfaces.height;
 lanes(p,trace);
 const orbs=hommachiGlobes(p,parking.pools);
 // The last pole on the approach already exists. Use its actual arms.
 streetLines(d,poles,ground,false,-Infinity,-270);
 for(const [x,z,arm]of poles.slice(1)){
  const y=ground(x,z);
  colliders.push({type:'cylinder',args:[x,z,.168,y-.21,y+9.163,'hommachi_line']});
  p.beam([x,y+.44,z],[x,y+1.446,z],.167,'#312e2f',8);
  for(const u of [-.082,0,.082])for(const k of [-1,1]){
   p.panel(x+u,y+.935,z+k*.17,.039,.886,'paper','#f5b331',k<0?Math.PI:0);
  }
  p.beam([x,y+5.89,z],[x+arm*.55,y+5.89,z],.049,'#47494a');
  const u=x+arm*.471;
  p.beam([u,y+5.87,z],[u,y+6.649,z],.23,'#787a76',7,true);
  p.beam([u,y+6.581,z],[u,y+6.661,z],.255,'#5a5d55',7);
  cable(d,[u,y+6.639,z],[x+arm+.56,y+8.749,z],.013,.096,3);
 }
 for(const [i,foot]of districtLamps.entries()){
  const lead=streetLamp(d,orbs,ground,colliders,{foot,dir:foot[0]<-156?1:-1,rings:4});
  const [u,z]=poles[[0,1,1,2,3,2][i]];
  cable(d,lead,[u,ground(u,z)+6.37,z],.016,.234,4);
 }
 p.flush(group,parking.streetMaterial,'Hommachi · end of the paired lamps');
 return distantLanes(group,trace,parking.streetMaterial,ground,colliders);
}

// A pedestrian at Tanka sees the asphalt well beyond the last detailed
// block. Keep its sightline through the staggered intersection. Between
// grade breaks, one pair of triangles can carry several metres of paint.
function distantLanes(group,{distance,axis},material,ground,colliders){
 if(distance.length<97||distance.at(-1)[2]>-532)return 0;
 const turns=[[-387.503,1,1.791],[-411.392,1,1.772],[-427.589,-1,1.789],
  [-453.761,-1,1.77],[-468.944,1,3.258]];
 for(const [z,x] of [[-411.392,-160.354],[-427.589,-160.819],[-453.761,-161.585],
   [-468.944,-162.023],[-533.573,-163.867]])if(Math.abs(axis(z)[0]-x)>.023)return 0;
 const p=railParts(lotUV),line=roadStrips(p,axis),cuts=[];
 for(let i=0;i<distance.length;i++){
  const [x,y,z]=distance[i];
  if(i&&i+1<distance.length){
   const [u,v,a]=distance[i-1],[s,t,b]=distance[i+1];
   const f=(z-a)/(b-a);
   if(i%3&&Math.abs(x-u-(s-u)*f)<.001&&Math.abs(y-v-(t-v)*f)<.0005)continue;
  }
  cuts.push(z);
 }
 for(const [z,,r]of turns)cuts.push(z-r,z+r);
 cuts.sort((a,b)=>b-a);
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],b=cuts[i],mid=(a+b)/2;
  if(a-b<.001)continue;
  for(const s of [-1,1]){
   if(turns.some(([z,k,r])=>s===k&&Math.abs(mid-z)<r))continue;
   vergeSection(p,line,s,a,b);
  }
 }
 const spans=[poles.at(-1)];
 for(const [z,s]of [[-401.5,-1],[-421.3,1],[-441,1],[-461.6,-1],[-484,1],[-505.2,-1],[-526.4,1]]){
  const x=axis(z)[0]+s*2.837,y=ground(x,z);
  spans.push([x,z,-s*1.159]);
  colliders.push({type:'cylinder',args:[x,z,.168,y-.21,y+9.163,'hommachi_line']});
  p.beam([x,y+.43,z],[x,y+1.329,z],.164,'#393839',7);
  for(const k of [-1,1])p.panel(x,y+.86,z+k*.17,.097,.886,'paper','#e3b142',k<0?Math.PI:0);
  line.strip(z-.728,z-1.336,s*2.613,s*2.992,.019,'#b7afa6','grate');
  line.strip(z+5.83,z+5.19,s*.67,s*1.31,.029,'#cdc7bb','cover');
 }
 streetLines({quad:p.quad,triangle:p.tri},spans,ground,false,-Infinity,-385);
 const mesh=p.flush(group,material,'Hommachi · north beyond the kiln');
 return mesh.geometry.index.count/3;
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
