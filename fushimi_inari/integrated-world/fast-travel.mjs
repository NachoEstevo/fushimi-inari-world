import {landmarkView} from './landmark-views.mjs';
import {placeNameJa} from './place-names-ja.mjs';
import {sceneGlyph} from './scene-illustrations.mjs';

// Public stops are a short, reviewed list. Diagnostic cameras and scripted
// walks stay behind their existing switches, even if a select is modified.
export const districts=[
 {label:'Kyoto',stops:[
  ['kyoto_station','Kyoto Station'],['kyoto_steps','Grand Staircase'],['kyoto_passage','North–South Passage'],['ekiben','Kyoto ekiben'],
  ['hachijo','Hachijō Exit'],['kyoto_tower','Kyoto Tower'],['underground','Karasuma Gallery'],
  ['honganji','Higashi Hongan-ji'],['shosei','Shōsei-en Garden']
 ]},
 {label:'West',stops:[
  ['toji_station','Tōji Station'],['toji','Tō-ji Temple'],['nishi','Nishi Hongan-ji'],
  ['umekoji','Umekōji Park'],['umekoji_station','Umekōji-Kyōtonishi'],['railway_museum','Kyoto Railway Museum']
 ]},
 {label:'Shichijō',stops:[
  ['sujin','Sujin Festival Float'],['uji_tea','Uji tea'],['ramen','Ramen'],
  ['kamo','Shichijō Bridge'],['kamo_walk','Kamo Riverside'],['shichijo','Shichijō Station'],
  ['sanjusangendo','Sanjūsangen-dō'],['museum','Kyoto National Museum'],
  ['imakumano','Imakumano Shrine']
 ]},
 {label:'Higashi',stops:[
  ['kodaiji','Kōdai-ji'],['chionin','Chion-in'],['mieido','Chion-in · Mieidō'],['seishido','Seishidō Viewpoint'],
  ['kiyomizu','Kiyomizu-dera'],['okunoin','Okunoin Viewpoint'],['otowa','Otowa Waterfall'],
  ['sannenzaka','Sannenzaka'],['ninenzaka','Ninenzaka'],['hokanji','Yasaka Pagoda'],['seiryuen','Seiryūen Garden']
 ]},
 {label:'Gion',stops:[
  ['minamiza','Minamiza Theatre'],
  ['ipponbashi','Ipponbashi'],
  ['shirakawa','Gion Shirakawa'],
  ['maruyama','Maruyama Park'],['maruyama_pond','Maruyama Pond'],
  ['fan','Kyoto fan'],['gion','Gion · Hanamikoji'],['kenninji','Kennin-ji'],
  ['yasaka','Yasaka Shrine']
 ]},
 {label:'Downtown',stops:[
  ['pontocho','Ponto-chō'],['kiyamachi','Kiyamachi Canal'],
  ['gojo','Gojō Riverside'],['kamo_north','Kamo at Ponto-chō'],['shijo','Shijō Bridge'],
  ['nishiki','Nishiki Market'],['dashimaki','Dashimaki'],['tenmangu','Nishiki Tenmangū']
 ]},
 {label:'Okazaki',stops:[
  ['heian_torii','Heian Ōtorii'],['heian','Heian Jingū'],['heian_court','Daigokuden'],['keage','Keage Incline'],['nanzenji','Nanzen-ji'],['suirokaku','Suirokaku aqueduct'],
 ]},
 {label:'Sanjō',stops:[
  ['manga_museum','International Manga Museum'],['seiganji','Seigan-ji'],['funairi','Ichi-no-Funairi'],
  ['kyoto_museum','Museum of Kyoto'],['meitengai','Sanjō Meitengai'],['sanjo','Sanjō Bridge'],
 ]},
 {label:'Kamo',stops:[
  ['chidori','Nijō stepping stones'],['kojin','Kōjin stepping stones'],['demachi','Demachiyanagi'],['delta','Kamogawa Delta'],
 ]},
 {label:'Nijō',stops:[
  ['castle','Nijō Castle'],['keep','Nijō Castle terrace'],['castle_garden','Seiryū-en · Nijō'],['nijo_station','JR Nijō Station'],['omiya','Shijō Ōmiya'],
 ]},
 {label:'Fushimi',stops:[
  ['hommachi_north','Hommachi North'],['tofukuji','Tōfukuji Station'],
  ['keihan_platform','Keihan Fushimi-Inari'],['inari_bridge','Inari Bridge'],['otani','Hommachi tea shop'],
  ['inari_platform','JR Inari'],['romon','Rōmon Gate'],['senbon','Senbon Torii']
 ]},
 {label:'Mt. Inari',stops:[
  ['okusha','Okusha'],['kumataka','Shin-ike Pond'],['yotsu','Yotsutsuji'],
  ['sannomine','Sannomine'],['summit','Summit'],['mitsurugi','Mitsurugi Shrine']
 ]}
];
const labels=new Map(districts.flatMap(d=>d.stops));
export const isTravelStop=id=>labels.has(id);

const arrivalMessages={
 'Kyoto streets':'Loading streets…',
 'shrine buildings':'Preparing the shrine grounds…',
 'nearby textures':'Loading textures…',
 'nearby visual selection':'Setting up the view…',
 'nearby shaders':'Preparing the light and shadows…',
 'mapped city geometry':'Building the skyline…',
 'mapped city shaders':'Lighting the skyline…'
};
export function showTravelStage(stage){
 const dialog=document.getElementById('travel-progress');
 if(!dialog?.open)return false;
 const message=arrivalMessages[stage],status=dialog.querySelector('p');
 if(message&&!dialog.querySelector('button').disabled&&message!==status.textContent)status.textContent=message;
 return true;
}

// A preview is free to move between stops. Jump only on a separate
// button press, and only when the pin is exactly at a public stop.
export function showRouteDestination(id){
 const action=document.getElementById('route-travel');
 const stop=isTravelStop(id)?id:'';
 if(action.value===stop)return;
 action.value=stop;
 action.textContent=stop?'Travel to '+labels.get(stop):'Browse travel stops';
}

export function travelDistance({x,y,z},anchor){
 const [u,,v]=landmarkView(anchor.id,()=>0)?.point??anchor.checkpoint??anchor.routePoint??anchor.target;
 const metres=Math.hypot(u-x,v-z);
 if(metres<5){
  if(anchor.level&&Number.isFinite(y)&&Math.abs(y-anchor.checkpoint[1]-1.7)>2.8)return anchor.level;
  return 'Here';
 }
 return metres<995?Math.round(metres)+' m':(metres/1000).toFixed(1)+' km';
}

export function installFastTravel({panel,byId,camera,go,open,close,walker,startWalk}){
 const mapButton=document.getElementById('map-travel');
 const progress=document.createElement('dialog');
 progress.id='travel-progress';progress.setAttribute('aria-labelledby','travel-label');
 progress.innerHTML=`<div><span lang="ja"></span><h2 id="travel-label"></h2>
   <p role="status">Preparing your arrival…</p><button>Cancel</button></div>`;
 document.body.append(progress);
 const cancel=progress.querySelector('button');
 let trip;
 function stop(){
  if(!trip||cancel.disabled)return;
  trip.abort();cancel.disabled=true;
  progress.querySelector('p').textContent='Returning to your walk…';
 }
 cancel.onclick=stop;
 progress.oncancel=e=>{e.preventDefault();stop();};
 function travel(id){
  if(!isTravelStop(id)||!byId[id])return;
  return visit(labels.get(id),placeNameJa(id),signal=>go(id,signal));
 }
 async function visit(name,ja,arrive){
  if(trip)return;
  trip=new AbortController();
  progress.querySelector('span').textContent=ja;
  progress.querySelector('h2').textContent=name;
  progress.querySelector('p').textContent='Preparing your arrival…';
  cancel.disabled=false;
  close();progress.showModal();
  try{
   const moved=await arrive(trip.signal);
   if(moved){
    cancel.disabled=true;
    progress.querySelector('p').textContent='Arrived';
   }
   // Leave the veil in place until a frame from the destination is visible.
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  }finally{
   progress.close();trip=null;
   document.querySelector('#world canvas')?.focus({preventScroll:true});
  }
 }
 panel.innerHTML=`<div class="travel-districts" role="group" aria-label="Area">${districts.map(
  ({label})=>`<button>${label}</button>`).join('')}</div>
  <div class="travel-stops"></div><p class="travel-hint">Distances are measured in a straight line.</p>`;
 const choices=panel.querySelectorAll('.travel-districts button'),list=panel.querySelector('.travel-stops');
 let selected=0;
 function show(index=selected){
  selected=index;panel.scrollTop=0;
  choices.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
  const stops=districts[index].stops.filter(([id])=>byId[id]);
  list.innerHTML=stops.map(([id,label])=>{
   const distance=travelDistance(camera.position,byId[id]);
   return `<button data-stop="${id}" ${distance==='Here'?'aria-current="location"':''}>
    <span>${label}<small lang="ja">${placeNameJa(id)}</small></span>
    <span class="travel-gap">${distance}</span>${sceneGlyph('back')}</button>`;
  }).join('');
 }
 choices.forEach((el,i)=>{
  el.onclick=()=>show(i);
  el.onkeydown=e=>{
   if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
   e.preventDefault();
   const index=(i+(e.key==='ArrowRight'?1:-1)+choices.length)%choices.length;
   choices[index].focus();show(index);
  };
 });
 list.onkeydown=e=>{
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  const buttons=Array.from(list.querySelectorAll('button'));
  const i=buttons.indexOf(e.target);
  if(i<0)return;
  e.preventDefault();
  const j={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:buttons.length-1}[e.key];
  buttons[(j+buttons.length)%buttons.length].focus();
 };
 list.onclick=e=>{
  const button=e.target.closest('button[data-stop]');
  if(button)travel(button.dataset.stop);
 };
 function reveal(){
  if(document.querySelector('dialog[open]:not(#exploration-menu)')||
     document.body.classList.contains('photo-mode')||document.body.classList.contains('welcome-open'))return;
  walker.releasePointerLock?.();open();
 }
 mapButton.onclick=reveal;
 if(startWalk)document.getElementById('route-start').onclick=()=>{
  const walk=startWalk();
  if(walk?.stop)return travel(walk.stop);
  if(walk)return visit(walk.name,'出発地点',walk.go);
 };
 const action=document.getElementById('route-travel');
 action.onclick=()=>action.value?travel(action.value):reveal();
 addEventListener('keydown',e=>{
  if(e.code!=='KeyG'||e.repeat||e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented||
    e.target?.closest?.('input,select,textarea,[contenteditable="true"]'))return;
  reveal();
 });
 return show;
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
