import * as THREE from 'three';
import {staticParts,sweep} from './mountain-landmarks-geometry.mjs';

export const kumatakaRoofProfileR97=z=>{
  const t=Math.min(1,Math.abs(z)/3.4);return 3.35+.95*Math.pow(1-t,1.45)+.13*Math.pow(t,8);
};
function lowerTriangles(geometry){
  if(geometry.index)return null;
  const p=geometry.attributes.position,keep=[];
  for(let i=0;i<p.count;i+=3)if(![0,1,2].every(j=>p.getY(i+j)>=3.25))keep.push(i,i+1,i+2);
  const g=new THREE.BufferGeometry();
  for(const [name,a]of Object.entries(geometry.attributes)){
    const values=[];for(const i of keep)for(let k=0;k<a.itemSize;k++)values.push(a.array[i*a.itemSize+k]);
    g.setAttribute(name,new THREE.Float32BufferAttribute(values,a.itemSize));
  }
  return g;
}

function eaves(parts,metal,timber,back,front,half,segments){
  // Mitre the curved bargeboards, replacing the hidden end caps at every
  // joint with visible rafters and battens at the same triangle count.
  for(const [x,out] of [[front,1],[back,-1]]){
    sweep(parts,timber,segments*2,t=>{
      const z=(t*2-1)*half,y=kumatakaRoofProfileR97(z);
      const inner=x-.03*out,outer=x+.048*out;
      return [[inner,y+.005,z],[outer,y+.005,z],[outer,y-.162,z],[inner,y-.139,z]];
    });
    for(let i=-6;i<=6;i++){
      const z=i*.48,h=kumatakaRoofProfileR97(z)-.125-3.22;
      parts.box(.05,h,.05,x-.07*out,3.22+h/2,z,timber);
    }
  }
  for(const side of [-1,1]){
    for(let i=-6;i<=6;i++)parts.box(.102,.124,.97,-5.8+i*.48,3.285,side*2.912,timber);
    // Thin folded copper edge standing clear of the cedar fascia.
    sweep(parts,metal,1,t=>{
      const x=back-.052+(front-back+.104)*t;
      return [[x,3.481,side*3.375],[x,3.509,side*3.462],[x,3.452,side*3.468],[x,3.452,side*3.447]];
    });
  }
}

// Bake shelter and copper runoff into the two existing static buffers.
function tintRoof(mesh,isCopper){
  const {position:p,normal:n}=mesh.geometry.attributes;
  const colors=new THREE.BufferAttribute(new Float32Array(p.count*3),3);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=Math.abs(p.getZ(i));
    if(isCopper){
      const edge=z/3.4,patina=.5+.5*Math.sin(7*z+2*x);
      const shine=y>4.32||z>3.45?1.16:1;
      colors.setXYZ(i,(.88-.22*edge)*shine,(.94+.055*patina)*shine,(.87+.12*edge)*shine);
    }else{
      const inset=Math.min(Math.abs(x+2.8),Math.abs(x+8.8));
      const gable=inset<.1&&Math.abs(n.getX(i))>.92;
      const light=gable?(inset>.08?.70:1.04):z>3.34?.87:y<3.35?.80:.56;
      colors.setXYZ(i,1.05*light,.94*light,.87*light);
    }
  }
  mesh.geometry.setAttribute('color',colors);mesh.material.vertexColors=true;
}

/** After mapped pavilion registration, before global batching. */
export function buildKumatakaRoofR97(root){
  const owner=root.children.find(g=>g.userData.kumatakaRegistrationR97);
  if(!owner||owner.getObjectByName('Kumataka continuous swept roof R97'))return null;
  const details=owner.getObjectByName('Kumataka photographed timber pavilion and straw fringe');
  if(!details)return null;
  const named=color=>details.children.filter(o=>o.isMesh&&o.material?.color?.getHexString()===color);
  const roof=named('848983'),wood=named('494536'),dark=named('242923');
  if(roof.length!==1||wood.length!==1||dark.length!==1||roof[0].material.metalness!==.22)return null;
  const filtered=[wood[0],dark[0]].map(o=>lowerTriangles(o.geometry));if(filtered.some(g=>!g))return null;
  // Resolve the original material keys before tinting the shared cedar maps.
  if(wood[0].material.map)wood[0].material.color.set('#d8b59b');
  const group=new THREE.Group();group.name='Kumataka continuous swept roof R97';
  const p=staticParts(group),metal=roof[0].material.clone(),timber=wood[0].material.clone();metal.side=timber.side=THREE.DoubleSide;
  const back=-8.8,front=-2.8,half=3.4,segments=20;
  for(const side of [-1,1])for(let i=0;i<segments;i++){
    const a=side*half*i/segments,b=side*half*(i+1)/segments,ya=kumatakaRoofProfileR97(a),yb=kumatakaRoofProfileR97(b);
    const face=[back,ya,a,front,ya,a,back,yb,b,back,yb,b,front,ya,a,front,yb,b];
    // Both surface windings point upward, even before double-sided materials.
    if(side>0)for(let j=0;j<face.length;j+=9){const q=face.slice(j+3,j+6);face.splice(j+3,3,...face.slice(j+6,j+9));face.splice(j+6,3,...q);}
    p.sheet(face,metal);p.sheet(face.map((n,j)=>j%3===1?n-.105:n),timber);
    // Continuous closed upper gables at both roof ends. The absent rear gable
    // was the apparent rectangular hole seen through the open pavilion.
    for(const x of [front-.09,back+.09])p.sheet([x,3.22,a,x,3.22,b,x,ya-.105,a,x,ya-.105,a,x,3.22,b,x,yb-.105,b],timber);
  }
  eaves(p,metal,timber,back,front,half,segments);
  for(const z of [-half,half])p.box(6.04,.14,.11,-5.8,kumatakaRoofProfileR97(z)-.045,z,timber);
  p.box(6.20,.11,.18,-5.8,4.345,0,metal);
  for(let x=back+.24;x<front-.1;x+=.48)for(const side of [-1,1])for(let j=0;j<10;j++){
    const a=side*half*j/10,b=side*half*(j+1)/10,ya=kumatakaRoofProfileR97(a)+.008,yb=kumatakaRoofProfileR97(b)+.008,w=.009;
    p.sheet([x-w,ya+.018,a,x+w,ya+.018,a,x-w,yb+.018,b,x-w,yb+.018,b,x+w,ya+.018,a,x+w,yb+.018,b],metal);
    for(const dx of [-w,w])p.sheet([x+dx,ya,a,x+dx,ya+.018,a,x+dx,yb,b,x+dx,yb,b,x+dx,ya+.018,a,x+dx,yb+.018,b],metal);
  }
  const stats=p.flush();
  for(const mesh of group.children)tintRoof(mesh,mesh.material===metal);
  const removedTriangles=roof[0].geometry.attributes.position.count/3+[wood[0],dark[0]].reduce((s,o,i)=>s+(o.geometry.attributes.position.count-filtered[i].attributes.position.count)/3,0);
  roof[0].removeFromParent();wood[0].geometry=filtered[0];dark[0].geometry=filtered[1];details.add(group);
  group.userData={...stats,removedTriangles,triangleDelta:stats.triangles-removedTriangles,profile:'3.35 + .95(1-t)^1.45 + .13t^8, t=abs(z)/3.4',rearClosure:'Inferred completion of unseen roof end; same existing envelope',sources:['https://fushimiinari-guide.com/wp-content/uploads/P3600730_20190210.jpg','https://fushimiinari-guide.com/wp-content/uploads/P3600706_20190210.jpg']};
  return {group,...group.userData};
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
