import {sceneGlyph} from './scene-illustrations.mjs';
// Positions in the original 900 × 1350 drawing, not coordinates for
// navigation. The map is a mountain portrait viewed from the approach.
const stops=[
 [272,889,'The foot of the steps','Look for the white horse behind the green lattice. The broad stone steps across the path lead up to Okumiya.'],
 [534,795,'Senbon Torii','Above Okumiya the tall arches give way to two close rows of smaller gates. The two paths meet again at Okusha.'],
 [229,646,'Shin-ike','Beyond Okusha, the trail reaches the pond at Kumataka. Look for the reflection of the small red gates at the water’s edge.'],
 [310,451,'Yotsutsuji','At the crossroads, turn back toward the lowlands for a view over Kyoto. The summit circuit starts here.'],
 [570,182,'Ichinomine','The highest of the three peaks stands 233 metres above sea level. The far side of the loop passes Mitsurugi and Gozendani.']
];
const chart=new URL('../assets/textures/inari-guide-v1.webp',import.meta.url).href;

export function showInariGuide(dialog,close){
  const guide=document.createElement('div');
  guide.className='inari-guide';
  guide.innerHTML=`
    <div class="guide-frame" tabindex="0" role="group" aria-label="Illustrated map. Use left and right arrows to explore the route.">
      <div class="guide-image">
        <img width="1008" height="1512" alt="The mountain trail runs from Rōmon and the main hall through Senbon Torii and Okusha to the pond. A loop above Yotsutsuji links the three peaks." />
        <span class="guide-pin"></span>
      </div>
    </div>
    <section class="guide-notes">
      <div class="guide-actions">
        <span lang="ja">稲荷山</span>
        <button type="button" class="guide-zoom" aria-pressed="false">Zoom in</button>
        <button type="button" class="guide-close" aria-label="Close map">${sceneGlyph('close')}</button>
      </div>
      <h2 id="guide-title">Mount Inari</h2>
      <div class="guide-stop" aria-live="polite" aria-atomic="true">
        <h3></h3><p></p>
      </div>
      <nav aria-label="Places on the route">
        <button type="button" class="guide-prev" aria-label="Previous stop">${sceneGlyph('previous')}</button>
        <span class="guide-page"></span>
        <button type="button" class="guide-next" aria-label="Next stop">${sceneGlyph('next')}</button>
      </nav>
    </section>`;
  dialog.append(guide);
  dialog.classList.add('reading-guide');
  dialog.setAttribute('aria-labelledby','guide-title');
  const find=s=>guide.querySelector(s);
  const frame=find('.guide-frame'),image=find('img'),pin=find('.guide-pin');
  const zoom=find('.guide-zoom'),prev=find('.guide-prev'),next=find('.guide-next');
  let index=0,expanded=false;
  function locate(){
    if(!expanded)return;
    const [x,y]=stops[index];
    frame.scrollLeft=x/900*image.clientWidth-frame.clientWidth/2;
    frame.scrollTop=y/1350*image.clientHeight-frame.clientHeight/2;
  }
  function move(i){
    index=Math.min(stops.length-1,Math.max(0,i));
    const [x,y,title,copy]=stops[index];
    find('h3').textContent=title;
    find('p').textContent=copy;
    find('.guide-page').textContent=(index+1)+' / '+stops.length;
    pin.style.left=x/9+'%';pin.style.top=y/13.5+'%';
    prev.disabled=index===0;next.disabled=index===stops.length-1;
    if(document.activeElement===prev&&prev.disabled)next.focus();
    if(document.activeElement===next&&next.disabled)prev.focus();
    locate();
  }
  zoom.onclick=()=>{
    expanded=!expanded;
    frame.classList.toggle('is-zoomed',expanded);
    zoom.setAttribute('aria-pressed',String(expanded));
    zoom.textContent=expanded?'Fit map':'Zoom in';
    locate();
  };
  prev.onclick=()=>move(index-1);next.onclick=()=>move(index+1);
  find('.guide-close').onclick=close;
  guide.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key)||event.ctrlKey||event.altKey||event.metaKey)return;
    event.preventDefault();move(index+(event.key==='ArrowLeft'?-1:1));
  });
  image.addEventListener('click',e=>{
    const r=image.getBoundingClientRect();
    const x=(e.clientX-r.left)*900/r.width,y=(e.clientY-r.top)*1350/r.height;
    const distances=stops.map(([u,v])=>Math.hypot(x-u,y-v));
    const min=Math.min(...distances);
    if(min<137)move(distances.indexOf(min));
  });
  image.onerror=()=>{
    image.onerror=null;
    image.src=new URL('../assets/textures/balanced/inari-guide-v1.webp',import.meta.url).href;
  };
  image.onload=locate;image.src=chart;
  move(0);
  return {focus:()=>find('.guide-close').focus(),dispose(){
    guide.remove();
    dialog.classList.remove('reading-guide');
    dialog.setAttribute('aria-labelledby','journal-title');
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
