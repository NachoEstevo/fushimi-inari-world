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
const labels=['奥宮','千本鳥居','新池','四ツ辻','一ノ峰'];
const chart=new URL('../assets/textures/inari-guide-v1.webp',import.meta.url).href;

export function showInariGuide(dialog,close){
  const guide=document.createElement('div');
  guide.className='inari-guide';
  const pins=stops.map(([x,y],i)=>
    `<span aria-hidden="true" class="guide-pin pin-${i}" style="left:${x/9}%;top:${y/13.5}%">${i+1}</span>`).join('');
  const links=stops.map(([,,title],i)=>
    `<button type="button" class="guide-link stop-${i}" aria-label="${i+1}. ${title}">
      <b>${i+1}</b><span>${title}</span><small lang="ja">${labels[i]}</small>
    </button>`).join('');
  guide.innerHTML=`
    <div class="guide-frame" tabindex="0" role="group" aria-label="Illustrated map. Use left and right arrows to explore the route.">
      <div class="guide-image">
        <img draggable="false" width="1008" height="1512" alt="The mountain trail runs from Rōmon and the main hall through Senbon Torii and Okusha to the pond. A loop above Yotsutsuji links the three peaks." />
        <span aria-hidden="true" class="guide-start">Start</span>${pins}
      </div>
    </div>
    <section class="guide-notes">
      <div class="guide-actions">
        <span lang="ja">稲荷山</span>
        <h2 id="guide-title">Mount Inari</h2>
        <button type="button" class="guide-zoom" aria-pressed="false">Zoom in</button>
        <button type="button" class="guide-close" aria-label="Close map">${sceneGlyph('close')}</button>
      </div>
      <div class="guide-index" role="group" aria-label="Trail stops">${links}</div>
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
  const frame=find('.guide-frame'),image=find('img');
  const controls=stops.map((_,i)=>{
    const link=find('.stop-'+i);
    link.onclick=()=>move(i);
    return {link,pin:find('.pin-'+i)};
  });
  const zoom=find('.guide-zoom'),prev=find('.guide-prev'),next=find('.guide-next');
  let index=0,expanded=false;
  function locate(){
    if(!expanded){frame.scrollLeft=frame.scrollTop=0;return;}
    const [x,y]=stops[index];
    frame.scrollLeft=x/900*image.clientWidth-frame.clientWidth/2;
    frame.scrollTop=y/1350*image.clientHeight-frame.clientHeight/2;
  }
  function move(i){
    index=Math.min(stops.length-1,Math.max(0,i));
    const [,,title,copy]=stops[index];
    find('h3').textContent=title;
    find('p').textContent=copy;
    find('.guide-page').textContent=(index+1)+' / '+stops.length;
    controls.forEach(({link,pin},n)=>{
      link.setAttribute('aria-current',index===n?'step':'false');
      pin.classList.toggle('selected',index===n);
    });
    const active=document.activeElement;
    prev.disabled=index===0;next.disabled=index===stops.length-1;
    if(active===prev&&prev.disabled)next.focus();
    if(active===next&&next.disabled)prev.focus();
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
    event.preventDefault();
    const follow=controls.some(({link})=>document.activeElement===link);
    move(index+(event.key==='ArrowLeft'?-1:1));
    if(follow)controls[index].link.focus();
  });
  // Touch panning is native. Give a zoomed sheet the same gesture with a mouse.
  let drag=null,moved=false;
  image.addEventListener('pointerdown',e=>{
    moved=false;
    if(!expanded||e.pointerType!=='mouse'||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,left:frame.scrollLeft,top:frame.scrollTop};
    image.setPointerCapture(e.pointerId);
  });
  image.addEventListener('pointermove',e=>{
    if(!drag)return;
    const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
    if(!moved&&Math.hypot(dx,dy)<4)return;
    moved=true;
    frame.scrollLeft=drag.left+dx;frame.scrollTop=drag.top+dy;
  });
  image.addEventListener('lostpointercapture',()=>{drag=null;});
  image.addEventListener('click',e=>{
    if(moved)return;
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
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(locate):null;
  resize?.observe(frame);
  move(0);
  return {focus:()=>find('.guide-close').focus(),dispose(){
    resize?.disconnect();guide.remove();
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
