import {MathUtils,Ray,Vector3} from 'three';

const {smoothstep:ramp,clamp}=MathUtils;
const soft=t=>Math.exp(-t*t);
const clothing=new Set(['Tee','Shirt','Cardigan','Clothes','Pants','Band','Apron','Backpack','Scarf','Visor']);

// Sample a window of sky above each cheek at export time. The part and
// fringe differ between rigs. Distance falloff and a broad source keep
// the shade soft enough for a sweep of the fringe or a moving eyelid.
function hairShadow({position,index}){
 const triangles=[],sky=[],ray=new Ray(),hit=new Vector3();
 for(let i=0;i<index.length;i+=3){
  const tri=index.slice(i,i+3).map(j=>new Vector3().fromArray(position,j*3));
  if(tri.some(p=>p.z>-.055))triangles.push(tri);
 }
 for(let i=-3;i<=3;i++)for(let j=0;j<5;j++){
  sky.push(new Vector3(i*.21,1,.008+j*.206).normalize());
 }
 return (x,y,z,nx=0,ny=0,nz=0)=>{
  if(y<2.16||z<-.055)return 0;
  // Lift the sample clear of its triangle when baking between locks.
  ray.origin.set(x+.003*nx,y+.003*ny,z+.003*nz);
  let shade=0;
  for(const direction of sky){
   ray.direction.copy(direction);
   let distance=.165;
   for(const [a,b,c]of triangles){
    if(ray.intersectTriangle(a,b,c,false,hit))distance=Math.min(distance,hit.distanceTo(ray.origin));
   }
   shade+=1-ramp(distance,.035,.165);
  }
  return shade/sky.length;
 };
}

function skinTone(bone,x,y,z,ny,nz,shadow){
 const u=Math.abs(x);
 if(bone==='Neck'||bone==='Torso'||bone==='Face'&&y<=2.195&&z<.089&&u<.093){
  const under=ramp(y,1.93,2.12);
  const bounce=.15*Math.max(0,nz);
  return [.82+bounce-.34*under,.71+bounce-.38*under,.7+bounce-.36*under];
 }
 if(bone==='Face'||bone==='Blink'){
  // Use the same field for the cheek surface and both eyelids, so that
  // the moving rim doesn't leave a light seam during a blink.
  const shade=shadow(x,y,z),edge=ramp(u,.111,.225),jaw=1-ramp(y,2.11,2.226);
  const cheek=soft((y-2.274)/.05)*soft((u-.108)/.056);
  const bridge=z>.225&&u<=.025?.13*ny+.04*nz:0;
  const light=1.052-.185*edge-.224*jaw+.078*cheek+bridge-.065*x/.2;
  return [light-.39*shade,light-.57*shade-.08*edge-.09*jaw,light-.53*shade-.085*edge-.075*jaw];
 }
 if(bone.startsWith('Foot.')){
  const sole=ramp(y,-.37,-.307),fold=soft((y+.14)/.08);
  const light=(.52+.48*sole-.27*fold)*(.88+.11*ny+.08*nz);
  return [light,light,light*1.04];
 }
 // The hands are sculpted in the extended bind pose. Shade between
 // fingers and under the cuff. Keep a warm tip on the thumb and fingers.
 const tip=ramp(u,1.385,1.539);
 const crease=soft((u-1.449)/.018)*Math.abs(ny),knuckle=soft((u-1.407)/.031)*Math.abs(nz);
 const light=.925+.14*ny+.12*nz-.23*soft((u-1.235)/.055)-.19*tip*(1-Math.abs(nz))-.12*crease;
 return [light+.064*tip+.065*knuckle,light-.143*tip-.038*knuckle,light-.14*tip];
}

function fabric(name,bone,x,y,z,nx,ny,nz){
 const u=Math.abs(x);
 let light;
 if(/^(Shoulder|UpperArm|LowerArm)/.test(bone)){
  // Inside the sleeve in a relaxed arm pose.
  const fold=soft((u-.84)/.052)+.52*soft((u-1.168)/.04);
  light=.724+.285*ny+.166*nz-.27*fold+.103*soft((u-.345)/.09);
 }else if(y<.965){
  const legs=name==='Pants'?.33*(1-ramp(u,0,.118)):0;
  const fold=soft((y-.343)/.057)+soft((y+.064)/.027);
  light=.8+.134*nz+.123*ny-legs-.125*fold-.34*ramp(y,.74,.985)-.1*(1-ramp(y,-.145,.17));
 }else{
  const collar=soft(u/.186)*soft((y-1.977)/.132);
  const arms=ramp(u,.15,.349)*soft((y-1.52)/.427);
  const hem=soft((y-1.132)/.043)+.55*soft((y-1.46)/.058);
  const seam=soft((u-.195)/.042)*soft((y-1.565)/.282);
  const shoulder=soft((u-.215)/.125)*soft((y-1.865)/.175);
  light=.787+.138*ny+.123*Math.abs(nz)-.121*nx-.465*collar-.467*arms-.19*hem-.129*seam+.21*shoulder;
 }
 if(name==='Apron')light+=.164*nz+.044;
 // A compact palette compresses cleanly. Adjacent vertices still
 // interpolate smoothly along each fold.
 light=Math.round(16*clamp(light,.31,1.13))/16;
 return [light*1.035,light,light+.068*(1-light)];
}

// Linear RGB. Reuse the RGBA bytes already in the rig and never paint
// the eye highlights, ink, glasses or expressions with skin pigment.
export function bakePigment(batches){
 const shadow=hairShadow(batches.get('Hair'));
 for(const [name,{color,position,normal,joints}]of batches){
  if(name!=='Skin'&&name!=='Hair'&&!clothing.has(name))continue;
  for(let i=0,k=0;k<color.length;i+=3,k+=4){
   const [x,y,z]=position.slice(i,i+3),[nx,ny,nz]=normal.subarray(i,i+3);
   let tone;
   if(name==='Skin'){
    const bone=joints[k];
    // The eyelid and cheek also share joints with the ink line
    // and white of the eye. Limit the pass to the flesh tones.
    const face=(bone==='Face'||bone==='Blink')&&color[k+1]>38&&color[k+1]<194;
    const neck=bone==='Neck'||bone==='Torso'&&y>=1.914&&Math.abs(x)<.094;
    if(!face&&!neck&&!/^(Foot|Fist|BookThumb|LowerArm|UpperArm)/.test(bone))continue;
    tone=skinTone(bone,x,y,z,ny,nz,shadow);
   }else if(name==='Hair'){
    const depth=shadow(x,y,z,nx,ny,nz);
    const crest=y+.026*Math.sin(x*32)+.08*z;
    const gloss=soft((crest-2.509)/.036)*(1-depth);
    const light=.63+.18*ny+.14*nz-.13*nx-.12*(1-ramp(y,2.25,2.46))-.32*depth;
    tone=[light+.42*gloss,light+.55*gloss,light+.75*gloss];
   }else tone=fabric(name,joints[k],x,y,z,nx,ny,nz);
   if(name==='Skin')tone=tone.map(v=>Math.round(32*v)/32);
   for(let j=0;j<3;j++)color[k+j]=clamp(Math.round(color[k+j]*tone[j]),0,255);
  }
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
