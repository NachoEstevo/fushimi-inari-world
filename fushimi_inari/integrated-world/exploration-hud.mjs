import {currentFloor} from './map-levels.mjs';
import {createWalkingMap,mapHeading} from './walking-map.mjs';
import {sceneGlyph} from './scene-illustrations.mjs';
import {releaseFocus} from './release-focus.mjs';

const bearings=['N','NE','E','SE','S','SW','W','NW'];
const ranges=[[320,'Nearby'],[1000,'District'],[2700,'Overview']];
const emptyRoute=[];

export function installExplorationHUD({camera,features,terrain,assembly,teleport,getRoute=()=>emptyRoute}){
  const panel=document.createElement('section');panel.id='navigation';panel.setAttribute('aria-label','Navigation');
  panel.innerHTML=`<button id="nav-collapse" title="Collapse map" aria-label="Map" aria-controls="nav-content" aria-expanded="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>
      </svg>
      Map <span id="nav-location"></span>
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg>
    </button>
    <button id="map-travel" aria-label="Fast travel" aria-keyshortcuts="G" aria-haspopup="dialog" aria-controls="exploration-menu" title="Fast travel (G)">${sceneGlyph('travel')}Travel</button>
    <div id="nav-content">
      <button id="map-size" aria-label="Large map" aria-describedby="walk-map nav-location" aria-pressed="false" title="Enlarge map">
        <canvas id="walk-map" width="600" height="360" role="img" aria-label="Map around you, north up, with trails and your position"></canvas>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M14 4h6v6m0-6-6 6M4 14v6h6m-6 0 6-6"/>
          <path d="M20 10h-6V4m0 6 6-6M10 20v-6H4m6 0-6 6"/>
        </svg>
      </button>
      <div id="map-range" role="group" aria-label="Map scale">
        ${ranges.map(([value,title])=>`<button value="${value}" title="${value} m across">${title}</button>`).join('')}
      </div>
    </div>`;
  document.body.append(panel);
  document.getElementById?.('crosshair')?.setAttribute('aria-hidden','true');
  const canvas=panel.querySelector('canvas'),location=panel.querySelector('#nav-location');
  const collapse=panel.querySelector('#nav-collapse'),content=panel.querySelector('#nav-content');
  const scales=panel.querySelectorAll('#map-range button'),size=panel.querySelector('#map-size');
  const draw=createWalkingMap({canvas,features,terrain,assembly,theme:'ink'});
  const narrow=matchMedia('(max-width:830px), (max-height:550px)');
  let preference,last=0,range=320;
  function sync(){
    content.hidden=preference??narrow.matches;
    // The visible word is the name; aria-expanded carries the state.
    collapse.title=content.hidden?'Open map':'Collapse map';
    collapse.setAttribute('aria-expanded',String(!content.hidden));
    last=-Infinity;
  }
  narrow.addEventListener('change',sync);
  collapse.onclick=()=>{preference=!content.hidden;sync();releaseFocus(collapse);};
  function zoom(value){
    range=value;
    for(const button of scales)button.setAttribute('aria-pressed',String(Number(button.value)===range));
    last=-Infinity;
  }
  for(const [i,button] of scales.entries()){
    button.onclick=()=>{zoom(Number(button.value));releaseFocus(button);};
    button.onkeydown=event=>{
      const forward=event.key==='ArrowRight'||event.key==='ArrowDown';
      if(!forward&&event.key!=='ArrowLeft'&&event.key!=='ArrowUp')return;
      event.preventDefault();event.stopPropagation();
      const next=scales[(i+(forward?1:-1)+scales.length)%scales.length];
      next.focus();zoom(Number(next.value));
    };
  }
  size.onclick=()=>{
    const large=panel.classList.toggle('large-map');
    size.setAttribute('aria-pressed',String(large));
    size.title=large?'Restore small map':'Enlarge map';
    canvas.width=large?1000:600;canvas.height=large?600:360;
    last=-Infinity;releaseFocus(size);
  };
  zoom(range);sync();
  // Places are teleport targets shown by the menu; the HUD owns the access logic.
  const places=document.createElement('div');places.id='places';
  places.innerHTML='<div id="checkpoint-buttons"></div><details class="more-places"><summary>All places</summary><div class="row"><select id="checkpoint-select" aria-label="Destination"></select><button id="checkpoint-go">Go</button></div></details>';
  const select=places.querySelector('#checkpoint-select');
  for(const a of assembly.spatial.anchors){
    const option=document.createElement('option');option.value=a.id;option.textContent=a.label;select.append(option);
  }
  select.value='romon';
  const groups=[
    ['Station approach',['keihan_platform','keihan_drinks','keihan_gate','keihan_food','inari_bridge','jr_crossing','hommachi_turn','urasando','inari_platform']],
    ['Hommachi shops',['futaba','otani','haneikai','tanka']],
    ['Shrine',['omotesando_entry','romon','senbon','okusha']],
    ['Mountain',['kumataka','yotsu','kojingamine','west_view','sannomine','ninomine','summit','mitsurugi','gozendani']]
  ];
  for(const [title,list] of groups){
    const ids=list.filter(id=>assembly.spatial.byId[id]);if(!ids.length)continue;
    const group=document.createElement('section');group.className='place-group';
    group.innerHTML=`<h3>${title}</h3>`;
    for(const id of ids){
      const button=document.createElement('button');button.textContent=id==='yotsu'?'Yotsutsuji · Kyoto view':assembly.spatial.byId[id].label;
      button.onclick=()=>{select.value=id;teleport(id);};group.append(button);
    }
    places.querySelector('#checkpoint-buttons').append(group);
  }
  places.querySelector('#checkpoint-go').onclick=()=>teleport(select.value);
  return {places,teleport,update(time){
    if(time-last<150)return;
    last=time;
    if(content.hidden||document.hidden||document.body.classList.contains('welcome-open')||
       document.body.classList.contains('photo-mode')||document.querySelector('dialog[open]'))return;
    const facing=bearings[(8+Math.round(mapHeading(camera.quaternion)*4/Math.PI))%8];
    const level=currentFloor(camera.position,assembly.spatial.anchors);
    const status=facing+'  ·  '+(level??Math.round(camera.position.y-1.7)+' m ASL');
    if(location.textContent!==status)location.textContent=status;
    const position=camera.position.x.toFixed(2)+','+camera.position.z.toFixed(2);
    if(canvas.dataset.position!==position)canvas.dataset.position=position;
    draw(camera,range,getRoute());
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
