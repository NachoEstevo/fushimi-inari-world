import test from 'node:test';
import assert from 'node:assert/strict';
import {installWalkPad} from './walk-pad.mjs';

function gestureTarget(){
  const handlers=new Map();
  return {
    emit:(event,id,x=64,y=72)=>handlers.get(event)?.({pointerId:id,clientX:x,clientY:y,button:0,preventDefault(){}}),
    addEventListener:(event,fn)=>handlers.set(event,fn),
    removeEventListener:(event,fn)=>{assert.equal(handlers.get(event),fn);handlers.delete(event);},
    handlers
  };
}
function touch(){
  const screen={...gestureTarget(),PointerEvent:class{},navigator:{maxTouchPoints:5}};
  const pad={...gestureTarget(),setAttribute(){},classList:{add(){},remove(){}},append(){},
    getBoundingClientRect:()=>({left:14,top:22,width:100,height:100}),
    setPointerCapture(id){this.captured=id;},hasPointerCapture(id){return this.captured===id;},
    releasePointerCapture(){this.captured=null;}};
  const thumb={style:{}},doc={...gestureTarget(),body:{append(){}},createElement:tag=>tag==='div'?pad:thumb};
  const state=installWalkPad({screen,doc});state.setVisible(true);
  return {doc,screen,pad,state,thumb};
}

test('a mouse-only browser does not create an extra control or subscribe to input',()=>{
  assert.equal(installWalkPad({screen:{PointerEvent:class{},navigator:{maxTouchPoints:0}},doc:{}}),null);
});

test('the walking finger cannot be hijacked or released by the looking finger',()=>{
  const {state,pad,doc,thumb}=touch();
  pad.emit('pointerdown',7);
  doc.emit('pointermove',7,64,70);
  assert.deepEqual(state.axes,{x:0,y:0});
  doc.emit('pointermove',7,64,53);
  const velocity=state.axes.y;
  assert.ok(velocity<0&&velocity>-1);
  pad.emit('pointerdown',8,95,96);doc.emit('pointermove',8,116,44);doc.emit('pointerup',8);
  assert.equal(pad.captured,7);assert.equal(state.axes.y,velocity);
  doc.emit('pointermove',7,144,-8);
  assert.ok(Math.abs(Math.hypot(state.axes.x,state.axes.y)-1)<1e-6);
  assert.ok(state.axes.x>0&&state.axes.y<0);
  doc.emit('pointerup',7);
  assert.deepEqual(state.axes,{x:0,y:0});assert.equal(pad.captured,null);
  assert.equal(thumb.style.transform,'');assert.equal(doc.handlers.has('pointermove'),false);
});

test('interrupted gestures stop movement even when capture was rejected',()=>{
  const {state,pad,doc,screen}=touch();
  pad.setPointerCapture=()=>{throw new Error('No capture');};
  for(const reset of [()=>doc.emit('pointercancel',5),()=>pad.emit('lostpointercapture',5),
    ()=>screen.emit('resize'),()=>screen.emit('blur'),()=>{doc.hidden=true;doc.emit('visibilitychange');},
    ()=>state.setVisible(false)]){
    pad.emit('pointerdown',5,64,25);assert.equal(state.axes.y,-1);
    reset();assert.equal(state.axes.y,0);
  }
  pad.emit('pointerdown',5,64,25);assert.equal(state.axes.y,0);
});
