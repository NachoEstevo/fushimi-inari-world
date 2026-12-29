import test from 'node:test';
import assert from 'node:assert/strict';
import {createPaintedClouds,AOZORA_CLOUD_ASSET} from './aozora-clouds.mjs';

test('painted clouds load once on demand and reuse caller canvas without per-frame work',async()=>{
  let loads=0,ready=0,closed=0;const draws=[];
  const bitmap={close(){closed++;}};
  const clouds=createPaintedClouds({loadBitmap:async()=>{loads++;return bitmap;},onReady:()=>ready++});
  assert.equal(clouds.stats.status,'idle');assert.equal(loads,0);
  assert.equal(clouds.paint({}),false);
  await Promise.all([clouds.prepare(),clouds.prepare()]);
  assert.equal(loads,1);assert.equal(ready,1);
  assert.equal(clouds.stats.decodedSourceBytes,AOZORA_CLOUD_ASSET.width*AOZORA_CLOUD_ASSET.height*4);
  let left,top,sign;
  clouds.paint({save(){sign=1;},restore(){},translate(x,y){left=x;top=y;},scale(x){sign=x;},
    drawImage(source,x,y,w,h){
      assert.equal(source,bitmap);assert.ok(Math.abs(w/h-3)<.02);
      const edges=[left+x*sign,left+(x+w)*sign];
      draws.push({left:Math.min(...edges),right:Math.max(...edges),base:top+h,sign,w});
    }});
  assert.equal(draws.length,4);assert.equal(new Set(draws.map(d=>d.w)).size,4);
  assert.ok(draws.some(d=>d.sign<0)&&draws.some(d=>d.sign>0));
  for(const [i,d] of draws.entries()){
    assert.ok(d.left>=(draws[i-1]?.right??0)&&d.right<=2048);
    assert.ok(d.base>=512&&d.base<540,'cloud banks reach the horizon');
  }
  await clouds.prepare();assert.equal(loads,1);assert.equal(clouds.stats.extraGPUTextures,0);
  clouds.dispose();clouds.dispose();assert.equal(closed,1);assert.equal(clouds.stats.decodedSourceBytes,0);
});

test('failed art load retains fallback and permits an explicit retry',async()=>{
  let attempts=0;
  const clouds=createPaintedClouds({loadBitmap:async()=>{if(++attempts===1)throw Error('offline');return {};}});
  assert.equal(await clouds.prepare(),null);assert.equal(clouds.stats.error,'offline');assert.equal(clouds.paint({}),false);
  await clouds.prepare();assert.equal(clouds.stats.status,'ready');assert.equal(attempts,2);clouds.dispose();
});

test('a late image after disposal cannot repaint or retain decoded memory',async()=>{
  let resolve,closed=0,ready=0;
  const clouds=createPaintedClouds({loadBitmap:()=>new Promise(done=>{resolve=done;}),onReady:()=>ready++});
  const pending=clouds.prepare();await Promise.resolve();clouds.dispose();resolve({close(){closed++;}});await pending;
  assert.equal(closed,1);assert.equal(ready,0);assert.equal(clouds.stats.status,'disposed');assert.equal(clouds.stats.decodedSourceBytes,0);
});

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
