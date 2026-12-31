import {MathUtils,Vector3} from 'three';

const moveSeconds=.24;

// A serving and a bottle share the pocket on the right of the camera.
// Keep them on the walker's side of the map. Read its actual inset only
// on collection, toggle or resize. Include safe areas and rotation.
export function heldMapSpace(doc,drink){
 const view=doc?.defaultView,map=doc?.getElementById?.('nav-content');
 if(!map||!view)return null;
 const reduced=view.matchMedia?.('(prefers-reduced-motion: reduce)');
 const last=new Vector3(),from=new Vector3();
 let rect,width,height,limit,controls,reveal,open,dirty=true,ready=false,progress=1;
 const resize=()=>{dirty=true;};
 view.addEventListener('resize',resize);
 // v is the camera-space offset. Scale is the height of one screen at 1 m.
 function place(v,scale,lift,dt,dish=0){
  const expanded=!map.hidden;
  if(dirty||expanded!==open){
   const unfolding=ready&&expanded&&!open&&!reduced?.matches;
   reveal?.cancel();reveal=null;
   open=expanded;dirty=false;
   width=view.innerWidth;height=view.innerHeight;
   rect=map.parentElement.getBoundingClientRect();
   if(unfolding){
    // Reveal the side next to the hand last. Keep the collapse arrow
    // accessible even on a quick second tap. Clipping leaves layout intact.
    const edge=rect.top<height*.27&&rect.bottom<height*.69?'0 0 calc(100% - 44px) 0':'0 0 0 calc(100% - 84px)';
    reveal=map.parentElement.animate?.(
     [{clipPath:'inset('+edge+' round 12px)'},{clipPath:'inset(0 round 12px)'}],
     {duration:1000*moveSeconds,easing:'cubic-bezier(.47,0,.7,1)'});
   }
   limit=rect.left;
   const panel=doc.getElementById(drink?'zen-held-drink':'street-held-food')?.getBoundingClientRect?.();
   controls=panel?.right<width*.5?panel.right:0;
   if(!open){
    // The pocket actions move to the left on touch phones. When they
    // are beside the collapsed map, leave room for both.
    if(panel?.left>width*.5)limit=Math.min(limit,panel.left);
    else if(rect.top<height*.5)rect=null;
   }
   if(ready){from.copy(last);progress=0;}
  }
  if(rect?.width&&height){
   // A tilted bowl's near lip projects beyond the radius at its centre.
   const radius=(dish?dish*1.33:drink?.045:.069)+.014*lift;
   const heel=drink?.076:dish?dish*.27:.016;
   if(open&&rect.top<height*.27&&rect.bottom<height*.69){
    // The phone map opens at the top. Keep the whole cone below it.
    const lane=.786-(rect.bottom+10)/height;
    const span=Math.max(-v.z*scale,(drink?.229:.268)/lane);
    v.z=-span/scale;
    v.x=Math.min(span*(.18-.11*lift)*width/height,span*(width*.5-10)/height-radius);
    v.y=Math.min(v.y,heel-.286*span)+(drink?.057*lift*lift:.031)*lift;
   }else if(open&&width<height&&rect.top>height*.47){
    // In portrait on a tablet the map stays below the hand.
    v.y=Math.max(v.y,heel+(.5-(rect.top-12)/height)*-v.z*scale);
   }else{
    // On a narrow landscape screen move the hand a little farther out
    // so there is room for it between the dial and the map.
    const gap=limit-width*.5-10,lane=gap/height;
    const tight=1-MathUtils.smoothstep(lane,.12,.49);
    v.z-=.17*tight*(1-lift);
    if(lane<.23)v.z-=(drink?.16:.28)*lift*(1-MathUtils.smoothstep(lane,-.07,.23));
    const short=height<=480;
    if(!drink&&short)v.z=Math.min(v.z,-.27/(scale*Math.max(.45,.78-75/height)));
    const span=-v.z*scale;
    v.x=Math.min(v.x,lane*span-radius);
    if(short&&open&&lane<.25){
     // The only space to the right is the vendor's face. Bring the
     // snack across to the other side, leaving the thumb controls free.
     const leftBound=(controls+10-width*.5)/height*span+radius;
     const other=Math.max(-.255*span,leftBound);
     v.x=MathUtils.lerp(other,v.x,MathUtils.smoothstep(lane,.14,.25));
    }
    // A centered interaction or a short delivery line can cross the
    // lower end of a serving when the hand moves close to screen centre.
    const crowd=1-MathUtils.smoothstep(gap-height*(drink?.19:.265),133,190);
    const reserve=Math.min(height*.405,short?(open?110:80):159);
    const bottom=heel+(.5-reserve/height)*v.z*scale;
    if(v.y<bottom)v.y=MathUtils.lerp(v.y,bottom,crowd*(1-lift));
   }
  }
  if(progress<1){
   progress=reduced?.matches?1:Math.min(1,progress+MathUtils.clamp(dt||0,0,.1)/moveSeconds);
   v.lerpVectors(from,v,MathUtils.smoothstep(progress,0,1));
  }
  last.copy(v);ready=true;
 }
 return {place,reset(){ready=false;dirty=true;progress=1;},dispose(){reveal?.cancel();view.removeEventListener('resize',resize);}};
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
