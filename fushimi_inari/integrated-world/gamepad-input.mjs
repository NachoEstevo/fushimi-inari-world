// Standard-mapping gamepad input for the walker. Polling happens only when the
// caller asks and a pad has announced itself; results reuse one state object.
export const GAMEPAD_DEAD_ZONE=.15,GAMEPAD_LOOK_EXPONENT=1.7,GAMEPAD_LOOK_RADIANS=2.2;
// Standard mapping: 0 A/Cross, 1 B/Circle, 4/5 shoulders, 6/7 triggers, 9 Start/Options, 10 L3.
export const GAMEPAD_BUTTONS={interact:0,back:1,menu:9,sprint:[4,5,6,7,10]};

// Radial dead zone, rescaled so motion starts smoothly from zero, then a power
// curve so small deflections allow fine control. Writes into `out`.
export function stickResponse(x,y,deadZone=GAMEPAD_DEAD_ZONE,exponent=1,out={x:0,y:0}){
  x=Number.isFinite(x)?x:0;y=Number.isFinite(y)?y:0;
  const length=Math.hypot(x,y);
  if(length<=deadZone){out.x=0;out.y=0;return out;}
  const magnitude=Math.pow(Math.min(1,(length-deadZone)/(1-deadZone)),exponent),scale=magnitude/length;
  out.x=x*scale;out.y=y*scale;return out;
}
const pressed=(pad,index)=>{const b=pad.buttons?.[index];return !!b&&(b.pressed||b.value>.5);};

export function createGamepadInput({getGamepads=()=>globalThis.navigator?.getGamepads?.()??null,events=globalThis}={}){
  let connected=0,primed=false,previousInteract=false,previousMenu=false,previousBack=false;
  const move={x:0,y:0},look={x:0,y:0};
  const state={connected:false,moveX:0,moveY:0,lookX:0,lookY:0,sprint:false,interact:false,menu:false,back:false};
  function clear(){state.moveX=state.moveY=state.lookX=state.lookY=0;state.sprint=state.interact=state.menu=state.back=false;}
  events?.addEventListener?.('gamepadconnected',()=>{connected++;});
  events?.addEventListener?.('gamepaddisconnected',()=>{connected=Math.max(0,connected-1);if(!connected){clear();primed=false;}});
  function firstPad(){
    let pads;try{pads=getGamepads();}catch{return null;}
    if(!pads)return null;
    for(let i=0;i<pads.length;i++){const pad=pads[i];if(pad&&pad.connected!==false)return pad;}
    return null;
  }
  return {
    state,
    get connected(){return connected>0;},
    // The next poll records held buttons without reporting presses, so a Start
    // press that opened the menu cannot immediately close it or retrigger.
    reset(){primed=false;clear();},
    poll(choices=false){
      clear();state.connected=connected>0;
      if(!state.connected)return state;
      const pad=firstPad();
      if(!pad){state.connected=false;return state;}
      const axes=pad.axes??[];
      stickResponse(axes[0],axes[1],GAMEPAD_DEAD_ZONE,1,move);stickResponse(axes[2],axes[3],GAMEPAD_DEAD_ZONE,GAMEPAD_LOOK_EXPONENT,look);
      state.moveX=move.x;state.moveY=move.y;state.lookX=look.x;state.lookY=look.y;
      for(let i=0;i<GAMEPAD_BUTTONS.sprint.length;i++)if(pressed(pad,GAMEPAD_BUTTONS.sprint[i])){state.sprint=true;break;}
      if(choices){
        if(pressed(pad,12))state.moveY=-1;else if(pressed(pad,13))state.moveY=1;
        if(pressed(pad,14))state.moveX=-1;else if(pressed(pad,15))state.moveX=1;
      }
      const interact=pressed(pad,GAMEPAD_BUTTONS.interact),menu=pressed(pad,GAMEPAD_BUTTONS.menu),back=pressed(pad,GAMEPAD_BUTTONS.back);
      if(primed){state.interact=interact&&!previousInteract;state.menu=menu&&!previousMenu;state.back=back&&!previousBack;}
      previousInteract=interact;previousMenu=menu;previousBack=back;primed=true;
      return state;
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
