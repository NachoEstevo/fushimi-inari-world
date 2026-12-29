import {fitOkushaReturn,okushaReturnWay} from './okusha-return.mjs';
import {pathWidth,isRestricted} from '../geography/geo-core.mjs';
import {hommachiJunction,cornerSegment,cornerGrade,driveGrade,tieHommachiDrives} from './hommachi-junction.mjs';
import {pathSampler} from './spatial.mjs';
import {stairProfile,inferredTreads,mappedTreads,sampledStairAlignment} from './stair-profile.mjs?v=13';
import {senbonEntranceGrades} from './senbon-entrance-grade.mjs';

// Reviewed shrine approach, twin tunnels and Okusha court only. Street owners
// rely on their historical sampling for mouth seals, finish and collision data.
const sourceCornerPaths=new Set([okushaReturnWay,'way/105449724','way/260121354','way/260121328','way/377968455','way/301527759','way/301527762']);

export function makePathSurfaces(features,ground){
  const entranceGrade=senbonEntranceGrades(features.paths,ground);
  const corner=hommachiJunction(features.paths,ground);
  const junctions=new Map(),pathNodes=new Map();
  for(const path of features.paths){
    pathNodes.set(path.id,new Set(path.nodeIds??[]));
    (path.nodeIds??[]).forEach((id,i)=>{
      if(!junctions.has(id))junctions.set(id,{point:path.points[i],paths:new Set()});
      junctions.get(id).paths.add(path.id);
    });
  }
  const segments=[],cells=new Map(),size=16,stats={paths:0,stairWays:0,treads:0,sourceStepCounts:0,unresolvedStairProfiles:[],profileReview:[],correctedStairProfiles:[]};
  for(const path of features.paths){
    if(path.tags.tunnel==='yes'||path.tags.bridge==='yes')continue;
    const sampler=pathSampler(path.points),length=sampler.total;
    if(length<.01)continue;
    const stair=path.tags.highway==='steps',width=pathWidth(path.tags);
    // The photographed Azumamaro approaches have a low paving edge. Terrain
    // rendering subtracts another .06 m, so .02 m paving + .01 m curb exposes
    // .09 m total. Keep the mountain roadbeds and every stair unchanged.
    const lowApproach=!stair&&['way/105449706','way/952687108'].includes(path.id);
    const sourceCount=Number(path.tags.step_count);
    const h0=ground(...[path.points[0][0],path.points[0][2]]),last=path.points.at(-1),h1=ground(last[0],last[2]);
    const profile=stair?stairProfile(length,h0,h1,sourceCount):null;
    const mapped=stair&&profile.mapped!==null&&!profile.conflict?mappedTreads(path.points,ground,profile.mapped):null;
    if(stair&&profile.mapped!==null&&!mapped){
      profile.conflict=true;profile.unresolved=true;profile.status='inferred-count-source-dem-conflict';
    }
    const resolved=stair?(mapped??inferredTreads(sampledStairAlignment(path.points),ground)):null;
    // Split each mapped edge independently. Sampling the whole way uniformly
    // can jump across a source corner and replace it with an invented diagonal.
    // Preserve every mapped node; this changes tessellation, not alignment.
    const mappedSegments=[];
    if(!stair&&sourceCornerPaths.has(path.id)){
      let distance=0;
      for(let edge=1;edge<path.points.length;edge++){
        const a=path.points[edge-1],b=path.points[edge],run=Math.hypot(b[0]-a[0],b[2]-a[2]);
        if(run<.000001)continue;
        const divisions=Math.ceil(run/1.5),at=t=>a.map((v,j)=>v+(b[j]-v)*t);
        for(let part=0;part<divisions;part++)mappedSegments.push({a:at(part/divisions),b:at((part+1)/divisions),distance:distance+run*part/divisions});
        distance+=run;
      }
    }
    const court=path.id===okushaReturnWay&&fitOkushaReturn(mappedSegments,ground);
    if(court)stats.okushaReturn=court;
    const count=resolved?.length??(stair?profile.count:mappedSegments.length||Math.ceil(length/1.5));
    if(stair){
      const maxRise=Math.max(...resolved.map(t=>t.rise)),minimumRun=Math.min(...resolved.map(t=>Math.hypot(t.b[0]-t.a[0],t.b[2]-t.a[2])));
      const reasons=[];
      if(Math.abs(h1-h0)<.1)reasons.push('ground profile cannot resolve endpoint rise');
      if(profile.conflict)reasons.push('mapped count incompatible with intermediate DEM profile');
      if(maxRise>.24)reasons.push('insufficient horizontal run for safe inferred risers');
      if(minimumRun<.18)reasons.push('tread shorter than 18 cm');
      if(reasons.length){
        profile.unresolved=true;
        stats.profileReview.push({id:path.id,source:`https://www.openstreetmap.org/${path.id}`,reasons,length,startHeight:h0,endHeight:h1,mappedCount:profile.mapped,renderedCount:count,maxRise,minimumRun,center:sampler.at(.5).point});
      }
    }
    if(stair){stats.stairWays++;stats.treads+=count;if(sourceCount>0)stats.sourceStepCounts++;}
    if(profile?.unresolved)stats.unresolvedStairProfiles.push(path.id);
    if(profile?.conflict)stats.correctedStairProfiles.push({id:path.id,sourceCount:profile.mapped,renderedCount:count,rise:profile.rise,status:profile.status});
    stats.paths++;
    const kind=isRestricted(path.tags)?'restricted':['dirt','ground','earth','unpaved','gravel'].includes(path.tags.surface)?'earth':['footway','steps','pedestrian','path'].includes(path.tags.highway)?'stone':'street';
    for(let i=0;i<count;i++){
      const tread=resolved?.[i]??mappedSegments[i],a=tread?.a??sampler.at(i/count).point,b=tread?.b??sampler.at((i+1)/count).point;
      const surfaceOffset=lowApproach ? .02 : .14;
      let ya=ground(a[0],a[2])+surfaceOffset,yb=ground(b[0],b[2])+surfaceOffset;
      const along=tread?.distance??i*length/count,run=Math.hypot(b[0]-a[0],b[2]-a[2]);
      ya+=entranceGrade(path.id,along);yb+=entranceGrade(path.id,along+run);
      if(stair){
        // A single tread has one level. Endpoint levels remain tied to the DEM;
        // intermediate step geometry is inferred, never labelled measured.
        const level=h1>=h0?(i+1)/count:i/count;
        ya=yb=(tread?.level??h0+(h1-h0)*level)+.14;
      }
      const rise=stair?(tread?.rise??Math.abs(h1-h0)/count):0;
      const segment={a,b,ya,yb,width,kind,stair,rise,lowApproach,curbLip:lowApproach ? .01 : .025,
        riserAt:tread?.riserAt??(stair?(h1>=h0?'a':'b'):null),
        id:path.id,profileStatus:profile?.status,distance:tread?.distance??i*length/count,handrail:stair&&path.tags.handrail==='yes'};
      if(court&&tread?.level!=null){
        segment.ya=segment.yb=tread.level+surfaceOffset;
        if(tread.rise>0){
          segment.rise=tread.rise;segment.stair=true;segment.profileStatus='inferred';
          if(!segments.at(-1)?.stair)segment.startCap=true;
        }
      }
      if(corner!=null&&cornerSegment(segment)){
        segment.hommachiLevel=corner;
        // The two little pedestrian connectors run across active asphalt.
        if(kind==='stone'&&path.id!=='way/1057050895')segment.flushApron=true;
      }
      segments.push(segment);
      const pad=width/2+.3;
      for(let x=Math.floor((Math.min(a[0],b[0])-pad)/size);x<=Math.floor((Math.max(a[0],b[0])+pad)/size);x++)
        for(let z=Math.floor((Math.min(a[2],b[2])-pad)/size);z<=Math.floor((Math.max(a[2],b[2])+pad)/size);z++){
          const key=`${x},${z}`;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(segment);
        }
    }
  }
  tieHommachiDrives(segments);
  function sample(x,z){
    let best=null;
    for(const s of cells.get(`${Math.floor(x/size)},${Math.floor(z/size)}`)??[]){
      // Many segments share each 16 m cell. Leave a centimetre of
      // tolerance around the exact test, including its rounded ends.
      const radius=s.width/2+.08,reach=radius+.01;
      if(x<Math.min(s.a[0],s.b[0])-reach||x>Math.max(s.a[0],s.b[0])+reach||
        z<Math.min(s.a[2],s.b[2])-reach||z>Math.max(s.a[2],s.b[2])+reach)continue;
      const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[2])*dz)/(dx*dx+dz*dz)));
      const d=Math.hypot(x-s.a[0]-dx*t,z-s.a[2]-dz*t);
      // A broad flight ends at its last riser, without a rounded end
      // extending the public walk through the adjoining buildings.
      if(s.squareEnds&&(t===0||t===1)&&Math.abs((x-s.a[0]-dx*t)*dx+(z-s.a[2]-dz*t)*dz)>1e-6)continue;
      if(d<=radius&&(!best||d<best.distance))best={height:s.ya+(s.yb-s.ya)*t,distance:d,segment:s};
    }
    const level=best?.segment.hommachiLevel;
    if(level!=null)best.height=cornerGrade(x,z,best.height,level);
    const bank=best?.segment.hommachiBank;
    if(bank)best.height=driveGrade(x,z,best.height,bank);
    return best;
  }
  function edgeCovered(x,z,y,pathId){
    for(const s of cells.get(`${Math.floor(x/size)},${Math.floor(z/size)}`)??[]){
      if(s.id===pathId)continue;
      // Only a path that already meets this point at the right elevation
      // can remove a curb. Check its shared OSM nodes last.
      const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[2])*dz)/(dx*dx+dz*dz)));
      if(!(Math.abs(y-s.ya-(s.yb-s.ya)*t)<.25))continue;
      if(!(Math.hypot(x-s.a[0]-t*dx,z-s.a[2]-t*dz)<s.width/2+.12))continue;
      for(const id of pathNodes.get(s.id)??[]){
        const j=junctions.get(id);
        if(j.paths.has(pathId)&&Math.hypot(x-j.point[0],z-j.point[2])<s.width+3)return true;
      }
    }
    return false;
  }
  return {segments,stats,sample,edgeCovered,height:(x,z)=>sample(x,z)?.height??ground(x,z),
    terrainHeight(x,z){
      const road=sample(x,z),base=ground(x,z);
      // Cut a shallow roadbed so a coarse cross-slope cannot cover the treads.
      return road?Math.min(base,road.height-(road.segment.lowApproach ? .02 : .22)):base;
    }};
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
