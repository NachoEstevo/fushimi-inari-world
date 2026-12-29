// An appearance change is infrequent. Save only the last *presented* view,
// directly after rendering while the WebGL/WebGPU canvas still has content.
// The depth composite reprojects this image in the existing output pass.
// Without that effect the DOM fades it below the HUD. No scene replays.
const maxPixels=1_920_000;

export function createSceneDissolve(canvas,camera,enabled,sweep=null,now=()=>performance.now()){
  const doc=canvas.ownerDocument,win=doc.defaultView;
  const pending=new Set();
  let layer=null,fade=null,ready=false,disposed=false;
  let eye,rotation,fov,aspect,kind,start=null,duration,motion=0;
  const usable=()=>!disposed&&!doc.hidden&&enabled()&&canvas.width>0&&canvas.height>0;

  function release(){
    if(sweep&&layer){sweep.release();start=null;}
    if(fade){fade.onfinish=fade.oncancel=null;fade.cancel();fade=null;}
    if(layer){layer.remove();layer.width=layer.height=0;layer=null;}
  }
  function apply(){
    const changes=[...pending];pending.clear();
    for(const change of changes)change();
  }
  function interrupt(){
    release();
    kind=null;
    if(pending.size)apply();
  }
  function enqueue(change,next){
    if(next)kind=next;
    if(disposed)return;
    pending.add(change);
    if(!ready||!usable())interrupt();
  }
  function snapshot(){
    const next=doc.createElement('canvas');
    if(!sweep&&!next.animate)return;
    const k=Math.min(1,Math.sqrt(maxPixels/(canvas.width*canvas.height)));
    next.width=Math.max(1,Math.floor(canvas.width*k));next.height=Math.max(1,Math.floor(canvas.height*k));
    next.className='sky-dissolve';
    next.setAttribute('aria-hidden','true');
    const ctx=next.getContext('2d');
    if(!ctx)return;
    ctx.drawImage(canvas,0,0,next.width,next.height);
    // A second selection mid-fade starts at the mix actually on screen.
    if(layer&&!sweep){
      ctx.globalAlpha=Number(win.getComputedStyle(layer).opacity);
      ctx.drawImage(layer,0,0,next.width,next.height);
    }
    release();
    eye=camera.position.clone();rotation=camera.quaternion.clone();fov=camera.fov;aspect=camera.aspect;
    layer=next;
    if(sweep){
      duration=['day','gold','night'].includes(kind)?1140:830;
      motion=0;
      sweep.capture(next,kind);
    }else doc.getElementById('world').after(layer);
  }

  function afterRender(){
    ready=true;
    if(!layer&&!pending.size)return;
    if(!usable()){interrupt();return;}
    if(layer&&(eye.distanceToSquared(camera.position)>(sweep?.35:.0049)||Math.abs(rotation.dot(camera.quaternion))<(sweep?.975:.999989)||
        camera.fov!==fov||camera.aspect!==aspect))release();
    if(pending.size){
      try{snapshot();}catch{release();} // A failed canvas copy must never drop a setting.
      kind=null;apply();return;
    }
    if(layer&&sweep){
      const time=now();start??=time;
      const u=Math.max(0,(time-start)/duration);
      // Shorten the sweep on a turn or a step. Reversing a step must never
      // uncover an older frame once the new sky has reached a surface.
      motion=Math.max(motion,eye.distanceToSquared(camera.position)/.35,
        (1-Math.abs(rotation.dot(camera.quaternion)))/.025);
      if(u>=1||motion>=1)release();
      else sweep.progress(u+(1-u)*motion);
      return;
    }
    if(layer&&!fade){
      try{
        fade=layer.animate([{opacity:1},{opacity:0}],{duration:620,easing:'cubic-bezier(.33,0,.25,1)',fill:'forwards'});
        fade.onfinish=fade.oncancel=release;
      }catch{release();}
    }
  }
  doc.addEventListener('visibilitychange',interrupt);
  win.addEventListener('resize',interrupt);
  win.addEventListener('pagehide',interrupt);
  canvas.addEventListener('webglcontextlost',interrupt);
  function dispose(){
    disposed=true;
    pending.clear();release();
    doc.removeEventListener('visibilitychange',interrupt);
    win.removeEventListener('resize',interrupt);
    win.removeEventListener('pagehide',interrupt);
    canvas.removeEventListener('webglcontextlost',interrupt);
  }
  return {enqueue,afterRender,dispose};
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
