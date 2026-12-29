import {nearCrest,farCrest} from './kyoto-skyline-data.mjs';

// Two distant silhouettes from one eye on Hommachi. The 3D ridge in front
// handles parallax. These quieter ridges share the stationary sky raster,
// so they cost no additional draw, texture, shadow or per-frame work.
const natural={
 day:['#829ab2','#678d99'],gold:['#ac6a7d','#7b6179'],night:['#1c304e','#162844']
};
const aozora={
 day:['#559ac0','#377ba1'],gold:['#965d99','#64508f'],night:['#1a2c59','#122450']
};

export function skylinePath(crest){
 const bytes=atob(crest),step=2048/bytes.length;
 const path=new Path2D();
 path.moveTo(0,512);
 for(let i=0;i<=bytes.length;i++)path.lineTo(i*step,512-bytes.charCodeAt(i%bytes.length)*.25);
 path.lineTo(2048,512);path.closePath();
 return path;
}

export function kyotoSkyline(){
 if(typeof Path2D==='undefined')return;
 const contours=[skylinePath(farCrest),skylinePath(nearCrest)];
 return function paint(ctx,mode,look){
  const ink=look==='aozora'?aozora:natural;
  const palette=ink[mode]??ink.day;
  for(const [i,crest]of contours.entries()){
   // The foot of each layer meets the same atmospheric colour as the
   // fogged terrain. Use a narrow penumbra even for the painted sky.
   const color=palette[i],paint=ctx.createLinearGradient(0,495,0,512);
   paint.addColorStop(0,color+(i?'cd':'a5'));
   paint.addColorStop(.62,color+(i?'9f':'81'));
   paint.addColorStop(1,color+'00');
   ctx.fillStyle=paint;ctx.fill(crest);
  }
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
