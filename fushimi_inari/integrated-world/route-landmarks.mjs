// Project entrances onto the path in metres. Corner indices are not evenly
// spaced, and a counter may sit a few metres back from the street centre.
export function nearestRoutePoint(points,stations,x,z,y,clearance=9){
 let error=Infinity,distance=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],u=b[0]-a[0],v=b[2]-a[2];
  const dx=x-a[0],dz=z-a[2],r=u*u+v*v;
  const t=r?Math.max(0,Math.min(1,(dx*u+dz*v)/r)):0;
  if(y!=null&&Math.abs(y-a[1]-t*(b[1]-a[1]))>clearance)continue;
  const ex=dx-u*t,ez=dz-v*t,square=ex*ex+ez*ez;
  if(square<error){
   error=square;
   distance=stations[i-1]+t*(stations[i]-stations[i-1]);
  }
 }
 return {distance,error};
}

export function routeLandmarks(points,stations,anchors){
 const length=stations.at(-1),last=Math.max(1,Math.round(length));
 const stops=[{value:0,label:'Start'},{value:last,label:'Finish'}];
 if(!(length>0))return stops;
 for(const anchor of anchors){
  const {id,label}=anchor,target=anchor.routePoint??anchor.target;
  if(!target||!label||id.startsWith('audit_'))continue;
  const {distance,error}=nearestRoutePoint(points,stations,target[0],target[2],target[1],anchor.level?2.5:9);
  if(error>81)continue;
  const value=Math.round(last*distance/length);
  const near=stops.find(s=>Math.abs(s.value-value)<9);
  if(!near)stops.push({value,label,error,id});
  else if(near.error==null||near.error>error){
   if(near.value!==0&&near.value!==last)near.value=value;
   Object.assign(near,{label,error,id});
  }
 }
 return stops.sort((a,b)=>a.value-b.value);
}

// This updates only the preview slider and its two markers. There is no
// connection to camera controls, walking state or route playback.
export function installLandmarkPicker(slider){
 const el=id=>document.getElementById(id);
 const prev=el('route-prev-stop'),next=el('route-next-stop'),select=el('route-stop');
 let stops=[],between,i=0,exact=false;
 const option=(text,value)=>Object.assign(document.createElement('option'),{textContent:text,value});
 const seek=value=>{
  slider.value=value;
  slider.oninput();
 };
 function refresh(list){
  stops=list;
  between=option('Along the route','');between.hidden=true;between.disabled=true;
  select.replaceChildren(between,...list.map(s=>option(s.label,String(s.value))));
 }
 function sync(value){
  if(!stops.length)return;
  i=stops.findIndex(s=>s.value>=value);
  if(i<0)return;
  exact=stops[i].value===value;
  prev.disabled=value<=0;next.disabled=value>=stops.at(-1).value;
  if(!exact)between.textContent='Next · '+stops[i].label;
  select.value=exact?String(value):'';
  return exact?stops[i].id:undefined;
 }
 prev.onclick=()=>{if(i>0)seek(stops[i-1].value);};
 next.onclick=()=>{if(!next.disabled)seek(stops[exact?i+1:i].value);};
 select.onchange=()=>seek(select.value);
 return {refresh,sync};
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
