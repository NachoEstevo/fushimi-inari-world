// Painted volume, not a per-frame volumetric simulation. The decoded source is
// retained only after Aozora is selected; the sky reuses its existing GPU map.
export const AOZORA_CLOUD_ASSET=Object.freeze({
  url:new URL('../assets/textures/aozora/cumulonimbus-v1.webp',import.meta.url).href,
  width:2048,height:683,downloadBytes:260292,decodedBytes:2048*683*4
});

async function loadCloudBitmap(){
  const response=await fetch(AOZORA_CLOUD_ASSET.url);
  if(!response.ok)throw new Error(`Painted clouds: HTTP ${response.status}`);
  return createImageBitmap(await response.blob());
}

export function createPaintedClouds({loadBitmap=loadCloudBitmap,onReady=()=>{}}={}){
  let bitmap=null,pending=null,disposed=false,status='idle',error=null;
  function prepare(){
    if(disposed||bitmap)return Promise.resolve(bitmap);
    if(pending)return pending;
    status='loading';error=null;
    pending=Promise.resolve().then(loadBitmap).then(value=>{
      if(disposed){value.close?.();return null;}
      bitmap=value;status='ready';onReady();return bitmap;
    }).catch(reason=>{if(!disposed){status='error';error=String(reason.message??reason);}return null;})
      .finally(()=>{pending=null;});
    return pending;
  }
  return {prepare,
    paint(context){
      if(!bitmap||disposed)return false;
      // Keep the painted 3:1 aspect. Banks of varying apparent distance and
      // handedness leave a gap to the west-south-west at sunset.
      for(const [left,width,base,mirror]of [[0,594,528,false],[612,353,515,true],
        [976,538,525,true],[1570,478,518,false]]){
        const height=Math.round(width/3);
        context.save();
        context.translate(left+(mirror?width:0),base-height);
        if(mirror)context.scale(-1,1);
        context.drawImage(bitmap,0,0,width,height);
        context.restore();
      }
      return true;
    },
    get stats(){return {status,error,downloadBytes:status==='idle'?0:AOZORA_CLOUD_ASSET.downloadBytes,
      decodedSourceBytes:bitmap?AOZORA_CLOUD_ASSET.decodedBytes:0,extraGPUTextures:0,extraDraws:0};},
    dispose(){if(disposed)return;disposed=true;bitmap?.close?.();bitmap=null;status='disposed';}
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
