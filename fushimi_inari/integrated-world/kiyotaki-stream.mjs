import * as THREE from 'three';
import {createWaterAppearance} from './water-appearance.mjs';

// The walker sees the open reach between the cedar bend and the descent
// to the screen. Use mapped centre lines. Fade into the soil before the
// DEM reverses and before the covered reach. No inferred waterfall behind
// the fence. Depth and width are visual estimates from the trail photos.
export function kiyotakiChannel(water){
 const from=water.find(p=>p.id==='way/1385220897'),to=water.find(p=>p.id==='way/1385220904');
 if([from,to].some(p=>p?.tags.waterway!=='stream'||p.tags.tunnel)||from.points.length!==6||to.points.length!==5)return null;
 const points=[...from.points.slice(2),...to.points.slice(1,-1)];
 if(Math.hypot(points[0][0]-1067.095,points[0][2]+348.797)>.02||
  Math.hypot(points.at(-1)[0]-1078.325,points.at(-1)[2]+410.758)>.02)return null;
 const reaches=[];
 for(let i=1;i<points.length;i++){
  const [x,y,z]=points[i-1],[a,h,b]=points[i];
  if(!(z>b&&h<y&&x>1065&&x<1080))return null;
  const v=(a-x)/(b-z),s=(h-y)/(b-z);
  const level=t=>y+s*(t-z)-.226+.423*Math.max(0,Math.min(1,(-t-352)/27));
  reaches.push({z,end:Math.max(-405.6,b),axis:t=>x+v*(t-z),level});
 }
 function carve(x,y,z){
  if(x<1064||x>1081||z< -405.6||z> -348.8)return y;
  for(const span of reaches){
   if(z<span.end||z>span.z)continue;
   const d=Math.abs(x-span.axis(z));
   const w=Math.max(0,Math.min(1,(1.827-d)/.78,(z+405.6)/2.64,(-z-348.8)/2.24));
   return y+Math.min(0,span.level(z)-.271-y)*w;
  }
  return y;
 }
 return {reaches,carve};
}

// Split river stones straddle the waterline. Sink each lower ring
// through the channel bed, keeping the crown irregular in silhouette.
function boulder(face,[x,y,z],s){
 const a=2.31*z,w=.186+.092*Math.sin(a),h=.112+.104*Math.cos(3.8*a);
 const bottom=[],rim=[];
 for(let j=0;j<5;j++){
  const t=a+j*Math.PI*.4,dx=Math.cos(t)*w,dz=Math.sin(t)*(.134+w);
  bottom.push([x+dx,y-.36,z+dz]);
  rim.push([x+dx*.761+s*.028,y+h*(.76+.21*Math.cos(t)),z+dz*.721]);
 }
 const cap=[x+s*.038,y+h+.014,z+.038];
 for(let j=0;j<5;j++){
  const k=(j+1)%5;
  face([bottom[j],bottom[k],rim[k],rim[j]],0x66624f,.82+.22*Math.sin(j+a));
  face([rim[j],rim[k],cap],w>.158?0x777253:0x747265);
 }
}

export function kiyotakiWater(root,plan,face,floor){
 if(!plan)return 0;
 const positions=[],colors=[],uv=[];
 const emit=(p,gain)=>{
  positions.push(...p);
  colors.push(gain*.71,gain,gain*.86);uv.push(p[0],p[2]);
 };
 let previous,step=0;
 for(const span of plan.reaches){
  const start=Math.min(-349.78,span.z),finish=Math.max(-404.14,span.end);
  const n=Math.ceil((start-finish)/.84);
  for(let i=previous?1:0;i<=n;i++){
   const z=start+(finish-start)*i/n,x=span.axis(z),y=span.level(z);
   const left=[x-.326+.132*Math.sin(z*3.1),y,z],right=[x+.326+.137*Math.cos(z*2.04),y,z];
   const stone=(p,s)=>{
    const a=p[0]+s*(.713+.098*Math.sin(z*.931+s));
    return [a,Math.max(y+.092+.057*Math.cos(z*9.891+s),floor(a,z)+.018),z];
   };
   const bank=[stone(left,-1),left,right,stone(right,1)];
   if(previous){
    const side=(++step*5)%9<4?-1:1;
    boulder(face,side<0?left:right,side);
    for(const j of [0,2]){
     const a=previous[j],b=previous[j+1],c=bank[j+1],d=bank[j];
     const tint=i%4?0x6d6558:0x626044;
     const u=[(a[0]+c[0])/2,(a[1]+c[1])/2+.069+.047*Math.sin(2.1*z+j),(a[2]+c[2])/2];
     face([a,b,u],tint,.71);face([b,c,u],0x595443);
     face([c,d,u],tint);face([d,a,u],i%3?0x635c51:0x677146);
     const toe=([x,,z])=>[x,floor(x,z)-.147,z];
     const [p,q]=j?[b,c]:[a,d];
     face([toe(p),toe(q),q,p],0x595244);
    }
    for(const p of [previous[1],previous[2],right,previous[1],right,left]){
     emit(p,.315+.069*Math.sin(5.641*p[2]));
    }
   }
   previous=bank;
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.computeVertexNormals();
 // Reuse Jikkoku's existing material and shared timing, with no render target.
 const material=root.getObjectByName('Jikkoku · stream below the bridge')?.material;
 const shared=material?.userData.waterAppearance?.kind==='pond'?material:createWaterAppearance({kind:'pond'});
 if(material!==shared)shared.vertexColors=true;
 const surface=new THREE.Mesh(geometry,shared);
 surface.name='Kiyotaki · open stream';surface.receiveShadow=true;root.add(surface);
 return positions.length/9;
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
