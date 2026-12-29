const CADENCES={balanced:{moving:1000/15,idle:200},high:{moving:1000/30,idle:100}};

// Keep the shadow texel grid fixed in world space while the walker moves.
// A rounded *light-space* centre, rather than a rounded camera position,
// also works for oblique rays at dusk and for non-square shadow atlases.
function stableProjection({shadow:{camera,mapSize},target}){
  const {left,right,top,bottom}=camera;
  const rightAxis=camera.up.clone(),upAxis=camera.up.clone();
  function move(x,y){
    camera.left=left+x;camera.right=right+x;
    camera.bottom=bottom+y;camera.top=top+y;
    camera.updateProjectionMatrix();
  }
  return {snap(offset){
    rightAxis.crossVectors(camera.up,offset);
    if(rightAxis.lengthSq()<1e-12)return move(0,0);
    rightAxis.normalize();upAxis.crossVectors(offset,rightAxis).normalize();
    const x=target.position.dot(rightAxis),y=target.position.dot(upAxis);
    const dx=(right-left)/(mapSize.x*camera.zoom),dy=(top-bottom)/(mapSize.y*camera.zoom);
    move(Math.round(x/dx)*dx-x,Math.round(y/dy)*dy-y);
  },restore(){move(0,0);}};
}

// Light and target only move on atlas refreshes, keeping projection synchronized.
export function createSunShadowSchedule({sun,quality='high',teleportDistance=8}) {
  if(!sun?.shadow||!sun.target?.position||!sun.position)throw new TypeError('Sun shadow scheduling requires a directional light');
  if(!Object.hasOwn(CADENCES,quality))throw new RangeError('Unknown shadow quality');
  if(!Number.isFinite(teleportDistance)||teleportDistance<=0)throw new RangeError('Teleport distance must be positive and finite');
  const originalAutoUpdate=sun.shadow.autoUpdate,projection=stableProjection(sun);
  let last=-Infinity,invalidated=true,disposed=false,previousPosition=null,previousOffset=null;
  const stats={updates:0,skipped:0,intervalMs:CADENCES[quality].idle,quality,moving:false};
  sun.shadow.autoUpdate=false;
  function update(time,position,offset) {
    if(disposed)return false;
    if(!Number.isFinite(time))throw new TypeError('Shadow time must be finite milliseconds');
    const distanceSquared=previousPosition?previousPosition.distanceToSquared(position):0;
    const moving=distanceSquared>1e-10;
    const offsetChanged=previousOffset&&!previousOffset.equals(offset);
    const teleported=distanceSquared>teleportDistance*teleportDistance;
    previousPosition??=position.clone();previousPosition.copy(position);
    previousOffset??=offset.clone();previousOffset.copy(offset);
    stats.moving=moving;stats.intervalMs=CADENCES[quality][moving?'moving':'idle'];
    const forced=invalidated||sun.shadow.needsUpdate||offsetChanged||teleported;
    if(!forced&&time>=last&&time-last<stats.intervalMs){stats.skipped++;return false;}
    sun.target.position.copy(position);sun.target.position.y-=1.7;
    sun.position.copy(sun.target.position).add(offset);
    projection.snap(offset);
    sun.shadow.needsUpdate=true;
    last=time;invalidated=false;stats.updates++;
    return true;
  }
  return {update,stats,setQuality(next){
    if(!Object.hasOwn(CADENCES,next))throw new RangeError('Unknown shadow quality');
    if(next===quality)return;
    quality=next;stats.quality=quality;stats.intervalMs=CADENCES[quality][stats.moving?'moving':'idle'];invalidated=true;
  },invalidate(){invalidated=true;},dispose(){if(disposed)return;disposed=true;projection.restore();sun.shadow.autoUpdate=originalAutoUpdate;sun.shadow.needsUpdate=true;}};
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
