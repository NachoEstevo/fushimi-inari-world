import * as THREE from 'three/webgpu';
import {uniform,texture,positionWorld,cameraPosition,vec2,vec3,mix,smoothstep} from 'three/tsl';
import {waterRipples} from './water-ripples.mjs';
import {pondLevel,corridor} from './kyoto-shosei-access.mjs';
import {faces} from './kyoto-shosei-terrain.mjs';

// Four horizontal sections through the actual grove. Their horizontal
// offset under reflection depends on eye position and the height of the
// object. This keeps the silhouettes tied to the shore without a second
// camera, a scene copy, or per-frame texture work.
function sections(plan,forest){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas?.getContext)return;
 canvas.width=canvas.height=512;
 const c=canvas.getContext('2d');if(!c)return;
 const trace=ring=>ring.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));
 function disk(x,z,r,ink){
  c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fillStyle=ink;c.fill();
 }
 for(let i=0;i<4;i++){
  const a=(i%2)*256,b=i>1?256:0,h=[.56,2.15,4.5,7.77][i];
  c.save();c.beginPath();c.rect(a,b,256,256);c.clip();
  c.setTransform(256/192,0,0,256/224,a+960*256/192,b+2798*256/224);
  if(i===0){
   for(const ring of [plan.pond.outer,...plan.pond.inner,...plan.pools]){
    c.beginPath();trace(ring);c.lineWidth=1.67;c.strokeStyle='#4a5641';c.stroke();
   }
   for(const t of forest.clipped)disk(t.x,t.z,t.r,'#5a773c');
  }
  for(const {id,points} of plan.buildings){
   if(h>6)continue;
   if(i===1&&id=== 'way/1107969842'){
    for(const [x,z] of points)disk(x,z,.43,'#775934');
    continue;
   }
   c.beginPath();trace(points);c.fillStyle=i===2?'#595e5a':'#795e45';c.fill();
  }
  for(const bridge of plan.bridges){
   if(i>0&&!(i===2&&bridge.id===corridor))continue;
   c.beginPath();trace(bridge.line);c.lineWidth=bridge.r*2;c.strokeStyle=i?'#565957':'#67523d';c.stroke();
  }
  for(const t of forest.tall){
   if(h>t.h*1.12)continue;
   if(h<t.h*.36){disk(t.x,t.z,.43,'#534a38');continue;}
   const r=t.r*Math.min(1,(t.h*1.22-h)/t.h*3);
   disk(t.x,t.z,r*.81,t.pine?'#38543a':'#576e38');
   for(let j=0;j<5;j++){
    const k=t.yaw+j*2.4;
    disk(t.x+Math.cos(k)*r*.76,t.z+Math.sin(k)*r*.76,r*.42,t.pine?'#4a6637':'#799349');
   }
  }
  c.restore();
 }
 const map=new THREE.CanvasTexture(canvas);
 map.name='Shōsei-en · reflected garden';map.colorSpace=THREE.SRGBColorSpace;map.flipY=false;
 map.generateMipmaps=false;map.minFilter=THREE.LinearFilter;
 return map;
}

function poolMaterial(plan,forest,lake){
 const material=new THREE.MeshBasicNodeMaterial({color:'#477571',side:THREE.DoubleSide});
 const map=sections(plan,forest);
 if(!map)return {material,setLight(){},dispose(){material.dispose();}};
 const t=lake?.userData?.waterAppearance?.uniforms?.uWaTime??uniform(0);
 const light=uniform(new THREE.Color()),bed=uniform(new THREE.Color()),storm=uniform(0);
 const p=positionWorld.xz,view=positionWorld.sub(cameraPosition);
 const ray=view.normalize(),field=waterRipples();
 const near=texture(field,p.mul(vec2(.162,.24)).add(t.mul(vec2(.012,.019))));
 const fine=texture(field,p.yx.mul(vec2(.317,.348)).sub(t.mul(vec2(.047,.057))));
 const slope=near.rg.add(fine.gr.mul(.45)).sub(.725).mul(storm.mul(.035).add(.021));
 const angle=slope.x.sub(ray.y).max(.047);
 const delta=ray.xz.div(angle).add(slope.mul(1.7));
 let scene=vec3(.53,.72,.80).sub(angle.mul(vec3(.34,.23,.14)));
 for(const i of [3,2,1,0]){
  const height=[.56,2.15,4.5,7.77][i];
  const hit=p.add(delta.mul(height)).add(vec2(960,2798)).div(vec2(192,224)).clamp(.008,.992);
  const plane=texture(map,hit.mul(.5).add(vec2((i%2)*.5,i>1?.5:0)));
  scene=mix(scene,plane.rgb,plane.a);
 }
 const base=bed.mul(near.b.mul(.26).add(.88));
 const reflection=mix(scene,vec3(scene.dot(vec3(.26,.61,.13))),storm.mul(.51)).mul(light);
 const sheen=smoothstep(.04,.71,angle).mul(-.52).add(.76);
 const glint=smoothstep(.76,.97,near.b.mul(.56).add(fine.b.mul(.44))).mul(.066);
 material.colorNode=mix(base,reflection,sheen).add(light.mul(glint));
 return {material,
  setLight(value,rain=0){
   light.value.set(value>.8?'#374f70':value>.3?'#ffc293':'#d7e6ef');
   bed.value.set(value>.8?'#122331':value>.3?'#425d55':'#335d51');
   storm.value=rain;
  },
  dispose(){material.dispose();map.dispose();}
 };
}

export function pond(root,plan,forest,lake){
 const positions=[];
 const emit=tri=>{for(const [x,z] of tri)positions.push(x,pondLevel,z);};
 faces(plan.pond.outer,plan.pond.inner,emit);
 for(const pool of plan.pools)faces(pool,[],emit);
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.computeBoundingSphere();
 const finish=poolMaterial(plan,forest,lake);
 const mesh=new THREE.Mesh(geometry,finish.material);
 mesh.name='Shōsei-en · Ingetsu-chi and garden pools';
 mesh.matrixAutoUpdate=false;root.add(mesh);
 return {mesh,...finish};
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
