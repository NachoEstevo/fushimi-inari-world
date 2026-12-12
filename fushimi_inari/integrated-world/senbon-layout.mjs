import {spacedGateStations} from './torii-variation.mjs';
import {fittedPortal} from './senbon-join.mjs';
import {routeSpec} from './route-spec.mjs';

// A gap measured along the centre line can hide a collision at the far end
// of a lintel on a bend. Project the widest possible kasagi onto the bisector,
// reserving the full random yaw, depth and width ranges on both gates.
function separateCaps(a,b,halfSpan){
  const yaw=Math.atan2(Math.sin(a.yaw)+Math.sin(b.yaw),Math.cos(a.yaw)+Math.cos(b.yaw));
  const run=(b.point[0]-a.point[0])*Math.sin(yaw)+(b.point[2]-a.point[2])*Math.cos(yaw);
  const sweep=Math.abs(Math.sin(yaw-a.yaw))+.006;
  return run>.22*1.06+2*halfSpan*sweep+.003;
}

function fittedYaw(path,d){
  // Spread abrupt OSM corners across neighbouring posts. Only their heading
  // changes. The gate centres and both walking routes stay on the source ways.
  const a=path.at((d-1.6)/path.total).point,b=path.at((d+1.6)/path.total).point;
  return Math.atan2(b[0]-a[0],b[2]-a[2]);
}

function placeCaps(path,index,proposed,end,exitYaw,minimum,other){
  const halfSpan=routeSpec.senbon.beamWidth/2*1.02;
  const result=[],poses=[];
  const clears=(pose,d)=>!poses.length||(d-result.at(-1)>=minimum&&separateCaps(poses.at(-1),pose,
    halfSpan*(result.length<=routeSpec.senbon.paths[index].largeCount?1.12:1)));
  for(const distance of proposed){
    const pose=fittedPortal(path,distance,fittedYaw(path,distance),other,index);
    if(clears(pose,distance)){poses.push(pose);result.push(distance);}
  }
  const exit=fittedPortal(path,end,exitYaw,other,index);
  while(!clears(exit,end)){poses.pop();result.pop();}
  result.push(end);poses.push(exit);
  return {stations:result,poses};
}

// Photo-based common exit frontage; OSM's shared node is a routing connection,
// not a place for two gates. The 2.5 m apron setback is inferred, not surveyed.
export function senbonLayout(twins,spacing){
  const headings=twins.map(p=>p.at(.9).yaw);
  const yaw=Math.atan2(headings.reduce((v,a)=>v+Math.sin(a),0),headings.reduce((v,a)=>v+Math.cos(a),0));
  const axis=[Math.sin(yaw),Math.cos(yaw)];
  const projection=p=>p[0]*axis[0]+p[2]*axis[1];
  const frontage=Math.min(...twins.map(p=>projection(p.at(1).point)))-2.5;
  const ends=twins.map(path=>{
    let lo=.7,hi=1;
    for(let i=0;i<40;i++){
      const mid=(lo+hi)/2;
      if(projection(path.at(mid).point)<frontage)lo=mid;else hi=mid;
    }
    return (lo+hi)/2*path.total;
  });
  return twins.map((path,index)=>{
    const other=twins[1-index];
    const otherPoints=Array.from({length:170},(_,i)=>other.at(i/169).point);
    let start=0;
    while(start<path.total*.3){
      const p=path.at(start/path.total).point;
      if(Math.min(...otherPoints.map(q=>Math.hypot(p[0]-q[0],p[2]-q[2])))>2.15)break;
      start+=.25;
    }
    const end=ends[index];
    const neighbor=Array.from({length:181},(_,i)=>other.at(i/180*ends[1-index]/other.total).point);
    const proposed=spacedGateStations(end-start,{...spacing,seed:133742+index*509}).map(d=>d+start);
    const {stations,poses}=placeCaps(path,index,proposed,end,yaw,spacing.minimum,neighbor);
    return {stations,poses,start,end,exitYaw:yaw};
  });
}
