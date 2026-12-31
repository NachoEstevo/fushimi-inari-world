import {withinPlace} from './map-levels.mjs';
import {installFastTravel} from './fast-travel.mjs';
import {sceneGlyph} from './scene-illustrations.mjs';
import {installSceneControls} from './scene-controls.mjs';
import {placeNameJa,SHRINE_JA,MOUNTAIN_JA} from './place-names-ja.mjs';
import {SENSITIVITY_MIN,SENSITIVITY_MAX,prefersReducedMotion} from './walk-settings.mjs';
const ICONS={
  menu:'<path d="M4 7h16M4 12h16M4 17h10"/>',
  photo:'<path d="M3 7h5l2-3h4l2 3h5v13H3z"/><circle cx="12" cy="13" r="4"/>',
  soundOn:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  soundOff:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="m17 9.5 5 5M22 9.5l-5 5"/>'
};
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

// A teleport target may describe a single object rather than a whole place.
// On the long platform and along the road, keep the district on the screen
// until the visitor actually reaches that object.
const localRadii=new Map([
  ['keihan_drinks',4],['keihan_food',7],['reception',9],['temizuya',7],
  ['chaya_n',12],['chaya_s',12],['azumamaro_entry',9],
  ['ekiben',9],['fan',12],['dashimaki',16],['uji_tea',15],['ramen',15],['sujin',42],['kyoto_passage',42],['kamo_walk',38],
  ['okunoin',21],['otowa',20],['ninenzaka',90],['sannenzaka',86],['kamo_north',80],
]);
function nearestAnchor({x,y,z},anchors){
  let place,distance=Infinity;
  for(const anchor of anchors){
    if(anchor.id?.startsWith('audit_'))continue;
    // The elevated passage runs directly beneath the Grand Staircase.
    // A ground-plane nearest point cannot tell these two floors apart.
    if(anchor.labelBounds){
      const [,,,,low,high]=anchor.labelBounds;
      if(withinPlace({x,y,z},anchor.labelBounds))return {place:anchor,distance:0};
      if(anchor.level&&Number.isFinite(y)&&(y<low||y>high))continue;
    }
    const at=anchor.routePoint&&anchor.checkpoint;
    const here=at?Math.hypot(x-at[0],z-at[2]):Infinity;
    const d=here<10?here:Math.hypot(x-anchor.target[0],z-anchor.target[2]);
    if(d>=distance||d>(localRadii.get(anchor.id)??Infinity))continue;
    place=anchor;distance=d;
  }
  return {place,distance};
}
// The Japanese name of the same place, as mapped. See place-names-ja.mjs.
export function walkingPlaceJa(position,anchors){
  if(position.y>400)return MOUNTAIN_JA;
  const {place}=nearestAnchor(position,anchors);
  return place?placeNameJa(place.id):SHRINE_JA;
}
export function walkingPlace(position,anchors){
  if(position.y>400)return 'Inariyama';
  const {place,distance}=nearestAnchor(position,anchors);
  if(!place)return 'Fushimi Inari Taisha';
  if(place.id==='keihan_gate'&&distance>12)return 'Keihan Fushimi-Inari';
  if(place.id==='keihan_platform'&&distance>25)return 'Keihan Fushimi-Inari';
  if(place.id==='inari_platform'&&distance>18)return 'JR Inari';
  if(distance<45)return place.label;
  return position.z< -1055?`Near ${place.label}`:`Trail · ${place.label}`;
}

// One top-right bar (pace · sound · photo · menu) and the exploration sheet.
export function installExplorationMenu({walker,controls,camera,assembly,places,travel,startWalk,sound,onNavigate=()=>{},cameraOwned=()=>false,onRenderQuality=()=>{},onDetailDistance=()=>{},allowDebugCamera=false,allowFastTravel=false}){
  const $=id=>document.getElementById(id);
  const menu=document.createElement('dialog');menu.id='exploration-menu';menu.setAttribute('aria-labelledby','menu-title');
  // Keep the established pane IDs for the route planner, checkpoints
  // and camera controls. Order the keyboard sequence exactly like the tabs.
  const tabs=[
    {id:2,title:'Scene',name:'Scene settings',glyph:'scene'},
    {id:1,title:'Routes',name:'Routes',glyph:'routes'},
    {id:0,title:'Controls',name:'Controls · Explore',glyph:'controls'}
  ];
  if(travel)tabs.splice(1,0,{id:3,title:'Travel',name:'Fast travel',glyph:'travel'});
  menu.innerHTML=`<div class="menu-heading">
    <span class="menu-mark">${sceneGlyph('torii')}</span>
    <div><h2 id="menu-title">Fushimi Inari</h2><p id="menu-context"></p></div>
    <button id="menu-close" aria-label="Close menu">${sceneGlyph('close')}</button>
  </div>
  <div class="menu-tabs" role="tablist" aria-label="Menu sections">
    ${tabs.map(({id,title,name,glyph},i)=>`<button role="tab" id="tab-${id}" aria-controls="pane-${id}" aria-label="${name}" aria-selected="${i===0}" tabindex="${i===0?0:-1}">${sceneGlyph(glyph)}${title}</button>`).join('')}
  </div>
  ${tabs.map(({id},i)=>`<section role="tabpanel" id="pane-${id}" aria-labelledby="tab-${id}" ${i?'hidden':''}></section>`).join('')}
  <div class="menu-base">
    <p class="menu-credit">Made by <a href="https://nachoestevo.com" target="_blank" rel="noopener noreferrer">Ignacio Estevo</a><br>
      <a href="https://github.com/NachoEstevo/fushimi-inari-world#license" target="_blank" rel="noopener noreferrer">Source code (CPAL 1.0)</a></p>
    <button id="menu-resume">Resume ${sceneGlyph('back')}</button>
  </div>`;
  document.body.append(menu);

  $('pane-0').innerHTML=`<div class="movement-modes" id="camera-modes"><button id="mode-walk">Walk</button>${allowDebugCamera?'<button id="mode-fly">Fly</button><button id="mode-orbit">Orbit</button>':''}</div>
    <details><summary>Keyboard, touch and gamepad</summary><ul class="menu-keys"><li><kbd>W A S D</kbd> move</li><li><kbd>T</kbd> cycle day, sunset and night</li><li><kbd>Click</kbd> enter mouse look · <kbd>Esc</kbd> release</li><li><kbd>Touch</kbd> drag the left circle to walk and swipe the view to look around</li><li><kbd>Shift</kbd> run</li><li><kbd>E</kbd> interact or confirm</li><li><kbd>1–9</kbd> choose a reply or item</li><li><kbd>↑ ↓</kbd> browse choices</li><li><kbd>J</kbd> journal</li><li><kbd>G</kbd> fast travel</li><li><kbd>Esc</kbd> menu</li><li><kbd>M</kbd> mute</li><li><kbd>L</kbd> flashlight</li><li><kbd>Gamepad</kbd> left stick move · right stick look · <kbd>A</kbd> interact or choose · D-pad browse · <kbd>B</kbd> back · shoulder or trigger run · <kbd>Start</kbd> menu</li>${allowDebugCamera?'<li><kbd>R</kbd> / <kbd>F</kbd> fly up / down</li>':''}</ul></details>
    ${allowFastTravel?'<h3 class="menu-section">Go to a place</h3>':''}`;
  places.hidden=!allowFastTravel;$('pane-0').append(places);
  $('overview').hidden=!allowDebugCamera;$('overview').textContent='Aerial overview';$('overview').classList.add('menu-link');$('pane-0').append($('overview'));
  const prefs=document.createElement('div');prefs.className='control-prefs';
  prefs.innerHTML=`
    <div id="portable-light"></div>
    <label class="switch"><input id="sound-switch" type="checkbox"> Sound</label>
    <div id="sound-settings"><label for="ambient-volume">Volume</label><input id="ambient-volume" type="range" min="0" max="100" value="55">
    <label class="check"><input id="ambient-voices" type="checkbox" checked> Japanese voices</label>
    <label class="check"><input id="ambient-music" type="checkbox" checked> Music</label>
    <label class="check"><input id="ambient-birds" type="checkbox" checked> Birds</label>
    <label class="check"><input id="ambient-wind" type="checkbox" checked> Wind</label>
    <label class="check"><input id="ambient-chimes" type="checkbox" checked> Chimes</label></div>
    ${walker.settings?`<div id="walk-settings"><h3 class="menu-section">Walking</h3>
    <label for="look-sensitivity">Look sensitivity <output id="look-sensitivity-value" for="look-sensitivity"></output></label><input id="look-sensitivity" type="range" min="${SENSITIVITY_MIN*100}" max="${SENSITIVITY_MAX*100}" step="5">
    <label class="check"><input id="invert-look" type="checkbox"> Invert vertical look</label>
    <label class="check"><input id="head-bob" type="checkbox" aria-describedby="head-bob-note"> Head bob</label>
    <p id="head-bob-note" class="menu-note" hidden>Your system asks for reduced motion, so head bob stays off.</p></div>`:''}
    <label class="check"><input id="show-performance" type="checkbox"> Show frame rate</label>
    <div id="menu-arrival"></div>`;
  $('pane-0').append(prefs);
  const performanceLabel=$('render-stats');
  $('show-performance').checked=!performanceLabel.hidden;
  $('show-performance').onchange=()=>{performanceLabel.hidden=!$('show-performance').checked;};
  $('pane-1').append(document.querySelector('aside'));
  for(const id of ['walk','stop','speed'])$(id).hidden=!allowFastTravel;
  document.querySelector('label[for="speed"]').hidden=!allowFastTravel;

  $('pane-2').innerHTML=`
    <div id="scene-picker"></div>
    <div id="scene-settings">
      <label for="render-quality">Graphics quality</label>
      <select id="render-quality"><option value="balanced">Normal</option><option value="high">High quality</option></select>
    </div>
    <p id="quality-note" role="status" aria-live="polite" hidden></p>
    ${allowDebugCamera?'<label for="detail-distance">Detail distance</label><select id="detail-distance"><option value="near">Nearby - 220 m</option><option value="full">Entire world</option></select>':''}`;
  const light=document.querySelector('label[for="light"]');light.textContent='Time of day';$('scene-settings').append(light,$('light'));
  $('render-quality').onchange=()=>onRenderQuality($('render-quality').value);
  if(allowDebugCamera)$('detail-distance').onchange=()=>onDetailDistance($('detail-distance').value);
  let sceneOptions;
  let syncWalk=()=>{};
  if(walker.settings){
    const settings=walker.settings,slider=$('look-sensitivity'),value=$('look-sensitivity-value');
    syncWalk=()=>{
      const percent=Math.round(settings.sensitivity*100),label=`${(percent/100).toFixed(2)}×`;
      slider.value=String(percent);slider.setAttribute('aria-valuetext',label);value.textContent=label;
      $('invert-look').checked=settings.invertY;$('head-bob').checked=settings.headBob;$('head-bob-note').hidden=!prefersReducedMotion();
    };
    slider.oninput=()=>{settings.set({sensitivity:Number(slider.value)/100});syncWalk();};
    $('invert-look').onchange=()=>settings.set({invertY:$('invert-look').checked});
    $('head-bob').onchange=()=>settings.set({headBob:$('head-bob').checked});
    syncWalk();
  }
  document.querySelector('label[for="place"]').hidden=true;$('place').hidden=true;$('visit').parentElement.hidden=true;

  const bar=document.createElement('nav');bar.id='hud-actions';bar.setAttribute('aria-label','Quick controls');
  bar.innerHTML=`<div class="pace" role="group" aria-label="Walking speed"><button data-pace="slow">Slow</button><button data-pace="fast">Fast</button></div>
    <button id="time-toggle" class="icon-button" aria-keyshortcuts="T" aria-label="Change time of day"></button>
    <button id="sound-toggle" class="icon-button"></button>
    <button id="menu-open" aria-label="Menu · Esc">${icon('menu')}<span>Menu</span><kbd>Esc</kbd></button>`;
  document.body.append(bar);
  // Photo mode installs its own button; it joins the bar between sound and menu.
  const photo=$('photo-open');if(photo){photo.classList.add('icon-button');photo.title='Photo mode';photo.innerHTML=icon('photo');$('menu-open').before(photo);}
  const trigger=$('menu-open');

  const paceButtons=[...bar.querySelectorAll('[data-pace]')];
  function setPace(value){walker.setPace(value);for(const b of paceButtons)b.setAttribute('aria-pressed',String(b.dataset.pace===walker.pace));document.body.dataset.pace=walker.pace;}
  for(const b of paceButtons)b.onclick=()=>{setPace(b.dataset.pace);b.blur();};
  setPace(walker.pace);
  function syncSound(){
    const on=sound.enabled,button=$('sound-toggle');
    button.innerHTML=icon(on?'soundOn':'soundOff');button.setAttribute('aria-pressed',String(!on));
    button.setAttribute('aria-label',on?'Mute sound · M':'Turn sound on · M');button.title=on?'Mute · M':'Sound on · M';
    $('sound-switch').checked=on;$('sound-settings').classList.toggle('muted',!on);document.body.dataset.sound=on?'on':'off';
  }
  const toggleSound=()=>{sound.set(!sound.enabled);syncSound();};
  $('sound-toggle').onclick=e=>{toggleSound();e.currentTarget.blur();};
  $('sound-switch').onchange=()=>{sound.set($('sound-switch').checked);syncSound();};
  syncSound();

  function activate(index){
    if(travel)$('menu-title').textContent=tabs[index].id===3?'Fast travel':
      camera.position.z< -1400?'Kyoto':'Fushimi Inari';
    tabs.forEach(({id},i)=>{
      const active=index===i,button=$(`tab-${id}`),pane=$(`pane-${id}`);
      button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;
      pane.hidden=!active;
      if(active){pane.scrollTop=0;if(id===3)showStops();}
    });
  }
  tabs.forEach(({id},i)=>{
    const tab=$(`tab-${id}`),n=tabs.length;
    tab.onclick=()=>activate(i);
    tab.onkeydown=event=>{
      const next={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[event.key];
      if(next===undefined)return;
      event.preventDefault();activate(next);$(`tab-${tabs[next].id}`).focus();
    };
  });
  function open(){
    if(menu.open||document.body.classList.contains('welcome-open'))return;
    walker.pause(true);controls.enabled=false;$('interaction').hidden=true;
    syncWalk();syncSound();sceneOptions?.sync();activate(0);
    $('camera-modes').hidden=!allowDebugCamera&&walker.mode==='walk';
    menu.showModal();$('tab-2').focus();pollMenuGamepad();
  }
  function close(){if(menu.open)menu.close();}
  const showStops=travel&&installFastTravel({panel:$('pane-3'),byId:assembly.spatial.byId,camera,walker,go:travel,close,startWalk,
    open(){open();activate(tabs.findIndex(t=>t.id===3));$('tab-3').focus();}
  });
  // Gamepad Start opens the menu through the walker; while open, Start or B
  // closes it. Polling runs only while the menu is open and a pad is connected.
  walker.setMenuHandler?.(()=>{walker.releasePointerLock?.();open();});
  let menuPoll=0;
  function pollMenuGamepad(){
    const pad=walker.gamepad;if(!pad||menuPoll||typeof requestAnimationFrame!=='function')return;
    pad.reset();
    const tick=()=>{menuPoll=0;if(!menu.open||!pad.connected)return;const state=pad.poll();if(state.menu||state.back){close();return;}menuPoll=requestAnimationFrame(tick);};
    menuPoll=requestAnimationFrame(tick);
  }
  trigger.setAttribute('aria-controls',menu.id);trigger.setAttribute('aria-haspopup','dialog');
  trigger.onclick=open;$('menu-close').onclick=close;$('menu-resume').onclick=close;
  $('mode-walk').onclick=()=>{onNavigate();walker.start();close();};if(allowDebugCamera){$('mode-fly').onclick=()=>{onNavigate();walker.fly();close();};$('mode-orbit').onclick=()=>{onNavigate();walker.stop();close();};}
  menu.addEventListener('close',()=>{
    walker.pause(cameraOwned());
    controls.enabled=allowDebugCamera&&!cameraOwned()&&!walker.active&&$('stop').disabled;
    const focusTarget=document.querySelector('#world canvas')??trigger;
    focusTarget.focus({preventScroll:true});
  });
  menu.addEventListener('cancel',e=>{e.preventDefault();close();});
  menu.addEventListener('click',e=>{if(e.target===menu){const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
  addEventListener('keydown',e=>{if(e.code!=='Escape'||document.querySelector('dialog[open]:not(#exploration-menu)'))return;if(document.pointerLockElement||walker.pointerLooking){walker.releasePointerLock?.();document.exitPointerLock?.();e.preventDefault();e.stopImmediatePropagation();return;}e.preventDefault();e.stopImmediatePropagation();if(menu.open)close();else open();},true);
  addEventListener('keydown',e=>{
    if((e.code!=='KeyM'&&e.code!=='KeyT')||e.repeat||e.ctrlKey||e.metaKey||e.altKey||
       e.target?.closest?.('input,select,textarea,[contenteditable="true"]')||document.body.classList.contains('welcome-open'))return;
    if(e.code==='KeyM'){toggleSound();return;}
    if(document.body.classList.contains('photo-mode')||document.querySelector('dialog[open]:not(#exploration-menu)'))return;
    if(!e.defaultPrevented)$('time-toggle').click();
  });
  for(const id of ['checkpoint-go','visit','freewalk','walk','overview'])$(id).addEventListener('click',close);
  $('checkpoint-buttons').addEventListener('click',e=>{if(e.target.closest('button'))close();});
  const compact=globalThis.matchMedia?.('(max-width:680px),(max-height:480px)');
  const title=document.querySelector('header h1'),nameJa=document.querySelector('header .eyebrow');
  nameJa.lang='ja';nameJa.textContent=SHRINE_JA;
  title.parentElement.insertAdjacentHTML('afterbegin','<svg class="place-mark" viewBox="0 0 32 36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 5q14 4 28 0M4 10h24M5 17h22M9 11 7 33M23 11l2 22M16 11v6"/></svg>');
  let last=0;
  return {get active(){return menu.open;},syncSound,
    // Called after the season, light, look and flashlight owners register.
    attachScene(){sceneOptions??=installSceneControls(onRenderQuality);},
    update(time){if(time-last<350)return;last=time;
    const place=walkingPlace(camera.position,assembly.spatial.anchors);
    const name=compact?.matches?place.replace('Keihan Fushimi-Inari · Platform 2','Keihan · Platform 2')
      .replace('Inari-shinmichi · Canal bridge','Inari Bridge').replace('Urasando · Shrine approach','Urasandō'):place;
    if(title.textContent!==name){
      title.textContent=name;title.setAttribute('aria-label',place);
      nameJa.textContent=walkingPlaceJa(camera.position,assembly.spatial.anchors);
      // Let the sign turn over quietly on reaching a new place.
      if(!prefersReducedMotion())title.parentElement.animate?.([{opacity:.35},{opacity:1}],{duration:620,easing:'ease-out'});
    }
    const context=`${name} · ${Math.round(camera.position.y-1.7)} m ASL`;
    if($('menu-context').textContent!==context)$('menu-context').textContent=context;
    if(document.body.dataset.movementMode!==walker.mode){
      document.body.dataset.movementMode=walker.mode;
      $('camera-modes').hidden=!allowDebugCamera&&walker.mode==='walk';
      for(const mode of allowDebugCamera?['walk','fly','orbit']:['walk'])$(`mode-${mode}`).setAttribute('aria-pressed',String(walker.mode===mode));
    }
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
