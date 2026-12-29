import {BufferAttribute,BufferGeometry,Color,DoubleSide,DynamicDrawUsage,MathUtils,Mesh,MeshBasicMaterial,Sphere,Vector3} from 'three';

const {smoothstep,lerp}=MathUtils;
const g=9.81,down=.24,start=1.682,end=2.214;
const deep=new Color('#304d59'),wash=new Color('#42757c'),aqua=new Color('#85b5b8');
const light=new Color('#bddfe6'),glint=new Color('#e8fffc');

// A single small, reusable batch in the pavilion frame. Nothing is allocated
// for liquid until a visitor first lifts this particular ladle.
export function createPour(group,pose,pool){
 const floor=pool?.position.y??.96;
 const geometry=new BufferGeometry();
 const position=new BufferAttribute(new Float32Array(416*3),3).setUsage(DynamicDrawUsage);
 const color=new BufferAttribute(new Uint8Array(416*4),4,true).setUsage(DynamicDrawUsage);
 const faces=new BufferAttribute(new Uint16Array(1824),1).setUsage(DynamicDrawUsage);
 geometry.setAttribute('position',position);geometry.setAttribute('color',color);geometry.setIndex(faces);
 geometry.boundingSphere=new Sphere(new Vector3(0,floor+.22,0),.99);
 const material=new MeshBasicMaterial({vertexColors:true,side:DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
 const mesh=new Mesh(geometry,material);
 mesh.name='Temizu · ladle water';mesh.visible=false;group.add(mesh);
 let count=0,indices=0;
 function point(x,y,z,tint,alpha){
  position.setXYZ(count,x,y,z);
  color.setXYZW(count,tint.r,tint.g,tint.b,alpha);
  count++;
 }
 function quad(a,b,c,d){
  const list=faces.array;
  list[indices++]=a;list[indices++]=b;list[indices++]=c;
  list[indices++]=a;list[indices++]=c;list[indices++]=d;
 }

 // Intersect the tapered cup with a horizontal water plane. The small
 // retained volume after lifting at ~39 degrees gives 12.5 mm upright.
 // Once the free surface reaches the low lip, it follows the lip down.
 const tones=[deep,light,wash,aqua,light,aqua,deep];
 const widths=[-1,-.948,-.81,.38,.46,.77,1];
 function inside(t,still){
  if(!still&&(t<.967||t>end))return;
  const {centre:c,up:n}=pose(still?0:t);
  const s=Math.hypot(n.x,n.z),u=s?n.x/s:1,v=s?n.z/s:0;
  const full=.0603+.0134*Math.max(0,Math.acos(n.y)-.275);
  const h=still ? .032 : Math.max(full,s*.1014),y=c.y-h;
  const r=.1014-.076*h/n.y,b=.076*s/n.y;
  const lo=s?Math.max(-r/(1+b),(h-.073*n.y)/s):-r;
  const hi=s?Math.min(r/(1-b),h/s):r;
  if(hi<=lo)return;
  const alpha=still ? .62*smoothstep(t,0,.22)*(1-smoothstep(t,2.68,3.01)):
    .59*smoothstep(y,floor,floor+.014)*(1-smoothstep(t,2.10,end));
  for(let j=0;j<=12;j++){
   const q=lerp(lo,hi,.5-.5*Math.cos(j*Math.PI/12)),a=(q-s*h)/n.y;
   const span=Math.sqrt(Math.max(0,(r+b*q)**2-q*q));
   for(let k=0;k<7;k++){
    const i=count,w=widths[k]*span;
    const shine=k===4&&j>=7&&j<=10;
    point(c.x+u*a-v*w,y,c.z+v*a+u*w,shine?glint:tones[k],shine?1.29*alpha:alpha);
    if(j&&k)quad(i-8,i-7,i,i-1);
   }
  }
 }

 // A wet sheet follows the rolled lip. Its width and tangent meet
 // the top of the falling stream, including during the first trickle.
 const profile=[[.098,-.013],[.100,.001],[.103,.0065],[.108,.008],[.113,.0065],[.117,.003]];
 const edge=[wash,glint,aqua,light,wash];
 function overflow(at){return smoothstep(at,start,start+.047)*(1-smoothstep(at,2.13,end));}
 function crest(t){
  if(t<start||t>end)return;
  const {centre:c,up:n}=pose(t),s=Math.hypot(n.x,n.z);
  const u=n.x/s,v=n.z/s,fade=overflow(t);
  for(let j=0;j<profile.length;j++){
   const [r,h]=profile[j];
   for(let k=0;k<5;k++){
    const i=count,angle=(k-2)*.097*fade;
    const q=r*Math.cos(angle),w=r*Math.sin(angle),a=q*n.y+h*s;
    point(c.x+u*a-v*w,c.y-q*s+h*n.y,c.z+v*a+u*w,edge[k],.68*fade);
    if(j&&k)quad(i-6,i-5,i,i-1);
   }
  }
 }

 // A particle leaves just over the lowest part of the rolled rim.
 // Sample the pose when it left, so a change in the wrist does not
 // drag the whole falling jet sideways. Stop at the actual pool plane.
 const drop=new Vector3();
 let ux,uz;
 function release(at,duration){
  const {centre:c,up:n}=pose(at),s=Math.hypot(n.x,n.z);
  const y=c.y-.117*s+.003*n.y;
  ux=n.x/s;uz=n.z/s;
  const flight=(Math.sqrt(down*down+2*g*(y-floor))-down)/g;
  const age=Math.min(duration,flight);
  const run=(.117*n.y+.003*s+age*lerp(.39,.157,smoothstep(at,start,end)))/s;
  drop.set(c.x+n.x*run,y-down*age-.5*g*age*age,c.z+n.z*run);
  return flight;
 }
 const band=[deep,light,glint,aqua,deep,wash,light,aqua];
 function stream(t){
  const a=Math.max(0,t-end),b=Math.min(.281,t-start);
  if(a>=b)return;
  for(let j=0;j<=12;j++){
   const age=lerp(a,b,j/12),at=t-age,flight=release(at,age);
   if(!j&&age>=flight)return;
   const fade=overflow(at);
   const r=.0167*Math.sqrt(down/(down+g*age))*fade;
   const width=r*(1+.38*Math.exp(-25*age)),thickness=r*(1-.87*Math.exp(-84*age));
   const base=count;
   for(let i=0;i<8;i++){
    const angle=i*Math.PI/4+.12*Math.sin(96*age-17*at);
    const w=Math.cos(angle)*width,h=Math.sin(angle)*thickness;
    const shine=.46+.19*Math.sin(age*93-t*24+i*.79);
    point(drop.x-uz*w+ux*h,drop.y,drop.z+ux*w+uz*h,band[i],shine*fade);
    if(j){
     const k=base+i,next=base+(i+1)%8;
     quad(k-8,next-8,next,k);
    }
   }
   if(age>=flight)return;
  }
 }

 function bead(x,y,z,r,stretch){
  const k=count;
  point(x,y+r*stretch,z,glint,.95);point(x,y-r*stretch,z,wash,.76);
  point(x+r,y,z,light,.83);point(x,y,z+r,glint,.92);
  point(x-r,y,z,aqua,.78);point(x,y,z-r,wash,.81);
  for(let i=0;i<4;i++)quad(k,k+2+i,k+1,k+2+(i+1)%4);
 }
 function ring(x,z,age){
  if(age<0||age>.55)return;
  const r=.014+age*.27,w=.0042-.004*age;
  const fade=.75*(1-smoothstep(age,.04,.55));
  const base=count;
  for(let i=0;i<24;i++){
   const theta=i*Math.PI/12,c=Math.cos(theta),s=Math.sin(theta);
   const k=base+i*2,next=base+(i+1)%24*2;
   point(x+c*(r-w),floor+.003,z+s*(r-w),deep,fade*.47);
   point(x+c*r,floor+.004,z+s*r,light,fade*(.67+.31*Math.sin(theta*3+age)));
   quad(k,k+1,next+1,next);
  }
 }
 const hits=[1.707,1.873,2.075,2.246],trailing=[2.237,2.286];
 function impact(t){
  for(const at of hits){
   if(t<at||t>at+.83)continue;
   const age=t-at-release(at,.33);
   ring(drop.x,drop.z,age);
   if(age<0||age>.18)continue;
   for(let i=0;i<4;i++){
    const speed=.53+.11*i,y=age*(speed-.5*g*age);
    if(y<.002)continue;
    const a=i*1.6+at*19,d=.011+.34*age;
    bead(drop.x+d*Math.cos(a),floor+y,drop.z+d*Math.sin(a),.0045,1.38);
   }
  }
 }
 function draw(t,still){
  count=indices=0;
  inside(t,still);
  if(!still){
   if(t>.67&&t<1.55){
    const {centre:c}=pose(.74);
    ring(c.x,c.z-.015,t-.67);ring(c.x,c.z,t-.974);
   }
   crest(t);stream(t);
   if(t>1.8)impact(t);
   for(const at of trailing){
    const age=t-at;
    if(age>0&&age<.29&&age<release(at,age))bead(drop.x,drop.y,drop.z,.0058*smoothstep(age,0,.033),1.38);
   }
  }
  mesh.visible=indices>0;
  geometry.setDrawRange(0,indices);
  if(mesh.visible){
   material.color.setScalar(.17+.83*smoothstep(pool?.material.envMapIntensity??1.25,0,1.25));
   position.needsUpdate=color.needsUpdate=faces.needsUpdate=true;
  }
 }
 return {draw,hide(){mesh.visible=false;geometry.setDrawRange(0,0);}};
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
