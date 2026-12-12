// Metres along the OSM edge from a to b. Depth > 0 goes toward (dz, -dx).
// Colours are linear bytes multiplied by the shared mineral surface.
// Panels and sills occupy only the street side of the original geometry.
export function backgroundFace(a,b,y,append){
 const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz),ux=dx/w,uz=dz/w;
 function quad(p,q,r,s,color,top=color){
  const points=[p,q,r,s];
  for(const i of [0,2,1,0,3,2]){
   const [u,v,d]=points[i];
   append('mineral',[a[0]+u*ux+d*uz,y+v,a[2]+u*uz-d*ux],[u/3,(v+d)/3],i<2?color:top);
  }
 }
 function panel(x,bottom,z,width,h,color,top=color){
  const l=x-width/2,r=x+width/2,t=bottom+h;
  quad([l,bottom,z],[r,bottom,z],[r,t,z],[l,t,z],color,top);
 }
 function band(x,bottom,z,width,h,color){
  const l=x-width/2,r=x+width/2;
  panel(x,bottom,z,width,h,color);
  quad([l,bottom,0],[r,bottom,0],[r,bottom,z],[l,bottom,z],[47,42,39],[105,98,87]);
 }
 return {w,quad,panel,band};
}
