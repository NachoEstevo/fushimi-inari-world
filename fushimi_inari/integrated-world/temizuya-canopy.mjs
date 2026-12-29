import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {foldedPaperPair,tintJoinery} from './temizuya-joinery.mjs';
import {carvedCrossbeam} from './temizuya-beam-carving.mjs';
import {roofHeight} from './roof-profile.mjs';

// Video FmRyJ-RtBPg, 00:35–00:50: curved copper roof, exposed red frame,
// shimenawa and paper streamers. Dimensions fit the inherited pavilion footprint.
export function refineTemizuyaCanopy(group){
  if(group.getObjectByName('Temizuya photo-backed canopy'))return;
  const roof=group.children.find(o=>o.geometry?.parameters?.width===6.2);
  const ridge=group.children.find(o=>o.geometry?.parameters?.width===6.4);
  if(!roof)return;
  roof.removeFromParent();ridge?.removeFromParent();
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#739387';ctx.fillRect(0,0,256,256);
  let seed=184;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<1800;i++){
    ctx.fillStyle=i%3?'rgba(35,66,47,.08)':'rgba(188,166,94,.12)';
    ctx.fillRect(random()*256,random()*256,2+random()*8,1+random()*16);
  }
  ctx.strokeStyle='rgba(27,48,36,.31)';ctx.lineWidth=1;
  for(let y=4;y<256;y+=4){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(256,y);ctx.stroke();}
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const copper=new THREE.MeshStandardMaterial({map,roughness:.67,metalness:.38,side:THREE.DoubleSide});
  const edge=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:.2,side:THREE.DoubleSide});
  const red=new THREE.MeshStandardMaterial({color:'#b33924',roughness:.8});
  const straw=new THREE.MeshStandardMaterial({color:'#b7a071',roughness:1});
  const paper=new THREE.MeshStandardMaterial({color:'#f0eee4',roughness:1,side:THREE.DoubleSide});
  const details=new THREE.Group();details.name='Temizuya photo-backed canopy';group.add(details);
  const batches=new Map();
  const part=(geo,mat,tint='#34483f')=>{
    if(geo.index){const old=geo;geo=old.toNonIndexed();old.dispose();}
    if(mat===edge)tintJoinery(geo,tint);
    if(!batches.has(mat))batches.set(mat,[]);
    batches.get(mat).push(geo);
  };
  const box=(w,h,d,x,y,z,mat)=>part(new THREE.BoxGeometry(w,h,d).translate(x,y,z),mat);
  const height=(z,x=0)=>2.85+roofHeight(z/2.3,1.05)+.10*Math.pow(Math.abs(x/3.1),6);
  const line=(points,r,mat)=>{
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    part(new THREE.TubeGeometry(curve,24,r,5,false),mat);
  };
  const vertices=[],uv=[];
  const widthSegments=24,depthSegments=32;
  for(let i=0;i<depthSegments;i++)for(let j=0;j<widthSegments;j++){
    const z=-2.3+i*4.6/depthSegments,next=z+4.6/depthSegments,x0=-3.1+j*6.2/widthSegments,x1=x0+6.2/widthSegments;
    // Counterclockwise from above: top normals point out of the roof.
    for(const [x,t]of [[x0,z],[x0,next],[x1,z],[x1,z],[x0,next],[x1,next]]){vertices.push(x,height(t,x),t);uv.push((x+3.1)/6.2,(t+2.3)/4.6);}
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  // Photo DSC0677 shows a pale soffit behind the red rafters. It follows the
  // same curved skin with a small thickness offset, never a floating flat cap.
  const soffit=geo.clone(),sp=soffit.getAttribute('position'),su=soffit.getAttribute('uv');
  // Reverse triangle winding, not just material side, for the visible underside.
  for(let i=0;i<sp.count;i+=3){
    const px=sp.getX(i+1),py=sp.getY(i+1),pz=sp.getZ(i+1),u=su.getX(i+1),v=su.getY(i+1);
    sp.setXYZ(i+1,sp.getX(i+2),sp.getY(i+2),sp.getZ(i+2));sp.setXYZ(i+2,px,py,pz);
    su.setXY(i+1,su.getX(i+2),su.getY(i+2));su.setXY(i+2,u,v);
  }
  soffit.translate(0,-.085,0);soffit.computeVertexNormals();
  part(geo,copper);part(soffit,paper);
  // Horizontally folded copper courses follow the raised eaves on both sides.
  for(const side of [-1,1])for(let i=1;i<19;i++){
    const z=side*i*2.3/19,crease=new THREE.PlaneGeometry(6.2,.017,14);
    const pos=crease.attributes.position;
    for(let j=0;j<pos.count;j++){
      const x=pos.getX(j);
      pos.setXYZ(j,x,height(z,x)+pos.getY(j),z);
    }
    crease.computeVertexNormals();part(crease,edge,'#4c625a');
  }
  for(const x of [-3.12,3.12])line(Array.from({length:17},(_,i)=>{const z=-2.3+i*4.6/16;return [x,height(z,x)-.04,z];}),.09,red);
  box(6.32,.158,.18,0,3.96,0,edge);
  part(new THREE.BoxGeometry(6.43,.046,.241).translate(0,4.044,0),edge,'#536a62');
  for(const x of [-3.12,3.12]){
    part(new THREE.BoxGeometry(.164,.247,.25).translate(x,3.994,0),edge,'#5b786b');
    for(const sign of [-1,1]){
      part(new THREE.CircleGeometry(.057,12).translate(x,3.988,sign*.126),edge);
      part(new THREE.CircleGeometry(.034,10).translate(x,3.988,sign*.127),edge,'#79917d');
    }
  }
  for(const z of [-1.4,1.4]){
    box(4.65,.24,.22,0,2.67,z,red);
    for(const x of [-2.1,2.1])box(.52,.17,.46,x,2.51,z,red);
  }
  // The inherited columns meet the lower crossbeams at y=2.775, but the
  // curved rafters sit higher. Carry each purlin down to that beam with four
  // short timber supports. Both purlins touch the underside of the rafters;
  // they are structural infill, not a second floating roof.
  for(const z of [-1.4,1.4]){
    const purlinTop=height(z)-.175, purlinBottom=purlinTop-.15;
    box(4.65,.15,.18,0,(purlinTop+purlinBottom)/2,z,red);
    for(const x of [-2.1,2.1]){
      const beamTop=2.79;
      box(.24,purlinBottom-beamTop+.01,.24,x,(beamTop+purlinBottom)/2,z,red);
    }
  }
  // Each curved timber is a single segmented solid, without internal caps.
  for(let x=-2.9;x<3;x+=.32){
    const rafter=new THREE.BoxGeometry(.07,.07,4.5,1,1,16),pos=rafter.attributes.position;
    for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)+height(pos.getZ(i),x)-.14);
    rafter.computeVertexNormals();part(rafter.translate(x,0,0),red);
    for(const side of [-1,1])for(const t of [1.943,2.25]){
      const top=height(t,x)-.14;
      part(new THREE.BoxGeometry(.079,.092,.074).translate(x,top,side*t),edge,'#e6b44d');
    }
  }
  for(const sign of [-1,1]){
    const z=sign*1.614;
    carvedCrossbeam(sign,(g,tint)=>part(g,edge,tint));
    line([[-2.15,2.65,z],[0,2.503,z],[2.15,2.65,z]],.014,straw);
    for(let i=0;i<18;i++){
      const x=-1.92+i*.226,top=2.503+.032*x*x;
      const h=.132+.041*Math.sin(i*3.51)+.019*(i%3);
      const tie=new THREE.CylinderGeometry(.006,.003,h,4,1,true);
      part(tie.rotateZ(.083*Math.sin(i)).translate(x,top-h/2,z),straw);
    }
    for(const x of [-.74,.74])part(foldedPaperPair(x,2.523,z,sign,.27),paper);
    // Dark stepped fascia, pale reveal and a red carrier below the rafter tips.
    for(const [w,h,d,offset,drop,tint]of [
      [6.27,.123,.09,2.281,.046,'#31423e'],[6.302,.024,.116,2.286,-.012,'#617d71'],
      [6.24,.019,.103,2.286,.105,'#a69e87'],[6.13,.073,.13,2.166,.184,'#b33924']
    ]){
      const beam=new THREE.BoxGeometry(w,h,d,16),p=beam.attributes.position;
      for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+height(offset,p.getX(i))-drop);
      beam.computeVertexNormals();part(beam.translate(0,0,sign*offset),edge,tint);
    }
  }
  for(const x of [-2.1,2.1])for(const z of [-1.4,1.4]){
    part(new THREE.CylinderGeometry(.167,.198,.064,16).translate(x,.306,z),edge,'#88837a');
    part(new THREE.CylinderGeometry(.151,.163,.021,16).translate(x,.346,z),edge,'#514743');
    box(.32,.12,.42,x,2.39,z,red);
    box(.48,.08,.30,x,2.31,z,red);
    box(.30,.045,.32,x,2.26,z,straw);
    box(.19,.202,.47,x,2.61,z,red);
    box(.338,.128,.225,x+Math.sign(x)*.219,2.68,z,red);
  }
  let pieces=0,verticesCount=0;
  for(const [mat,parts]of batches){const merged=mergeGeometries(parts);pieces+=parts.length;parts.forEach(g=>g.dispose());if(!merged)throw Error('Temizuya canopy geometry merge failed');verticesCount+=merged.getAttribute('position').count;const mesh=new THREE.Mesh(merged,mat);mesh.castShadow=true;mesh.receiveShadow=true;details.add(mesh);}
  details.userData={sourcePhoto:'https://fushimiinari-guide.com/wp-content/uploads/DSC_0677-2_20190331.jpg',earlierReference:'FmRyJ-RtBPg 00:35-00:50',provenance:'Observed copper roof, dark fascia, raised corners, pale soffit, red rafters with pale ends, purlins, vertical timber supports layered bearing joinery and polychrome carved panels. Dimensions estimated within inherited 6.2x4.6m canopy envelope. Basin, interaction roots, terrain, columns and collisions retained.',materialBatches:batches.size,sourcePieces:pieces,vertices:verticesCount,roofGrid:[widthSegments,depthSegments],soffitOffset:.085};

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
