import {inferredTreads} from './stair-profile.mjs?v=13';

// OSM records a footpath, not a stair count. The level Okusha terrace
// ends abruptly against the hillside. Keep both original endpoints and
// the actual survey bend. Only on the steep added transition, use the
// same inferred treads as the mountain paths and a small turning landing.
export const okushaReturnWay='way/301527758';

export function fitOkushaReturn(segments,ground){
  if(segments.length!==12)return;
  const {a:start,b:bend,distance}=segments[7],end=segments.at(-1).b;
  if(Math.hypot(bend[0]-273.955,bend[2]-84.781,end[0]-278.38,end[2]-88.332)>.005)return;
  const [lo,mid,hi]=[start,bend,end].map(p=>ground(p[0],p[2]));
  if(!(mid-lo>.28&&mid-lo<.58&&hi-mid>1.62&&hi-mid<3.13))return;
  const margin=.437;
  const run=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
  const toward=p=>bend.map((v,i)=>v+(p[i]-v)*margin/run(p,bend));
  const entry=toward(start),exit=toward(end);
  const lower=inferredTreads([start,entry],(x,z)=>x===start[0]&&z===start[2]?lo:mid);
  const upper=inferredTreads([exit,end],(x,z)=>x===end[0]&&z===end[2]?hi:mid);
  const corner=distance+run(start,bend);
  // Keep the source-point elevations as data, separate from walking
  // levels on the locally graded terrace.
  const at=(a,b,d)=>(t,i,flight)=>{
    t.a[1]=a[1]+(b[1]-a[1])*i/flight.length;
    t.b[1]=a[1]+(b[1]-a[1])*(i+1)/flight.length;
    t.distance+=d;
    return t;
  };
  segments.splice(7,5,...lower.map(at(start,entry,distance)),{a:entry,b:bend,distance:corner-margin,level:mid},
    {a:bend,b:exit,distance:corner,level:mid},...upper.map(at(exit,end,corner+margin)));
  return {estimated:true,steps:lower.length+upper.length,landing:margin*2};
}
