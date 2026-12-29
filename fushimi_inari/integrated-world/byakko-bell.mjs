import * as THREE from 'three';
import {createActivity} from './activity-state.mjs';
import {staticParts,shide} from './mountain-landmarks-geometry.mjs';

function prayerCord(){
  const points=[],colors=[],indices=[];
  const shade=['#b32417','#df3d15','#efb238','#fbf1d6'].map(c=>new THREE.Color(c));
  let row=0;
  for(const [h,r] of [[.38,.018],[.446,.022],[.47,.017],...Array.from({length:33},(_,i)=>[.5+1.078*i/32,.0145]),[1.588,.039],[1.641,.044],[1.664,.029],[1.861,.06],[1.876,0]]){
    for(let j=0;j<8;j++){
      const angle=Math.PI*(j*.25+(h-.5)*3.5);
      points.push(r*Math.cos(angle),-h,r*Math.sin(angle));
      const color=h<.47||h>1.582&&h<1.65?shade[2]:shade[j%4===3?3:j%2];
      colors.push(color.r,color.g,color.b);
      if(row){
        const v=row*8+j,w=row*8+(j+1)%8;
        indices.push(v-8,v,w,v-8,w,w-8);
      }
    }
    row++;
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
  return new THREE.Mesh(geo,new THREE.MeshStandardMaterial({roughness:.89,vertexColors:true,side:THREE.DoubleSide}));
}

// Preserve the legacy inspector and sound target. The pivot is the hook,
// not the middle of the rope. Nothing changes while the bell is at rest.
export function byakkoBell(group,target,frame,m,now=()=>performance.now()){
  target.geometry.dispose();
  const profile=[[0,-.418],[.067,-.408],[.089,-.38],[.101,-.32],[.111,-.31],[.111,-.289],
    [.098,-.277],[.091,-.216],[.064,-.185],[.031,-.169],[.029,-.152],[0,-.152]];
  target.geometry=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),16);
  target.name='Byakko-sha · suzu';
  target.material=m.goldMat;target.position.set(0,2.549,2.118);
  target.castShadow=target.receiveShadow=true;
  target.add(prayerCord());group.add(target);
  const moving=staticParts(target);
  for(let i=0;i<3;i++)moving.put(new THREE.TorusGeometry(.037,.008,4,9).rotateY(i%2?1.25:.19).translate(0,-.023-i*.061,0),m.blackNemakiMat);
  moving.put(new THREE.TorusGeometry(.104,.008,4,16).rotateX(1.571).translate(0,-.297,0),m.goldMat);
  moving.flush();
  for(let i=-10;i<10;i++){
    const strand=j=>[.097*j,2.47+.131*(j/10)**2,2.059];
    frame.beam(strand(i),strand(i+1),.019,m.goldMat,.019,5);
  }
  for(const side of [-1,1]){
    shide(frame,side*.571-.091,2.516,2.097,.687,m.plasterMat,'+z');
    frame.beam([side*.37,2.492,2.06],[side*.37,2.184,2.06],.013,m.goldMat,.041,7);
  }
  const activity=createActivity(1800),data=target.userData.interactable;
  let movingBell=false,camera;
  const observer=new THREE.Vector3();
  data.isAvailable=()=>!camera||group.worldToLocal(observer.copy(camera.position)).z>1.906;
  data.prompt='Ring the bell';data.reach=2.14;
  data.directAction=()=>{
    if(!activity.start(now()))return 'The bell is still ringing.';
    movingBell=!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    target.rotation.z=0;
    data.onTrigger?.();
    return 'The bell rings gently.';
  };
  return {object:target,run(view){
    camera=view;
    if(!movingBell)return;
    const t=activity.progress(now());
    target.rotation.z=.089*Math.sin(t*4*Math.PI)*(1-t)**2;
    if(t===1)movingBell=false;
  }};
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
