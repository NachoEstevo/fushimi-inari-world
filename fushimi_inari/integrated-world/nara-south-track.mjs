import {rolledRail,sleeper,railBed,railChunks,flushRailChunks} from './nara-track.mjs';
import {suspendNaraWires,southWires} from './nara-wires.mjs';
import {stationVerges} from './nara-station-verges.mjs';
import {buildJizoCrossing} from './nara-south-crossing.mjs';

// Graded continuation from the station datum to the skew public crossing.
// The last stretch reads as silhouette beyond the neighbouring buildings.
const {finish}=southWires;
function distantRail(p,a,b,center){
 const lo=center-.035,hi=center+.035;
 p.quad(a(lo),b(lo),b(hi),a(hi),'#b1a79d');
 p.quad(a(hi),b(hi),b(hi,-.108),a(hi,-.108),'#775241');
 p.quad(a(lo,-.108),b(lo,-.108),b(lo),a(lo),'#674637');
}

export function buildNaraSouth(group,spec,maps,colliders){
 const {tracks,ground,section,gauge}=spec;
 const {get,buckets}=railChunks(group,[],'Inari · platform and south line');
 const stats={triangles:0,batches:0,sleepers:0};
 railBed(spec,spec.bed,ground,get,[
  tracks.map(t=>[0,t.cross-4.83]),tracks.map(t=>[t.cross+4.83,finish])
 ]);
 for(const track of tracks){
  for(let v=0;v<finish;){
   const d=Math.abs(v-track.cross);
   const next=Math.min(finish,v+(d<10?.48:v<151?2.1:3.1));
   const a=section(track,v),b=section(track,next);
   const p=get(a(0)[2]).metal;
   for(const side of [-1,1]){
    const rail=v<153?rolledRail:distantRail;
    rail(p,a,b,side*gauge/2);
   }
   v=next;
  }
  for(let v=.45;v<finish;v+=.675){
   if(Math.abs(v-track.cross)<5.78)continue;
   const a=section(track,v),p=get(a(0)[2]).metal;
   if(v<151)sleeper(p,a,Math.atan2(...track.at(v).direction),gauge,stats.sleepers);
   else{
    const b=section(track,v+.215);
    p.quad(a(-1.12,-.105),b(-1.12,-.105),b(1.12,-.105),a(1.12,-.105),'#584c3d');
   }
   stats.sleepers++;
  }
 }
 suspendNaraWires(spec,ground,z=>get(z).metal,southWires);
 stationVerges(get,spec,colliders);
 flushRailChunks(buckets,maps,stats);
 const crossing=buildJizoCrossing(group,spec,colliders);
 stats.batches+=crossing.batches;stats.triangles+=crossing.triangles;
 return stats;
}
