import {distance} from '../geography/geo-core.mjs';

// A route is resampled at uneven intervals by the terrain and stair systems.
// Plot actual walked distance on the horizontal axis, including both slopes.
export function profileData(points){
  const stations=new Float64Array(points.length);
  let low=Infinity,high=-Infinity;
  for(let i=0;i<points.length;i++){
    const p=points[i];
    low=Math.min(low,p[1]);high=Math.max(high,p[1]);
    if(i)stations[i]=stations[i-1]+distance(points[i-1],p);
  }
  return {stations,low,high,length:stations.at(-1)};
}

export function profileX(width,fraction){return 79+fraction*(width-14-79);}

export function drawRouteProfile(canvas,points){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.clearRect(0,0,w,h);
  canvas.style.display=points.length<2?'none':'block';
  if(points.length<2)return;
  const {stations,low,high,length}=profileData(points);
  const left=79,right=w-14,top=21,bottom=h-20;
  const range=Math.max(2,Math.ceil(high)-Math.floor(low));
  const px=i=>profileX(w,stations[i]/Math.max(.001,length));
  const py=i=>bottom-(points[i][1]-Math.floor(low))*(bottom-top)/range;
  const label=length<1000?Math.round(length)+' m':(length/1000).toFixed(2)+' km';
  canvas.setAttribute('aria-label',`Elevation along ${label}, from a low of ${Math.round(low)} m to a high of ${Math.round(high)} m`);
  c.save();c.lineWidth=1.5;
  c.textBaseline='middle';c.font='500 22px system-ui';c.fillStyle='#565d50';
  c.fillText(Math.floor(low)+' m',2,bottom);c.fillText(Math.floor(low)+range+' m',2,top);
  c.strokeStyle='#d4d5c5';c.setLineDash([6,6]);c.beginPath();
  for(const y of [top,(top+bottom)/2,bottom]){c.moveTo(left,y);c.lineTo(right,y);}
  c.stroke();c.setLineDash([]);
  const paint=c.createLinearGradient(0,top,0,bottom+10);
  paint.addColorStop(0,'#819879a6');paint.addColorStop(1,'#e3e9d942');
  c.beginPath();c.moveTo(left,py(0));
  for(let i=1;i<points.length;i++)c.lineTo(px(i),py(i));
  c.lineCap='round';c.lineJoin='round';c.strokeStyle='#47604b';c.lineWidth=3.2;c.stroke();
  c.lineTo(right,bottom);c.lineTo(left,bottom);c.closePath();c.fillStyle=paint;c.fill();
  for(const i of [0,points.length-1]){
    c.beginPath();c.arc(px(i),py(i),7.5,0,2*Math.PI);
    c.fillStyle=i?'#a43521':'#263f35';c.fill();c.strokeStyle='#fffef5';c.stroke();
  }
  c.restore();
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
