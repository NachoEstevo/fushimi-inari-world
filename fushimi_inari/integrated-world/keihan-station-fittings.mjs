import {platformCases} from './keihan-platform-cases.mjs';
import {fareGateFaces} from './keihan-fare-gate-front.mjs';
import {ceilingPanel,postPlate} from './keihan-station-art.mjs';
import * as THREE from 'three';
import {directionArt,bars,platformGallery,rampSoffit} from './keihan-platform-gallery.mjs';
import {platformEdgePaint} from './keihan-boarding.mjs';
import {canopy,canopyX,columnFinish,postLines,postX} from './keihan-platform-canopy.mjs';
import {stationSightlines} from './keihan-station-sightlines.mjs';
import {wallX,wallYaw,posterZ,wallCases,gateHeader} from './keihan-station-platform.mjs';

const steel='#6a747a',dark='#27333c',iron='#17252e',pale='#c1beb0',red='#ba331e',green='#195447';
const paint=new THREE.Color();

// Keep all fittings in the nearby station owner. Shared batches serve the
// complete platform, gate and ramp. No per-frame animation or extra lights.
export function addStationFittings(parts,map,station){
 const {spec,passengerPrint}=station;
 const enamel=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.64,metalness:.17});
 enamel.name='Keihan canopy and platform fittings';
 const graphics=new THREE.MeshStandardMaterial({map,roughness:.66,emissive:'#f1eee0',emissiveMap:map,emissiveIntensity:.065});
 graphics.name='Keihan platform prints and ceiling';
 const y=spec.platformFloor;
 function color(g,tint,isBox=false){
  const {position,normal}=g.attributes;
  paint.set(tint);const a=new Float32Array(position.count*3);
  for(let i=0;i<position.count;i++){
   if(!isBox&&tint===red&&Math.abs(normal.getY(i))<.05){
    columnFinish(a,3*i,normal.getX(i),normal.getZ(i),position.getY(i)-y,paint);
    continue;
   }
   const up=normal.getY(i);
   // Darker bottom returns on the metal casings. Follow the local grade
   // for the stone kerbs rather than tinting the whole downhill end.
   let shade=1+up*.39;
   if(isBox)shade=Math.abs(up)>.5 ? 1+up*.13 : position.getY(i)>0 ? 1.22 : .71;
   a[3*i]=paint.r*shade;a[3*i+1]=paint.g*shade;a[3*i+2]=paint.b*shade;
  }
  g.setAttribute('color',new THREE.BufferAttribute(a,3));
 }
 function box(w,h,d,x,Y,z,tint,yaw=0,slope=0,openEnds=false){
  const g=new THREE.BoxGeometry(w,h,d);
  if(openEnds){
   // The only removed faces are +/-Y, buried inside the coping and handrail.
   const index=g.index.array;
   g.setIndex([...index.slice(0,12),...index.slice(24)]);
  }
  color(g,tint,true);
  if(slope){
   const p=g.attributes.position;
   for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+slope*p.getZ(i));
   g.computeVertexNormals();
  }
  if(yaw)g.rotateY(yaw);
  parts.put(g.translate(x,y+Y,z),enamel);
 }
 // No hidden caps for round collars embedded in a wall or column.
 function sleeve(x,Z,lo,hi,r,tint,n=10){
  const g=new THREE.CylinderGeometry(r,r,hi-lo,n,1,true);
  color(parts.put(g.translate(x,y+(lo+hi)*.5,Z),enamel),tint);
 }
 function beam(a,b,r,tint,n=8){
  a[1]+=y;b[1]+=y;
  color(parts.beam(a,b,r,enamel,r,n),tint);
 }
 function panel([u,v,W,H],w,h,x,Y,z,yaw=0,flip=false,ceiling=false,corners=null){
  const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++){
   const px=uv.getX(i),py=uv.getY(i);
   const a=W<0?1-py:flip?1-px:px,b=W<0?1-px:1-py;
   uv.setXY(i,(u+1.5+a*(Math.abs(W)-3))/1536,1-(v+1.5+b*(H-3))/768);
  }
  if(ceiling)g.rotateX(ceiling==='floor'?-Math.PI/2:Math.PI/2);
  if(yaw)g.rotateY(yaw);
  if(corners)corners.forEach(([X,Z],i)=>g.attributes.position.setXYZ(i,X,0,Z));
  g.translate(x,y+Y,z);parts.put(g,graphics,false);
 }
 const f={box,beam,sleeve,panel,parts,passengerPrint};
 stationWall(f);platformCases(f);platformRoof(f);platformGallery(f);platformEdgePaint(panel,spec);stationSightlines(f,spec);fareGateFaces(f,spec);approach(f,spec);
 return {enamel,graphics};
}

function stationWall({box,beam,panel}){
 const wall=(z,h,depth,w,t,d,tint,open=false)=>box(d,t,w,wallX(z)-depth,h,z,tint,wallYaw+Math.PI/2,0,open);
 const grid=(center,w,height,h)=>{
  wall(center,height,.149,w,h,.043,iron);
  const count=Math.round(w/.105);
  for(let i=1;i<count;i++)wall(center-w/2+w*i/count,height,.174,.049,h,.039,green,true);
  for(const sign of [-1,1]){
   wall(center,height+sign*h*.5,.19,w+.042,.045,.054,red);
   wall(center+sign*w*.5,height,.19,.042,h,.054,red);
  }
 };
 // The cream posters are separated from the seat wall by lipped frames.
 for(const [,z]of wallCases){
  for(const sign of [-1,1]){
   wall(z,1.739+sign*.708,.157,1.272,.028,.043,steel);
   wall(z+sign*.62,1.739,.157,.027,1.411,.043,steel,true);
  }
 }
 for(const z of [posterZ[0],posterZ[2]]){
  grid(z,2.013,2.702,.469);
  panel([816,576,192,192],.414,.428,wallX(z)-.199,2.699,z,wallYaw,z===posterZ[0]);
 }
 // A second column frames the central opening without crossing the text.
 const extra=-180.65;
 beam([wallX(extra)-.176,0,extra],[wallX(extra)-.176,3.136,extra],.111,red,12);
 for(const z of [-194,-183.15,extra,-174,-164]){
  const x=wallX(z)-.17;
  beam([x,0,z],[x,.106,z],.136,steel,10);
  beam([x,2.942,z],[x,3.072,z],.143,iron,10);
  box(.46,.057,.35,x-.096,3.058,z,steel);
 }
 for(const [h,t,d,tint]of [[.087,.155,.021,'#817d74'],[1.05,.045,.057,dark],[2.425,.041,.053,iron],[3.019,.049,.069,steel]]){
  wall(-176.725,h,.102,49.12,t,d,tint);
 }
}

function platformRoof({box,beam,sleeve,panel}){
 const {width,yaw,z:center}=canopy,wall=wallX(center);
 for(let i=0;i<16;i++){
  const z=center+(i-7.5)*3.125*Math.cos(yaw);
  panel(ceilingPanel,width-.025,3.125,canopyX(z),3.171,z,yaw,false,true);
 }
 // Steel angles, service lines and their shadowing lips under the roof.
 for(const offset of [8.69,7.62,6.66,5.69,4.12,2.62,1.47]){
  box(.084,.087,49.98,wall-offset,3.123,center,dark,yaw);
  box(.123,.014,49.98,wall-offset,3.082,center,steel,yaw);
 }
 for(const offset of [8.981,-.112])box(.092,.24,49.98,wall-offset,3.205,center,steel,yaw);
 for(const offset of [7.16,7.224,7.288,7.36])box(.029,.028,49.98,wall-offset,3.018,center,offset===7.36?steel:iron,yaw);
 for(let z=-200;z<=-154;z+=3.2){
  box(width-.06,.018,.186,canopyX(z),3.047,z,'#465259',yaw);
  const x=wallX(z)-8.186;
  box(.267,.065,1.918,x,3.012,z,steel,yaw);
  for(const side of [-1,1]){
   box(.357,.077,.052,-302.4,3.004,z+side*.65,iron);
   box(.045,.019,.065,-302.4+side*.122,2.974,z,steel);
  }
 }
 for(const z of [-199,-190,-183.15,-174,-164,-155]){
  const x=wallX(z)-.19;
  beam([x,2.874,z],[x-.66,3.06,z],.033,dark,6);
  box(.18,.15,.24,x-.64,3.088,z,steel);
 }
 for(const [i,z] of postLines.entries()){
  const x=postX(z),next=postLines[i+1];
  sleeve(x,z,0,.067,.18,steel,12);
  if(i%2){
   // Two straps hold the enamel signs at eye height. Keep the exposed face
   // 8 mm outside the round post and in line with the boarding aisle.
   for(const h of [1.27,1.92])sleeve(x,z,h-.014,h+.014,.162,steel,12);
   for(const side of [-1,1]){
    box(.179,.764,.04,x,1.595,z+side*.141,iron);
    panel(postPlate,.164,.756,x,1.595,z+side*.163,side<0?Math.PI:0);
   }
  }
  box(.506,.135,.444,x,3.062,z,iron,yaw);
  if(!next)continue;
  const mid=(z+next)/2,length=(next-z)/Math.cos(yaw),px=postX(mid);
  box(.119,.105,length,px,2.966,mid,red,yaw);
  if(length<4)continue;
  // The white fox transoms face both the boarding lane and the exit aisle.
  const w=length-.304;
  box(.093,.516,w,px,2.69,mid,dark,yaw);
  for(const side of [-1,1]){
   const face=yaw+side*Math.PI/2,offset=side*.052,board=2.36;
   panel([0,576,816,192],board,.508,px+offset,2.69,mid,face);
   for(const end of [-1,1]){
    const Z=mid+end*(board+w)*.25*Math.cos(yaw);
    panel(bars,(w-board)*.5+.001,.508,postX(Z)+offset,2.69,Z,face);
   }
  }
  box(.14,.046,w,px,2.412,mid,red,yaw);
 }
 panel(directionArt(0),3.45,3.45/6,-302.5,2.70,-175.959);
}

function approach({box,beam,sleeve,panel,parts,passengerPrint},spec){
 const {rampHead:a,rampFoot:b}=spec.gate;
 const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),rise=b[1]-a[1];
 const nx=dz/length,nz=-dx/length,yaw=Math.atan2(dx,dz);
 const point=(u,t,h)=>[a[0]+u*nx+t*dx,t*rise+h,a[2]+u*nz+t*dz];
 const deck=spec.publicExit.position[1]-spec.platformFloor;
 const top=deck+3.27;
 // Follow the sloped floor with the stone retaining courses and rails.
 for(const s of [-1,1]){
  const u=1.41*s;
  const [x,y,z]=point(u,.5,0);
  box(.24,.52,length,x,y+.205,z,pale,yaw,rise/length);
  box(.256,.052,length,x,y+.466,z,'#8b8880',yaw,rise/length);
  for(let i=0;i<18;i++){
   const [a,b,c]=point(u,(i+.5)/18,0);
   box(.041,.521,.043,a,b+.702,c,dark,yaw,0,true);
   if(i===0)continue;
   const [p,q,r]=point(u,i/18,0);
   box(.245,.488,.009,p,q+.19,r,'#8c8d88',yaw);
  }
  beam(point(u,0,.944),point(u,1,.944),.037,dark);
  beam(point(u,0,.545),point(u,1,.545),.02,steel);
 }
 // The lower ramp canopy starts beyond the transom. Two slim hangers
 // hold it under the higher platform roof, clear of beams and head height.
 const g=gateHeader;
 box(g.width+.068,g.height+.047,.069,g.x,g.y,g.z+.045,red);
 for(const side of [-1,1]){
  const x=g.x+side*1.414;
  box(.053,.688,.051,x,2.821,g.z+.034,iron);
  box(.82,.437,.036,x,g.y,g.z+.076,iron);
  for(let i=-4;i<=4;i++)box(.044,.43,.021,x+i*.087,g.y,g.z+.109,green);
 }
 panel([0,576,816,192],2.039,.421,g.x,g.y,g.z+.088);
 // Dark ventilated band and lacquer cross beams around the entrance.
 for(let i=0;i<7;i++)box(.044,.029,19.74,-300.321,top-.084-i*.091,-142.216,iron);
 for(let i=0;i<14;i++){
  const z=-150.7+1.35*i;
  const t=Math.max(0,Math.min(1,((-300.48-a[0])*dx+(z-a[2])*dz)/length**2));
  const depth=Math.min(1.301,-132.32-z);
  panel(rampSoffit,5.366,depth,-302.56,top-.0735,z+depth/2,0,false,true);
  box(5.375,.08,.083,-302.55,top-.094,z,red);
  sleeve(-300.48,z,deck-.15,t*rise+.045,.101,red,8);
  beam([-300.48,t*rise,z],[-300.48,t*rise+.07,z],.114,steel);
 }
 for(const x of [-304.9,-303.23,-301.9,-300.48])box(.087,.082,19.9,x,top-.092,-142.22,red);
 for(let i=0;i<6;i++){
  const z=-149.995+i*2.7;
  for(const x of [-304.062,-301.071]){
   beam([x,top-.122,z],[x,top-.075,z],.092,dark,6);
   beam([x,top-.132,z],[x,top-.12,z],.064,'#fff1c2',6);
  }
 }
 // The base is visible between the column feet and the retaining wall.
 // Keep it below the ramp and on the far side of the handrail.
 for(let i=0;i<18;i++){
  const t=(i+.5)/18,[x,,z]=point(1.42,t,0);
  const width=-300.22-x;
  box(width,.32,.963,x+width/2,deck-.185,z,'#a6a398');
 }
 box(.133,.889,19.48,-299.83,deck+3.104,-142.347,'#36424c');
 for(let i=0;i<14;i++)box(.012,.882,.014,-299.761,deck+3.103,-132.92-i*1.35,iron);
 // The shop shutter and station fascia share a charcoal surround.
 box(9.708,.889,.423,-304.612,deck+3.104,-132.392,'#36424c');
 box(4.077,.691,9.835,-307.563,deck+2.923,-137.255,dark);
 box(.378,.174,9.861,-305.389,deck+3.344,-137.245,dark);
 box(.735,3.428,.522,-309.127,deck+1.629,-132.444,dark);
 box(3.957,.511,.561,-307.442,deck-.228,-132.398,dark);
 box(2.893,.538,.124,-307.29,deck+2.315,-132.332,steel);
 box(.185,2.87,.496,-305.534,deck+1.38,-132.677,dark);
 box(3.724,.54,.13,-307.568,deck+.234,-132.347,'#928b7d');
 box(3.52,.078,.084,-307.568,deck+.509,-132.284,steel);
 for(const side of [-1,1])box(.039,1.57,.07,-307.568+side*.565,deck+1.281,-132.236,steel);
 // Break up the blind side facing the ramp with recessed maintenance slats.
 for(const z of [-140.72,-138.55,-136.38,-134.21]){
  box(.045,1.97,2.099,-305.667,deck+1.49,z,iron);
  for(let i=0;i<10;i++)box(.053,.116,2.043,-305.634,deck+.885+i*.148,z,'#455661');
  box(.12,.464,2.08,-305.633,deck+.309,z,'#a19c90');
 }
 for(let i=0;i<9;i++)box(.011,.882,.013,-309.201+i*1.132,deck+3.103,-132.171,iron);
 for(let i=0;i<13;i++)box(.02,.48,.043,-305.679,deck+.37,-132.788-i*.748,steel);
 // Inset an information case behind the rail and reuse the station prints.
 if(passengerPrint){
  const [x,,z]=point(-1.503,.188,0);
  box(.12,2.425,3.916,x,.961,z,dark,yaw);
  for(const side of [-1,1]){
   const [px,,pz]=point(-1.503,.188+side*1.90/length,0);
   box(.076,2.65,.088,px,1.078,pz,dark,yaw);
  }
  for(let i=0;i<3;i++){
   const [bx,,bz]=point(-1.426,.188+(.99-i)*1.185/length,0);
   box(.055,1.283,1.17,bx,1.448,bz,red,yaw);
   const g=new THREE.PlaneGeometry(1.066,1.186),uv=g.attributes.uv;
   for(let j=0;j<uv.count;j++)uv.setX(j,(uv.getX(j)+i)/3);
   g.rotateY(yaw+Math.PI/2).translate(bx+.032,spec.platformFloor+1.448,bz+.003);
   parts.put(g,passengerPrint,false);
  }
 }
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
