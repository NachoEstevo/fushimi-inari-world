import {createWalkingMap,mapBounds} from './walking-map.mjs';
import {installLandmarkPicker,routeLandmarks,nearestRoutePoint} from './route-landmarks.mjs';
import {profileData,profileX} from './route-profile.mjs';

export function routeFrame(points){
  const {left,right,top,bottom}=mapBounds({points});
  // Leave room for the ends, the compass and the scale in the 400 × 240 map.
  const scale=Math.min(2,314/Math.max(1,right-left),156/Math.max(1,bottom-top));
  const meters=[500,250,100,50,25,10].find(m=>m*scale<=76);
  return {x:(left+right)/2,z:(top+bottom)/2,scale,meters};
}

export function pointAlongRoute(points,stations,distance){
  if(distance<=0)return points[0];
  if(distance>=stations.at(-1))return points.at(-1);
  let lo=0,hi=stations.length-1;
  while(hi>lo+1){
    const mid=(lo+hi)>>1;
    if(stations[mid]<=distance)lo=mid;else hi=mid;
  }
  const f=(distance-stations[lo])/(stations[hi]-stations[lo]);
  return points[lo].map((v,j)=>v+f*(points[hi][j]-v));
}

// A closed route preview does no painting. Sliding along the route moves
// only two HTML markers, leaving both canvases untouched.
export function installRoutePreview({assembly,features,terrain,getRoute,onStop}){
  const el=id=>document.getElementById(id);
  const details=el('route-preview'),canvas=el('map'),slider=el('route-distance');
  const pin=el('route-pin'),label=el('route-height'),cursor=el('profile-position');
  const picker=installLandmarkPicker(slider);
  let painted,frame,data,draw;
  canvas.title='Choose a point along the route';

  function sample(){
    const f=Number(slider.value)/Number(slider.max),distance=f*data.length;
    const [x,y,z]=pointAlongRoute(painted,data.stations,distance);
    pin.style.left=(50+(x-frame.x)*frame.scale/4)+'%';
    pin.style.top=(50+(z-frame.z)*frame.scale/2.4)+'%';
    slider.style.setProperty?.('--travelled',f*100+'%');
    const width=el('profile').width;
    cursor.style.left=profileX(width,f)/width*100+'%';
    const position=distance>=1000?(distance/1000).toFixed(2)+' km':Math.round(distance)+' m';
    const id=picker.sync(Number(slider.value));
    onStop?.(id);
    label.textContent=position+' · '+Math.round(y)+' m ASL';
    slider.setAttribute('aria-valuetext',position+' along the route, '+Math.round(y)+' metres above sea level');
  }
  function refresh(){
    const points=getRoute();
    details.hidden=!(points?.length>1);
    if(painted!==points){
      painted=null;data=null;
      slider.value=0;
    }
    if(details.hidden||!details.open||painted)return;
    draw??=createWalkingMap({canvas,features,terrain,assembly});
    data=profileData(points);
    frame=routeFrame(points);
    const stops=routeLandmarks(points,data.stations,assembly.spatial.anchors);
    frame.stopIds=new Set(stops.map(s=>s.id));
    frame.startId=stops[0].id;
    frame.endId=stops.at(-1).id;
    draw(null,null,points,frame);
    painted=points;
    slider.max=Math.max(1,Math.round(data.length));
    picker.refresh(stops);
    sample();
  }
  function revealPreview(){
    if(!details.open||details.hidden)return;
    const pane=details.closest?.('[role=tabpanel]');
    if(!pane?.clientHeight)return;
    const top=pane.getBoundingClientRect().top,rect=details.getBoundingClientRect();
    // Fit the slider above the sticky footer. On rotation, also recover
    // a map that was pushed above the tab bar by the new column layout.
    const start=el('route-elevation').getBoundingClientRect().top;
    const fits=rect.bottom-start+10<=pane.clientHeight;
    const inset=(fits?start-2:rect.top)-top;
    const excess=rect.bottom+8-top-pane.clientHeight;
    if(!fits||inset<0||excess>0)pane.scrollTop+=inset;
  }
  details.ontoggle=()=>{refresh();revealPreview();};
  globalThis.addEventListener?.('resize',()=>{
    if(details.open&&!details.hidden)requestAnimationFrame(revealPreview);
  });
  slider.oninput=()=>{if(painted)sample();};
  canvas.onclick=event=>{
    if(!painted||!data.length)return;
    const rect=canvas.getBoundingClientRect();
    const x=frame.x+((event.clientX-rect.left)/rect.width-.5)*400/frame.scale;
    const z=frame.z+((event.clientY-rect.top)/rect.height-.5)*240/frame.scale;
    const hit=nearestRoutePoint(painted,data.stations,x,z);
    slider.value=Math.round(hit.distance/data.length*slider.max);
    sample();
  };
  return refresh;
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
