import {merchantDisplay} from './keihan-merchant-display.mjs';
import {oicyPaving} from './keihan-merchant-patio.mjs';

// pzqrZKD0eR8 02:36–02:49, approach to the food court. The wall-mounted
// lanterns have a half-round back to leave the actual passage unobstructed.
// The OSM walls diverge; interpolate each run on its own surveyed tangent.
const runs=[
 ['way/305213539',1,-255.86,-121.05,-258.88,-104.70,'#b28883'],
 ['way/305213554',5,-251.41,-102.06,-251.54,-119.06,'#96a399']
];
const pairs=[
 ['#5461da','#65dbee'],['#ed5188','#f9b2b8'],['#a1db45','#fcd95b'],
 ['#ff8466','#da353f'],['#209fd8','#f4769f'],['#f5a335','#f1d664'],
 ['#79d69a','#e9f2ab'],['#dc599d','#ec8c44'],['#64cef1','#d9f7f6']
];
export function oicyAlley(features,surfaces){
 if(typeof surfaces.height!=='function')return null;
 const walls=[];
 for(const [id,edge,x1,z1,x2,z2,wall]of runs){
  const p=features.buildings.find(b=>b.id===id)?.points,a=p?.[edge],b=p?.[edge+1];
  if(!a||!b||![a[0],a[2],b[0],b[2]].every(Number.isFinite)||Math.hypot(a[0]-x1,a[2]-z1,b[0]-x2,b[2]-z2)>.05)return null;
  const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
  const at=z=>a[0]+(z-a[2])*dx/dz;
  walls.push({at,wall,n:[dz/length,-dx/length],cx:(a[0]+b[0])*.5,cz:(a[2]+b[2])*.5,length});
 }
 const emitters=[-106.15,-111.35,-116.55].map(z=>{
  const x=(walls[0].at(z)+walls[1].at(z))*.5;
  return [x,surfaces.height(x,z)+1.76,z];
 });
 if(!emitters.flat().every(Number.isFinite))return null;
 const patio=oicyPaving(features,surfaces,walls);
 if(!patio)return null;
 const fixtures=[patio.paving,patio.portal],lanterns=[];
 for(const [side,{wall,n,cx,cz,length}]of walls.entries()){
  const base=surfaces.height(cx,cz);
  if(!Number.isFinite(base))return null;
  const d=merchantDisplay([cx,cz],n,base),lit=merchantDisplay([cx,cz],n,base);
  const w=length-.28,step=w/11;
  d.panel(0,4.00,.077,w,2.60,'board',wall);
  d.panel(0,1.38,.082,w,2.84,'slats','#32231d');
  d.block(0,2.66,.241,w,.192,.344,'#8e7d72','board','rail');
  if(side===0)for(const k of [-2,.5,2.8]){
   d.block(step*k,4.02,.112,.54,.62,.098,'#696458','shutter');
   d.panel(step*k,4.02,.166,.465,.546,'shutter','#363c3b');
  }
  for(const k of [-.42,-.14,.14,.42])d.block(w*k,4.051,.088,.045,2.504,.055,wall,'board','post');
  for(const y of [.174,2.31])d.block(0,y,.128,w,.068,.071,'#85503a','board','rail');
  for(let i=0;i<11;i++){
   const x=(i-5)*step,shift=side?.048:0,top=2.16+shift,bottom=.419+shift;
   const colors=pairs[(i+(side?5:0))%pairs.length];
   d.block(x-step*.49,1.32,.131,.088,2.49,.095,'#85503a','board','post');
   d.block(x-step*.25,top+.117,.17,step*.56,.066,.095,'#955c3d','board','rail');
   const point=(j,y)=>[x+.232*Math.sin(j*Math.PI/7),y,.101+.194*Math.cos(j*Math.PI/7)];
   for(let j=-3.5;j<3.5;j++){
    const a=point(j,bottom),b=point(j+1,bottom),c=point(j+1,top),e=point(j,top);
    lit.quad(a,b,c,e,colors[i%2],'lantern',1.12,1.34,colors[(i+1)%2],(j+3.5)/7,(j+4.5)/7);
    for(const y of [bottom,top+.13])d.quad(point(j,y-.13),point(j+1,y-.13),point(j+1,y),point(j,y),'#2d2828','board');
    d.triangle(point(j,top+.13),point(j+1,top+.13),[x,top+.13,.101],'#493e34');
    d.triangle(point(j+1,bottom-.13),point(j,bottom-.13),[x,bottom-.13,.101],'#25201c');
   }
  }
  fixtures.push(d.finish());lanterns.push(lit.finish());
 }
 return {emitters,fixtures,lanterns,surfaceHeight:patio.surfaceHeight};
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
