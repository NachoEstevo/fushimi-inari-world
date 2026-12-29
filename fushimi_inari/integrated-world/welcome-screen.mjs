// This is static markup, already modal while the viewer modules are loading.
// Waiting at the door must not keep a second, hidden scene running at 60 Hz.
export function installWelcomeScreen({skip=new URLSearchParams(location.search).get('intro')==='0'}={}){
  const $=id=>document.getElementById(id);
  const root=$('welcome'),enter=$('welcome-enter'),audio=$('welcome-audio');
  let finish,ready=false,closed=false;
  const entered=new Promise(resolve=>{finish=resolve;});
  function close(gesture){
    if(!ready||closed)return;
    closed=true;enter.disabled=true;
    document.body.classList.remove('welcome-open');
    // The closed dialog stays painted while it dissolves (see #welcome.leaving),
    // but no longer takes focus, input or a screen reader's attention.
    root.classList.add('leaving');
    root.close();root.inert=true;
    finish({gesture});
    if(skip||matchMedia('(prefers-reduced-motion: reduce)').matches){root.remove();return;}
    const timer=setTimeout(()=>root.remove(),1200);
    root.addEventListener('transitionend',e=>{
      if(e.target===root&&e.propertyName==='opacity'){clearTimeout(timer);root.remove();}
    });
  }
  enter.onclick=()=>close(true);
  return {
    entered,
    get withSound(){return audio.checked;},
    progress(message,phase){
      $('loading').textContent=message;
      if(phase)root.style.setProperty('--stage',phase/10);
    },
    fail(message){
      root.classList.add('error');
      $('loading').textContent=message;
    },
    ready(){
      if(ready)return entered;
      root.classList.add('ready');
      ready=true;
      if(skip)close(false);
      else{
        enter.hidden=false;
        enter.focus({preventScroll:true});
      }
      return entered;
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
