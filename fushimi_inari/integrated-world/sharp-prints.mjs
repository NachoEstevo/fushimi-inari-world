// Signs, menus and packaging are painted on canvases sized for Normal. High
// quality paints the same sheet again with more pixels, so lettering holds up
// at arm's length. UVs are fractions of the sheet and never change. Going back
// to Normal repaints at the original size and returns the memory.
//
// `paint(context)` must draw the whole sheet in its Normal pixel units.
export function sharpPrint(map,paint,scale=2){
 const canvas=map?.image;
 if(!canvas?.getContext)return map;
 const width=canvas.width,height=canvas.height;let current=1;
 map.userData.setSharp=high=>{
  const next=high?scale:1;if(next===current)return false;
  canvas.width=Math.round(width*next);canvas.height=Math.round(height*next);
  const c=canvas.getContext('2d');c.scale(next,next);paint(c);
  // The size changed, so the old GPU texture cannot be reused.
  current=next;map.dispose();map.needsUpdate=true;return true;
 };
 map.userData.sharpBytes=Math.round(width*height*4*(scale*scale-1)*4/3);
 return map;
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
