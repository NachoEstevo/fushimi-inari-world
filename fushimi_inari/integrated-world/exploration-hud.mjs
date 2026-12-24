import {createWalkingMap} from './walking-map.mjs';
import {releaseFocus} from './release-focus.mjs';

export function installExplorationHUD({camera,features,assembly,teleport,getRoute=()=>[]}){
  const panel=document.createElement('section');panel.id='navigation';panel.setAttribute('aria-label','Navigation');
  panel.innerHTML=`<button id="nav-collapse" title="Collapse map" aria-controls="nav-content" aria-expanded="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>
      </svg>
      Map <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg>
    </button>
    <div id="nav-content"><canvas id="walk-map" width="600" height="360" role="img" aria-label="Map around you, north up, with trails and your position"></canvas>
    <div class="row"><span id="nav-location"></span><select id="map-range" aria-label="Map scale"><option value="320">Nearby · 320 m</option><option value="1000">Area · 1 km</option><option value="2700">Entire area</option></select></div></div>`;
  document.body.append(panel);
  document.getElementById?.('crosshair')?.setAttribute('aria-hidden','true');
  const canvas=panel.querySelector('canvas'),location=panel.querySelector('#nav-location');
  const collapse=panel.querySelector('#nav-collapse'),content=panel.querySelector('#nav-content');
  const range=panel.querySelector('#map-range'),draw=createWalkingMap({canvas,features,assembly,theme:'ink'});
  const narrow=matchMedia('(max-width:830px), (max-height:550px)');
  let preference,last=0;
  function sync(){
    content.hidden=preference??narrow.matches;
    // The visible word is the name; aria-expanded carries the state.
    collapse.title=content.hidden?'Open map':'Collapse map';
    collapse.setAttribute('aria-expanded',String(!content.hidden));
    last=-Infinity;
  }
  narrow.addEventListener('change',sync);
  collapse.onclick=()=>{preference=!content.hidden;sync();collapse.blur();};
  range.onchange=()=>{releaseFocus(range);last=-Infinity;};
  sync();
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
  return {places,update(time){
    if(time-last<150)return;
    last=time;
    if(content.hidden||document.hidden||document.body.classList.contains('welcome-open')||
       document.body.classList.contains('photo-mode')||document.querySelector('dialog[open]'))return;
    const y=Math.round(camera.position.y-1.7)+' m ASL';
    if(location.textContent!==y)location.textContent=y;
    canvas.dataset.position=camera.position.x.toFixed(2)+','+camera.position.z.toFixed(2);
    draw(camera,Number(range.value),getRoute());
  }};
}
