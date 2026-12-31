import {chioninLevel,chioninTerrain,chioninSteps} from './kyoto-chionin-access.mjs';
import {kodaijiLevel,kodaijiTerrain} from './kyoto-kodaiji-access.mjs';
import {shirakawaEastLevel,shirakawaEastGrade} from './kyoto-shirakawa-east-access.mjs';
import {shijoFloor} from './kyoto-gion-access.mjs';
import {maruyamaLevel,maruyamaTerrain} from './kyoto-maruyama-access.mjs';
import {yasakaLevel} from './kyoto-yasaka-access.mjs';
import {seiryuenLevel} from './kyoto-seiryuen-access.mjs';
import {heightAt} from '../geography/geo-core.mjs';
import {kiyomizuLevel,kiyomizuTerrain} from './kyoto-kiyomizu-access.mjs';

// The 10 m GSI sample smears both flights into the houses below. Retain
// the street elevations on the landings, using the mapped step_count
// (46 and 17) to divide the fall between the two ends of each flight.
const cache=new WeakMap();
export const stepWays=new Set(['way/179116810','way/1569088146','way/30882783','way/30913263',...chioninSteps]);
const clamp=t=>Math.max(0,Math.min(1,t));
export function stoneLanes(source){
 if(cache.has(source))return cache.get(source);
 const terrain=kodaijiTerrain(maruyamaTerrain(kiyomizuTerrain(chioninTerrain(source.terrain))));
 const {xmin,zmin,step,cols}=terrain;
 const shaped={...terrain,heights:terrain.heights.slice()};
 const ground=(x,z)=>heightAt(terrain,x,z);
 const tracks=[];
 function way(id){
  const pts=source.paths.find(w=>w.id==='way/'+Math.abs(id)).points.map(([x,,z])=>[x,z]);
  return id<0?pts.reverse():pts;
 }
 function flight(points,steps,rise){
  const [x0,z0]=points[0],y0=heightAt(terrain,x0,z0);
  let y=y0;
  const legs=[];
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i];
   const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
   const n=steps[i-1]??0;
   const end=n?y-n*rise:heightAt(terrain,u,v);
   legs.push({x,z,u,v,y,end,length,dx,dz,n});
   y=end;
  }
  const last=points.at(-1);
  const lo=Math.min(x0,last[0])-4,hi=Math.max(x0,last[0])+4;
  const top=last[1]-4,bottom=z0+4;
  function project(x,z){
   let best,dist=Infinity;
   for(const leg of legs){
    const {x:a,z:b,dx,dz,length,y,end}=leg;
    const f=clamp(((x-a)*dx+(z-b)*dz)/length);
    const d=(x-a-f*dx*length)**2+(z-b-f*dz*length)**2;
    if(d<dist){dist=d;best=y+f*(end-y);}
   }
   return [dist,best];
  }
  tracks.push({legs,lo,hi,top,bottom,project});
  // Cut only under the insert. Its stone parapets and the dark side
  // cheeks meet this lower bed even at the sharpest bend.
  for(let z=Math.ceil((top-10)/step)*step;z<=bottom+10;z+=step){
   for(let x=Math.ceil((lo-10)/step)*step;x<=hi+10;x+=step){
    const [d,h]=project(x,z);
    if(d>180)continue;
    const index=(z-zmin)/step*cols+(x-xmin)/step;
    shaped.heights[index]=Math.min(shaped.heights[index],h-.87);
   }
  }
 }
 flight([...way(179116810),...way(1569088146).slice(1)],[25,21],.129);
 flight([...way(-30882783),...way(-30913263).slice(1)],[8,4,3,2],.136);
 function level(x,z){
  if(z< -4363&&x<720)return shirakawaEastLevel(x,z,ground,source);
  for(const track of tracks){
   if(x<track.lo||x>track.hi||z<track.top||z>track.bottom)continue;
   const [d,y]=track.project(x,z);
   if(d<=4.1){
    // Ease out across the level paving where the centre line changes
    // direction. At the exact endpoints the adjoining road owns the floor.
    const first=track.legs[0],last=track.legs.at(-1);
    const w=clamp(Math.min((x-first.x)*first.dx+(z-first.z)*first.dz,
     (last.u-x)*last.dx+(last.v-z)*last.dz)/2);
    const h=ground(x,z);
    return h+(y-h)*w+.09;
   }
  }
  if(x<391&&z< -4058)return shijoFloor(x,z,ground);
  if(x>=730&&z<=-4090){
   const y=chioninLevel(x,z,ground,source);
   if(y!==undefined)return y;
  }
  if(x>=652&&z>=-3810&&z<=-3585)return kodaijiLevel(x,z,ground,source);
  if(x>=593.35&&x<890&&z> -4150&&z< -3980)return maruyamaLevel(x,z,ground,source);
  if(x>415&&x<650&&z< -3900)return yasakaLevel(x,z,ground,source);
  if(x>=765&&x<=821&&z<=-3319&&z>=-3363)return seiryuenLevel(x,z,ground);
  return kiyomizuLevel(x,z,ground,source);
 }
 const result={terrain,tracks,level,ground,grade:shirakawaEastGrade(source,(x,z)=>heightAt(shaped,x,z))};
 cache.set(source,result);
 return result;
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
