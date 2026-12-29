import {showInariGuide} from './inari-guide-ui.mjs';
import {sceneGlyph} from './scene-illustrations.mjs';
import {journeySeal,journalMark} from './journey-seal-art.mjs';
import {JOURNAL_KEY,JOURNEY_STAMPS,JOURNEY_DISCOVERIES,createJourneyJournal,journalDiscoveryForInteraction,journalStampDistance,isJournalPanorama} from './journey-journal.mjs';

const glyph='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5c-3-2-7-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-2-1-6-1-9 1Zm0 0v15M6 8h3m-3 4h3m6-4h3m-3 4h3"/></svg>';


export function installJourneyJournal({camera,assembly,walker,controls,isBlocked=()=>false,cameraOwned=()=>false,storage:providedStorage}={}){
  let storage=providedStorage;
  if(storage===undefined){try{storage=window.localStorage;}catch{storage=null;}}
  const progress=createJourneyJournal({storage});
  const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('./journey-journal.css?v=fieldbook29',import.meta.url).href;document.head.append(style);
  const button=document.createElement('button');button.id='journal-open';button.className='icon-button';button.type='button';button.innerHTML=glyph;button.setAttribute('aria-label','Journey journal · J');button.title='Journey journal · J';
  document.getElementById('menu-open').before(button);
  const book=document.createElement('dialog');book.id='journey-journal';book.setAttribute('aria-labelledby','journal-title');
  book.innerHTML=`<div class="journal-binding">
    <div class="journal-top">
      <span class="journal-hanko" lang="ja" aria-hidden="true">稲荷</span>
      <div><span class="journal-eyebrow">Fushimi Inari · Kyoto</span><h2 id="journal-title">Travel journal</h2></div>
      <button type="button" id="journal-map"><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" fill="none"><path d="m2 5 7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16M15 5v16"/></svg>Inari map</button>
      <button type="button" id="journal-close" aria-label="Close journal">${sceneGlyph('close')}</button>
    </div>
    <p id="journal-overview" class="journal-small"></p>
    <div class="journal-spread">
      <section class="journal-writing"><span id="journal-number" class="journal-eyebrow"></span><h3 id="journal-place"></h3><p id="journal-note"></p><div id="journal-discoveries"></div></section>
      <section class="journal-imprint"><div id="journal-seal"></div><h3 id="journal-stamp-title"></h3><p id="journal-state" role="status" aria-live="polite"></p><button type="button" id="journal-collect">Collect this seal</button><p class="journal-small">A virtual keepsake of this experience.</p></section>
    </div>
    <p id="journal-complete" hidden>Five marks, one mountain. Your journal is complete. Optional moments are yours to discover on the way down.</p>
    <div class="journal-bottom"><button type="button" id="journal-prev" aria-label="Previous page">${sceneGlyph('previous')}</button>
      <nav aria-label="Seal pages">${JOURNEY_STAMPS.map((s,i)=>`<button type="button" data-page="${i}" aria-label="${s.place}" title="${s.place}">${journalMark(['train','gates','sprout','city','mountain'][i])}<span>${i+1}</span></button>`).join('')}</nav>
      <button type="button" id="journal-next" aria-label="Next page">${sceneGlyph('next')}</button>
    </div><p id="journal-save" class="journal-small"></p>
  </div>`;
  const toast=document.createElement('p');toast.id='journal-notice';toast.hidden=true;toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.append(book);(document.querySelector('#interaction-stack')??document.body).append(toast);
  const $=id=>book.querySelector(`#${id}`);
  const anchors=assembly.spatial.byId;
  const locations=Object.fromEntries(JOURNEY_STAMPS.slice(1).map(s=>[s.id,anchors[s.id]?[anchors[s.id].target]:[]]));
  // The first mark is available at the station, with existing fallback starts.
  locations.departure=[assembly.keihanStation?.spec?.publicExit?.position,assembly.inariStation?.spec?.publicExit?.position,anchors.entrance?.target,anchors.romon?.target].filter(Boolean);
  const viewpoints=['yotsu','west_view','kojingamine'].map(id=>{
    const point=anchors[id]?.checkpoint??anchors[id]?.target;if(!point)return null;
    return {point,target:id==='yotsu'?[-800,60,-300]:[point[0]-1000,60,point[2]+650]};
  }).filter(Boolean);
  const noticed=new Set();
  let readyNotice=null,page=0,last=-Infinity,signature='',wasControlsEnabled=false,noticeUntil=0;
  const context=()=>({position:[camera.position.x,camera.position.y,camera.position.z],locations,blocked:isBlocked()||document.hidden});
  function render(force=false){
    const state=progress.snapshot(),current=context(),available=progress.available(current),distance=book.open?journalStampDistance(JOURNEY_STAMPS[page].id,current):null;
    const readyState=String(available.length>0),disabled=isBlocked();if(button.dataset.ready!==readyState)button.dataset.ready=readyState;if(button.disabled!==disabled)button.disabled=disabled;
    const roundedDistance=distance===null?null:Math.round(distance/10)*10;
    const nextSignature=JSON.stringify([page,state,available,roundedDistance,book.open]);if(!force&&nextSignature===signature)return;signature=nextSignature;
    button.setAttribute('aria-label',`Journey journal · ${Object.keys(state.stamps).length} of 5 seals · J`);
    if(book.dataset.sealReady!==readyState||force){
      book.dataset.sealReady=readyState;
      $('zen-tab-seals')?.setAttribute('aria-description',available.length?'A seal is available here.':'View your seal collection.');
    }
    if(!book.open||guide)return;
    const stamp=JOURNEY_STAMPS[page],earned=!!state.stamps[stamp.id],ready=available.includes(stamp.id);
    $('journal-overview').textContent=`${Object.keys(state.stamps).length} of ${JOURNEY_STAMPS.length} seals · ${Object.keys(state.discoveries).length} of ${JOURNEY_DISCOVERIES.length} optional moments`;
    $('journal-number').textContent=`PAGE ${String(page+1).padStart(2,'0')} / 05`;
    $('journal-place').textContent=stamp.place;$('journal-note').textContent=earned?stamp.note:stamp.hint;
    $('journal-stamp-title').textContent=stamp.title;$('journal-seal').innerHTML=journeySeal(page);$('journal-seal').classList.toggle('is-earned',earned);
    $('journal-state').textContent=earned?'Collected · a mark from your journey.':ready?'You are here. Leave a mark on this page.':!state.stamps.departure&&page!==0?'Begin at the station or on the main shrine approach.':distance===null?'This page is waiting along the trail.':`About ${Math.max(10,roundedDistance)} m away, straight-line distance. Follow the paths to reach it.`;
    $('journal-seal').dataset.ready=String(ready);
    $('journal-collect').hidden=earned;$('journal-collect').disabled=!ready;
    $('journal-prev').disabled=page===0;$('journal-next').disabled=page===4;
    for(const tab of book.querySelectorAll('[data-page]')){const i=Number(tab.dataset.page);tab.setAttribute('aria-current',i===page?'page':'false');tab.classList.toggle('is-earned',!!state.stamps[JOURNEY_STAMPS[i].id]);}
    $('journal-complete').hidden=!state.complete;
    $('journal-save').textContent=state.persistent?'Saved automatically in this browser.':'Your progress stays in this visit. Browser storage is unavailable.';
    const notes=$('journal-discoveries');notes.replaceChildren();
    for(const discovery of JOURNEY_DISCOVERIES.filter(d=>d.page===page)){
      const p=document.createElement('p');p.className='journal-discovery';const found=!!state.discoveries[discovery.id];p.classList.toggle('is-found',found);
      const heading=document.createElement('strong');heading.textContent=found?`✦ ${discovery.title}`:'A small discovery';
      const text=document.createElement('span');text.textContent=found?discovery.note:discovery.hint;p.append(heading,text);notes.append(p);
    }
  }
  let guide=null,returnToBook=false;
  function open(){showBook(false);}
  function openGuide(){showBook(true);}
  function showBook(readMap){
    if(isBlocked()||book.open||document.querySelector('dialog[open]'))return;
    const ready=progress.available(context())[0];
    const next=JOURNEY_STAMPS.findIndex(s=>ready?s.id===ready:!progress.snapshot().stamps[s.id]);page=next<0?4:next;
    wasControlsEnabled=controls.enabled;walker.pause(true);controls.enabled=false;walker.releasePointerLock?.();
    if(readMap)guide=showInariGuide(book,close);
    book.showModal();document.body.classList.add('journal-open');
    if(guide)guide.focus();
    else{render(true);$('journal-close').focus();}
  }
  function close(){
    if(returnToBook){
      guide.dispose();guide=null;returnToBook=false;
      render(true);$('journal-map').focus({preventScroll:true});
    }else book.close();
  }
  $('journal-map').onclick=()=>{
    if(!book.open||guide)return;
    guide=showInariGuide(book,close);returnToBook=true;guide.focus();
  };
  button.onclick=open;$('journal-close').onclick=close;
  book.addEventListener('cancel',event=>{event.preventDefault();close();});
  book.addEventListener('close',()=>{
    guide?.dispose();guide=null;returnToBook=false;
    document.body.classList.remove('journal-open');walker.pause(isBlocked()||cameraOwned());
    controls.enabled=wasControlsEnabled&&!isBlocked()&&!cameraOwned();
    (document.querySelector('#world canvas')??button).focus({preventScroll:true});
  });
  book.addEventListener('click',event=>{if(event.target!==book)return;const r=book.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();});
  function turnTo(index){
    const active=document.activeElement;
    page=Math.max(0,Math.min(JOURNEY_STAMPS.length-1,index));render(true);
    if(active?.disabled||active?.dataset?.page!==undefined)book.querySelectorAll('[data-page]')[page].focus({preventScroll:true});
  }
  $('journal-prev').onclick=()=>turnTo(page-1);$('journal-next').onclick=()=>turnTo(page+1);
  for(const tab of book.querySelectorAll('[data-page]'))tab.onclick=()=>turnTo(Number(tab.dataset.page));
  book.addEventListener('keydown',event=>{
    if(guide||event.altKey||event.ctrlKey||event.metaKey||!event.target.closest?.('.journal-bottom'))return;
    const index={ArrowLeft:page-1,ArrowRight:page+1,Home:0,End:JOURNEY_STAMPS.length-1}[event.key];
    if(Number.isInteger(index)){event.preventDefault();turnTo(index);}
  });
  $('journal-collect').onclick=()=>{if(progress.collect(JOURNEY_STAMPS[page].id,context())){render(true);(page<4?$('journal-next'):$('journal-close')).focus();$('journal-seal').animate?.([{transform:'scale(1.12)',opacity:.4},{transform:'scale(1)',opacity:1}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:260});}};
  const onKey=event=>{if(event.code!=='KeyJ'||event.repeat||event.ctrlKey||event.metaKey||event.altKey||event.target?.closest?.('input,textarea,select,[contenteditable="true"]'))return;if(document.querySelector('dialog[open]')&&!book.open)return;event.preventDefault();if(book.open)close();else open();};
  const onStorage=event=>{if(event.key===JOURNAL_KEY){progress.sync(event.newValue);render();}};
  window.addEventListener('keydown',onKey);window.addEventListener('storage',onStorage);
  render();
  function announce(discovery){readyNotice=null;toast.textContent=`Journal · ${discovery.title}`;toast.hidden=false;noticeUntil=performance.now()+2800;render();}
  return {open,openGuide,get active(){return book.open;},update(time){
      if(time-last<500)return;
      last=time;render();
      const available=progress.available(context());
      if(!toast.hidden&&(time>noticeUntil||book.open||(readyNotice&&!available.includes(readyNotice))))toast.hidden=true;
      if(book.open||!toast.hidden)return;
      const ready=available.find(id=>!noticed.has(id));
      if(!ready)return;
      noticed.add(ready);readyNotice=ready;
      const stamp=JOURNEY_STAMPS.find(s=>s.id===ready);
      const action=globalThis.matchMedia?.('(pointer: coarse)').matches?'open your journal':'press J';
      toast.textContent=`${stamp.place} · seal available — ${action}`;
      toast.hidden=false;noticeUntil=time+2800;
    },
    recordInteraction(object){
      if(context().blocked)return;
      if(object?.userData?.inariGuide){openGuide();return;}
      const id=journalDiscoveryForInteraction(object?.userData?.interactable);
      if(id&&progress.discover(id))announce(JOURNEY_DISCOVERIES.find(d=>d.id===id));
    },recordPhoto(photo){if(document.hidden||!isJournalPanorama({...photo,viewpoints})||!progress.discover('panorama'))return false;announce(JOURNEY_DISCOVERIES.find(d=>d.id==='panorama'));return true;},
    dispose(){window.removeEventListener('keydown',onKey);window.removeEventListener('storage',onStorage);if(book.open)book.close();button.remove();book.remove();toast.remove();style.remove();}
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
