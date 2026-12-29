import * as THREE from 'three';

// The main beam carries a framed, polychrome floral panel in DSC_0677 and
// kenkyaku34's frontal view. Infer the small scrolls without adding text.
export function carvedCrossbeam(sign,add){
 const z=sign*1.516,green='#3a8664',gold='#ddb352',cream='#f2cf83',base='#1e2827';
 const plate=(path,depth,tint)=>{
  const points=path.map(([x,y])=>new THREE.Vector2(x,y));
  const g=new THREE.ShapeGeometry(new THREE.Shape(points));
  add(g.translate(0,0,z+sign*depth),tint);
 };
 function stroke(points,width,depth,tint){
  const curve=new THREE.CatmullRomCurve3(points.map(([x,y])=>new THREE.Vector3(x,y,z+sign*depth)));
  const verts=[],u=new THREE.Vector3(),v=new THREE.Vector3(),offset=new THREE.Vector3(),count=(points.length-1)*2;
  for(let j=0;j<=count;j++){
   const p=curve.getPoint(j/count),d=curve.getTangent(j/count);
   offset.set(d.y,-d.x,0).multiplyScalar(width*.5);
   const a=p.clone().sub(offset),b=p.add(offset);
   if(j)verts.push(...u,...v,...a,...a,...v,...b);
   u.copy(a);v.copy(b);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(verts.length/3*2),2));
  g.computeVertexNormals();add(g,tint);
 }
 const arch=[[-.68,2.78],[-.48,2.828],[-.318,3.02],[-.19,3.074],[.19,3.074],[.318,3.02],[.48,2.828],[.68,2.78]];
 // A layered backboard keeps the relief firmly seated over the beam.
 const back=new THREE.ExtrudeGeometry(new THREE.Shape(arch.map(([x,y])=>new THREE.Vector2(x,y))),{depth:.156,bevelEnabled:false});
 add(back.translate(0,0,sign*1.439-.078),'#972e1d');
 plate([[-.52,2.797],[-.314,2.97],[-.218,3.026],[.218,3.026],[.314,2.97],[.52,2.797]],.003,base);
 stroke(arch,.03,.006,'#ca4d25');
 stroke([[-.48,2.799],[-.29,2.974],[-.2,3.021],[0,3.027],[.2,3.021],[.29,2.974],[.48,2.799]],.012,.010,cream);
 for(const side of [-1,1]){
  const path=[[.065,2.862],[.195,2.947],[.307,2.904],[.316,2.845],[.202,2.837],[.224,2.888]];
  stroke(path.map(([x,y])=>[x*side,y]),.036,.013,green);
  stroke(path.map(([x,y])=>[x*side,y+.013]),.008,.017,cream);
  plate([[.035,2.87],[.14,2.833],[.16,2.813],[.065,2.823],[.029,2.838]].map(([x,y])=>[side*x,y]),.013,'#4578a8');
 }
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3;
  const petal=new THREE.CircleGeometry(.038,8).scale(.75,1,1).rotateZ(a);
  add(petal.translate(.053*Math.sin(a),2.91-.053*Math.cos(a),z+sign*.021),i%2?'#cf5439':'#ca7128');
 }
 add(new THREE.CircleGeometry(.043,12).translate(0,2.91,z+sign*.024),gold);

 // Gold end grain and an incised green scroll on the bracket ends.
 for(const side of [-1,1]){
  const x=side*2.1,zz=sign*1.64;
  add(new THREE.BoxGeometry(.17,.224,.084).translate(x,2.61,zz),gold);
  for(let i=0;i<3;i++)add(new THREE.BoxGeometry(.16,.012,.094).translate(x,2.56+.055*i,zz),'#b58537');
  const horn=[[2.26,2.522],[2.35,2.522],[2.391,2.658],[2.493,2.751],[2.276,2.734]];
  plate(horn.map(([x,y])=>[side*x,y]),0,cream);
  plate(horn.map(([x,y])=>[side*(x*.86+.328),y*.88+.317]),.004,green);
  stroke([[2.298,2.595],[2.347,2.59],[2.323,2.653],[2.414,2.711]].map(([x,y])=>[side*x,y]),.012,.009,'#233e6c');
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
