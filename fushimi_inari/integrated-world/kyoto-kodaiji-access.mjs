import {insideRing,segmentDistance} from './forest-floor.mjs';
import {wayLine} from './kyoto-aeon-walk.mjs';

const replaced=new Map([
 [666.31,-3752.3],[681.94,-3772.37],[688.82,-3778.39],[705.81,-3640.69],
 [713.76,-3614.26],[716.46,-3704.56],[717.77,-3624.49],[725.38,-3750.83],
 [728.43,-3734.59],[729.35,-3715.71],[732.84,-3766.15],[734.37,-3751.23],
 [734.96,-3776.48],[738.23,-3698.87],[750.51,-3772.44],[750.95,-3750.61],
 [753.39,-3703.05],[763.55,-3743.56],[767.63,-3734.75],[771.01,-3754.02],
 [771.88,-3781.03],[779.19,-3715.01],[782.03,-3655.66],[782.64,-3743.19],
 [788.51,-3790.87],[788.81,-3752.81],[801.2,-3631.35],[802.74,-3761.23],
 [805.67,-3706.02],[808.43,-3729.06],[818.69,-3732.89],[822.62,-3767.64],
 [825.43,-3710.16],[829.04,-3653.68],[838.31,-3648.45],[840.57,-3636.91],
 [843.34,-3659.62],[844.73,-3765.62],[866.35,-3760.79],[910.66,-3720.63],[911.59,-3733.06]
]);
export const replacesKodaijiShell=(x,z)=>z!==undefined&&replaced.get(x)===z;

// From the end of Ichinenzaka, follow Nene-no-michi to Daidokoro-zaka.
// Keep out of the two private footways behind reception. Instead use
// the public south approach, the Chūmon and the moon-viewing walk.
const nene=[[30882780,0,12],179116792,527257260,522959935,522959934,764310709];
const roundHojo=[[-191037929,3],764868785,764868784,[664765011,0,5],
 664765742,747033987,-747033987,-664765742,[-664765011,0,5],
 -764868784,-764868785,[-191037929,0,4],-541086511,[-541086513,1]];
const kaizando=[[-541086513,0,2],541086513,541086511,[191037929,0,2],764872427,765433955];
const otamaya=[542345562,664764021,-765437241,-765437242,765437242,765437241,-664764021,[-542345562,1]];
const teahouses=[766274085,766274084,766274081,766479629,766479628,766479627,
 664761377,766479620,-664761376,766479617,664761375,766479616,664761371,[191037929,4]];
const ryozen=[[179116816,3,10],[-191037930,0,2],191037930,-186985121,-527257279,[1149797469,0,2],
 -527257274,-527257301,-527257300,[-30882780,0,6]];
export const axis=-.116,veranda=76.242;
const c=Math.cos(axis),s=Math.sin(axis);
export const atHojo=(u,v)=>[784.1+c*u+s*v,-3742.7-s*u+c*v];
export const fromHojo=(x,z)=>[(x-784.1)*c-(z+3742.7)*s,(x-784.1)*s+(z+3742.7)*c];
export const hojoView=atHojo(-.721,6.933);
export const kodaijiStop=[819.166,-3736.561];
function route(paths,sections){
 const line=wayLine(paths,sections);
 // The visitor veranda faces the dry garden. Enter only from the
 // public east path and leave the rooms behind the screens private.
 const a=paths.find(t=>t.id==='way/664765011').points[1];
 const i=line.findIndex(([x,z])=>x===a[0]&&z===a[2]);
 line.splice(i+1,0,atHojo(14.744,6.933),atHojo(10.387,6.933),hojoView,
  atHojo(10.387,6.933),atHojo(14.744,6.933));
 return line;
}
export const kodaijiRoute=paths=>route(paths,[...nene,...roundHojo]);
export const kodaijiLoop=paths=>route(paths,[...nene,...roundHojo,...kaizando,...otamaya,...teahouses,...ryozen]);
export const kodaijiGarden=paths=>route(paths,[...kaizando,...otamaya,...teahouses,...roundHojo]);
export const kodaijiExit=paths=>wayLine(paths,[...kaizando,...otamaya,...teahouses,...ryozen]);

// The 10 m DEM smooths both basins into one continuous hillside. Level
// the terrace and lower its bed below the water, with two rows of
// unmodified diagonals at the edge. Keep the original street grid.
export const terrace=75.42,pondY=75.024;
const cache=new WeakMap();
const sat=n=>Math.max(0,Math.min(1,n));
export function kodaijiTerrain(terrain){
 if(cache.has(terrain))return cache.get(terrain);
 const {xmin,zmin,step,cols,heights}=terrain;
 const surface={...terrain,heights:heights.slice()};
 for(let z=-3810;z<=-3690;z+=step){
  for(let x=740;x<=870;x+=step){
   const i=(z-zmin)/step*cols+(x-xmin)/step;
   const w=sat(Math.min((x-740)/30,(870-x)/20,(z+3810)/20,(-3690-z)/20));
   const bed=x>=790&&x<=840&&z>=-3780&&z<=-3730;
   surface.heights[i]=bed?pondY-.857:heights[i]+(terrace-.09-heights[i])*w;
  }
 }
 // Reduce the exaggerated cross slope on the spur to Otama-ya.
 // Follow the longitudinal rise of the ridge across the last flight.
 for(let z=-3770;z<=-3730;z+=step)for(const [x,h] of [[860,78.192],[870,80.491]]){
  surface.heights[(z-zmin)/step*cols+(x-xmin)/step]=h+(z+3750)*.006;
 }
 cache.set(terrain,surface);
 return surface;
}
export function gardenLevel(x,z,ground){
 return x>=780&&x<=850&&z>=-3790&&z<=-3720?terrace:ground(x,z)+.09;
}

// The western basin is not separately tagged as water in OSM. Trace
// a crescent inside the surveyed garden and below Kangetsudai.
export const engetsu=[
 [798.91,-3762.45],[800.37,-3763.85],[801.52,-3767.76],[805.09,-3771.01],
 [809.82,-3771.73],[813.67,-3768.79],[814.92,-3766.12],[814.07,-3761.52],
 [815.96,-3755.81],[816.98,-3747.14],[815.62,-3744.53],[815.13,-3739.82],
 [813.92,-3736.85],[811.42,-3735.69],[806.94,-3736.38],[804.02,-3739.85],
 [802.44,-3744.46],[803.42,-3747.92],[802.19,-3751.14],[799.84,-3754.91],
 [798.36,-3757.02]
];
const plans=new WeakMap();
export function kodaijiPlan(source){
 if(plans.has(source))return plans.get(source);
 const plots=new Map();
 for(const {id,points} of source.kodaiji){
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  const outline=points.slice(0,-1).map(([x,,z])=>{
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,z);bottom=Math.max(bottom,z);
   return [x,z];
  });
  plots.set(+id.slice(4),{x:(left+right)/2,z:(top+bottom)/2,w:right-left,d:bottom-top,points,outline});
 }
 const ponds=[engetsu,plots.get(542345557).outline];
 const lanes=[];
 for(const id of [191037929,541086511,541086513,764868778,664765011,664765742,
  747033986,747033987,764868784,764868785,664761371,764872427,765433955,664761374,766479616,666214511]){
  const points=source.paths.find(t=>t.id==='way/'+id).points;
  for(let i=1;i<points.length;i++){
   const [x,,z]=points[i-1],[u,,v]=points[i];
   lanes.push([[x,z],[u,v]]);
  }
 }
 const plan={plots,ponds,lanes};
 plans.set(source,plan);return plan;
}

function onCourtPath(plan,x,z){
 for(const [a,b] of plan.lanes)if(segmentDistance(x,z,a,b)<1.312)return true;
 return false;
}
export function kodaijiLevel(x,z,ground,source){
 if(x<652||x>931||z< -3810||z> -3585)return;
 if(x>=770&&x<=800&&z>=-3741&&z<=-3729){
  const [u,v]=fromHojo(x,z);
  if(u>=-10.88&&u<=15.682&&v>=5.902&&v<=7.992)return veranda-(veranda-terrace)*sat((u-10.387)/2.999);
 }
 if(x>=780&&x<=850&&z>=-3790&&z<=-3720){
  for(const pond of kodaijiPlan(source).ponds)if(insideRing(x,z,pond))return null;
  if(x>797.05&&x<800.275&&z>=-3750.621&&z<=-3729.399||
   x>791.33&&x<795.39&&z>=-3763.384&&z<=-3755.91||
   x>=817.1&&x<=822.11&&z>=-3756.93&&z<=-3729.336||
   x>797&&x<813.07&&z>=-3731.853&&z<=-3727.623)return terrace;
  // Preserve the district path mask while restoring the terrace over
  // the depressed water samples at the edge of each mapped approach.
  return onCourtPath(kodaijiPlan(source),x,z)?terrace:null;
 }
 if(x>771&&x<871&&z> -3675&&z< -3625){
  if(insideRing(x,z,kodaijiPlan(source).plots.get(186984769).outline))return null;
 }
 if(x>=800.04&&x<=806.09&&z> -3731.603&&z< -3727.056||
    x>=748.26&&x<=766.5&&z>=-3731.637&&z<=-3720.47||
    x>815.13&&x<821.67&&z>=-3734.38&&z< -3727.42||
    x>724.239&&x<731.69&&z> -3717.568&&z< -3713.544)return gardenLevel(x,z,ground);
}

export function kodaijiBounds(block,cover,source,grade){
 const {plots}=kodaijiPlan(source);
 for(const id of [186984801,191037928,522959927,522959932,522959941,522959942,
  527257253,527257255,541086527,541086530,541086532,541086536,541086546,
  541086554,542345560,553267097,653725966,653725967,763917457,801400580]){
  const {x,z,w,d}=plots.get(id);
  block(x,z,w*.759,d*.757);
 }
 for(const [id,h] of [[522959943,3.884],[522959936,3.173],[664765012,2.338],[541086517,2.465],
  [653725971,2.71],[522959940,2.595],[801400582,3.562]]){
  const {x,z,points}=plots.get(id),floor=grade(x,z);
  cover.push({id:'kodaiji-'+id,floor,roofY:floor+h,points});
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
