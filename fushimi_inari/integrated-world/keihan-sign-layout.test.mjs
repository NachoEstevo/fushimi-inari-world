import test from 'node:test';
import assert from 'node:assert/strict';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {merchantPrintTexture,printBounds,printSize} from './keihan-merchant-print.mjs';
import {signArt,signKeys} from './keihan-sign-layout.mjs';
import {shopPrints} from './evening-shop-print.mjs';

// Capture the actual clipped areas and canvas transforms, without depending
// on Japanese fonts being installed on a CI worker.
function inspectSheet(){
 const old=globalThis.document,canvas={},stack=[],cells=new Map(),noop=()=>{};
 let sx=1,sy=1,box;
 const context=new Proxy({
  save(){if(!stack.length)box=null;stack.push([sx,sy]);},
  restore(){[sx,sy]=stack.pop();},
  translate(x,y){if(stack.length===1&&!box)box={x,y,text:[]};},
  rect(x,y,w,h){
   assert.ok(!cells.has([box.x,box.y].join()));
   cells.set([box.x,box.y].join(),Object.assign(box,{w,h}));
  },
  scale(x,y){sx*=x;sy*=y;},
  createLinearGradient(){return {addColorStop:noop};},
  measureText(s){return {width:100*s.length,actualBoundingBoxAscent:85,actualBoundingBoxDescent:10};},
  fillText(value,x,y,max){box.text.push({value,max,sx,sy});}
 },{get:(o,k)=>o[k]??noop});
 canvas.getContext=()=>context;
 globalThis.document={createElement:()=>canvas};
 try{
  const root={},map=merchantPrintTexture(root);
  assert.equal(merchantPrintTexture(root),map);
  assert.equal(map.image,canvas);
  assert.deepEqual([canvas.width,canvas.height],printSize);
  assert.equal(stack.length,0);
  return cells;
 }finally{
  if(old===undefined)delete globalThis.document;
  else globalThis.document=old;
 }
}

test('every sign fits the shared sheet, including padding, stock, and building materials',()=>{
 const sheet=inspectSheet(),areas=[...sheet.values()],[width,height]=printSize;
 assert.ok(width<=1536&&height<=1536);
 for(const [i,{x,y,w,h}]of areas.entries()){
  assert.ok(w>6&&h>6&&x>=0&&y>=0&&x+w<=width&&y+h<=height);
  for(const other of areas.slice(0,i)){
   assert.ok(x+w<=other.x||y+h<=other.y||other.x+other.w<=x||other.y+other.h<=y,
    [x,y,w,h]+' overlaps '+[other.x,other.y,other.w,other.h]);
  }
 }
 for(const [key,{id,rect:[x,y,w,h]}]of signArt){
  const area=sheet.get([x,y].join());
  assert.ok(area&&area.w===w&&area.h===h,key);
  assert.equal(shopPrints.includes(key),shopPrints.includes(id),key+' night lighting');
  assert.deepEqual(printBounds(key),[(x+3)/width,1-(y+h-3)/height,(x+w-3)/width,1-(y+3)/height]);
 }
});

test('physical glyph proportions survive fascia, awning, projecting and counter prints',()=>{
 const sheet=inspectSheet();
 for(const [id,w,h,tilt=0]of [
  ['beef',2.05,.402],['beef',1.427,.146],['beef',.41,.31],['owl',2.81,.418],
  ['owl',1.693,.384],['owl',.78,.62],['yomeiri',5.11,.649],['yomeiri',.546,.699],
  ['kimono',7.33,1.074],['hashimoto',1.482,.476,.274],['pharmacy',5.4,.58],
  ['noodles',.46,1.57],['ramen',3.05,.58],['ramen',1.11,.4],['ohanabatake',4.35,.36]
 ]){
  const d=merchantDisplay([4,3],[.6,.8],32);
  d.panel(0,2.3,.2,w,h,id,'#fff',tilt);
  const g=d.finish(),uv=g.attributes.uv;
  assert.equal(uv.count,6);
  const key=signKeys(id).find(k=>{
   const [u,v,s,t]=printBounds(k);
   return Math.abs(uv.getX(0)-u)+Math.abs(uv.getY(0)-v)+Math.abs(uv.getX(2)-s)+Math.abs(uv.getY(2)-t)<1e-6;
  });
  assert.ok(key,id);
  const {rect:[x,y,p,q]}=signArt.get(key),{text}=sheet.get([x,y].join());
  assert.ok(text.length,key);
  for(const {sx,sy,max,value}of text){
   const ratio=w/Math.hypot(h,2*tilt)*sx/sy*(q-6)/(p-6);
   assert.ok(Math.abs(ratio-1)<.065,key+' '+value+' printed aspect '+ratio);
   assert.equal(max,undefined,key+' avoids browser text compression');
  }
  g.dispose();
 }
});

test('a custom print sheet keeps its own UV coordinates on narrow boards',()=>{
 const d=merchantDisplay([0,0],[0,1],0,id=>{
  assert.equal(id,'beef');return [.25,.25,.75,.75];
 });
 d.panel(0,0,0,.4,.3,'beef');
 const g=d.finish();
 assert.equal(g.attributes.uv.getX(0),.25);
 assert.equal(g.attributes.uv.getY(2),.75);
 g.dispose();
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
