import * as THREE from 'three';

// One printable surface sheet. Keep a few texels of gutter between UV regions
// so the product colours stay separate as the counter recedes down the lane.
export function atlasRegion(geometry,tile,left=0,right=1,bottom=0,top=1){
 const uv=geometry.attributes.uv,tx=tile%4,ty=1-Math.floor(tile/4);
 for(let i=0;i<uv.count;i++){
  const u=left+(right-left)*(.022+.956*uv.getX(i)),v=bottom+(top-bottom)*(.024+.952*uv.getY(i));
  uv.setXY(i,(tx+u)/4,(ty+v)/2);
 }
 return geometry;
}

// The single-dose packet has a soft bulge and thin crimped ends. +Z faces
// the lettering toward the visitor when upright, +Y when laid on the scoop.
export function sweetPacket(width,height,tile){
 const geom=new THREE.PlaneGeometry(width,height,3,4);
 const p=geom.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=2*p.getX(i)/width,y=2*p.getY(i)/height;
  const bulge=Math.max(0,1-x*x)*Math.max(0,1-y*y);
  const pinch=Math.abs(y)>.75?.92:1;
  p.setXYZ(i,p.getX(i)*pinch,p.getY(i),.001+bulge*.013);
 }
 geom.computeVertexNormals();return atlasRegion(geom,tile,0,tile===3?.48:1);
}

export const scoopHeight=(x,z)=>.009+.057*((.128-z)/.256)**2+.032*(Math.abs(x)/.18)**3;
// The three woven scoops in the shop have a cutaway front, raised back and
// bound green cane along the two side lips. Geometry stays open from above.
export function wovenScoop(){
 const geometry=new THREE.PlaneGeometry(.36,.256,8,5).rotateX(-Math.PI/2);
 const p=geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),u=(.128-z)/.256;
  p.setXYZ(i,x*(1-.12*u*u),scoopHeight(x,z),z);
 }
 geometry.computeVertexNormals();return atlasRegion(geometry,4,0,.86);
}

export function servingPlate(){
 const profile=[[.013,.003],[.052,.003],[.084,.007],[.095,.017],[.094,.021],
  [.089,.019],[.075,.012],[.056,.010],[.001,.010]];
 const geometry=new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),22);
 const p=geometry.attributes.position,uv=geometry.attributes.uv;
 for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/.194,.5+p.getZ(i)/.194);
 return atlasRegion(geometry,7,0,.5);
}

// The shop's service photograph pairs its kinako with a small, footed white
// cup. Model both walls so the coffee sits visibly below a thin glazed lip.
export function coffeeService(){
 const wheel=(profile,segments)=>new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),segments);
 const saucer=wheel([[.013,0],[.048,0],[.071,.007],[.072,.012],[.060,.008],[.001,.005]],18);
 const cup=wheel([[.018,.005],[.025,.006],[.030,.012],[.041,.058],[.042,.072],[.040,.074],
  [.038,.071],[.036,.058],[.022,.012],[.001,.010]],18);
 const curve=new THREE.CatmullRomCurve3([[.039,.059], [.055,.064],[.065,.053],[.058,.035],[.031,.024]]
  .map(([x,y])=>new THREE.Vector3(x,y,0)));
 const handle=new THREE.TubeGeometry(curve,10,.0042,5,false);
 const coffee=new THREE.CircleGeometry(.0373,18).rotateX(-Math.PI/2).translate(0,.066,0);
 for(const g of [saucer,cup,handle])atlasRegion(g,7,.19,.28,.35,.65);
 return {porcelain:[saucer,cup,handle],coffee:atlasRegion(coffee,3,.52,1)};
}

// Section through a low rice cake: the domed skin and the bean-and-rice cut
// share precisely the same boundary samples. The flat base rests on the paper.
export function halfGofukumochi(){
 const width=.078,height=.030,depth=.079,segments=6;
 const body=new THREE.SphereGeometry(1,12,segments,0,Math.PI),p=body.attributes.position;
 const rise=y=>Math.max(0,((y+1)*.5-.12)/.88)*height;
 for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)*width*.5,rise(p.getY(i)),p.getZ(i)*depth*.5);
 body.computeVertexNormals();atlasRegion(body,5,0,.50);
 const ring=[];
 for(let i=0;i<=segments;i++){
  const t=i*Math.PI/segments;ring.push([Math.sin(t)*width/2,rise(Math.cos(t))]);
 }
 for(let i=segments-1;i>0;i--){
  const t=i*Math.PI/segments;ring.push([-Math.sin(t)*width/2,rise(Math.cos(t))]);
 }
 const pos=[0,height*.47,0],uv=[.5,.47],indices=[];
 for(const [x,y] of ring){pos.push(x,y,0);uv.push(x/width+.5,y/height);}
 for(let i=0;i<ring.length;i++)indices.push(0,i+1,(i+1)%ring.length+1);
 const section=new THREE.BufferGeometry();
 section.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 section.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 section.setIndex(indices);section.computeVertexNormals();
 return {body,section:atlasRegion(section,6)};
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
