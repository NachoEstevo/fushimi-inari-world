import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {placeNameJa,SHRINE_JA,MOUNTAIN_JA} from './place-names-ja.mjs';
import {walkingPlaceJa} from './exploration-menu.mjs';
import {releaseFocus} from './release-focus.mjs';

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const sheets=readdirSync(new URL('.',import.meta.url)).filter(name=>name.endsWith('.css'));
const world=read('world.css'),journal=read('journey-journal.css');

// WCAG 2 contrast, with a translucent surface resolved over the scene first.
const parse=hex=>{const v=hex.slice(1).match(/../g).map(h=>parseInt(h,16));return {rgb:v.slice(0,3),a:(v[3]??255)/255};};
const over=(top,under)=>top.rgb.map((c,i)=>c*top.a+under[i]*(1-top.a));
const luminance=rgb=>rgb.map(c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;}).reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0);
function contrast(a,b){const [hi,lo]=[luminance(a),luminance(b)].sort((x,y)=>y-x);return (hi+.05)/(lo+.05);}
const token=(css,name)=>parse(css.match(new RegExp(`--${name}:(#[0-9a-fA-F]+)`))[1]);

test('ink controls stay readable over a white sky and a black night',()=>{
 for(const surface of ['sumi','sumi-solid'])for(const scene of [[255,255,255],[0,0,0]]){
  const background=over(token(world,surface),scene);
  for(const [text,minimum] of [['ivory',7],['ivory-soft',4.5],['ember',4.5],['lamp',4.5]]){
   const ratio=contrast(token(world,text).rgb,background);
   assert.ok(ratio>=minimum,`${text} on ${surface} over ${scene}: ${ratio.toFixed(2)}`);
  }
 }
});

test('paper sheets keep every text tone above AA',()=>{
 for(const [name,css] of [['menu',world],['journal',journal]])for(const surface of ['paper','frame'])for(const text of ['ink','muted','red']){
  const ratio=contrast(token(css.includes(`--${text}:`)?css:world,text).rgb,token(css,surface).rgb);
  assert.ok(ratio>=4.5,`${name}: ${text} on ${surface} ${ratio.toFixed(2)}`);
 }
});

test('no sheet blurs the live canvas, and every loop of motion is optional',()=>{
 for(const name of sheets){
  const css=read(name).replace(/\/\*[\s\S]*?\*\//g,'');
  assert.doesNotMatch(css,/backdrop-filter\s*:\s*(?!none)/,name);
  // Strip each no-preference block; no animation may remain outside one.
  let rest='',i=0;
  for(const match of css.matchAll(/@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*{/g)){
   rest+=css.slice(i,match.index);let depth=1;i=match.index+match[0].length;
   while(depth&&i<css.length){if(css[i]==='{')depth++;else if(css[i]==='}')depth--;i++;}
  }
  assert.doesNotMatch(rest+css.slice(i),/[;{\s]animation\s*:/,name);
 }
});

test('the closed cover stays painted so that its dissolve is visible',()=>{
 assert.match(read('welcome-screen.css'),/#welcome\.leaving:not\(\[open\]\)\s*{display:grid}/);
});

test('Japanese place names are the mapped ones, with the shrine as the fallback',()=>{
 const features=JSON.parse(read('../geography/features.json')),mapped=new Map();
 for(const list of [features.paths,features.buildings,features.pois])for(const {id,tags} of list)if(tags?.name)mapped.set(id,tags.name);
 const source=read('place-names-ja.mjs');let checked=0;
 for(const [,id,name,element] of source.matchAll(/(\w+):'([^']+)',?\s*\/\/ ((?:way|node|relation)\/\d+)/g)){
  assert.equal(placeNameJa(id),name);
  // The notice board and the junction carry a longer mapped label.
  assert.ok(mapped.get(element)?.startsWith(name),`${id}: ${name} is not ${element} (${mapped.get(element)})`);checked++;
 }
 assert.ok(checked>=20,`only ${checked} names were checked`);
 assert.equal(placeNameJa('chaya_s'),SHRINE_JA);
 const anchors=[{id:'romon',target:[-80,50,-50]},{id:'yotsu',target:[800,164,-218]},{id:'audit_x',target:[0,0,0]}];
 assert.equal(walkingPlaceJa({x:-78,y:52,z:-49},anchors),'楼門');
 assert.equal(walkingPlaceJa({x:790,y:166,z:-210},anchors),'四ツ辻');
 assert.equal(walkingPlaceJa({x:0,y:500,z:0},anchors),MOUNTAIN_JA);
 assert.equal(walkingPlaceJa({x:0,y:30,z:0},[]),SHRINE_JA);
});

test('a HUD picker gives focus back to a pointer but not to the arrow keys',()=>{
 let blurred=0;const control=visible=>({matches:selector=>selector===':focus-visible'&&visible,blur(){blurred++;}});
 releaseFocus(control(true));assert.equal(blurred,0);
 releaseFocus(control(false));assert.equal(blurred,1);
 releaseFocus({});releaseFocus(null);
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
