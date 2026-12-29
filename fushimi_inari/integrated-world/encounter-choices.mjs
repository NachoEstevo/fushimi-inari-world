function focusChoice(buttons,at,key){
 const n=buttons.length;
 if(!n)return;
 if(key==='Home'||key==='End'){buttons[key==='Home'?0:n-1].focus();return;}
 const step=key==='ArrowUp'||key==='ArrowLeft'?-1:1;
 // Measure the first row only on directional input. In a two-column
 // layout, down should land on the item below, instead of the one beside it.
 const vertical=key==='ArrowDown'||key==='ArrowUp';
 const columns=vertical?buttons.findIndex(b=>b.offsetTop!==buttons[0].offsetTop):1;
 let next=(at+step*Math.max(1,columns)+n)%n;
 if(at<0)next=step>0?0:n-1;
 buttons[next].focus();
}

// A single set of native buttons supports touch, Tab/Return and quick choices.
// Listen on the open dialog so that walking, the journal and typing stay independent.
export function installChoiceKeys(dialog,list,doc){
 dialog.addEventListener('keydown',event=>{
  if(!dialog.open||event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return;
  const buttons=Array.from(list.children).filter(b=>!b.disabled&&!b.hidden);
  if(!buttons.length)return;
  const at=buttons.indexOf(doc.activeElement),n=buttons.length;

  const digit=/^[1-9]$/.test(event.key)?Number(event.key)-1:-1;
  const go=event.code==='KeyE'&&at>=0;
  if(event.key.startsWith('Arrow')||event.key==='Home'||event.key==='End'){
   event.preventDefault();event.stopPropagation();
   focusChoice(buttons,at,event.key);return;
  }
  if(event.repeat&&(event.key==='Enter'||event.key===' ')){event.preventDefault();return;}
  if(!go&&!buttons[digit])return;
  event.preventDefault();event.stopPropagation();
  if(!event.repeat)buttons[go?at:digit].click();
 });
}

// The walker's normal polling pauses with the dialog. Consume one stick or
// d-pad deflection at a time and return B to the same close path as a tap.
export function createEncounterPad(doc){
 let held=null;
 return pad=>{
  const {moveX:x,moveY:y,back,interact,menu}=pad.poll(true);
  const distance=Math.max(Math.abs(x),Math.abs(y));
  if(distance<.32)held=null;
  const key=distance<.65?null:Math.abs(x)>Math.abs(y)?x<0?'ArrowLeft':'ArrowRight':y<0?'ArrowUp':'ArrowDown';
  if(!back&&!menu&&!interact&&(!key||key===held))return;
  const dialog=doc.querySelector('dialog.encounter[open],#zen-paper[open],#zen-tea:not([hidden])');
  if(!dialog)return;
  const exit=dialog.querySelector('.zen-close,[data-tea-leave]');
  if(back||menu){exit?.click();return;}
  const buttons=Array.from(dialog.querySelectorAll('[data-number]:not([hidden]),[data-paper-action],[data-tea-action]:not([hidden])'));
  const at=buttons.indexOf(doc.activeElement);
  if(interact){
   const button=buttons[Math.max(0,at)];
   if(button&&!button.disabled)button.click();
   else if(!button||dialog.id==='zen-paper')exit?.click();
  }else{
   held=key;focusChoice(buttons,at,key);
  }
 };
}

export function addChoice(doc,list,label,action){
 const index=String(list.children.length+1),button=doc.createElement('button');
 button.type='button';button.textContent=label;button.onclick=action;
 button.setAttribute('data-number',index);button.setAttribute('aria-keyshortcuts',index);
 list.append(button);return button;
}

export function dialogVoice(audio,words,replay){
 let cancel;
 replay.setAttribute('aria-label','Replay voice in Japanese');
 replay.title='Replay voice in Japanese';
 replay.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5v6h6M5 10a7.8 7.8 0 1 1 .9 7"/></svg>Replay';
 const stop=()=>{cancel?.();cancel=null;};
 function say(line,actor){
  stop();
  words.textContent=line.replace(/^“|”$/g,'');
  replay.hidden=!audio?.voicesEnabled;
  replay.onclick=()=>{stop();cancel=audio?.speak?.(line,actor);};
  if(!replay.hidden)replay.onclick();
 }
 return {say,stop};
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
