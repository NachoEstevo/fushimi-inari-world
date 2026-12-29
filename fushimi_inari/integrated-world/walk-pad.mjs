import {stickResponse} from './gamepad-input.mjs';

// A separate contact surface leaves the canvas free for looking around.
// These are analog axes, subject to the same walking rules as the left stick.
export function installWalkPad({doc=document,screen=globalThis}={}){
  if(!screen.PointerEvent||!(screen.navigator?.maxTouchPoints>0))return null;
  const pad=doc.createElement('div'),thumb=doc.createElement('span');
  pad.id='walk-pad';pad.hidden=true;pad.setAttribute('role','group');
  pad.setAttribute('aria-label','Drag to walk. Drag on the view to look around.');
  pad.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="m44 14 6-5 6 5 M14 44l-5 6 5 6 M86 44l5 6-5 6 M44 86l6 5 6-5"/>
    <circle cx="50" cy="50" r="33" stroke-dasharray="1 10.52"/>
  </svg>`;
  pad.append(thumb);doc.body.append(pad);
  const axes={x:0,y:0};
  let pointer=null,x=0,y=0,radius=1;
  function move(event){
    if(event.pointerId!==pointer)return;
    stickResponse((event.clientX-x)/radius,(event.clientY-y)/radius,.14,1.2,axes);
    thumb.style.transform=`translate(${axes.x*radius}px,${axes.y*radius}px)`;
  }
  function reset(){
    if(pointer===null)return;
    const id=pointer;
    pointer=null;axes.x=0;axes.y=0;
    pad.classList.remove('engaged');
    thumb.style.transform='';
    doc.removeEventListener('pointermove',move);
    doc.removeEventListener('pointerup',end);
    doc.removeEventListener('pointercancel',end);
    if(pad.hasPointerCapture?.(id))pad.releasePointerCapture(id);
  }
  function end(event){if(event.pointerId===pointer)reset();}
  pad.addEventListener('lostpointercapture',end);
  pad.addEventListener('pointerdown',event=>{
    if(pointer!==null||pad.hidden||event.button!==0)return;
    event.preventDefault();
    const rect=pad.getBoundingClientRect();
    x=rect.left+rect.width*.5;y=rect.top+rect.height*.5;radius=Math.max(1,rect.width*.32);
    pointer=event.pointerId;pad.classList.add('engaged');
    try{pad.setPointerCapture?.(pointer);}catch{}
    doc.addEventListener('pointermove',move);
    doc.addEventListener('pointerup',end);
    doc.addEventListener('pointercancel',end);
    move(event);
  });
  screen.addEventListener('blur',reset);
  screen.addEventListener('resize',reset);
  doc.addEventListener('visibilitychange',()=>{if(doc.hidden)reset();});
  return {axes,reset,setVisible(visible){pad.hidden=!visible;if(!visible)reset();}};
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
