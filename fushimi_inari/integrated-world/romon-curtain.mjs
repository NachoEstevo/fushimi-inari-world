import * as THREE from 'three';

// Coordinates derive from build_z01_romon_gate and the GLB export rotation.
// Replace only the three central panels and their raised blue cylinders.
export function isCurtainTriangle(a,b,c){
  return [a,b,c].every(p=>Math.abs(p[0])<1.63&&p[1]>3.50&&p[1]<4.80&&p[2]>2.48&&p[2]<2.64);
}

// Both original bevelled boxes have exactly 108 faces. Lift just the centre
// lintel and shorten the plaster infill by the same amount. The balcony and
// the side bays stay at their authored elevations. If the export changes,
// fall back to a shorter hanging, always above a 2.04 m clear opening.
function liftLintel(scene){
  const changes=[];
  for(const [name,halfWidth,yMin,yMax,depth] of [
    ['MAT_Vermilion_ShuIro',1.90,4.79,5.11,2.725],
    ['MAT_White_Shikku_Plaster',1.8,5.125,6.175,2.55]
  ]){
    const g=scene.getObjectByName(name)?.geometry,p=g?.attributes.position;
    if(!p)return 0;
    const selected=new Set();
    for(let i=0;i<p.count;i++){
      if(Math.abs(p.getX(i))<=halfWidth+.001&&Math.abs(p.getZ(i))<=depth+.001
        &&p.getY(i)>yMin-.001&&p.getY(i)<yMax+.001)selected.add(i);
    }
    let corners=0;
    if(g.index){
      for(const i of g.index.array)if(selected.has(i))corners++;
    }else corners=selected.size;
    if(corners!==324)return 0;
    changes.push({g,p,selected,yMin});
  }
  const rise=.31;
  for(const {g,p,selected,yMin} of changes){
    for(const i of selected)if(yMin<5||p.getY(i)<yMin+.05)p.setY(i,p.getY(i)+rise);
    p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();
  }
  return rise;
}

// Front and reverse views in the walk pzqrZKD0eR8 at 11:36 and 11:43
// show three indigo rosettes separated by two plain, independently folded
// sections. Embroidery is drawn once on the shared woven cotton field.
function curtainCloth(){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=320;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#f2ebdb';ctx.fillRect(0,0,1024,320);
  ctx.fillStyle='#cfc1a8';ctx.fillRect(0,9,1024,2);ctx.fillRect(0,310,1024,2);
  for(const center of [102.4,512,921.6]){
    ctx.save();ctx.translate(center,145);
    for(let k=0;k<16;k++){
      ctx.rotate(Math.PI/8);
      ctx.beginPath();ctx.moveTo(0,0);
      ctx.bezierCurveTo(-10,-25,-15,-53,0,-54);
      ctx.bezierCurveTo(15,-53,10,-25,0,0);
      ctx.fillStyle='#302852';ctx.fill();
      ctx.strokeStyle='#15142c';ctx.lineWidth=1.3;ctx.stroke();
      ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(0,-48);ctx.strokeStyle='#52426b';ctx.stroke();
    }
    ctx.fillStyle='#201b39';ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  for(let i=0;i<=5;i++){
    const x=i*204.8;
    ctx.fillStyle='#442c42';ctx.fillRect(x-6,0,12,320);
    ctx.fillStyle='#725066';ctx.fillRect(x-2,0,2,320);
  }
  for(let x=0;x<1024;x++){
    const shade=.038+.03*Math.sin(x*.076)+.009*Math.cos(x*.14)+(x%3===0?.036:0);
    ctx.fillStyle='rgba(57,36,24,'+shade+')';ctx.fillRect(x,0,1,320);
  }
  ctx.fillStyle='rgba(100,95,77,.058)';
  for(let y=0;y<320;y+=3)ctx.fillRect(0,y,1024,1);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return new THREE.MeshStandardMaterial({map,roughness:1,metalness:0,side:THREE.DoubleSide});
}

export function refineRomonCurtain(scene){
  const top=4.81+liftLintel(scene),height=top-4.19;
  const targets=[];
  scene.traverse(mesh=>{
    if(mesh.isMesh&&/White_Shikku_Plaster|Blue_Hengaku_Plaque/.test(mesh.material.name))targets.push(mesh);
  });
  for(const mesh of targets){
    const source=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone(),p=source.attributes.position,keep=[];
    for(let i=0;i<p.count;i+=3){
      const points=[0,1,2].map(j=>[p.getX(i+j),p.getY(i+j),p.getZ(i+j)]);
      if(!isCurtainTriangle(...points))keep.push(i,i+1,i+2);
    }
    const geometry=new THREE.BufferGeometry();
    for(const [name,attribute] of Object.entries(source.attributes)){
      const data=new attribute.array.constructor(keep.length*attribute.itemSize);
      keep.forEach((i,j)=>data.set(attribute.array.subarray(i*attribute.itemSize,(i+1)*attribute.itemSize),j*attribute.itemSize));
      geometry.setAttribute(name,new THREE.BufferAttribute(data,attribute.itemSize,attribute.normalized));
    }
    geometry.computeBoundingSphere();mesh.geometry=geometry;source.dispose();
  }
  const material=curtainCloth(),group=new THREE.Group();
  group.name='Romon cloth panels · integrated repair';
  for(let k=0;k<5;k++){
    const geo=new THREE.PlaneGeometry(.646,height,18,6);
    const {position:p,uv}=geo.attributes;
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i),drop=1-uv.getY(i),phase=u*12.5+k*1.378;
      const wave=Math.sin(phase+.91*drop)+.31*Math.cos(phase*2.1+drop);
      const hem=.021*Math.cos(phase*.52)+.009*Math.sin(k*1.5);
      p.setXYZ(i,p.getX(i)+.012*Math.sin(k*2.8)*drop,p.getY(i)+drop*drop*hem,
        (.009+.022*drop)*wave+.041*drop*drop*Math.sin(1.4*k));
      uv.setX(i,(k+u)/5);
    }
    geo.computeVertexNormals();const mesh=new THREE.Mesh(geo,material);
    mesh.position.set((k-2)*.645,top-height*.5,2.58);
    mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
  }
  scene.add(group);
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
