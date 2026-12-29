import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as THREE from 'three';

// Each tread is one continuous stone course, alternating lengths and joints.
// Chamfer the exposed lip in the cross section, preserving the top datum.
// Tint mortar, the recess below the lip and the damp lower edge separately.
export function cutGraniteSteps(group,material,flights,name){
  const positions=[],uv=[],colors=[];
  for(const {count,width,start,end,bottom,rise} of flights){
    const depth=(end-start)/count,front=depth<0;
    const strips=front?7:3;
    for(let i=0;i<count;i++){
      const y=bottom+(i+1)*rise/count,z=start+depth*i,d=Math.sign(depth);
      const section=[
        [z,y-rise/count-.003,.48],[z,y-.07,.865],[z,y-.022,.75],
        [z-.013*d,y-.016,.99],[z-.0015*d,y,1.2],[z+depth,y,.81]
      ];
      const at=j=>-width/2+j*width/strips+(j===0||j===strips?0:.214*Math.sin(i*3.15+j*1.2));
      for(let j=0;j<strips;j++){
        const a=at(j),b=at(j+1);
        const tone=.945+.103*Math.sin(j*13.52+i*3.79);
        function vertex(x,[z,y,t],face,edge){
          const value=t*tone*edge;
          positions.push(x,y,z);colors.push(value*1.06,value*1.005,value*.947);
          uv.push(x/1.26+i*.216,(face?y*1.27:z*1.44)+j*.574);
        }
        for(let k=1;k<section.length;k++){
          const prev=section[k-1],next=section[k],face=k<4;
          const cols=[[a,.43],[a+.012,1],[b-.012,1],[b,.45]];
          for(let c=1;c<cols.length;c++){
            const [l,g]=cols[c-1],[r,h]=cols[c];
            const first=front?prev:next,last=front?next:prev;
            vertex(l,first,face,g);vertex(r,first,face,h);vertex(r,last,face,h);
            vertex(l,first,face,g);vertex(r,last,face,h);vertex(l,last,face,g);
          }
        }
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  for(const [name,data,size]of [['position',positions,3],['uv',uv,2],['color',colors,3]])geometry.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
  geometry.computeVertexNormals();
  const granite=material.clone();granite.vertexColors=true;granite.side=THREE.DoubleSide;
  const mesh=new THREE.Mesh(geometry,granite);
  mesh.name=name;mesh.receiveShadow=mesh.castShadow=true;
  mesh.userData.publicWalkSupport=true;group.add(mesh);
}

export function slopingBorders(group,stone,flights,name){
  const parts=[];
  for(const {width,start,end,bottom,rise,count} of flights){
    for(const side of [-1,1]){
      const x=(width/2-.012)*side;
      const angle=-Math.atan(rise/(end-start)),h=Math.hypot(end-start,rise);
      const depth=(end-start)/count;
      const head=bottom+rise;
      for(let i=0;i<count;i++){
        const y=rise*(i+1)/count;
        parts.push(new THREE.BoxGeometry(.213,y+.095,Math.abs(depth)+.002).translate(x,bottom+y/2-.011,start+depth*(i+.5)));
      }
      for(const [w,t,offset] of [[.26,.22,.182],[.304,.084,.346]]){
        parts.push(new THREE.BoxGeometry(w,t,h+.031).rotateX(angle).translate(x,(head+bottom)/2+offset,(start+end)/2));
      }
      parts.push(new THREE.BoxGeometry(.345,.469,.256).translate(x,bottom+.20,start));
    }
  }
  const geometry=mergeGeometries(parts);parts.forEach(g=>g.dispose());
  const material=stone.clone();material.color.set('#c5c3bd');
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name=name;mesh.receiveShadow=mesh.castShadow=true;
  group.add(mesh);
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
