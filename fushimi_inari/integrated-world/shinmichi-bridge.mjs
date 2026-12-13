import {contactSurface} from './street-finish.mjs';

// Inari-shinmichi at 03:30–03:45 in the March 2026 walk, looking east.
// Both paths are on the grade of the road. The warm aggregates along the
// rails follow the mapped edges and the south pavement is much wider.
// https://www.youtube.com/watch?v=pzqrZKD0eR8&t=210s
export const northStrip=-2.01;

export function bridgeFurniture({length,local,height},box,beam,yaw,grade){
 const count=Math.ceil(length/2.35);
 for(const v of [-3,6.25]){
  const inside=-Math.sign(v);
  const [x,z]=local(length/2,v+inside*.036);
  box(x,height(x,z)+.041,z,length,.081,.24,'concrete',yaw,grade);
  for(let i=1;i<count;i++){
   const [x,z]=local(length*i/count,v),y=height(x,z);
   box(x,y+.096,z,.26,.038,.22,'vermilion',yaw,grade);
  }
 }
 for(let u=2;u<length;u+=3.4){
  const [x,z]=local(u,3.2),y=height(x,z);
  beam([x,y+.002,z],[x,y+.024,z],.126,'dark',8);
  beam([x,y+.025,z],[x,y+.072,z],.079,'metal',6,true);
  beam([x,y+.41,z],[x,y+.469,z],.047,'white',6,true);
 }
 for(const u of [.48,length-.45]){
  const [x,z]=local(u,.17),y=height(x,z);
  for(const a of [-1,1]){
   const [X,Z]=local(u+a*.026,.17);
   box(X,y+.004+a*.026*grade,Z,.028,.006,5.80,'metal',yaw);
  }
  box(x,y+.003,z,.027,.005,5.80,'dark',yaw);
 }
}

// The canal wall and the bridge share a mineral material. Tint only the
// upward faces on these two footways. The bank under the bridge stays put.
export function finishBridgeDeck(mesh,start,bridge,field){
 const {geometry,material}=mesh;
 const {position:p,color,normal}=geometry.attributes;
 for(let i=0;i<start;i++){
  const x=p.getX(i),z=p.getZ(i);
  if(normal.getY(i)<.9||Math.abs(bridge.height(x,z)-p.getY(i))>.01)continue;
  const [u,v]=bridge.relative(x,z);
  if(u< -2.2||u>bridge.length+4.1||v< -3.01||v>6.3)continue;
  if(v>2.2||v< -1.93)color.setXYZ(i,.97,.658,.529);
 }
 contactSurface(geometry,material,field);
}
