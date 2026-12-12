// Keep a light bound to its lamp when the distance ranking changes. For a
// genuinely new lamp, dim the old one first, then change position at zero.
// No allocation per frame. A teleport or time preset starts at the correct
// positions immediately. A walking camera sees a 2 x 180 ms changeover.
export function createRouteLightPool(lights,emitters,gains){
  const active=new Int32Array(3).fill(-1),pending=new Int32Array(3).fill(-1);
  const used=new Uint8Array(3),target=new Float64Array(3);
  let lastX=Infinity,lastY=Infinity,lastZ=Infinity;
  function reset(){
    lastX=Infinity;
    for(const light of lights)light.intensity=0;
    active.fill(-1);pending.fill(-1);target.fill(0);
  }
  function place(slot,index){
    active[slot]=index;
    if(index>=0)lights[slot].position.fromArray(emitters[index]);
  }
  function assign(position,nearest,distances,power){
    const snap=(position.x-lastX)**2+(position.y-lastY)**2+(position.z-lastZ)**2>64;
    lastX=position.x;lastY=position.y;lastZ=position.z;
    used.fill(0);
    for(let i=0;i<3;i++){
      let slot=snap?i:active.indexOf(nearest[i]);
      if(slot<0||used[slot]||nearest[i]<0){
        for(slot=0;slot<3;slot++)if(!used[slot]&&(snap||active[slot]<0||!nearest.includes(active[slot])))break;
      }
      used[slot]=1;
      const index=nearest[i];
      pending[slot]=index;
      target[slot]=index<0?0:power*gains[index]*Math.max(0,Math.min(1,(625-distances[i])/225));
      if(snap){
        place(slot,index);lights[slot].intensity=target[slot];
      }
    }
  }
  function fade(dt,power){
    for(let i=0;i<3;i++){
      const light=lights[i],index=active[i];
      if(index!==pending[i]){
        light.intensity=Math.max(0,light.intensity-dt*power*(gains[index]??1)/.18);
        if(light.intensity===0)place(i,pending[i]);
      }else if(light.intensity!==target[i]){
        const step=dt*power*(gains[index]??1)/.18;
        light.intensity+=Math.max(-step,Math.min(step,target[i]-light.intensity));
      }
    }
  }
  return {reset,assign,fade};
}
