import * as THREE from 'three';

// Paired stone messengers at Ōmatsu. The long neck, narrowed eyes, rolled
// scroll, jewel and folds of the tied bib follow the two close photographs.
// https://avantdoublier.blogspot.com/2016/04/blog-post_19.html
// https://ameblo.jp/osaka-no-ossan-no-blog/entry-12612956488.html
export function omatsuGuardian(parts,side,stone,red,dark,ink){
 const x=side*.804,y=.786,z=.028;
 const body=(u,h,v)=>[x+u,y+h,z+v];
 const head=(u,h,v)=>body(u-side*.15*(v-.07),h,v+side*.15*u);
 // Elliptical sections follow the vertical axis on the seated figure and
 // the forward axis through the cranium and muzzle. Join across the seam.
 function carve(sections,point,material){
  const positions=[],indices=[],sides=8;
  for(let j=0;j<sections.length;j++){
   for(let i=0;i<sides;i++){
    const a=2*Math.PI*i/sides;
    positions.push(...point(sections[j],Math.cos(a),Math.sin(a)));
    const p=j*sides+i,q=j*sides+(i+1)%sides;
    if(j)indices.push(p-sides,q-sides,p,p,q-sides,q);
   }
  }
  const last=positions.length/3-sides;
  for(let i=1;i<sides-1;i++)indices.push(0,i+1,i,last,last+i,last+i+1);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setIndex(indices);g.computeVertexNormals();parts.put(g,material);
 }
 carve([
  [0,-.065,.107,.115],[.08,-.069,.142,.145],[.21,-.052,.145,.16],
  [.33,-.012,.121,.14],[.41,.019,.09,.104],[.52,.043,.078,.079],[.571,.056,.067,.067]
 ],([h,v,rx,rz],c,s)=>body(s*rx,h,v+c*rz),stone);
 for(const flank of [-1,1]){
  carve([[-.004,.133,.035,.066],[.033,.132,.038,.057],[.086,.112,.025,.028],
   [.32,.062,.039,.052]],([h,v,rx,rz],c,s)=>body(flank*(.063-.035*h)+s*rx,h,v+c*rz),stone);
 }
 carve([[.062,-.139,.034],[.216,-.25,.063],[.389,-.267,.058],[.54,-.24,.045],
  [.651,-.185,.011]],([h,v,r],c,s)=>body(side*.071+r*s,h,v+c*r),stone);
 carve([
  [-.027,.579,.062,.076],[.044,.589,.111,.105],[.101,.584,.114,.09],
  [.143,.567,.075,.060],[.196,.562,.044,.039],[.231,.558,.036,.029]
 ],([v,h,rx,ry],c,s)=>head(c*rx,h+s*ry,v),stone);
 for(const flank of [-1,1]){
  const ear=(u,h,v)=>head(flank*u,h,v);
  const tip=ear(.095,.744,.03),inside=ear(.009,.646,.062);
  const corner=ear(.105,.598,.068),ridge=ear(.061,.652,.098),back=ear(.072,.659,-.022);
  const faces=[[inside,corner,ridge],[corner,tip,ridge],[tip,inside,ridge],[inside,tip,back],[tip,corner,back],[corner,inside,back]];
  for(const tri of faces)if(flank<0)tri.reverse();
  parts.sheet(faces.flat(2),stone);
  // Recessed diagonal eyes, with a carved brow above each slit.
  const outer=ear(.087,.621,.121),inner=ear(.026,.588,.157),lid=ear(.061,.596,.147);
  parts.sheet((flank<0?[outer,lid,inner]:[outer,inner,lid]).flat(),dark);
  parts.beam(ear(.087,.628,.109),ear(.025,.604,.148),.007,stone,.011,5);
 }
 parts.put(new THREE.OctahedronGeometry(.028).scale(1,.62,.72).translate(...head(0,.574,.233)),dark);
 if(side===-1){
  parts.beam(head(-.076,.535,.215),head(.076,.535,.215),.023,stone,.023,8);
  parts.beam(head(-.08,.535,.215),head(-.071,.535,.215),.016,dark,.016,8);
 }else parts.put(new THREE.IcosahedronGeometry(.043,0).translate(...head(0,.51,.22)),stone);

 // The cloth catches on the shoulders, with raised pleats and a loose,
 // asymmetric lower corner over the chest. Its pigment shares the sign atlas.
 const positions=[],uv=[],indices=[];
 for(let j=0;j<4;j++){
  for(let i=0;i<=10;i++){
   const t=i/10,a=(t-.5)*Math.PI*1.36,fall=j/3;
   const r=[.094,.105,.145,.195][j]+.012*Math.sin(i*3.5)*fall;
   const h=[.506,.454,.358,.215][j]+Math.abs(2*t-1)*.14*fall+.022*fall*Math.cos(i*3+side);
   positions.push(...body(r*Math.sin(a),h,.035+r*Math.cos(a)+.022*fall));
   uv.push(.792+.192*t,.21-.18*fall);
   if(i&&j){
    const k=j*11+i;indices.push(k-12,k-1,k-11,k-11,k-1,k);
   }
  }
 }
 const cloth=new THREE.BufferGeometry();
 cloth.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 cloth.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 cloth.setIndex(indices);cloth.computeVertexNormals();parts.put(cloth,ink??red,false);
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
