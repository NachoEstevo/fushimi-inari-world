import {rigidPoint} from './spatial.mjs';
import {TAMAGAKI_RUNS} from './sanctuary-context-r95.mjs?v=95-release';

// The old merged hall collider stops at the podium. A walker approaching
// from either side could pass straight through a picket or end up behind
// it on a checkpoint. The protected interior here is a solid, not a cage.
export function registerHondenPerimeter(anchor,colliders){
  const left=TAMAGAKI_RUNS[0],right=TAMAGAKI_RUNS[1];
  const [x,y,z]=rigidPoint([0,3.2,left[1]],anchor.source,anchor.target,anchor.yaw);
  const w=(right[0]-left[0]+left[2])/2,d=(left[3]+TAMAGAKI_RUNS[2][3])/2;
  colliders.push({type:'box',args:[x,z,w,d,anchor.yaw,y,y+1.65,'honden_tamagaki']});
}
