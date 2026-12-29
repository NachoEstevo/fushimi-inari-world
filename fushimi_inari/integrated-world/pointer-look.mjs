export function installPointerLook({element,document:doc,enabled,look,onRelease=()=>{}}){
  let dragging=false,mouseArmed=false,lastX=0,lastY=0;
  let touchId=null;
  const otherTouch=event=>touchId!==null&&event?.pointerId!==touchId;
  const locked=()=>doc.pointerLockElement===element;
  function release(){touchId=null;dragging=false;mouseArmed=false;if(locked())doc.exitPointerLock?.();onRelease();}
  element.addEventListener('pointerdown',event=>{
    if(!enabled()||otherTouch(event))return;
    if(event.pointerType==='touch')touchId=event.pointerId??null;
    // Keep a click-to-look fallback for embedded browsers that reject native lock.
    mouseArmed=event.pointerType!=='touch';
    dragging=true;lastX=event.clientX;lastY=event.clientY;
    if(mouseArmed&&element.requestPointerLock){
      try{const request=element.requestPointerLock();request?.catch?.(()=>{});}catch{}
    }
    if(!locked()){
      // Some embedded documents expose capture but reject it for their pointers.
      try{element.setPointerCapture?.(event.pointerId);}catch{}
    }
  });
  element.addEventListener('pointerup',event=>{if(!otherTouch(event)){dragging=false;touchId=null;}});
  element.addEventListener('pointercancel',event=>{if(!otherTouch(event))release();});
  element.addEventListener('lostpointercapture',event=>{if(event.pointerId===touchId)release();});
  element.addEventListener('pointerenter',event=>{if(!otherTouch(event)){lastX=event.clientX;lastY=event.clientY;}});
  element.addEventListener('pointermove',event=>{
    if(!enabled()||otherTouch(event))return;
    if(locked()){look(event.movementX||0,event.movementY||0);return;}
    if(!dragging&&!mouseArmed)return;
    look(event.clientX-lastX,event.clientY-lastY);lastX=event.clientX;lastY=event.clientY;
  });
  doc.addEventListener?.('pointerlockchange',()=>{dragging=false;if(!locked()){mouseArmed=false;onRelease();}});
  // A denied native lock still leaves the click-armed canvas fallback usable.
  doc.addEventListener?.('pointerlockerror',()=>{onRelease();});
  doc.addEventListener?.('keydown',event=>{if(event.code==='Escape'&&(locked()||mouseArmed||dragging))release();});
  doc.defaultView?.addEventListener('blur',release);
  return {release,get locked(){return locked();},get engaged(){return locked()||mouseArmed||dragging;}};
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
