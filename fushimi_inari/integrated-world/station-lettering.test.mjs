import test from 'node:test';
import assert from 'node:assert/strict';
import {visitorPosterMaterial} from './keihan-station-posters.mjs';
import {railMaterial,railUV} from './keihan-rail-prints.mjs';
import {platformMaterial,platformUV} from './inari-platform-prints.mjs';
import {concourseFinish,concourseUV} from './nara-concourse-art.mjs';

// Record the actual canvas scales before UV trimming. This checks nominal
// full-width glyphs independently of the machine's installed Japanese fonts.
function printSheet(build,expected){
 const old=globalThis.document,sheets=[],words=[],noop=()=>{};
 function createElement(){
  const canvas={},stack=[],gradient=()=>({addColorStop:noop});
  let sx=1,sy=1;
  const c=new Proxy({
   save(){stack.push([sx,sy]);},restore(){[sx,sy]=stack.pop();},
   scale(x,y){sx*=x;sy*=y;},setTransform(a,b,c,d){sx=a;sy=d;},
   createLinearGradient:gradient,createRadialGradient:gradient,
   getImageData(x,y,w,h){return {data:new Uint8ClampedArray(w*h*4)};},
   fillText(text,x,y,max){
    const size=Number(this.font.match(/([\d.]+)px/)[1]);
    words.push({text,size,max,sx,sy});
   }
  },{get:(o,k)=>o[k]??noop});
  canvas.getContext=()=>c;sheets.push(canvas);return canvas;
 }
 globalThis.document={createElement,createElementNS:createElement};
 try{
  const {map}=build();
  assert.equal(map.image,sheets[0]);
  assert.deepEqual(sheets.map(c=>[c.width,c.height]),expected);
  return (text,[u,v,s,t],width,height)=>{
   const word=words.find(entry=>entry.text===text);
   assert.ok(word,text);
   const {size,max,sx,sy}=word;
   const sampled=(s-u)*map.image.width/((t-v)*map.image.height);
   const aspect=(width/height)*sx/sy/sampled;
   assert.ok(Math.abs(1-aspect)<.08,text+' printed aspect '+aspect);
   assert.ok(size*[...text].length<=max,text+' fits without canvas condensation');
  };
 }finally{
  if(old===undefined)delete globalThis.document;else globalThis.document=old;
 }
}

test('Keihan lettering stays proportional in the wall and ramp cases and west platform plates',()=>{
 const poster=printSheet(visitorPosterMaterial,[[1536,640]]);
 for(const [w,h]of [[1.185,1.35],[1.066,1.186]])poster('ふしみいなり',[1/3,0,2/3,1],w,h);
 const plate=printSheet(railMaterial,[[1024,512],[256,128]]);
 for(const [w,h]of [[2.429,.455],[2.261,.467]])plate('伏見稲荷',railUV.platform,w,h);
});

test('JR horizontal exit signs and narrow vertical post names preserve square glyphs',()=>{
 const face=printSheet(platformMaterial,[[512,512]]);
 face('伏見稲荷大社',platformUV.exit,2.635,.412);
 face('エレベーター',platformUV.lift,1.827,.409);
 face('列',platformUV.stop,.092,.435);
 face('い',platformUV.post,.091,.445);
});

test('JR guides and payphone use spare samples on the existing sheet without widening the lettering',()=>{
 const face=printSheet(concourseFinish,[[1024,896],[512,448]]);
 assert.ok((concourseUV.guide[2]-concourseUV.guide[0])*1024>=170);
 face('稲荷駅',concourseUV.guide,.626,1.499);
 face('宇治・奈良',concourseUV.guide,.586,1.302);
 face('構内案内図',concourseUV.guide,.803,1.77);
 face('伏見稲荷大社',concourseUV.exit,3.531,.642);
 face('公 衆 電 話',concourseUV.public,.694,.156);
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
