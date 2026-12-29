import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera} from 'three';
import {createSceneDissolve} from './scene-dissolve.mjs';

function fixture(sweep,now){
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
  const api=createSceneDissolve(canvas,camera,()=>enabled,sweep,now);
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

test('depth transitions run on presented frames, with one bounded capture and no overlay',()=>{
  const captures=[],steps=[];
  let time=50,releases=0;
  const f=fixture({
    capture(canvas,kind){captures.push({canvas,kind});},
    release(){releases++;},
    progress(t){steps.push(t);}
  },()=>time);
  const log=[];
  f.afterRender();
  f.enqueue(()=>log.push('gold'),'gold');f.afterRender();
  time+=800;f.afterRender();
  assert.deepEqual(steps,[0],'a delayed first presentation does not skip the reveal');
  time+=285;f.afterRender();assert.equal(steps.at(-1),.25);
  for(const [x,angle]of [[.32,0],[.05,.25],[0,0]]){
    time+=16;f.camera.position.x=x;f.camera.rotation.y=angle;f.afterRender();
  }
  assert.deepEqual(steps,[...steps].sort((a,b)=>a-b));
  f.enqueue(()=>log.push('night'),'night');f.afterRender();
  assert.deepEqual(log,['gold','night']);
  assert.equal(f.layers.length,0);assert.equal(f.copies.length,2);
  assert.deepEqual(captures.map(entry=>entry.kind),log);
  assert.equal(releases,1);
  assert.equal(captures[0].canvas.width,0);
  assert.ok(captures[1].canvas.width*captures[1].canvas.height<=1_920_000);
  f.afterRender();assert.equal(steps.at(-1),0);
  time+=1140;f.afterRender();assert.equal(releases,2);
  f.afterRender();f.dispose();assert.equal(releases,2);
});

test('a turn, a teleport and reduced motion promptly release a retained frame',()=>{
  for(const end of [f=>f.camera.rotateY(.5),f=>f.camera.position.x++,f=>f.reduce()]){
    let count=0;
    const f=fixture({capture(){},progress(){},release(){count++;}});
    f.afterRender();f.enqueue(()=>{},'aozora');f.afterRender();
    end(f);f.afterRender();f.afterRender();assert.equal(count,1);
  }
});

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
