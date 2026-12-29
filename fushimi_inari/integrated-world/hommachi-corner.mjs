import {cornerGrade} from './hommachi-junction.mjs';
import {cable,streetLamp,streetLines} from './inari-utility-lines.mjs';

const paint='#efeadd',iron='#454648',white='#e5e4db';
function haltPost(p,ground,colliders){
 // October 2024 street panorama, east from the JR level crossing. A
 // bilingual inverted triangle and a smaller pedestrian plate share a post.
 const x=-161.729,z=-88.253,y=ground(x,z),yaw=Math.atan2(-.993,.119);
 const point=(u,h,n=0)=>[x+.119*u-.993*n,y+h,z+.993*u+.119*n];
 p.beam(point(0,-.16),point(0,3.39),.056,white,7,true);
 p.beam(point(0,-.13),point(0,.067),.128,'#848481',8,true);
 for(const h of [2.012,2.358,2.955,3.21])p.beam(point(-.141,h,.043),point(.141,h,.043),.035,iron,4);
 const front=(h,w,d,print)=>p.panel(...point(0,h,.084),w,d,print,'#fff',yaw);
 front(3.081,.85,.816,'halt');front(2.21,.57,.534,'crosswalk');
 const zinc='#9c9c92',back=(u,h)=>point(u,h,.076);
 p.tri(back(-.414,3.45),back(.414,3.45),back(0,2.719),zinc);
 p.quad(back(-.26,1.962),back(.26,1.962),back(.26,2.382),back(-.26,2.382),zinc);
 p.tri(back(-.26,2.382),back(.26,2.382),back(0,2.493),zinc);
 colliders.push({type:'cylinder',args:[x,z,.121,y-.2,y+3.455,'hommachi_stop']});
}

function chain(p,ground,colliders){
 let last;
 for(let j=0;j<5;j++){
  const x=-168.072+j*1.227,z=-81.091-j*.038,y=ground(x,z);
  const pt=h=>[x,y+h,z];
  p.beam(pt(-.114),pt(.059),.16,'#363537',8,true);
  p.beam(pt(.056),pt(.691),.034,white,6);
  p.beam(pt(.646),pt(.713),.049,white,6,true);
  colliders.push({type:'cylinder',args:[x,z,.128,y-.15,y+.72,'hommachi_chain']});
  const top=pt(.644);
  if(last){
   let a=last;
   for(let k=1;k<=6;k++){
    const t=k/6,b=last.map((v,i)=>v+(top[i]-v)*t-(i===1?.485*t*(1-t):0));
    p.beam(a,b,.014,k%2?'#94958d':'#d1d0c7',3);
    a=b;
   }
  }
  last=top;
 }
}

function northMarks(p,ground,segments,line){
 // Two lanes and a roadside diamond in the view towards Kyoto Bank.
 // Change section at each grade break near the shops, then span two
 // segments at a time over the flatter part of the block.
 const north=segments.filter(s=>s.id==='way/57832384'&&s.a[2]>-146);
 if(north.length<35)return;
 const [a,b]=[north[0].a,north.at(-1).b];
 const center=z=>a[0]+(b[0]-a[0])*(z-a[2])/(b[2]-a[2]);
 const at=(z,u,dir,dy)=>{
  const x=center(z)+u*dir;
  return [x,ground(x,z)+dy,z];
 };
 for(const sign of [-1,1]){
  const offset=z=>{
   const k=Math.min(1,(-z-88.6)/8);
   return (sign<0?2.39:2.215)-k*(sign<0?.264:.161);
  };
  const nodes=[sign<0?-89.331:-88.657,...north.filter((s,i)=>i>=3&&(i<9||i%2)).map(s=>s.a[2])];
  for(let i=1;i<nodes.length;i++){
   const a=nodes[i-1],b=nodes[i];
   const strip=(l,r,h,color,print='paper')=>{
    const corner=(z,u)=>at(z,u===null?2.991:offset(z)+u,sign,h);
    p.quad(corner(a,l),corner(a,r),corner(b,r),corner(b,l),color,print,.98);
   };
   strip(-.054,.054,.018,paint);
   strip(.054,null,.012,'#cfc3af','ochre');
  }
 }
 // Approach marking preceding the crossing on the southbound lane.
 const x=center(-98.37)+1.12;
 line([[x,-96.5],[x+.498,-98.37],[x,-100.24],[x-.498,-98.37],[x,-96.5]],.138);
}

function northLights(p,d,orbs,ground,colliders){
 // The July 2023 walk north shows the utility bank on the west and a
 // separate lamp just beyond the two machines on the opposite shoulder.
 const poles=[[-154.594,-84.362,-1.096],[-160.021,-96.712,1.367],[-160.549,-122.718,1.276]];
 const sockets=streetLines(d,poles,ground,false,-Infinity,Infinity);
 for(const [x,z]of poles){
  const y=ground(x,z);
  colliders.push({type:'cylinder',args:[x,z,.161,y-.19,y+9.163,'hommachi_north_post']});
 }
 const [x,z,u]=poles[0],y=ground(x,z);
 // The enamel street plate faces the rail crossing. The one-way plate
 // hangs from a lower band, square to the approach from the south.
 const yaw=-Math.PI*.5,zName=z+.645;
 p.box(x,y+3.46,zName,.962,.293,.07,'#b9bab4',yaw);
 p.panel(x-.043,y+3.46,zName,.928,.272,'avenue','#fff',yaw);
 for(const h of [2.651,3.46]){
  p.beam([x,y+h-.036,z],[x,y+h+.036,z],.182,'#a3a198',8);
 }
 p.beam([x,y+3.46,z],[x,y+3.46,z+.248],.049,iron);
 p.beam([x,y+2.651,z],[x-.398,y+2.651,z],.049,iron);
 p.box(x-.467,y+2.651,z+.059,.585,.354,.026,'#d4d3ca');
 const at=(a,b)=>[x-.467+a,y+2.651+b,z+.087];
 p.panel(x-.467,y+2.651,z+.079,.561,.331,'paper','#195ca0');
 p.quad(at(-.083,-.044),at(.233,-.044),at(.233,.044),at(-.083,.044),white);
 p.tri(at(-.24,0),at(-.078,-.126),at(-.078,.126),white);
 p.beam([x,y+.116,z],[x,y+1.351,z],.162,'#c7c8c0',8);
 p.beam([x,y+.836,z],[x,y+1.142,z],.172,'#4d4c48',8);
 const first=[x+.83*u,y+6.41,z];
 cable(d,first,[-155.65,ground(-154.772,-76.801)+6.41,-76.801],.018,.241,4);
 const west=streetLamp(d,orbs,ground,colliders,{foot:[-160.466,-109.812],rings:4});
 const east=streetLamp(d,orbs,ground,colliders,{foot:[-154.648,-98.645],dir:-1,rings:4});
 const [a,b]=poles[1],tap=[a,ground(a,b)+6.416,b];
 cable(d,east,tap,.016,.214,4);cable(d,west,tap,.019,.392,4);
 streetLamp(d,orbs,ground,colliders,{pole:poles[2],dir:1,rings:4});
 cable(d,sockets[2],[-154.112,ground(-154.1,-121.17)+4.62,-121.17],.019,.269,3);
 const lamp=streetLamp(d,orbs,ground,colliders,{foot:[-165.348,-87.554],across:true,rings:4});
 cable(d,lamp,[-161.742,ground(-161.742,-79.56)+6.41,-81.095],.019,.312,4);
}

function paintCorner(p,ground,segments){
 const west=segments.filter(s=>s.id==='way/79699849'&&s.a[0]>-175);
 const level=west[0].hommachiLevel;
 const at=(x,z,h=.017)=>{
  let y=ground(x,z);
  if(x< -160.25&&z<-82.11&&z>-89.94){
   const s=west.find(s=>s.a[0]>=x&&s.b[0]<=x);
   if(s){
    const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2];
    const t=((x-s.a[0])*dx+(z-s.a[2])*dz)/(dx*dx+dz*dz);
    y=cornerGrade(x,z,s.ya+t*(s.yb-s.ya),level);
   }
  }
  return [x,y+h,z];
 };
 function line(points,width=.112,ink=paint){
  for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],[u,v]=points[j],a=Math.atan2(v-z,u-x);
   const dx=-Math.sin(a)*width*.5,dz=Math.cos(a)*width*.5;
   p.quad(at(x-dx,z-dz),at(x+dx,z+dz),at(u+dx,v+dz),at(u-dx,v-dz),ink);
  }
 }
 const left=[[-173.529,-87.782],[-171.693,-87.535],[-168.466,-87.261],[-164.551,-87.174],
  [-163.166,-87.36],[-161.579,-87.56],[-161.229,-87.661],[-160.971,-87.851],[-159.618,-89.331]];
 const right=[[-173.51,-82.294],[-171.76,-82.452],[-167.008,-82.43],[-164.652,-82.476],[-162.288,-82.621],
  [-161.713,-82.768],[-161.384,-82.81],[-161.099,-82.69],[-159.66,-81.476]];
 for(let j=1;j<=4;j++){
  const [x,z]=left[j-1],[u,v]=left[j];
  p.quad(at(x,-87.889,.008),at(x,z,.008),at(u,v,.008),at(u,-87.919,.008),'#c8b6a4','ochre');
 }
 line(left);line(right);
 northMarks(p,ground,segments,line);
 line([[-155.058,-81.485],[-154.99,-83.663]]);
 // Keep each glyph aligned with the asphalt through the change of grade.
 const road=(x,t,h=.019)=>at(x,-85.07+t-Math.max(0,x+164.618)*.119,h);
 p.quad(road(-162.075,-2.112),road(-162.462,-2.112),road(-162.462,.195),road(-162.075,.195),paint);
 for(let j=0;j<3;j++){
  const x=-163.149-j*1.737,b=x-1.558;
  p.quad(road(x,-1.587),road(b,-1.587),road(b,-.59),road(x,-.59),white,'stop'+(j+1));
 }
 const cover=(x,z,r)=>{
  p.quad(at(x-r,z+r,.029),at(x+r,z+r,.029),at(x+r,z-r,.029),at(x-r,z-r,.029),'#cec8bc','cover');
 };
 cover(-162.926,-82.741,.342);cover(-161.601,-84.166,.363);cover(-156.377,-85.805,.31);
 line([[-157.952,-86.37],[-156.573,-86.37]],.13);
 line([[-157.249,-87.04],[-157.249,-85.73]],.153);
 // Four longitudinal bars across Hommachi north of the plus mark, not
 // across the southbound exit towards JR. The last stripe misses the drain.
 for(let j=0;j<4;j++){
  const x=-158.984+j*1.098;
  line([[x,-89.397],[x,-91.402]],.541,j%2?'#dfdbce':'#e4dfd3');
 }
}

// Tie to the two existing services rather than adding another series of
// poles between the confectionery and Hommachi's first pair of globes.
export function hommachiCorner(p,d,surfaces,colliders,orbs){
 const {height:ground,segments}=surfaces;
 if(!segments.some(s=>s.hommachiLevel!=null&&s.id==='way/79699849'))return;
 paintCorner(p,ground,segments);
 northLights(p,d,orbs,ground,colliders);
 haltPost(p,ground,colliders);
 chain(p,ground,colliders);
 const a=ground(-161.742,-79.56),b=ground(-154.772,-76.801);
 for(const offset of [-.56,.56]){
  cable(d,[-161.742,a+8.736,-81.409+offset],[-155.831+offset,b+8.736,-76.801],.016,.331,4);
 }
 const end=[-161.742,a+6.41,-81.095];
 cable(d,end,[-162.33,38.868,-89.711],.022,.407,5);
 cable(d,end,[-153.664,38.735,-84.921],.017,.373,5);
 return true;
}

/* SPDX-License-Identifier: CPAL-1.0
The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
"License"); you may not use this file except in compliance with the License. You may obtain a copy
of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
use of software over a computer network and provide for limited attribution for the Original
Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
KIND, either express or implied. See the License for the specific language governing rights and
limitations under the License.
The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
Estevo. All Rights Reserved.
*/
