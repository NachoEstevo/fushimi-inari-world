import * as THREE from 'three/webgpu';
import {cameraPosition,positionWorld,uniform,texture,fwidth,smoothstep,vec2,vec3,vec4,mix,abs} from 'three/tsl';
import {towerSections} from './kyoto-tower.mjs';

// One cached elevation of the opposite block, in the tower's vertical
// plane. Parallax comes from the reflected view ray, never another camera.
// The silhouette follows the same profile used to build the steel shell.
function reflectionMap(skyline){
 const canvas=globalThis.document?.createElement('canvas');
 if(!canvas?.getContext)return;
 canvas.width=1536;canvas.height=512;
 const c=canvas.getContext('2d');if(!c)return;
 c.translate(768,480);c.scale(3,-3);
 const sky=c.createLinearGradient(0,0,0,160);
 sky.addColorStop(0,'#c3d1cf');sky.addColorStop(.42,'#81acca');sky.addColorStop(1,'#427da8');
 c.fillStyle=sky;c.fillRect(-256,-12,512,173);
 let seed=4387;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<135;i++){
  const x=rand()*512-256,y=24+rand()*121,w=rand()*23+6,h=w*(.19+rand()*.22);
  const cloud=c.createRadialGradient(x,y,0,x,y,w);
  cloud.addColorStop(0,'#f3eee589');cloud.addColorStop(1,'#dee2df00');
  c.save();c.translate(x,y);c.scale(1,h/w);c.translate(-x,-y);
  c.fillStyle=cloud;c.fillRect(x-w,y-w,2*w,2*w);c.restore();
 }
 for(const [left,right,height] of skyline){
  const w=right-left,u=left+1216.98;
  c.fillStyle=['#939998','#737c7f','#bab1a3','#748388','#82878a'][Math.floor(rand()*5)];
  c.fillRect(u,0,w,height);
  for(let y=1;y<height-1.8;y+=3.2){
   for(let a=u+1;a<u+w-1.8;a+=2.8){
    c.fillStyle=rand()<.16?'#a5ada6':'#3d515f';c.fillRect(a,y,1.9,1.7);
   }
  }
 }
 c.fillStyle='#bdb9ac';c.fillRect(-27,-6,54,38);
 c.fillStyle='#526678';
 for(let i=0;i<9;i++)c.fillRect(-27,i*3.58,54,1.58);
 for(let i=1;i<towerSections.length;i++){
  const [y,r,color]=towerSections[i-1],[v,s]=towerSections[i];
  c.beginPath();c.moveTo(-r,y);c.lineTo(r,y);c.lineTo(s,v);c.lineTo(-s,v);c.closePath();
  c.fillStyle=Array.isArray(color)?'#344f5a':color;c.fill();
  c.lineWidth=.15;c.strokeStyle=c.fillStyle;c.stroke();
 }
 c.fillStyle='#776e5e';c.fillRect(-256,-12,512,14);
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 map.name='Karasuma · reflected skyline';map.anisotropy=4;
 return map;
}

export function stationGlass(skyline){
 const map=reflectionMap(skyline);
 const material=new THREE.MeshBasicNodeMaterial({side:THREE.DoubleSide,color:'#324956'});
 const tint=uniform(new THREE.Color()),night=uniform(0),wet=uniform(0);
 if(map){
  // Anti-alias a 1.44 m mullion grid at oblique angles. Panel-size offsets
  // introduce very small differences between panes of the curtain wall.
  const grid=vec2(positionWorld.x.add(1254),positionWorld.y.sub(30)).div(1.44);
  const cell=grid.floor(),step=fwidth(grid).max(.0001).min(.34);
  const edge=abs(grid.fract().sub(.5)).oneMinus().sub(.5);
  const pane=smoothstep(vec2(.002),step.add(.019),edge);
  const jitter=cell.x.mul(.383).add(cell.y.mul(.781)).fract().sub(.5);
  const view=positionWorld.sub(cameraPosition);
  const dist=positionWorld.z.add(2272.3).div(view.z.max(.2));
  const opposite=positionWorld.xy.add(view.xy.mul(dist));
  const coord=opposite.add(vec2(1216.98,-20)).add(jitter.mul(.36)).div(vec2(512,512/3)).add(vec2(.5,0));
  const sample=texture(map,coord.clamp(.001,.999)).rgb;
  const overcast=mix(sample,vec3(sample.dot(vec3(.22,.71,.07))).mul(.59),wet.mul(.72));
  const reflection=overcast.mul(tint).mul(jitter.mul(.12).add(.84));
  // The concourse lights sit in horizontal groups behind the mullions.
  // Stagger the room widths and keep a dark band at each floor slab.
  const floor=cell.y.div(3).floor();
  const room=cell.x.add(floor.mul(1.7)).div(4).floor();
  const seed=room.mul(.173).add(floor.mul(.611)).add(room.mul(floor).mul(.083)).fract();
  const inside=seed.greaterThan(.704).and(cell.y.sub(floor.mul(3)).equal(1));
  const lamps=vec3(.67,.42,.19).mul(inside.select(seed.mul(.49),.003)).mul(night);
  const beacon=sample.r.sub(.76).max(0).mul(night).mul(1.9);
  const film=reflection.add(lamps).add(sample.mul(beacon)).add(vec3(.006,.014,.02));
  const frame=vec3(.023,.036,.039).add(tint.mul(.029));
  material.colorNode=vec4(mix(frame,film,pane.x.mul(pane.y)),1);
 }
 return {material,
  setLight(value,rain){
   wet.value=rain;night.value=value>.8?.81:value>.3?.22:.012;
   tint.value.set(value>.8?'#384b60':value>.3?'#da9f85':'#a7c0cd');
  },
  dispose(){material.dispose();map?.dispose();}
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
