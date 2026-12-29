import * as THREE from 'three';

// 03_senbon_torii_tunnel.jpg shows short arcs around the sleeves and
// angular stones breaking the straight edges of the aggregate. The small
// chips remain in the gravel map. Only the larger silhouettes need relief.
export function senbonScree(rows,halfSpan){
  const position=[],color=[],index=[];
  let seed=19738;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const rock=[0x716861,0x857766,0x635c58,0x8e8d85,0x57565b].map(n=>new THREE.Color(n));
  const litter=[0xa76a2b,0x84512b,0x936234,0xb98036].map(n=>new THREE.Color(n));
  const curb=new THREE.Color(0x9b9184);
  for(const row of rows)for(let i=0;i<row.length;i++){
    const {m,thickness,groundLeft,groundRight,shift}=row[i];
    // At the common Okusha exit the wood leaves the paving centreline.
    // Don't continue the detail past the edge of the gravel there.
    if(shift>.01)continue;
    const e=m.elements,sx=Math.hypot(e[0],e[2]),c=e[0]/sx,s=-e[2]/sx;
    const prev=row[i-1]??row[i],next=row[i+1]??row[i];
    const run=next.distance-prev.distance;
    if(run<.01)continue;
    for(const side of [-1,1]){
      const height=side<0?groundLeft:groundRight,key=side<0?'groundLeft':'groundRight';
      const slope=(next[key]-prev[key])/run;
      const edge=halfSpan*sx-.083*thickness*Math.max(sx,Math.hypot(e[8],e[10]));
      const vertex=(across,along,h,tint,gain)=>{
        const x=side*across;
        position.push(e[12]+x*c+along*s,height+slope*along+h,e[14]-x*s+along*c);
        color.push(tint.r*gain,tint.g*gain,tint.b*gain);
      };
      const start=position.length/3,depth=.107+rand()*.017;
      const crest=.022+rand()*.017,tone=.71+rand()*.55;
      for(let j=-2;j<=2;j++){
        const a=j*.5,x=edge-.023+.046*a*a,z=depth*a;
        // A single sloping, path-facing surface. Both ends sink below
        // grade so neighbouring hoops stay separate on the bends.
        vertex(x-.015,z,-.013,curb,tone*.37);
        vertex(x+.006,z,crest-.041*a*a,curb,tone);
        if(j===2)break;
        const k=start+2*(j+2);
        if(side>0)index.push(k,k+2,k+1,k+1,k+2,k+3);
        else index.push(k,k+1,k+2,k+1,k+3,k+2);
      }
      if(rand()<.89){
        const r=.017+.016*rand(),x=.689+(edge-.735)*rand(),z=(rand()-.5)*.204;
        const k=position.length/3,tint=rock[Math.floor(rand()*rock.length)];
        vertex(x+r*.22,z-r*.21,r*.87,tint,1.22);
        for(let j=0;j<4;j++){
          const angle=j*Math.PI/2+.2+rand()*.65;
          vertex(x+side*r*Math.cos(angle),z-r*1.4*Math.sin(angle),-.004,tint,.51+rand()*.27);
          index.push(k,k+1+j,k+1+(j+1)%4);
        }
      }
      if(rand()<.24){
        const k=position.length/3,tint=litter[Math.floor(rand()*litter.length)];
        const x=.686+rand()*.036,z=(rand()-.5)*.209,angle=rand()*Math.PI;
        const a=.042*Math.cos(angle),b=.042*Math.sin(angle);
        vertex(x+side*a,z+b,-.003,tint,.47);
        vertex(x+side*b*.36,z-a*.36,.012,tint,.94);
        vertex(x-side*a,z-b,.005,tint,1.02);
        vertex(x-side*b*.37,z+a*.37,.016,tint,.74);
        index.push(k,k+1,k+2,k,k+2,k+3);
      }
    }
  }
  if(!index.length)return null;
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  geometry.setIndex(index);geometry.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98,envMapIntensity:.14});
  const stone=new THREE.Mesh(geometry,mat);
  stone.name='Senbon · sleeve footings and loose aggregate';
  stone.receiveShadow=true;
  return stone;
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
