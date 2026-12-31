// Map and HUD refer to the camera at eye level. Authored bounds include
// the headroom for each floor, including the return at the stair landing.
export function withinPlace({x,y,z},bounds){
 const [west,east,north,south,low,high]=bounds;
 return x>=west&&x<=east&&z>=north&&z<=south&&y>=low&&y<=high;
}

export function currentFloor(position,anchors){
 for(const a of anchors){
  if(a.level&&a.labelBounds&&withinPlace(position,a.labelBounds))return a.level;
 }
}

// Keep a view on the surface legible behind the underground passage. Show
// the same two exits on both levels so a walker above can find the stairs.
export function mapLinks(ctx,links,level,px,pz,scale,tone){
 if(!links||scale<.28)return;
 function stroke(walks,fill,width,dash=[]){
  ctx.beginPath();
  for(const points of walks){
   for(let i=0;i<points.length;i++){
    const [x,z]=points[i];
    if(!i)ctx.moveTo(px(x),pz(z));else ctx.lineTo(px(x),pz(z));
   }
  }
  ctx.lineWidth=width;ctx.strokeStyle=fill;ctx.setLineDash(dash);ctx.stroke();
 }
 const w=scale>.7?3.6:1.9;
 const gallery=level==='B1';
 if(!links.lower){
  if(!gallery){stroke(links.surface,tone.halo,w+2);stroke(links.surface,tone.path,w);}
  return;
 }
 if(gallery){
  ctx.globalAlpha=.62;ctx.fillStyle=tone.ground;ctx.fillRect(0,0,480,320);ctx.globalAlpha=1;
 }else{
  stroke(links.surface,tone.halo,w+2);
  stroke(links.surface,tone.path,w);
  if(level==='2F'||level==='4F'){
   const paths=level==='2F'?links.upper:links.steps;
   stroke(paths,tone.halo,w+4);stroke(paths,tone.viewer,w);
  }
 }
 stroke([links.lower],tone.halo,gallery?w+5:w+1.4);
 stroke([links.lower],gallery?tone.viewer:tone.steps,gallery?w+1.5:w,gallery?[]:[3,4]);
 ctx.setLineDash([]);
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
