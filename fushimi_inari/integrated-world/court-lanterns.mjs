import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Gate and trail stone lanterns. Reuse a single indexed assembly across
// the original placements. The light and collider stay in the old frame.
function carvedGranite(){
  const parts=[];
  function part(g,color){
    const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    const c=new THREE.Color(color),paint=new Float32Array(3*p.count);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const edge=.8+.12*Math.sin(x*6+z*5+y*4)+.18*n.getY(i);
      const foot=y<.33?Math.min(1,.59+1.25*y):1;
      const tone=edge*foot;
      paint[3*i]=tone*c.r;paint[3*i+1]=tone*c.g;paint[3*i+2]=tone*c.b;
      uv.setXY(i,Math.abs(n.getY(i))>.7?x:x+z,Math.abs(n.getY(i))>.7?z:y);
    }
    g.setAttribute('color',new THREE.BufferAttribute(paint,3));
    parts.push(g);
  }
  function block(w,h,d,x,y,z,c,open=false){
    const geo=new THREE.BoxGeometry(w,h,d);
    if(open){
      // Vertical bars terminate inside the sill and cap. Only the four
      // visible sides need geometry, even for the closest lanterns.
      const n=geo.attributes.normal;
      geo.setIndex(Array.from(geo.index.array).filter(i=>!n.getY(i)));
      geo.clearGroups();
    }
    part(geo.translate(x,y,z),c);
  }
  const tier=(lo,hi,y,h,c,sides=8)=>part(new THREE.CylinderGeometry(hi,lo,h,sides,1,true)
    .rotateY(Math.PI/sides).translate(0,y+h/2,0),c);
  const moss='#a7ab8a',light='#ebe7d9',sand='#cbc8b9',dark='#757569';
  block(.72,.164,.72,0,.075,0,moss);
  tier(.49,.386,.157,.094,sand,4);
  block(.553,.066,.553,0,.278,0,light);
  tier(.289,.201,.311,.062,dark);
  tier(.201,.176,.373,.736,light);
  tier(.176,.268,1.109,.071,sand);
  tier(.268,.332,1.18,.104,dark);
  block(.666,.099,.666,0,1.315,0,light);
  block(.518,.042,.518,0,1.386,0,dark);
  // Four open windows, recessed luminous core, rebated rails and posts.
  for(const s of [-1,1]){
    for(const t of [-1,1])block(.084,.332,.084,.208*s,1.571,.208*t,sand,true);
    for(const j of [-1,0,1]){
      block(.014,.33,.017,.088*j,1.57,.212*s,dark,true);
      block(.017,.33,.014,.212*s,1.57,.088*j,dark,true);
    }
  }
  block(.534,.045,.534,0,1.755,0,dark);
  // Upswept corners on all four planes, with a separate drip course.
  const roof=new THREE.BufferGeometry(),position=[],index=[];
  const levels=[[.267,1.773,0],[.438,1.773,.044],[.438,1.819,.044],[.234,1.921,.008],[.107,2.005,0]];
  for(let i=0;i<levels.length;i++){
    const [r,y,rise]=levels[i];
    for(let j=0;j<16;j++){
      const a=(j-2)*Math.PI/8,x=Math.cos(a),z=Math.sin(a),d=r/Math.max(Math.abs(x),Math.abs(z));
      position.push(x*d,y+rise*Math.pow(Math.min(Math.abs(x),Math.abs(z))*Math.SQRT2,3),z*d);
      const k=i*16+j,h=i*16+(j+1)%16;
      if(i)index.push(k-16,k,h,h,h-16,k-16);
    }
  }
  roof.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  roof.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(position.length/3*2),2));
  roof.setIndex(index);roof.computeVertexNormals();part(roof,moss);
  block(.218,.017,.218,0,2.004,0,moss);
  tier(.107,.098,2.008,.04,light);
  tier(.098,.119,2.048,.077,sand);
  tier(.119,0,2.125,.14,light);
  const result=mergeGeometries(parts);parts.forEach(p=>p.dispose());return result;
}

function isLamp(g,m){
  if(!g.isGroup||g.userData.zone==='entrance'||g.userData.pathClearance!==2.2||g.children.length!==6)return false;
  const [a,b,c,d,e,f]=g.children.map(o=>o.geometry?.parameters);
  return a?.width===.72&&b?.radiusTop===.16&&c?.height===.14&&d?.width===.42&&
    e?.radius===.64&&f?.radius===.11&&g.children[3].material===m.lanternGlowMat;
}

export function refineCourtLanterns(legacy){
  const m=legacy.materials,lamps=legacy.scene.children.filter(g=>isLamp(g,m));
  if(!lamps.length)return {lamps:0};
  // The old pair centred at ±6.6 m passes through the Honden plinth,
  // emerging between its two rails. Remove body, warm emitter and obstacle
  // together only if the complete authored pair is present in the exporter.
  const buried=(x,z)=>Math.abs(x)===6.6&&z===-35.5;
  const pair=lamps.filter(o=>buried(o.position.x,o.position.z));
  const lights=legacy.lanternPointLights.filter(o=>buried(o.position.x,o.position.z));
  const obstacles=legacy.colliders.filter(c=>c.args.at(-1)==='lantern'&&buried(c.args[0],c.args[1]));
  const retire=pair.length===2&&lights.length===2&&obstacles.length===2;
  if(retire){
    for(const lamp of pair){
      lamp.removeFromParent();
      for(const mesh of lamp.children)mesh.geometry.dispose();
    }
    for(const light of lights)light.removeFromParent();
    legacy.lanternPointLights=legacy.lanternPointLights.filter(o=>!lights.includes(o));
    legacy.colliders=legacy.colliders.filter(c=>!obstacles.includes(c));
  }
  const stone=carvedGranite(),paper=new THREE.BoxGeometry(.378,.336,.378);
  const material=new THREE.MeshStandardMaterial({
    name:'Granite · ishidorō',map:m.entryStoneMat.map,vertexColors:true,roughness:.93
  });
  for(const fixture of lamps){
    if(retire&&pair.includes(fixture))continue;
    const [body,post,platform,glow,cap,finial]=fixture.children;
    for(const mesh of fixture.children)mesh.geometry.dispose();
    fixture.remove(post,platform,cap,finial);
    body.geometry=stone;body.material=material;body.position.y=0;
    glow.geometry=paper;glow.position.y=1.57;
    fixture.name='Ishidorō · freestanding stone lantern';
  }
  const retired=retire?2:0;
  return {lamps:lamps.length-retired,retired,triangles:(paper.index.count+stone.index.count)/3};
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
