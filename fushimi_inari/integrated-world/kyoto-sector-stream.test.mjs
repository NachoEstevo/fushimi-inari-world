import test from 'node:test';
import assert from 'node:assert/strict';
import {createSectorStream,sectorAt,centralGrid,sectorFile} from './kyoto-sector-stream.mjs';

function fake(options={}){
 const events=[],attached=new Set(),loads=[];
 const stream=createSectorStream({
  async load(name){loads.push(name);return [name];},
  construct(records,name){
   assert.ok(!attached.has(name));
   attached.add(name);
   return {stats:{triangles:1},records,dispose(){assert.ok(attached.delete(name));}};
  },
  yieldFrame:async()=>{},
  report:event=>events.push(event),
  ...options
 });
 return {stream,events,attached,loads};
}

test('a boundary point has just one owner and coordinates never wrap to the next row',()=>{
 assert.equal(sectorAt(-700,-1550.01),0);
 assert.equal(sectorAt(-444,-1550.01),1);
 assert.equal(sectorAt(-444,-1806),1);
 assert.equal(sectorAt(-444,-1806.01),5);
 assert.equal(sectorAt(323.99,-2061.99),7);
 for(const [x,z] of [[324,-1551],[-701,-1806],[0,-1550],[0,-2062.01]])assert.equal(sectorAt(x,z),-1);
});

test('near cells stream closest first, survive edge jitter, then release and rebuild on return',async()=>{
 const {stream,attached,events,loads}=fake();
 await stream.update(-350,-90,true);
 assert.deepEqual(loads,[]);
 await stream.update(-205,-1572,false);
 assert.equal(loads[0],'bldg-1-0');
 assert.ok(stream.ready(-205,-1572));
 assert.equal(attached.size,2);
 await stream.update(-205,-1610,false);
 assert.equal(attached.size,4);
 await stream.update(-205,-1572,false);
 assert.equal(attached.size,4);
 await stream.update(-350,-90,true);
 assert.equal(attached.size,0);
 assert.equal(events.at(-1).released,4);
 await stream.update(-205,-1572,true);
 assert.equal(attached.size,5);
 stream.dispose();
 assert.equal(attached.size,0);
});

test('a late response cannot attach after leaving Kyoto or replace a newer destination',async()=>{
 let reply,signal;
 const {stream,attached}=fake({load(name,s){
  if(!signal){signal=s;return new Promise(done=>reply=done);}
  return [name];
 }});
 const first=stream.update(-650,-1560,false);
 const second=stream.update(298,-2040,false);
 assert.ok(signal.aborted);
 reply(['stale']);
 await Promise.all([first,second]);
 assert.ok(!attached.has('bldg-0-0'));
 assert.ok(stream.ready(298,-2040));
 stream.dispose();
});

test('a missing cell does not prevent neighbors loading and waits before retry',async t=>{
 t.mock.method(console,'warn',()=>{});
 let ms=0,count=0;
 const {stream,events}=fake({now:()=>ms,async load(name){
  if(name==='bldg-1-0'&&++count===1)throw Error('offline');
  return [name];
 }});
 await stream.update(-205,-1572,false);
 assert.equal(stream.ready(-205,-1572),false);
 assert.ok(stream.ready(-100,-1572));
 assert.equal(events.at(-1).failures,1);
 ms=9999;await stream.update(-205,-1572,false);assert.equal(count,1);
 ms++;await stream.update(-205,-1572,false);assert.ok(stream.ready(-205,-1572));
 stream.dispose();
});

test('the extension surrounds the earlier eight cells without a seam or duplicate file',()=>{
 const grid=centralGrid;
 const names=new Set(Array.from({length:40},(_,k)=>sectorFile(k,grid)).filter(Boolean));
 assert.equal(names.size,32);
 for(const name of names)assert.match(name,/^central\/bldg-[0-7]-[0-4]$/);
 assert.equal(sectorAt(-700,-2062,grid),-1);
 assert.equal(sectorAt(-700,-2062.001,grid),20);
 assert.equal(sectorAt(-700.001,-2062,grid),11);
 assert.equal(sectorAt(-1724,-2830,grid),32);
 assert.equal(sectorAt(324,-2830,grid),-1);
});

test('central downloads overlap at most three at once, construction stays serial and disposal cancels the queue',async()=>{
 let pending=0,peak=0,building=0;
 const signals=[];
 const {stream,attached}=fake({grid:centralGrid,
  async load(name,signal){
   signals.push(signal);
   pending++;peak=Math.max(peak,pending);
   await new Promise(done=>setImmediate(done));
   pending--;return [name];
  },
  async yieldFrame(){
   building++;
   await new Promise(done=>setImmediate(done));
   assert.equal(building,1);building--;
  }
 });
 await stream.update(-1226,-2143,true);
 assert.ok(attached.size>3);
 assert.ok(stream.ready(-1226,-2143));
 assert.equal(peak,3);
 const task=stream.update(-447,-2457,true);
 assert.equal(pending,3);
 stream.dispose();
 assert.ok(signals.slice(-3).every(signal=>signal.aborted));
 await task;
 assert.equal(attached.size,0);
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
