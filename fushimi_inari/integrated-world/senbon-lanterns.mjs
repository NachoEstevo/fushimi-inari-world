import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Compact suspended fittings at the inner edge of the nuki. Keep a clear
// central channel even on a low crossbar. All eight share the two materials
// and use the viewer's existing three-light pool at night.
export function senbonLanterns(root,legacy,emitters,washi=null){
  const parts=[];
  const box=(w,h,d,x,y,z)=>parts.push(new THREE.BoxGeometry(w,h,d).translate(x,y,z));
  const tier=(top,base,h,y)=>{
    const g=new THREE.CylinderGeometry(top/Math.SQRT2,base/Math.SQRT2,h,4);
    g.rotateY(Math.PI/4);g.translate(0,y,0);parts.push(g);
  };
  box(.048,.023,.058,0,.185,0);
  parts.push(new THREE.TorusGeometry(.021,.005,5,10).translate(0,.155,0));
  tier(.03,.055,.033,.13);
  tier(.054,.223,.053,.095);
  tier(.235,.2,.014,.064);
  box(.171,.018,.171,0,.048,0);
  for(const side of [-1,1]){
    for(const other of [-1,1])box(.014,.128,.014,.072*side,-.02,.072*other);
    box(.006,.117,.006,.071*side,-.02,0);
    box(.006,.117,.006,0,-.02,.071*side);
  }
  box(.15,.008,.15,0,-.043,0);
  box(.177,.018,.177,0,-.086,0);
  tier(.161,.075,.035,-.112);
  tier(.032,.022,.031,-.14);
  const frame=mergeGeometries(parts),shade=new THREE.BoxGeometry(.141,.122,.141).translate(0,-.020,0);
  for(const g of parts)g.dispose();
  let patina=legacy.materials.blackNemakiMat;
  if(washi){
    patina=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.31,roughness:.61});
    const p=frame.attributes.position,a=frame.attributes.normal;
    const color=new THREE.BufferAttribute(new Float32Array(p.count*3),3);
    const brass=new THREE.Color(0xb89252),verdigris=new THREE.Color(0x46534b),metal=new THREE.Color(0x302924);
    for(let i=0;i<p.count;i++){
      const y=p.getY(i),gilt=y<-.129||y>.12&&y<.18||y>.05&&y<.058||y<-.075&&y>-.084;
      const tint=gilt?brass:y>.056&&y<.121?verdigris:metal;
      const light=.85+.23*a.getY(i);
      color.setXYZ(i,tint.r*light,tint.g*light,tint.b*light);
    }
    frame.setAttribute('color',color);
  }
  return (m,index,halfSpan,underside)=>{
    const fixture=new THREE.Group();fixture.name='Senbon · tsuri-dōrō';
    const bronze=new THREE.Mesh(frame,patina),paper=new THREE.Mesh(shade,washi??legacy.materials.lanternGlowMat);
    bronze.castShadow=true;bronze.receiveShadow=true;
    fixture.add(bronze,paper);
    const x=(index===0?-1:1)*(halfSpan-.255),y=underside-.192;
    fixture.applyMatrix4(m.clone().multiply(new THREE.Matrix4().makeTranslation(x,y,0)));
    root.add(fixture);
    emitters.push(new THREE.Vector3(x*.76,y-.185,0).applyMatrix4(m).toArray());
  };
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
