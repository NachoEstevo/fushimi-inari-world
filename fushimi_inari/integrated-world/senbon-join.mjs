// The two centre lines converge to less than the full width of two torii
// near Okusha. Fit the gate to its own half without moving the walk line.
export function fittedPortal(path,d,yaw,other,index){
  const point=path.at(d/path.total).point;
  let gap=Infinity;
  for(let i=1;i<other.length;i++){
    const a=other[i-1],b=other[i],dx=b[0]-a[0],dz=b[2]-a[2];
    if(Math.abs(point[0]-a[0])>4||Math.abs(point[2]-a[2])>4)continue;
    const t=Math.max(0,Math.min(1,((point[0]-a[0])*dx+(point[2]-a[2])*dz)/(dx*dx+dz*dz||1)));
    gap=Math.min(gap,Math.hypot(point[0]-a[0]-dx*t,point[2]-a[2]-dz*t));
  }
  const inner=index===0?1:-1;
  const shift=Math.max(0,Math.min(.25,(2.22-gap)*.5));
  const center=[point[0]-inner*shift*Math.cos(yaw),point[1],point[2]+inner*shift*Math.sin(yaw)];
  return {point:center,yaw,inner,shift,reach:gap*.5+shift-.044};
}

// Compress just the inner overhang, beyond the post. The outer end, mortises,
// clear span and inscription meshes stay where the artist placed them. TSL
// applies these local-root offsets after the instance transform.
export function headerTrim(portal,yaw,sx,halfWidth){
  const reach=Math.max(.995,Math.min(halfWidth,portal.reach/sx));
  const k=portal.inner*sx*(reach-halfWidth)/(halfWidth-.98);
  return [k*Math.cos(yaw),-k*Math.sin(yaw),portal.inner];
}
