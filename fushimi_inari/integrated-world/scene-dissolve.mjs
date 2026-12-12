// An appearance change is infrequent. Save only the last *presented* view,
// directly after rendering while the WebGL/WebGPU canvas still has content.
// Fade above the world but below the live HUD, then release the backing store.
// No persistent render target, readPixels, per-frame captures or scene replays.
const maxPixels=1_920_000;

export function createSceneDissolve(canvas,camera,enabled){
  const doc=canvas.ownerDocument,win=doc.defaultView;
  const pending=new Set();
  let layer=null,fade=null,ready=false,disposed=false;
  let eye,rotation,fov,aspect;
  const usable=()=>!disposed&&!doc.hidden&&enabled()&&canvas.width>0&&canvas.height>0;

  function release(){
    if(fade){fade.onfinish=fade.oncancel=null;fade.cancel();fade=null;}
    if(layer){layer.remove();layer.width=layer.height=0;layer=null;}
  }
  function apply(){
    const changes=[...pending];pending.clear();
    for(const change of changes)change();
  }
  function interrupt(){
    release();
    if(pending.size)apply();
  }
  function enqueue(change){
    if(disposed)return;
    pending.add(change);
    if(!ready||!usable())interrupt();
  }
  function snapshot(){
    const next=doc.createElement('canvas');
    if(!next.animate)return;
    const k=Math.min(1,Math.sqrt(maxPixels/(canvas.width*canvas.height)));
    next.width=Math.max(1,Math.floor(canvas.width*k));next.height=Math.max(1,Math.floor(canvas.height*k));
    next.className='sky-dissolve';
    next.setAttribute('aria-hidden','true');
    const ctx=next.getContext('2d');
    if(!ctx)return;
    ctx.drawImage(canvas,0,0,next.width,next.height);
    // A second selection mid-fade starts at the mix actually on screen.
    if(layer){
      ctx.globalAlpha=Number(win.getComputedStyle(layer).opacity);
      ctx.drawImage(layer,0,0,next.width,next.height);
    }
    release();
    eye=camera.position.clone();rotation=camera.quaternion.clone();fov=camera.fov;aspect=camera.aspect;
    layer=next;
    doc.getElementById('world').after(layer);
  }

  function afterRender(){
    ready=true;
    if(!layer&&!pending.size)return;
    if(!usable()){interrupt();return;}
    if(layer&&(eye.distanceToSquared(camera.position)>.0049||Math.abs(rotation.dot(camera.quaternion))<.999989||
        camera.fov!==fov||camera.aspect!==aspect))release();
    if(pending.size){
      try{snapshot();}catch{release();} // A failed canvas copy must never drop a setting.
      apply();return;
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
