// Arrival controls share the existing exploration menu and camera owner.
// The timeline and handoff live in train-arrival-experience.mjs.
export function installTrainArrivalUI({experience,focusTarget,isBlocked=()=>false,labels={}}){
  const stationName=labels.stationName??'Inari';
  const preferenceKey='inari-arrival-reduced-motion';
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let saved=null;
  try{saved=localStorage.getItem(preferenceKey);}catch{}
  let reduced=saved===null?media.matches:saved==='true';
  const panel=document.createElement('section');panel.id='train-arrival';
  panel.setAttribute('aria-label','Train arrival');
  // Only Skip is visible; the phase stays available to screen readers.
  panel.innerHTML='<p id="arrival-phase" class="visually-hidden" role="status" aria-live="polite"></p><button id="arrival-skip">Skip</button>';
  document.body.append(panel);
  const options=document.createElement('div');options.className='arrival-settings';
  options.innerHTML='<p id="arrival-journey" hidden></p><p id="arrival-reference" hidden></p><button id="arrival-replay">Replay arrival</button><label><input id="arrival-reduced-menu" type="checkbox"> Reduce motion</label>';
  document.getElementById('menu-arrival').append(options);
  const $=id=>document.getElementById(id);
  $('arrival-journey').textContent=labels.journey??'Kyoto → Inari · Platform 2';
  $('arrival-reference').textContent=labels.reference??'East entrance · References from 2016–2021';
  const checkboxes=[$('arrival-reduced-menu')];
  const sync=()=>checkboxes.forEach(input=>input.checked=reduced);sync();
  const skip=()=>experience.skip({paused:isBlocked()});
  $('arrival-skip').onclick=skip;
  $('arrival-replay').onclick=()=>{
    document.getElementById('exploration-menu').close();
    experience.start({reducedMotion:reduced});focusTarget.focus({preventScroll:true});
  };
  for(const input of checkboxes)input.onchange=()=>{
    reduced=input.checked;saved=String(reduced);sync();
    try{localStorage.setItem(preferenceKey,saved);}catch{}
    // A new accessibility preference takes effect immediately during travel.
    if(reduced&&experience.active)skip();
  };
  media.addEventListener('change',event=>{
    if(saved!==null)return;reduced=event.matches;sync();
    if(reduced&&experience.active)skip();
  });
  return {get reducedMotion(){return reduced;},update(state){
    const hadSkipFocus=document.activeElement===$('arrival-skip');
    panel.hidden=!state.active;
    document.body.classList.toggle('train-arriving',state.active);
    document.body.dataset.trainArrival=JSON.stringify({phase:state.phase,paused:state.paused,reducedMotion:state.reducedMotion,handoff:state.handoff});
    $('arrival-phase').textContent=state.handoff==='fallback'?'Arrival access unavailable. You are at Omotesando.':state.handoff==='unavailable'?'Walking access unavailable. Use Menu → Explore to continue.':state.paused?'Arrival paused':state.phase==='moving'?`Arriving at ${stationName}`:state.phase==='complete'?`Welcome to ${stationName}`:state.phaseLabel;
    if(hadSkipFocus&&!state.active)focusTarget.focus({preventScroll:true});
  }};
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
