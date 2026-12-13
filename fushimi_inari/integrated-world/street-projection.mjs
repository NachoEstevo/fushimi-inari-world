export function projectedHeight(segments,x,z){
 let closest=Infinity,y;
 for(const s of segments){
  const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],u=x-s.a[0],v=z-s.a[2];
  const t=Math.max(0,Math.min(1,(u*dx+v*dz)/(dx*dx+dz*dz)));
  const distance=Math.hypot(u-dx*t,v-dz*t);
  if(distance<closest){closest=distance;y=s.ya+(s.yb-s.ya)*t;}
 }
 return y;
}
