import {journeyLandscape,journalMark} from './journey-seal-art.mjs';
import {ZEN_INTENTIONS,ZEN_PHOTO_PROMPTS,ZEN_SKETCHES} from './zen-journey-state.mjs';
import {ZEN_QUIET_WALKS} from './quiet-walks.mjs';
import {ZEN_SKETCH_ART as SKETCH_INK} from './zen-sketch-art.mjs';
import {FIELD_OBSERVATIONS,FIELD_WALK_ID,FIELD_WALK_TITLE} from './field-notes.mjs';

const AKI=[
 'Aki is on the station platform.',
 'Find Kyoto beyond the gates. Photograph the rooftops and hills at Yotsutsuji.',
 'Aki suggested tea at Suehiro-ya.',
 'Meet Aki again at the station.',
 'Back at the station with Aki.'
];

const element=(tag,className,text)=>{const e=document.createElement(tag);if(className)e.className=className;if(text!==undefined)e.textContent=text;return e;};
const button=(text,action,className)=>{const b=element('button',className,text);b.type='button';b.onclick=action;return b;};
export function zenPostcardLines(state){
 const lines=[];
 if(state.photoPrompts?.['kyoto-view'])lines.push('Kyoto from Yotsutsuji.');
 for(const [id,text]of [['tea','Tea at Suehiro-ya.'],['cat','Met the station cat.'],['aki','Met Aki.'],['drink','A drink for the walk.']])if(state.moments[id])lines.push(text);
 if(state.weather==='drizzle')lines.push('Light rain over the torii.');
 if(state.moments.return)lines.push('The train home from Fushimi-Inari.');
 return lines.length?lines.slice(0,3):['A walk on Mount Inari.'];
}
function wrapText(context,text,x,y,width,lineHeight){
 let line='';for(const word of text.split(' ')){const next=line?`${line} ${word}`:word;if(context.measureText(next).width>width&&line){context.fillText(line,x,y);y+=lineHeight;line=word;}else line=next;}if(line){context.fillText(line,x,y);y+=lineHeight;}return y;
}
// Keep the drawing choice independent of photo storage. Rasterise the
// journal's print only when exporting, without fonts or remote resources.
function postcardImage(state,photo){
 return new Promise((resolve,reject)=>{
  const image=new Image();
  image.onload=()=>resolve(image);
  image.onerror=()=>reject(Error(photo?.url?'This photo preview is no longer available.':'The illustration could not be loaded.'));
  if(photo?.url)image.src=photo.url;
  else{
   const art=journeyLandscape(state.weather==='drizzle').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="736" ');
   image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art);
  }
 });
}
async function downloadPostcard(state,photo){
 const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=1000;
 const c=canvas.getContext('2d');if(!c)throw Error('Postcard export is unavailable.');
 const image=await postcardImage(state,photo);
 const scale=Math.min(758/image.width,675/image.height),w=image.width*scale,h=image.height*scale;
 c.fillStyle='#fbf6e9';c.fillRect(0,0,1600,1000);
 c.strokeStyle='#bfaf8b';c.lineWidth=2;c.strokeRect(35,35,1530,930);
 c.beginPath();c.moveTo(875,94);c.lineTo(875,906);c.stroke();
 c.drawImage(image,455-w/2,495-h/2,w,h);
 c.fillStyle='#a73220';c.font='25px sans-serif';c.fillText('伏見稲荷大社',78,111);
 c.font='22px sans-serif';c.fillText('KYOTO   /   JAPAN',78,910);
 c.fillText('VISIT   '+String(state.visit.number).padStart(2,'0'),938,909);
 c.strokeStyle='#a73220';c.lineWidth=3;c.strokeRect(1431,88,73,103);c.strokeRect(1438,95,59,89);
 c.font='34px serif';c.fillText('稲',1450,132);c.fillText('荷',1450,173);
 c.fillStyle='#213d35';c.font='58px Georgia, serif';c.fillText('Fushimi Inari',935,281);
 c.font='32px Georgia, serif';let y=390;
 for(const line of zenPostcardLines(state))y=wrapText(c,line,938,y,560,48)+20;
 const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(Error('Could not create your postcard.')),'image/png'));
 const url=URL.createObjectURL(blob),link=element('a');link.href=url;link.download='inariyama-postcard.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export function installZenJourneyUI({journey,album,onIntention=()=>{},onWeather=()=>{},onPhoto=()=>{},onReturn=()=>{},onContinueWalking=()=>{},onOpen=()=>document.getElementById('journal-open')?.click(),getContext=()=>({})}={}){
 const book=document.getElementById('journey-journal'),binding=book?.querySelector('.journal-binding');
 if(!binding)throw Error('Install the mountain journal before your visit pages.');
 const original=[...binding.children],top=original.find(e=>e.classList.contains('journal-top')),seals=element('section','zen-seals');seals.id='zen-seals';
 seals.append(...original.filter(e=>e!==top));
 const visit=element('section','zen-visit');visit.id='zen-visit';
 const style=element('link');style.rel='stylesheet';style.href=new URL('./zen-journey.css?v=fieldbook29',import.meta.url).href;document.head.append(style);
 let disposed=false,selectedPhotoId,photos=[],photoSignature='',request=0,last=-Infinity,wasOpen=false,current='story';
 const status=element('p','zen-status');status.hidden=true;status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 function announce(text){status.hidden=false;status.textContent=text;}
 const panes=Object.fromEntries(['story','photos','sketches','ending'].map(id=>{const pane=element('section','zen-pane');pane.id=`zen-${id}`;return [id,pane];}));
 const nav=element('div','zen-tabs');nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Journal pages');
 const decorate=(node,mark)=>{
  const icon=element('span','zen-icon');icon.innerHTML=journalMark(mark);icon.setAttribute('aria-hidden','true');
  node.append(icon);
 };
 const tabs=[['story','Journal'],['photos','Photos'],['sketches','Sketches'],['seals','Seals'],['ending','Postcard']].map(([id,label])=>{
  const tab=button(label,()=>selectPane(id));decorate(tab,id);tab.id=`zen-tab-${id}`;tab.setAttribute('role','tab');tab.setAttribute('aria-controls',`zen-${id}`);nav.append(tab);return {id,tab};
 });
 const available=element('span','zen-seal-available','Seal available');
 available.id='zen-seal-available';
 nav.append(available);
 available.setAttribute('aria-hidden','true');
 for(const {tab}of tabs)tab.addEventListener('keydown',event=>{const shown=tabs.filter(item=>!item.tab.hidden),index=shown.findIndex(item=>item.tab===tab);let next;
  if(event.key==='ArrowRight')next=(index+1)%shown.length;else if(event.key==='ArrowLeft')next=(index+shown.length-1)%shown.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=shown.length-1;else return;
  event.preventDefault();shown[next].tab.click();shown[next].tab.focus();
 });
 for(const [id,pane]of [...Object.entries(panes),['seals',seals]]){pane.setAttribute('role','tabpanel');pane.setAttribute('aria-labelledby',`zen-tab-${id}`);}
 binding.replaceChildren(...(top?[top]:[]),nav,visit,seals);
 const options=element('details','zen-options'),summary=element('summary','','Options'),settings=element('span','zen-settings-label');
 summary.append(settings);options.append(summary);
 options.addEventListener('toggle',()=>{
  if(options.open&&book.open&&current==='story')options.scrollIntoView?.({block:'nearest'});
 });
 const intentionGroup=element('fieldset','zen-intentions');intentionGroup.append(element('legend','zen-sr-only','Route'));const intentionInputs=[];
 for(const [index,item]of ZEN_INTENTIONS.entries()){
  const label=element('label','zen-choice'),input=element('input');input.type='radio';input.name='zen-intention';input.value=item.id;input.onchange=()=>{journey.setIntention(item.id);onIntention(item.id);};
  label.append(input,element('span','',['Free walk','Views','Summit'][index]));intentionGroup.append(label);intentionInputs.push(input);
 }
 const weatherLabel=element('label','zen-weather','Weather '),weather=element('select');weather.id='journey-weather';weather.setAttribute('aria-label','Weather');
 for(const [id,label]of [['clear','Clear'],['drizzle','Drizzle']]){const option=element('option','',label);option.value=id;weather.append(option);}
 weather.onchange=()=>{journey.setWeather(weather.value);onWeather(weather.value);};weatherLabel.append(weather);options.append(intentionGroup,weatherLabel);visit.append(...Object.values(panes),status);
 function selectPane(id){
  const restoreFocus=book.open&&visit.contains?.(document.activeElement);
  current=id;status.hidden=true;status.textContent='';visit.hidden=id==='seals';seals.hidden=id!=='seals';book.scrollTop=0;
  for(const [key,pane]of Object.entries(panes))pane.hidden=key!==id;
  for(const item of tabs){const selected=item.id===id;item.tab.setAttribute('aria-selected',String(selected));item.tab.tabIndex=selected?0:-1;}
  if(id==='photos'||id==='ending')refreshPhotos();
  if(restoreFocus)tabs.find(item=>item.id===id).tab.focus({preventScroll:true});
  loadVisibleSketches();
 }
 const walks=element('section','zen-walks'),walkSummary=element('h3','','Quiet walks'),walkChoices=element('div','zen-walk-choices');
 walkChoices.setAttribute('role','group');walkChoices.setAttribute('aria-label','Quiet walk invitations');
 const walkButtons=new Map();
 const routes={
  station:['train','Station · Canal'],
  gates:['gates','Senbon Torii'],
  mountain:['mountain','Yotsutsuji · Suehiro-ya'],
  [FIELD_WALK_ID]:['pond','Shin-ike · Mitsutsuji']
 };
 for(const {id,title}of ZEN_QUIET_WALKS){
  const [icon,stops]=routes[id],choice=button('',()=>journey.setActiveWalk(id));
  const text=element('span','zen-walk-stop',title),detail=element('small','',stops);
  decorate(choice,icon);choice.append(text,detail);
  walkChoices.append(choice);walkButtons.set(id,{choice,text});
 }
 const noWalk=button('Walk freely',()=>journey.setActiveWalk('none'),'zen-no-walk');
 noWalk.title='Leave the selected walk and keep your progress';
 walks.append(walkSummary,noWalk,walkChoices);
 const leaf=element('div','zen-leaf'),landscape=element('div','zen-landscape');
 const chapter=element('p','journal-eyebrow'),settingLeaf=element('div','zen-itinerary');
 const heading=element('h3','zen-note-title');
 const storyCopy=element('p','zen-story-copy');storyCopy.setAttribute('aria-live','polite');
 const fieldPlaces=element('p','zen-fine zen-field-places');
 const fieldSheet=element('article','zen-field-sheet'),fieldTitle=element('h3','',FIELD_WALK_TITLE),fieldLabel=element('p','zen-fine','Folded field sheet'),fieldEntries=element('dl');
 fieldTitle.id='zen-field-title';fieldSheet.setAttribute('aria-labelledby',fieldTitle.id);fieldSheet.append(fieldLabel,fieldTitle,fieldEntries);
 const returnButton=button('Return by train',()=>{book.close();Promise.resolve().then(()=>onReturn()).catch(error=>announce(error.message??'Train unavailable.'));},'zen-return');
 decorate(returnButton,'train');
 leaf.append(landscape,chapter,heading,storyCopy,fieldPlaces,fieldSheet,returnButton);
 settingLeaf.append(walks,options);
 panes.story.append(leaf,settingLeaf);
 const photoGrid=element('div','zen-photo-grid'),albumStatus=element('p','zen-fine'),photoIdeas=element('details','zen-photo-ideas');photoIdeas.append(element('summary','','Photo ideas'));photoIdeas.open=true;
 const promptNodes=new Map();for(const prompt of ZEN_PHOTO_PROMPTS){const card=element('div','zen-prompt'),{label,hint}=prompt,heading=element('span','',label),action=button('Photo',()=>{book.close();onPhoto(prompt.id);});action.setAttribute('aria-label',`Photograph ${label}`);card.append(heading,element('small','',hint),action);photoIdeas.append(card);promptNodes.set(prompt.id,{heading,label});}
 const photoLead=element('div','zen-album-lead'),photoAlbum=element('div','zen-album'),photoTitle=element('h3','','Photo album');
 const take=button('Take photo',()=>{book.close();onPhoto(null);},'zen-primary');decorate(take,'photos');
 const emptyAlbum=element('div','zen-empty-album');
 decorate(emptyAlbum,'photos');
 emptyAlbum.append(element('h4','','No photos yet'),element('p','zen-fine','Take a photo on your walk. You can use it for a postcard after your return.'));
 const confirmPhoto=button('Back to postcard',()=>selectPane('ending'),'zen-primary');
 photoLead.append(photoTitle,take);photoAlbum.append(photoLead,albumStatus,emptyAlbum,photoGrid,confirmPhoto);
 panes.photos.append(photoAlbum,photoIdeas);
 const sketchLabels={
  'sketch-canal':['Canal','Canal bridge · face the water'],
  'sketch-gates':['Torii','Senbon Torii · along the passage'],
  'sketch-city':['Kyoto','Yotsutsuji · face west']
 };
 const sketchNodes=new Map();for(const sketch of ZEN_SKETCHES){const card=element('article','zen-sketch'),drawing=element('div','zen-drawing'),[label,hint]=sketchLabels[sketch.id];drawing.hidden=true;
  const note=element('p','zen-fine',hint),action=button('Sketch',()=>{const ok=journey.recordMoment(sketch.id,{...getContext(),intent:'observe'});announce(ok?'Sketch saved.':hint);});action.setAttribute('aria-label',`Sketch ${label}`);
  const blank=element('div','zen-sketch-blank');decorate(blank,{'sketch-canal':'pond','sketch-gates':'gates','sketch-city':'mountain'}[sketch.id]);
  const caption=element('p','zen-fine',sketch.note);
  card.append(element('h3','zen-sketch-name',label),blank,drawing,note,caption,action);panes.sketches.append(card);sketchNodes.set(sketch.id,{drawing,blank,caption,note,action});
 }
 const endingPhoto=element('div','zen-ending-photo'),exportButton=button('Save postcard',async()=>{
  exportButton.disabled=true;try{await downloadPostcard(journey.snapshot(),chosenPhoto());announce('Postcard ready.');}catch(error){announce(error.message);}finally{exportButton.disabled=false;}
 },'zen-primary');
 const continueButton=button('Continue walking',()=>{journey.beginVisit?.();book.close();onContinueWalking();});
 const postcardCopy=element('div','zen-postcard-copy'),endingActions=element('div','zen-ending-actions');
 endingActions.append(exportButton,button('Choose photo',()=>selectPane('photos')),continueButton);
 panes.ending.append(endingPhoto,postcardCopy,endingActions);
 const saveState=element('p','zen-fine zen-save-state');visit.append(saveState);
 function render(){
  if(disposed)return;const state=journey.snapshot();tabs.at(-1).tab.hidden=!state.visit.finishedAt;
  if(current==='ending'&&!state.visit.finishedAt)selectPane('story');
  const weatherText=state.weather==='drizzle'?'Drizzle':'Clear';
  if(landscape.dataset.weather!==state.weather){
   landscape.dataset.weather=state.weather;
   landscape.innerHTML=journeyLandscape(state.weather==='drizzle');
   if(state.visit.finishedAt&&!chosenPhoto())renderPhotoSelection();
  }
  settings.textContent=ZEN_INTENTIONS.find(item=>item.id===state.intention)?.title+' · '+weatherText;
  confirmPhoto.hidden=!state.visit.finishedAt;
  chapter.textContent='Visit '+String(state.visit.number).padStart(2,'0');
  postcardCopy.replaceChildren(element('p','journal-eyebrow','Kyoto · Japan'),element('h3','','Fushimi Inari'),...zenPostcardLines(state).map(text=>element('p','',text)));
  for(const input of intentionInputs)input.checked=input.value===state.intention;
  // Reflect changes from another tab in the open scene picker. Only
  // a user change should run the journal's persistence handler.
  if(weather.value!==state.weather){
   weather.value=state.weather;
   weather.dispatchEvent(new Event('input'));
  }
  const active=state.walks.find(walk=>walk.id===state.activeWalk);
  if(active)chapter.textContent+=active.complete?' · Walk complete':' · Next stop';
  heading.textContent=active?active.title:['Meet Aki','Kyoto below','A stop for tea','Back to the station','Journey home'][state.story.stage];
  storyCopy.textContent=active?(active.next??active.finished):AKI[state.story.stage];noWalk.setAttribute('aria-pressed',String(!active));
  const isFieldWalk=active?.id===FIELD_WALK_ID,remaining=FIELD_OBSERVATIONS.filter(({id})=>!state.moments[id]);
  storyCopy.hidden=isFieldWalk&&remaining.length<FIELD_OBSERVATIONS.length;
  fieldPlaces.hidden=!isFieldWalk||!remaining.length;
  fieldPlaces.textContent=remaining.length===2?'Shin-ike at Kumataka-sha · Mitsutsuji':remaining.length===1?`Another stop at ${remaining[0].place}`:'';
  fieldSheet.hidden=!state.fieldSheet;
  fieldEntries.replaceChildren(...(state.fieldSheet?.notes??[]).flatMap(({place,note})=>[element('dt','',place),element('dd','',note)]));
  for(const walk of state.walks){const {choice,text}=walkButtons.get(walk.id);text.textContent=`${walk.title}${walk.complete?' ✓':''}`;choice.setAttribute('aria-pressed',String(walk.id===state.activeWalk));choice.setAttribute('aria-label',walk.complete?`${walk.title}, completed`:walk.title);}
  for(const prompt of ZEN_PHOTO_PROMPTS){const node=promptNodes.get(prompt.id);node.heading.textContent=`${state.photoPrompts?.[prompt.id]?'✓ ':''}${node.label}`;}
  for(const sketch of ZEN_SKETCHES){const node=sketchNodes.get(sketch.id),found=!!state.sketches[sketch.id];node.drawing.hidden=node.caption.hidden=!found;node.blank.hidden=node.note.hidden=found;node.action.disabled=found;node.action.textContent=found?'Saved':'Sketch';}
  loadVisibleSketches();
  saveState.hidden=state.persistent;saveState.textContent=state.persistent?'':'This visit only. Browser storage unavailable.';
  const signature=state.photos.map(photo=>`${photo.id}:${photo.thumbnailId}`).join('|');if(signature!==photoSignature){photoSignature=signature;refreshPhotos();}
 }
 function loadVisibleSketches(){
  if(!book.open||current!=='sketches')return;
  const state=journey.snapshot();
  for(const sketch of ZEN_SKETCHES){const node=sketchNodes.get(sketch.id);if(state.sketches[sketch.id]&&!node.drawing.innerHTML)node.drawing.innerHTML=SKETCH_INK[sketch.id];}
 }
 function chosenPhoto(){return selectedPhotoId===null?null:photos.find(photo=>photo.id===selectedPhotoId)??photos[0]??null;}
 function selectPhoto(id){selectedPhotoId=id;renderPhotoSelection();}
 function renderPhotoSelection(){
  const photo=chosenPhoto();for(const child of photoGrid.children)child.setAttribute('aria-pressed',String(child.dataset.photoId===(photo?.id??'')));endingPhoto.replaceChildren();
  if(photo?.url){const img=element('img');img.src=photo.url;img.alt='Selected postcard photo';endingPhoto.append(img);}
  else{
   const drawing=element('div','zen-postcard-drawing');
   drawing.setAttribute('role','img');drawing.setAttribute('aria-label','Vermilion torii and cedars on Mount Inari');
   drawing.innerHTML=journeyLandscape(journey.snapshot().weather==='drizzle');endingPhoto.append(drawing);
  }
 }
 async function refreshPhotos(){
  const token=++request;try{
   const records=await album?.list?.()??[];if(disposed||token!==request)return;
   const ids=new Set(journey.snapshot().photos.map(photo=>photo.thumbnailId).filter(Boolean));photos=records.filter(photo=>ids.has(photo.id));photoGrid.replaceChildren();
   if(journey.snapshot().visit.finishedAt){const drawing=button('Drawing',()=>selectPhoto(null));drawing.setAttribute('aria-label','Use a drawing on the postcard');drawing.dataset.photoId='';photoGrid.append(drawing);}
   for(const [index,photo] of photos.entries()){const action=button('',()=>selectPhoto(photo.id)),img=element('img');img.src=photo.url;img.alt='Photo from your visit';action.dataset.photoId=photo.id;
    const label='Photo '+String(index+1).padStart(2,'0');
    action.setAttribute('aria-label',label);action.append(img,element('span','zen-photo-label',label));if(!photo.persistent)action.append(element('span','zen-fine','This visit only'));photoGrid.append(action);}
   emptyAlbum.hidden=photos.length>0;
   albumStatus.hidden=!photos.length;
   albumStatus.textContent=photos.length?'Select a photo for your postcard.':'';
   photoGrid.hidden=!photoGrid.children.length;
   if(selectedPhotoId!==undefined&&selectedPhotoId!==null&&!photos.some(photo=>photo.id===selectedPhotoId))selectedPhotoId=undefined;renderPhotoSelection();
  }catch{if(!disposed&&token===request){emptyAlbum.hidden=true;albumStatus.hidden=false;albumStatus.textContent='Photos unavailable.';}}
 }
 const unsubscribe=journey.subscribe(render);selectPane('story');render();
 return {get active(){return book.open&&current!=='seals';},
  update(time){if(time-last<500||book.classList.contains('reading-guide'))return;last=time;if(book.open&&!wasOpen){if(current==='ending'&&!journey.snapshot().visit.finishedAt)selectPane('story');render();refreshPhotos();}wasOpen=book.open;},
  showEnding(){selectPane('ending');render();if(!book.open)onOpen();},
  dispose(){if(disposed)return;disposed=true;request++;unsubscribe();binding.replaceChildren(...original);style.remove();}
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
