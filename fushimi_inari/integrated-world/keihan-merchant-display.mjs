import * as THREE from 'three';
import {printBounds} from './keihan-merchant-print.mjs';
import {panelPrint} from './keihan-sign-layout.mjs';

// Metres, origin on the registered street edge. X is the pedestrian's right
// facing the shop, +Z toward the street. Only project signs above head height.
// These pieces enter the owner's existing opaque, static cloth/print batch.
export function merchantDisplay([cx,cz],[nx,nz],floor,bounds=printBounds){
 const position=[],uv=[],color=[],pigments=new Map();
 const vertex=([x,y,z],u,v,c,light)=>{
  position.push(cx+nz*x+nx*z,floor+y,cz-nx*x+nz*z);
  uv.push(u,v);color.push(c.r*light,c.g*light,c.b*light);
 };
 function quad(a,b,c,d,tint,id='paper',low=.92,high=1,topTint=tint,left=0,right=1){
  if(!pigments.has(tint))pigments.set(tint,new THREE.Color(tint));
  if(!pigments.has(topTint))pigments.set(topTint,new THREE.Color(topTint));
  if(bounds===printBounds&&left===0&&right===1)id=panelPrint(id,a,b,d);
  const ink=pigments.get(tint),top=pigments.get(topTint),[x,v,y,t]=bounds(id??'paper');
  const u=x+(y-x)*left,s=x+(y-x)*right;
  vertex(a,u,v,ink,low);vertex(b,s,v,ink,low);vertex(c,s,t,top,high);
  vertex(c,s,t,top,high);vertex(d,u,t,top,high);vertex(a,u,v,ink,low);
 }
 function triangle(a,b,c,tint){
  if(!pigments.has(tint))pigments.set(tint,new THREE.Color(tint));
  const ink=pigments.get(tint),[u,v,s,t]=bounds('paper');
  vertex(a,u,v,ink,.68);vertex(b,s,v,ink,.89);vertex(c,(u+s)/2,t,ink,1);
 }
 function panel(x,y,z,w,h,id,tint='#ffffff',tilt=0){
  const a=x-w/2,b=x+w/2,u=y-h/2,v=y+h/2;
  quad([a,u,z+tilt],[b,u,z+tilt],[b,v,z-tilt],[a,v,z-tilt],tint,id);
 }
 // Open-backed display joinery. Omit faces buried in the wall/stock. A
 // cabinet is viewed from above, a transom from below, a mullion edge-on.
 function block(x,y,z,w,h,d,tint,id,ends='both'){
  const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,k=z-d/2;
  quad([l,b,f],[r,b,f],[r,t,f],[l,t,f],tint,id,b<.02?.43:.78);
  if(ends!=='rail'){
   quad([l,b,k],[l,b,f],[l,t,f],[l,t,k],tint,'paper',.48,.75);
   quad([r,b,f],[r,b,k],[r,t,k],[r,t,f],tint,'paper',.48,.75);
  }
  if(ends!=='post'){
   if(y<1.7)quad([l,t,f],[r,t,f],[r,t,k],[l,t,k],tint,'paper',1,.74);
   else quad([l,b,k],[r,b,k],[r,b,f],[l,b,f],tint,'paper',.32,.62);
  }
 }
 // Two fasteners hold a projecting sign. Both printed sides face out and
 // keep the same text direction. Nothing depends on camera or frame time.
 function blade(x,y,id,h=1.36,w=.42){
  for(const dy of [-.35,.35])block(x,y+dy*h,.19,.06,.045,.38,'#372b24');
  const a=.31,b=a+w,k=y-h/2,t=y+h/2;
  block(x,y,(a+b)/2,.12,h+.07,w+.06,'#342924');
  for(const s of [-1,1]){
   const l=x+s*.063,j=s<0?a:b,m=s<0?b:a;
   quad([l,k,j],[l,k,m],[l,t,m],[l,t,j],'#ffffff',id);
  }
 }
 function noren(x,y,z,w,h,n,tint,id){
  const step=w/n;
  for(let j=0;j<n;j++){
   const a=x-w/2+step*j+.012,b=a+step-.024,c=y-h-.015*Math.sin(j*2);
   const v=z+.013*Math.cos(j*4);
   quad([a,c,v],[b,c+.012,v+.01],[b,y,z],[a,y,z],tint,id??'linen',1,.72);
   quad([a,c,v],[a+.01,c+.001,v+.014],[a+.01,y,z+.014],[a,y,z],tint,'paper',.52,.38);
  }
 }
 function lantern(x,y,z,tint='#e75031',r=.125,hook=2.45){
  const point=(a,b,s)=>[x+Math.sin(a)*s*r,y+b*r,z+Math.cos(a)*s*r];
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,b=a+Math.PI/4;
   // Place the two print seams at the sides of the cylinder so the
   // inscription faces the path on one side and the counter on the other.
   const u=(i+2)%4;
   quad(point(a,-.72,1),point(b,-.72,1),point(b,.72,1),point(a,.72,1),tint,'lantern',1,1.28,tint,u/4,(u+1)/4);
   for(const s of [-1,1]){
    const c=s>0?a:b,d=s>0?b:a;
    quad(point(c,.72*s,1),point(d,.72*s,1),point(d,1.13*s,.62),point(c,1.13*s,.62),tint,'paper',.98,.42);
   }
  }
  for(const s of [-1,1])block(x,y+r*1.17*s,z,r*1.18,.04,r*1.18,'#241f19');
  if(hook>y+r)block(x,(hook+y+r)/2,z,.014,hook-y-r,.014,'#241f19','paper','post');
 }
 function finish(){
  if(!position.length)return null;
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  g.computeVertexNormals();return g;
 }
 return {quad,triangle,panel,block,noren,blade,lantern,finish};
}

// A stock row uses the same shelf datum for supports, cartons and paper obi.
// Never let a shelf float behind the recess or put stock on the public side.
export function boxedStock(d,x,base,z,w,n,colors,print){
 const step=w/n,a=step*.87,h=Math.min(.17,step*.72);
 d.block(x,base-.025,z,w+.04,.05,.28,'#af7652','board','rail');
 for(let j=0;j<n;j++){
  const u=x+(j-(n-1)/2)*step,y=base+h*.5;
  d.block(u,y,z,a,h,.19,colors[j%colors.length],print);
  if(!print)d.panel(u,y,z+.097,a*.26,h,'paper','#ffe5b3');
 }
}

// Open tray with rice or tea bowl silhouettes, coloured contents, and a
// narrow turned lip. Flat tops and shaded skirts keep the work per bowl low.
export function lacquerTray(d,x,base,z,w,n,tint,fill){
 d.block(x,base+.018,z,w,.036,.27,'#421f17','board');
 for(let j=0;j<n;j++){
  const u=x+(j-(n-1)/2)*w/n,r=Math.min(.108,w/n*.46);
  const p=(i,k,y)=>[u+r*k*Math.sin(i*Math.PI/3),base+y,z+r*k*Math.cos(i*Math.PI/3)];
  for(let i=0;i<6;i++)d.quad(p(i,.58,.036),p(i+1,.58,.036),p(i+1,1,.14),p(i,1,.14),tint,'paper',.35,1);
  for(const i of [0,3])d.quad(p(i,1,.14),p(i+1,1,.14),p(i+2,1,.14),p(i+3,1,.14),fill);
 }
}
