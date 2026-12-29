import * as THREE from 'three';
import {polygonArea} from './entrance-area-surfaces-layout.mjs';

// Exact OSM perimeters, including the small T-plan on the west shore.
// PLATEAU Kyoto 2025, 52353661_bldg_6697_op.gml. Use the rise of the LOD1
// solid, not the 15.2 m measuredHeight of the single-storey west building.
// Window spacing, plaster colours and roof profiles are interpretations.
const elevations=[
 ['way/301527743',3.39,1,'bldg_646c100e-2aa4-4ea6-a965-71a8390de54c'],
 ['way/626313831',6.61,2,'bldg_9c874174-2f86-435f-9e45-22a737c9102e'],
 ['way/626313834',8.22,2,'bldg_6e2230d0-6638-40ed-b781-28bd20f0b5ce'],
 ['way/626313845',6.78,2,'bldg_aa706861-a39c-4a75-8024-b38cd7c90b37'],
 ['way/626313846',4.81,1,'bldg_9edde49a-3eb2-41be-9e85-698001198a63']
];

export function buildYashimagaBuildings(root,features,ground,materials){
 const builtIds=[],records=[];
 const points=[],uv=[],colors=[];
 const plaster=new THREE.Color('#efdfc2'),trim=new THREE.Color('#604c3c');
 const glass=new THREE.Color('#415759'),roof=new THREE.Color('#60645e'),stone=new THREE.Color('#a4a398');
 function face(vertices,tint,brightness=1){
  for(const i of vertices.length===3?[0,1,2]:[0,1,2,0,2,3]){
   const [x,y,z]=vertices[i],c=brightness*(i<2?.84:1);
   points.push(x,y,z);uv.push((x-z)*.48,y*.59);
   colors.push(c*tint.r,c*tint.g,c*tint.b);
  }
 }
 for(const [id,height,floors,source]of elevations){
  const feature=features.buildings?.find(b=>b.id===id);
  if(!['yes','garages'].includes(feature?.tags?.building))continue;
  const ring=feature.points.slice(0,-1).map(([x,,z])=>[x,z]);
  if(ring.length<4||!ring.every(([x,z])=>x>85&&x<145&&z< -90&&z> -152))continue;
  const support=ring.map(([x,z])=>ground(x,z));
  if(!support.every(Number.isFinite))continue;
  const garage=feature.tags.building==='garages',hip=ring.length===4;
  const floor=Math.max(...support)+.04,base=Math.min(...support)-.32;
  const top=floor+height,eave=top-(hip?.98:.18);
  const sign=Math.sign(polygonArea(ring)),light=.89+.09*Math.sin(ring[0][0]);
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
   if(length<.01)continue;
   const pt=(u,y,out)=>[a[0]+(u*dx+out*dz*sign)/length,y,a[1]+(u*dz-out*dx*sign)/length];
   function panel(l,r,low,high,out,tint,shade){
    face([pt(l,low,out),pt(r,low,out),pt(r,high,out),pt(l,high,out)],tint,shade);
   }
   panel(0,length,base,floor+.18,0,stone,.63);
   panel(0,length,floor+.18,eave,0,plaster,light);
   panel(0,length,eave-.18,eave,.018,trim);
   panel(0,.062,floor+.18,eave,.012,trim,.75);
   // A flush timber return leaves room for the public lane even at the
   // narrow corners. No approach, entry or sign is inferred.
   panel(length-.062,length,floor+.18,eave,.012,trim,.75);
   if(!hip)panel(0,length,eave,top,0,roof);
   if(length<2.2)continue;
   if(floors===2)panel(0,length,(floor+eave)*.5-.06,(floor+eave)*.5+.05,.048,trim);
   for(const u of [.23,length-.23])panel(u-.029,u+.029,floor+.18,eave-.09,.054,roof,.85);
   const bays=Math.max(1,Math.round(length/(garage?3.2:2.89))),step=length/bays;
   for(let j=0;j<bays;j++)for(let k=0;k<floors;k++){
    const u=(j+.5)*step,w=Math.min(step*.36,garage?1.38:.92);
    const lo=garage?floor+.12:floor+k*(eave-floor)/floors+.88;
    const hi=garage?eave-.68:Math.min(eave-.46,lo+1.23);
    panel(u-w-.08,u+w+.08,lo-.08,hi+.09,.033,trim);
    panel(u-w,u+w,lo,hi,.039,garage?stone:glass,garage?.82:.86+.29*Math.cos(j*3.76-i));
    if(!garage){
     face([pt(u-w-.098,hi+.07,.027),pt(u+w+.098,hi+.07,.027),pt(u+w+.098,hi+.012,.181),pt(u-w-.098,hi+.012,.181)],roof);
    }
    if(garage){
     for(let h=lo+.16;h<hi;h+=.31)panel(u-w,u+w,h,h+.021,.044,roof);
    }else{
     panel(u-.035,u+.035,lo,hi,.046,trim);
     panel(u-w,u+w,hi-.34,hi-.30,.046,trim);
     face([pt(u-w,lo,.03),pt(u+w,lo,.03),pt(u+w,lo-.036,.118),pt(u-w,lo-.036,.118)],stone);
    }
   }
  }
  if(hip){
   const [a,b,c,d]=ring.map(([x,z])=>[x,eave,z]);
   const ridge=(p,q,r,t)=>[(p[0]+q[0])*.41+(r[0]+t[0])*.09,top,(p[2]+q[2])*.41+(r[2]+t[2])*.09];
   const left=ridge(a,b,c,d),right=ridge(c,d,a,b);
   face([a,b,left],roof);face([b,c,right,left],roof);
   face([c,d,right],roof);face([d,a,left,right],roof);
  }else{
   const contour=ring.map(p=>new THREE.Vector2(...p));
   for(const tri of THREE.ShapeUtils.triangulateShape(contour,[])){
    face(tri.map(i=>[ring[i][0],top,ring[i][1]]),roof);
   }
  }
  builtIds.push(id);records.push({id,height,floors,source});
 }
 if(points.length){
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const maps=materials.architecturalSurfaceLibrary?.getMaps('plaster');
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.93,side:THREE.DoubleSide,map:maps?.map??null});
  const mesh=new THREE.Mesh(geo,mat);mesh.name='Yashimaga west and north mapped buildings';
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
 }
 return {builtIds,records,triangles:points.length/9};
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
