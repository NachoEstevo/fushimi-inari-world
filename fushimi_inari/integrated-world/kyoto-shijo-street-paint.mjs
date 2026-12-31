import * as THREE from 'three/webgpu';
import {attribute,texture,uv,uniform} from 'three/tsl';
import {primitives} from './kyoto-nishiki-paint.mjs';
import {paintGoods} from './kyoto-nishiki-goods.mjs';
import {lots} from './kyoto-shijo-street-lots.mjs';

export const tones={
 tea:'#36543a',pickle:'#692a42',mochi:'#b54b3c',dry:'#834124',fans:'#962e24',
 ceramic:'#264056',meal:'#333041',sake:'#31201d',cloth:'#4f3141',candy:'#aa3a37',
 paper:'#846045',umbrella:'#a52925',mart:'#1f7e4d',art:'#443d34',drug:'#a4191a'
};
const ink='#2a211b',milk='#fbf2da',red='#a6281a',gold='#e1b057',dark='#342219';
const tiles={
 tablet:[293,507,114,37],atelier:[411,507,164,37],sensu:[579,507,95,37],
 subway:[678,507,195,37],matchaCase:[877,507,141,37],
 welcome:[0,550,147,79],k6:[151,550,208,60],k7:[363,550,208,60],
 badge:[575,550,64,64],crest:[643,550,64,64],strip:[712,550,126,64],
 matcha:[842,550,47,203],jizo:[893,550,44,202],gion:[941,550,42,189],
 door:[0,633,88,122],lattice:[92,633,179,122],glass:[275,633,97,122],
 floor:[376,624,229,130],roof:[609,624,226,72],noren:[609,700,226,54]
};
const names=[...new Map(lots.map(o=>[o.name,o])).values()];
const common=['tea','dry','sake','pickle','mochi','ceramic','fans'];
const goods=[...common,'mart','cloth','paper','meal','candy'];
names.forEach(({name},i)=>{tiles[name]=[i%7*146,Math.floor(i/7)*39,144,37];});
goods.forEach((id,i)=>{tiles['shelf_'+id]=[i%6*170,760+Math.floor(i/6)*131,167,127];});
export const shijoUV={paper:[.984,.33,.984,.33],room:[.984,.273,.984,.273],lamp:[.984,.445,.984,.445]};
for(const [id,[x,y,w,h]]of Object.entries(tiles)){
 shijoUV[id]=[(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024];
}
export const aspect=id=>(tiles[id][2]-4)/(tiles[id][3]-4);

function lettering({area,rect,oval,text,checker}){
 for(const {name,kind,seed}of names){
  const mart=kind==='mart',tea=name==='祇園辻利',pale=mart||name==='よーじや'||seed%4===1&&!tea;
  const bg=tea?dark:pale?milk:tones[kind],fg=pale?ink:tea?gold:milk;
  area(name,bg,(w,h)=>{
   if(mart){
    rect(0,0,w,8,'#28904f');rect(0,h-7,w,7,'#176aae');
    text(name,w/2,19,18,'#1566a4',w-18);
    return;
   }
   if(seed%3===0||tea){
    rect(5,4,w-10,h-8,tea?gold:fg);rect(6,5,w-12,h-10,bg);
   }
   text(name,w*.5,h*.541,24,fg,w-28,kind!=='drug'&&kind!=='candy'&&seed%6!==1);
   if(pale||tea||name==='舞扇堂'){
    rect(w-16,h-16,8,9,red);text('京',w-12,h-11,6,milk,7,true);
   }
  });
 }
 area('tablet',dark,(w,h)=>{
  rect(5,4,w-10,h-8,gold);rect(6,5,w-12,h-10,dark);
  text('仲 源 寺',w/2,h*.526,25,'#f6d276',w-24,true);
 });
 area('atelier',dark,(w,h)=>{
  text('舞 扇 堂',w*.5,19,30,'#f1cd8d',w-27,true);
  rect(w-22,16,11,13,red);text('京',w-16,23,8,milk,11,true);
 });
 for(const [id,s]of [['sensu','京扇子'],['matchaCase','特選抹茶']])area(id,milk,(w,h)=>{
  rect(5,4,w-10,h-8,'#945421');rect(6,5,w-12,h-10,milk);
  text(s,w*.5,h*.55,24,ink,w-17,true);
 });
 area('subway','#224c40',(w,h)=>{
  text('↓  電 車 の り ば',w*.48,h*.55,21,milk,w-24);
 });
 area('welcome','#2d5249',(w,h)=>{
  rect(4,4,w-8,h-8,gold);rect(5,5,w-10,h-10,'#25423c');
  text('おこしやす',w/2,23,23,milk,w-17,true);
  text('Welcome to Gion',w/2,46,14,milk,w-18);
  text('환영합니다   歡迎光臨',w/2,63,11,gold,w-27);
 });
 for(const n of [6,7])area('k'+n,'#fcfbee',(w,h)=>{
  rect(0,h-8,w,8,'#316a52');rect(7,6,44,44,'#214837');
  text(String(n),29,29,36,milk,39);
  text('京阪',74,16,15,'#28574a',35);text('祇園四条駅',143,18,24,ink,104);
  text('KEIHAN',74,36,10,'#275455',41);text('Gion-shijo Station',144,39,12,ink,100);
 });
 area('badge',red,(w,h)=>{
  oval(32,32,29,29,milk);oval(32,32,26,26,red);text('祇',32,34,41,milk,49,true);
 });
 area('crest',milk,()=>{
  oval(32,32,28,28,ink);oval(32,32,24.5,24.5,milk);
  for(let i=0;i<5;i++){
   const a=i*Math.PI*.4;
   oval(32+12*Math.sin(a),32-12*Math.cos(a),7.1,8.4,ink,a);
  }
  oval(32,32,4,4,gold);
 });
 area('strip','#232021',(w,h)=>{
  text('祇 園 商 店 街',w/2,21,21,milk,w-17,true);
  text('G I O N',w/2,47,16,gold,w-27);
 });
 for(const [key,s,bg,fg]of [['matcha','宇治抹茶','#365638',milk],['gion','祇園商店街','#eddfc3',ink],['jizo','目疾地蔵尊',dark,gold]]){
  area(key,bg,(w,h)=>{
   rect(5,5,w-10,h-10,fg);rect(6,6,w-12,h-12,bg);
   const k=(h-31)/s.length;
   [...s].forEach((q,i)=>text(q,w/2,15+(i+.5)*k,27,fg,w-17,true));
  });
 }
 area('noren','#ae3921',(w,h)=>{
  checker(0,h-13,w,10,24,milk);
  text('茶 寮 都 路 里',w/2,22,29,milk,w-24,true);
 });
}

function finishes({area,rect,oval,band}){
 area('door',band(0,122,'#221c1a','#765343'),(w,h)=>{
  rect(3,6,w-6,h-11,'#553621');rect(7,11,w-14,h-21,'#231912');
  rect(12,15,w-24,h-37,band(16,70,'#764325','#291c14'));
  for(let j=0;j<7;j++)rect(12+9*j,17,1.6,82,'#f6d59938');
  for(let j=0;j<3;j++)rect(13,j*19+36,w-25,1,'#ebcca840');
  rect(43,12,3,100,ink);rect(48,55,2,18,gold);rect(39,55,2,18,gold);
  rect(6,h-11,w-11,2,'#927245');oval(43,14,7,2,'#ffd78e');
 });
 area('lattice','#32241e',(w,h)=>{
  rect(5,7,w-10,h-14,band(7,h-14,'#2c2420','#8b5a35'));
  for(let x=6;x<w-3;x+=8){
   rect(x,8,4,h-15,'#342118');rect(x,8,1,h-15,'#755139');
  }
  for(const y of [14,32,88,105])rect(0,y,w,4,'#432719');
  rect(87,2,6,h-5,'#382318');
 });
 area('glass','#322f30',(w,h)=>{
  rect(4,4,w-8,h-8,band(0,h,'#4b4e50','#162323'));
  for(let j=0;j<4;j++)rect(9+22*j,11,17,h-22,j%3===0?'#917358':'#494749');
  rect(0,h*.34,w,3,'#392720');rect(w*.5-3,5,5,h-10,'#483326');
  rect(0,h-9,w,4,'#513629');
 });
 area('floor','#605e59',(w,h)=>{
  for(let j=0;j<6;j++)for(let i=0;i<10;i++){
   const u=23*i-(j%2)*11,v=22*j;
   rect(u,v,22.3,21.5,['#b1aa9c','#b8ae9d','#bfb8ab','#aba79b'][(i*57+j*87+i*j)%4]);
   rect(u,v,22,1,'#e5ddcf55');
  }
  for(let j=0;j<10;j++){
   rect(0,4*j,w,4,'rgba(74,57,38,'+(.133-.013*j)+')');
   rect(0,h-j*3,w,3,'rgba(53,51,47,'+(.226-.022*j)+')');
  }
  for(let k=0;k<580;k++)rect(k*173%w,k*73%h,.8,.7,k%2?'#e0dada77':'#483e3242');
 });
 area('roof','#41504a',(w,h)=>{
  for(let j=0;j<2;j++)for(let i=0;i<6;i++){
   const x=38*i,y=36*j;
   rect(x,y,37,35,band(y,36,'#a5a096','#f2eedb'));
   rect(x,y,1,35,'#fff6cf');
   for(let k=0;k<12;k++)rect(x+2+k*3,y,1,35,'#473e2d25');
  }
 });
}

export function avenueCases({area,rect,oval,band,text}){
 area('shelf_mart','#a7b5ac',(w,h)=>{
  for(let j=0;j<4;j++){
   const y=j*31;
   for(let i=0;i<13;i++){
    const x=3+i*12.5,b=['#34496c','#4b8452','#a62f22','#eeb53d','#223a34'][(j*2+Math.floor(i/2))%5];
    rect(x+3,y+3,5,7,b);rect(x+1,y+7,9,18,b);rect(x+1,y+12,9,6,milk);
    rect(x+2,y+7,2,17,'#ffffff70');
   }
   rect(0,y+25,w,5,ink);rect(7,y+25,w-15,2,'#e1b735');
  }
 });
 area('shelf_cloth','#3c2a25',(w,h)=>{
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
   const x=6+i*40,y=8+j*60,tone=[red,'#264653','#623858','#704224'][(i+j)%4];
   rect(x,y,32,53,tone);rect(x+9,y-3,15,55,'#fff8f122');
   rect(x+7,y,18,27,milk);rect(x+9,y,14,27,tone);
   for(let k=0;k<22;k++){
    const u=x+k*12%29+2,v=y+k*17%47+2;
    oval(u,v,1.5,2,milk);oval(u+1.5,v+.7,2.5,1.5,gold);
   }
   rect(x,y+23,32,11,gold);rect(x,y+27,32,1.5,milk);
  }
 });
 area('shelf_paper','#574035',(w,h)=>{
  for(let j=0;j<5;j++)for(let i=0;i<7;i++){
   const x=4+23*i,y=4+j*24,d=[milk,'#adc4c2','#b7836e',gold][(i+j)%4];
   rect(x,y,19,20,d);rect(x+8,y,3,20,'#4b352b');
   text('京',x+12,y+13,9,ink,12,true);
   rect(x-2,y+20,23,2,'#281e12');
  }
 });
 area('shelf_meal','#432b20',(w,h)=>{
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
   const x=i*53+30,y=j*59+36;
   oval(x+2,y+1,23,21,ink);oval(x,y,23,21,milk);
   oval(x,y,20,18,'#723821');oval(x,y,18,16,'#cc8e49');
   for(let k=1;k<=4;k++)oval(x-4,y-4,k*3,k*2,k%2?gold:'#a76533',-.52);
   oval(x+7,y+6,9,7,milk);oval(x+8,y+5,5,5,gold);
   oval(x-4,y+7,6,3,'#2e4c32');
   rect(x-15,y+20,30,6,milk);rect(x-9,y+22,18,2,red);
  }
 });
 area('shelf_candy','#613a33',(w,h)=>{
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
   const x=i*32+6,y=6+j*40;
   rect(x,y,27,32,band(y,32,'#ffe8ca','#91604c'));
   for(let k=0;k<12;k++){
    const a=x+(k%3)*8+5,b=y+7+6*Math.floor(k/3);
    oval(a,b,4,4,[red,'#669498',gold,'#788c4a'][(k+j+i)%4]);oval(a,b,2,2,milk);
   }
   rect(x+1,y,25,4,gold);rect(x+3,y+6,3,23,'#ffe7d470');
  }
 });
}

function sheet(){
 const canvas=globalThis.document?.createElement('canvas');
 if(!canvas?.getContext)return null;
 canvas.width=canvas.height=1024;
 const c=canvas.getContext('2d');if(!c)return null;
 const art=primitives(c,tiles);
 art.rect(0,0,1024,1024,'#fff');
 lettering(art);finishes(art);paintGoods(art,common);avenueCases(art);
 const map=new THREE.CanvasTexture(canvas);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 return map;
}

// Across x=324 citySites can own both sides at once. The same owner
// as the avenue sheets lets the two sites share one atlas during handoff.
const active=new WeakMap();
export function shijoPaint(owner={}){
 const key=owner??{};
 let atlas=active.get(key);
 if(!atlas){
  const map=sheet(),sign=uniform(.29),shelf=uniform(.24),sky=uniform(.144);
  const material=new THREE.MeshLambertNodeMaterial({map,vertexColors:true,side:THREE.DoubleSide});
  if(map){
   const u=uv().x,v=uv().y;
   const wood=v.greaterThan(.308).and(v.lessThan(.361)).and(u.greaterThan(.974));
   const ground=u.greaterThan(.366).and(u.lessThan(.594)).and(v.greaterThan(.262)).and(v.lessThan(.391));
   const print=v.greaterThan(.394).or(u.greaterThan(.818).and(v.greaterThan(.282)).and(u.lessThan(.965)));
   const glow=wood.select(.074,ground.select(sky.mul(.793),print.select(sign,v.lessThan(.294).select(shelf,sky))));
   material.emissiveNode=texture(map).rgb.mul(attribute('color','vec3')).mul(glow);
  }
  atlas={map,material,count:0,setLight(v,rain=0){
   sign.value=.377+.541*v;shelf.value=.312+.282*v;sky.value=.219+.091*v-.074*rain;
  }};
  active.set(key,atlas);
 }
 atlas.count++;
 return {material:atlas.material,setLight:atlas.setLight,dispose(){
  if(--atlas.count===0){
   active.delete(key);atlas.material.dispose();atlas.map?.dispose();
  }
 }};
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
