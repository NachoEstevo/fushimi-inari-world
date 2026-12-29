import {atmosphereTile,sceneGlyph} from './scene-illustrations.mjs';

// Keep the original selects as the source of truth. The renderer and
// route tools can also change them, including while the sheet is closed.
const groups=[
  ['light','Time of day',{day:'Day',gold:'Sunset',night:'Night'}],
  ['creative-look','Visual style',{natural:'Natural',sakura:'Sakura','soft-light':'Soft light',aozora:'Anime'}],
  ['season','Season',{spring:'Spring',autumn:'Autumn'}],
  ['journey-weather','Weather',{clear:'Clear',drizzle:'Drizzle'}],
  ['render-quality','Graphics quality',{balanced:'Normal',high:'High quality'}]
];
const note={
  natural:'',sakura:'Pink glow','soft-light':'Muted colors',aozora:'Aozora',
  balanced:'Prioritizes smooth walking.',high:'Finer textures, shadows and light.'
};

export function sceneOptionsMarkup(id,title,labels){
  const tiles=id==='creative-look';
  return `<fieldset class="scene-field" data-setting="${id}">
    <legend>${title}${id==='light'?'<kbd title="Cycle time of day" aria-hidden="true">T</kbd>':''}${tiles?'<span id="style-name"></span>':''}</legend>
    <div class="scene-picks${tiles?' style-tiles':''}">
      ${Object.entries(labels).map(([value,label])=>`<label>
        <input type="radio" name="set-${id}" value="${value}">
        <span class="scene-option">${tiles?atmosphereTile(value):sceneGlyph(value)}<span>${label}</span></span>
      </label>`).join('')}
    </div>
  </fieldset>`;
}

export function installSceneControls(onRenderQuality){
  const $=id=>document.getElementById(id);
  const native=$('scene-settings'),picker=$('scene-picker'),report=$('quality-note');
  const overlay=$('graphics-status');
  const selects=groups.map(([id])=>$(id));
  if(selects.some(select=>!select))return null;
  const markup=groups.map(args=>sceneOptionsMarkup(...args));
  // Keep both two-state choices in one row, with quality always in reach.
  markup.splice(2,2,'<div class="season-weather">'+markup[2]+markup[3]+'</div>');
  picker.innerHTML=markup.join('');
  const fields=[...picker.querySelectorAll('fieldset')];
  const inputs=fields.map(field=>[...field.querySelectorAll('input')]);
  const quality=$('render-quality'),qualityField=fields.at(-1);
  qualityField.setAttribute('aria-describedby',report.id);
  const quick=$('time-toggle'),light=$('light'),times=groups[0][2],keys=Object.keys(times);
  const nextTime=()=>keys[(keys.indexOf(light.value)+1)%keys.length];
  quick.onclick=()=>{
    if(quick.disabled)return;
    light.value=nextTime();
    light.dispatchEvent(new Event('change',{bubbles:true}));
  };
  let pendingTier=null,problem=false;
  function sync(){
    selects.forEach((select,i)=>{
      for(const radio of inputs[i])radio.checked=select.value===radio.value;
    });
    $('style-name').textContent=note[$('creative-look').value]??'';
    const tier=quality.value==='high'?'High quality':'Normal';
    const pending=pendingTier!==null;
    quick.disabled=pending;
    quick.title=times[light.value]+' · Switch to '+times[nextTime()].toLowerCase()+' · T';
    quick.setAttribute('aria-label',quick.title);
    if(quick.value!==light.value){
      quick.value=light.value;quick.innerHTML=sceneGlyph(light.value);
    }
    report.textContent=pending?'Preparing '+tier.toLowerCase()+'…':
      problem?'Couldn’t finish the change. '+tier+' is active.':note[quality.value];
    report.classList.toggle('pending',pending);
    overlay.hidden=!pending;
    overlay.textContent=pending?report.textContent:'';
    qualityField.setAttribute('aria-busy',String(pending));
  }
  for(const [i,select] of selects.entries()){
    // Weather also lives in the travel journal. Leave that control usable.
    if(select.id==='journey-weather'){
      select.addEventListener('input',sync);
    }else{
      document.querySelector('label[for="'+select.id+'"]').hidden=true;
      select.classList.add('visually-hidden');
      select.setAttribute('aria-hidden','true');select.tabIndex=-1;
    }
    select.addEventListener('change',sync);
    fields[i].onchange=event=>{
      if(event.target.type!=='radio'||event.target.value===select.value)return;
      if(select===quality&&pendingTier){sync();return;}
      select.value=event.target.value;
      select.dispatchEvent(new Event('change',{bubbles:true}));
    };
  }
  quality.onchange=async()=>{
    if(pendingTier){
      quality.value=pendingTier;sync();return;
    }
    problem=false;
    pendingTier=quality.value;
    // Keep the active radio focusable while preventing a second GPU job.
    for(const input of inputs.at(-1))input.disabled=input.value!==quality.value;
    sync();
    try{await onRenderQuality(pendingTier);}
    // The render queue restores the actual mode in a finally block, even
    // when a late preparation job fails after the mode has switched.
    catch(error){problem=true;console.warn('Graphics quality change failed.',error);}
    finally{
      pendingTier=null;
      for(const input of inputs.at(-1))input.disabled=false;
      sync();
    }
  };
  // This section remains the registration point of the native controls.
  const torch=$('flashlight-toggle');
  if(torch&&torch.parentElement===native){
    const name=document.querySelector('label[for="flashlight-toggle"]');
    $('portable-light').append(name,torch);
  }
  native.classList.add('enhanced');
  report.hidden=false;sync();
  return {sync};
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
