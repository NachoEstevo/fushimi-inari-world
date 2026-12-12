import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera} from 'three';
import {createSceneDissolve} from './scene-dissolve.mjs';

function fixture(){
  const doc=new EventTarget(),win=new EventTarget(),canvas=new EventTarget();
  const camera=new PerspectiveCamera(),layers=[],copies=[];
  let enabled=true,copyFails=false,animateFails=false;
  doc.defaultView=win;win.getComputedStyle=o=>({opacity:o.opacity});
  doc.getElementById=id=>{assert.equal(id,'world');return {after(layer){layers.push(layer);}};};
  canvas.ownerDocument=doc;canvas.width=3400;canvas.height=2050;
  doc.createElement=name=>{
    assert.equal(name,'canvas');
    return {
      opacity:1,
      setAttribute(name,value){this[name]=value;},
      remove(){this.removed=true;},
      getContext(){return {globalAlpha:1,drawImage(...args){
        if(copyFails)throw new Error('canvas copy unavailable');
        copies.push({args,a:this.globalAlpha});
      }};},
      animate(keyframes,options){
        if(animateFails)throw new Error('not available');
        return this.fade={keyframes,options,cancel(){this.cancelled=true;}};
      }
    };
  };
  const api=createSceneDissolve(canvas,camera,()=>enabled);
  return {...api,doc,win,canvas,camera,layers,copies,
    reduce(){enabled=false;},blockCopy(){copyFails=true;},blockAnimation(){animateFails=true;}};
}

test('no work at rest, coalesce changes, snapshot once and reveal only on the next rendered frame',()=>{
  const f=fixture(),log=[];
  f.enqueue(()=>log.push('initial'));
  for(let i=0;i<120;i++)f.afterRender();
  assert.equal(f.copies.length,0);assert.deepEqual(log,['initial']);
  const light=()=>log.push('light');
  f.enqueue(light);f.enqueue(light);f.enqueue(()=>log.push('look'));
  assert.equal(f.layers.length,0);assert.deepEqual(log,['initial']);
  f.afterRender();
  const previous=f.layers[0];
  assert.equal(previous['aria-hidden'],'true');
  assert.ok(previous.width*previous.height<=1_920_000);
  assert.equal(previous.fade,undefined);assert.deepEqual(log,['initial','light','look']);
  f.afterRender();
  assert.deepEqual(previous.fade.keyframes,[{opacity:1},{opacity:0}]);
  assert.equal(f.copies[0].args[0],f.canvas);
  for(let i=0;i<16;i++)f.afterRender();
  previous.fade.onfinish();
  assert.ok(previous.removed);assert.equal(previous.width+previous.height,0);
  f.afterRender();assert.equal(f.copies.length,1);
});

test('retarget a fade from the visible mixture, then discard the old capture',()=>{
  const f=fixture(),noop=()=>{};
  f.afterRender();f.enqueue(noop);f.afterRender();f.afterRender();
  const first=f.layers[0];first.opacity='.32';
  f.enqueue(noop);f.afterRender();
  assert.equal(f.copies.length,3);
  assert.equal(f.copies[2].args[0],first);
  assert.equal(f.copies[2].a,.32);
  assert.ok(first.fade.cancelled&&first.removed);
  f.afterRender();assert.ok(f.layers[1].fade&&!f.layers[1].removed);
  f.dispose();assert.ok(f.layers[1].removed);
});

test('walking, turning, resize, hiding, context loss or reduced motion end the overlay',()=>{
  for(const change of [
    f=>{f.camera.position.z+=.11;},f=>f.camera.rotateY(.015),f=>{f.camera.fov++;},
    f=>f.doc.dispatchEvent(new Event('visibilitychange')),f=>f.win.dispatchEvent(new Event('resize')),
    f=>f.canvas.dispatchEvent(new Event('webglcontextlost')),f=>f.reduce()
  ]){
    const f=fixture();f.afterRender();f.enqueue(()=>{});f.afterRender();f.afterRender();
    change(f);f.afterRender();assert.ok(f.layers[0].removed);
  }
});

test('hidden, interrupted, reduced-motion and unsupported canvases still apply the setting once',()=>{
  for(const change of [f=>f.reduce(),f=>{f.doc.hidden=true;},f=>f.blockCopy(),
    f=>f.blockAnimation(),f=>f.win.dispatchEvent(new Event('pagehide'))]){
    const f=fixture();let calls=0;
    f.afterRender();f.enqueue(()=>calls++);change(f);
    f.afterRender();f.afterRender();assert.equal(calls,1);assert.ok(f.layers.every(x=>x.removed));
  }
  const f=fixture();f.afterRender();f.reduce();
  let count=0;f.enqueue(()=>count++);assert.equal(count,1);assert.equal(f.copies.length,0);
});
