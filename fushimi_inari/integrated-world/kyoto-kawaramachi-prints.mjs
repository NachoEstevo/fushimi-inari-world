import * as THREE from 'three/webgpu';
import {attribute,texture,uv,uniform} from 'three/tsl';
import {primitives} from './kyoto-nishiki-paint.mjs';
import {paintGoods} from './kyoto-nishiki-goods.mjs';
import {avenueCases} from './kyoto-shijo-street-paint.mjs';
import {units} from './kyoto-kawaramachi-lots.mjs';
import {windowArt} from './kyoto-kawaramachi-windows.mjs';

const tiles={
 festival:[731,240,37,37],奉納:[772,240,104,37],market:[881,240,139,37],
 taka:[0,286,311,86],edion:[315,286,177,86],koto:[496,286,189,86],t8:[690,286,87,86],
 mon:[781,286,86,86],clock:[871,286,85,86],donor:[963,286,58,85],
 新京極:[0,378,246,68],寺町京極:[250,378,247,68],hall:[501,378,186,68],
 八坂神社御旅所:[691,378,172,68],冠者殿社:[867,378,153,68],
 garden:[0,451,315,69],station:[319,451,301,69],bus:[625,451,161,69],newTokyo:[790,451,165,69],
 stone:[0,526,124,101],screen:[128,526,171,101],fins:[303,526,152,101],
 panes:[459,526,189,101],sky:[652,526,167,101],tiles:[823,526,191,101],
 door:[0,633,102,121],show:[106,633,155,121],floor:[265,633,212,121],
 brochure:[481,633,88,121],sign:[573,633,79,121],perfume:[656,633,142,121],
 autumn:[802,633,125,121],vertical:[931,633,32,121]
};
const names=[...new Map(units.map(unit=>[unit.name,unit])).values()];
const classic=['tea','ceramic','fans'];
const goods=[...classic,'mart','cloth','paper','meal','candy','fashion','shoes','leather','tech'];
names.forEach(({name},i)=>{tiles[name]=[i%7*146,Math.floor(i/7)*40,144,37];});
goods.forEach((id,i)=>{tiles['shelf_'+id]=[i%6*170,760+Math.floor(i/6)*131,167,127];});
export const westUV={paper:[.978,.347,.978,.347],room:[.984,.279,.984,.279],lamp:[.984,.541,.984,.541]};
for(const [id,[x,y,w,h]]of Object.entries(tiles)){
 westUV[id]=[(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024];
}
export const aspect=id=>(tiles[id][2]-4)/(tiles[id][3]-4);
export const tones={fashion:'#383a41',cloth:'#5a4142',tea:'#36503c',ceramic:'#344752',sweet:'#ae493f',
 leather:'#773d21',watch:'#40362f',fans:'#6c3040',mart:'#1d608a',books:'#334d63',
 shoes:'#813328',meal:'#652719',hotel:'#504030',cosmetics:'#963e50'};

const cream='#fbf6e5',ink='#251f1a',red='#ba232c',gold='#e4b653',white='#f5f6ec';
const hankyu='#661d38',teal='#236256',dark='#282827';

function signs({c,area,rect,text,oval}){
 for(const {name,kind,seed}of names){
  const modern=['shoes','fashion','leather','mart','watch'].includes(kind);
  const hue=tones[kind],light=seed%5===0||name==='LAWSON';
  area(name,light?white:hue,(w,h)=>{
   const tint=light?hue:cream;
   if(modern){
    rect(3,3,w-6,2,tint);rect(3,h-5,w-6,2,tint);
   }
   text(name,w/2,h*.551,23,tint,w-19,!modern);
  });
 }
 area('taka','#e9e2d2',(w,h)=>{
  c.fillStyle='#a61823';
  c.font='italic 700 54px "Snell Roundhand",Georgia,serif';
  c.textAlign='center';c.textBaseline='middle';c.fillText('Takashimaya',w/2,h*.501,w-21);
 });
 area('mon',cream,()=>{
  oval(43,43,38,38,red);oval(43,43,34,34,cream);text('高',43,45,51,red,55,true);
 });
 area('t8',dark,(w,h)=>{text('T8',w/2,h*.53,56,cream,w-13);});
 area('edion','#243649',(w,h)=>{
  text('EDION',w/2,38,48,white,w-21);
  rect(12,h-20,w-24,4,'#ed8224');rect(w*.41,h-20,w*.227,4,'#29b2be');
 });
 area('koto',dark,(w,h)=>{
  text('Koto',w*.407,39,49,white,w*.639);
  text('+',w*.826,36,56,'#ef616f',w*.211);
  text('H A N K Y U',w/2,68,12,gold,w-21);
 });
 area('garden','#333431',(w,h)=>{
  text('KYOTO KAWARAMACHI',w/2,21,22,cream,w-18);
  text('G A R D E N',w/2,48,24,cream,w-24);
 });
 area('hall','#232729',(w,h)=>{
  text('FOOD HALL',w/2,35,29,white,w-18);
 });
 area('clock',cream,(w,h)=>{
  const x=w/2,y=h/2;
  oval(x,y,39,39,'#685537');oval(x,y,35,35,cream);
  for(let j=0;j<12;j++)oval(x+30*Math.cos(j*Math.PI/6),y+30*Math.sin(j*Math.PI/6),2,2,ink);
  for(const [a,l]of [[.92,25],[-.92,18]]){
   c.save();c.translate(x,y);c.rotate(a);rect(-1.5,-l,3,l,ink);c.restore();
  }
  oval(x,y,4,4,red);
 });
 area('station','#f6efe4',(w,h)=>{
  rect(0,h-13,w,13,hankyu);rect(7,7,67,42,hankyu);
  text('阪 急',41,29,22,cream,56);
  text('京都河原町駅',186,20,30,ink,w-103);
  text('Kyoto-kawaramachi Station',186,43,15,hankyu,w-99);
 });
 area('bus',cream,(w,h)=>{
  rect(0,0,w,20,teal);text('京都市バス',w/2,13,14,white,w-22);
  text('四条河原町',w/2,34,22,ink,w-16);text('Shijo Kawaramachi',w/2,54,11,teal,w-18);
 });
 area('newTokyo',dark,(w,h)=>{
  text('河原町',w/2,22,26,cream,w-12);
  text('ニュー東京',w/2,47,19,gold,w-28);
 });
 for(const [name,en]of [['新京極','SHINKYOGOKU'],['寺町京極','TERAMACHI KYOGOKU']]){
  const hue=name==='新京極'?'#246453':'#354238';
  area(name,hue,(w,h)=>{
   rect(4,4,w-8,h-8,gold);rect(6,6,w-12,h-12,hue);
   text(name,w/2,26,36,cream,w-31,true);
   text(en,w/2,51,14,gold,w-44);
  });
 }
 for(const name of ['八坂神社御旅所','冠者殿社']){
  area(name,'#362418',(w,h)=>{
   rect(5,5,w-10,h-10,gold);rect(8,8,w-16,h-16,'#41271a');
   text(name,w/2,h*.54,27,'#f9d489',w-24,true);
  });
 }
 area('festival','#56305a',()=>{
  for(let i=0;i<5;i++)oval(18.5+9*Math.cos(i*1.257),18.5+9*Math.sin(i*1.257),5,5,cream);
  oval(18.5,18.5,3,3,gold);
 });
 area('奉納','#553620',(w,h)=>text('奉  納',w*.5,h*.53,24,gold,w-16,true));
 area('market','#514629',(w,h)=>text('京都河原町',w*.5,h*.535,22,white,w-22,true));
 area('donor','#fce4bd',(w,h)=>{
  for(let y=5;y<h;y+=5)rect(1,y,w-2,1,'#c68d5f58');
  text('祇',w/2,25,32,ink,w-12,true);text('園',w/2,57,32,ink,w-12,true);
  rect(4,64,8,9,red);
 });
}

function atlas(){
 const canvas=globalThis.document?.createElement('canvas');
 if(!canvas?.getContext)return null;
 canvas.width=canvas.height=1024;
 const c=canvas.getContext('2d');if(!c)return null;
 const pen=primitives(c,tiles);
 pen.rect(0,0,1024,1024,'#fff');
 signs(pen);paintGoods(pen,classic);avenueCases(pen);windowArt(pen);
 const map=new THREE.CanvasTexture(canvas);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 return map;
}

export function shoppingPaint(){
 const map=atlas(),signs=uniform(.3),room=uniform(.28),glazing=uniform(.17),sun=uniform(.39);
 const material=new THREE.MeshLambertNodeMaterial({map,vertexColors:true,side:THREE.DoubleSide});
 if(map){
  const u=uv().x,v=uv().y;
  const band=v.lessThan(.489).and(v.greaterThan(.386));
  const clear=u.greaterThan(.634).and(u.lessThan(.803));
  const dull=u.greaterThan(.951).and(v.lessThan(.36)).and(v.greaterThan(.3));
  const tile=u.greaterThan(.258).and(u.lessThan(.468)).and(v.greaterThan(.264)).and(v.lessThan(.38));
  const lit=band.select(clear.select(sun,glazing),tile.select(glazing,room));
  const glow=v.greaterThan(.49).select(signs,dull.select(.077,lit));
  material.emissiveNode=texture(map).rgb.mul(attribute('color','vec3')).mul(glow);
 }
 return {material,setLight(v,rain=0){
  signs.value=.339+.605*v;room.value=.289+.321*v;
  glazing.value=.136+.086*v;sun.value=.544-.245*v-.184*rain;
 },dispose(){map?.dispose();material.dispose();}};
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
