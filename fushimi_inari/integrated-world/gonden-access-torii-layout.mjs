// The gate itself is not individually mapped. Its station is inferred from
// StreetView MvihcVb0f466FBJebqyECg (west view) at the mapped stair's lower end.
export function gondenAccessToriiLayout(features){
 const path=features.paths.find(p=>p.id==='way/105449693');if(!path||path.points.length<2)return null;
 const a=path.points[0],b=path.points[1],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);if(!length)return null;
 return {center:[a[0],a[2]],yaw:Math.atan2(dx,dz),pillarSpan:5.6,height:7.16,sourcePath:path.id,placementStatus:'Photo-inferred gate at mapped lower stair endpoint; not an individually mapped torii',dimensionsStatus:'Estimated from StreetView and iqK2tg-TxbY at 05:10, not surveyed'};
}

// Cross-sections of the stone lane and of the narrow gravel strips between
// its kerbs and the offerings. Positive distance runs back towards the west.
export function gondenThreshold(network){
  const step=network.segments.find(s=>s.id==='way/105449693'&&s.stair&&s.riserAt==='a');
  if(!step)return null;
  const [x,,z]=step.a,dx=step.b[0]-x,dz=step.b[2]-z,length=Math.hypot(dx,dz);
  const level=step.ya-step.rise;
  if(!length||!Number.isFinite(level))return null;
  const approach=network.segments.find(s=>s.id==='way/1213198209'&&s.b[0]===x&&s.b[2]===z);
  if(!approach)return null;
  const stone=[[-.14,step.width/2],[3.3,step.width/2],[6.50,approach.width/2]];
  const gate=[[0,3.07],[2.2,3.07]];
  const north=[...gate,[2.47,4.48],[8.94,4.48],[9.62,.8]];
  const south=[...gate,[2.47,4.96],[6.61,4.96],[7.18,.8]];
  return {x,z,ux:dx/length,uz:dz/length,level,stone,north,south};
}

const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function span(rows,d){
  for(let i=1;i<rows.length;i++){
    const [end,v]=rows[i];
    if(d>end)continue;
    const [start,u]=rows[i-1];
    return u+(v-u)*(d-start)/(end-start);
  }
  return 0;
}

// The terrain alone would bury one guardian and leave the other in midair.
// Keep the crossing streets and both neighbouring shrine bases outside this
// local terrace. The new shoulders meet the existing stair and lane levels.
export function gondenGateGrade(network){
  const previous=network.terrainHeight,height=network.height,apron=gondenThreshold(network);
  if(!apron)return previous;
  const {x,z,ux,uz,level,stone,north,south}=apron;
  network.height=(px,pz)=>{
    if(px>x+.1||px<x-10||Math.abs(pz-z)>5.1)return height(px,pz);
    const d=(x-px)*ux+(z-pz)*uz,side=(pz-z)*ux-(px-x)*uz,r=Math.abs(side);
    if(d<=0.000001||d>north.at(-1)[0]||r>span(side<0?north:south,d))return height(px,pz);
    // Preserve the existing lane. Suppress only the circular projection of
    // the first riser downhill, before there is an actual step to stand on.
    if(network.sample(px,pz)?.segment.id==='way/1213198209')return height(px,pz);
    return r<=span(stone,d)?level:level-.028;
  };
  return (px,pz)=>{
    const prior=previous(px,pz);
    if(px>x+3||px<x-12||Math.abs(pz-z)>8)return prior;
    const d=(x-px)*ux+(z-pz)*uz,side=(pz-z)*ux-(px-x)*uz;
    const edge=Math.max((d-(side<0?9.15:6.55))/2.64,(-d-.68)/2.27,(-side-5.78)/1.49,(side-5.13)/.84);
    if(edge>=1)return prior;
    const margin=ease((Math.abs(side)-.95)/.56);
    const shoulder=1-ease((.48-d)/.6)*(1-ease((Math.abs(side)-2.48)/.28));
    return prior+(level-.045-prior)*(1-ease(edge))*margin*shoulder;
  };
}
