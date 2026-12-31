import * as THREE from 'three/webgpu';
import {attribute,texture,uv,uniform} from 'three/tsl';
import {offerings,streets} from './kyoto-nishiki-plan.mjs';
import {paintGoods} from './kyoto-nishiki-goods.mjs';

export const fabrics={
 fish:'#234457',veg:'#37593f',pickle:'#623458',sake:'#392922',tea:'#36513b',
 mochi:'#a34348',egg:'#b96124',fans:'#783349',ceramic:'#23385d',knife:'#272625',
 tofu:'#755839',dry:'#704327',grill:'#a52a21'
};
const cream='#fcf1da',ink='#271d19',red='#b62820';
const tiles={
 entrance:[0,0,286,125],mark:[290,0,116,125],mall:[410,0,332,74],shrine:[746,0,274,74],
 tenma:[0,508,55,149],flag:[58,508,51,218],crest:[112,508,51,218],
 donor:[166,508,42,126],plum:[166,637,42,43],fresh:[166,684,42,44],tag:[0,660,55,66],
 shoes:[805,508,106,43],urban:[915,508,105,43],daiso:[805,555,84,45],shelf_grill:[892,555,55,45],
 canopy:[210,508,374,94],sky:[587,508,214,94],floor:[210,605,374,151],
 lattice:[587,605,141,151],back:[731,605,141,151],shutter:[875,605,145,151]
};
const names=Object.keys(offerings);
const goods=Object.keys(fabrics).filter(k=>k!=='grill');
streets.forEach((_,i)=>{tiles['street'+i]=[410+i*76,78,74,48];});
names.forEach((k,i)=>{tiles[k]=[i%6*170,130+47*Math.floor(i/6),168,45];});
goods.forEach((k,i)=>{tiles['shelf_'+k]=[i%6*170,761+Math.floor(i/6)*130,167,126];});
export const marketUV={paper:[.035,.273,.035,.273],room:[.126,.273,.126,.273],lamp:[.946,.453,.946,.453]};
for(const [id,[x,y,w,h]] of Object.entries(tiles))marketUV[id]=[(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024];
export const marketAspect=key=>(tiles[key][2]-4)/(tiles[key][3]-4);

// The translucent roof, the paving below it and the merchandise share
// one local sheet. Its rows separate skylight, signs and room bounce.
export function primitives(c,sheet=tiles){
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const area=(id,color,draw)=>{
  const [x,y,w,h]=sheet[id];
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  rect(0,0,w,h,color);draw(w,h);c.restore();
 };
 const oval=(x,y,r,s,color,a=0)=>{
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,s,a,0,Math.PI*2);c.fill();
 };
 const text=(s,x,y,size,color,max,serif=false)=>{
  const font=serif?'"Hiragino Mincho ProN","Noto Serif CJK JP",serif':'"Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif';
  c.font='700 '+size+'px '+font;c.fillStyle=color;
  c.textAlign='center';c.textBaseline='middle';
  const width=c.measureText(s).width;
  if(width>max)c.font='700 '+Math.floor(size*max/width)+'px '+font;
  c.fillText(s,x,y);
 };
 function band(y,h,a,b){
  const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g;
 }
 function checker(x,y,w,h,n,color){
  const m=w/n;
  for(let i=0;i<n;i++)rect(x+i*m,y+i%2*h*.5,m+.1,h*.5,color);
 }
 return {c,area,rect,oval,text,band,checker};
}

function placards({area,rect,oval,text,checker}){
 area('entrance',red,(w,h)=>{
  checker(0,0,w,18,22,cream);checker(0,h-18,w,18,22,cream);
  text('錦 市 場',w*.5,54,63,cream,w-32,true);
  text('N I S H I K I   M A R K E T',w*.5,94,15,cream,w-41);
 });
 area('mark',cream,(w,h)=>{
  oval(w*.5,53,44,44,red);text('錦',w*.5,55,63,cream,w-29,true);
  text('N I S H I K I',w*.5,107,16,ink,w-15);
 });
 area('mall','#29423d',(w,h)=>{
  rect(5,5,w-10,h-10,'#c9984d');rect(7,7,w-14,h-14,'#284942');
  text('寺 町 京 極 商 店 街',w/2,28,31,cream,w-23,true);
  text('T E R A M A C H I   K Y O G O K U',w/2,56,12,'#f0c684',w-26);
 });
 area('shrine',ink,(w,h)=>{
  rect(4,4,w-8,h-8,'#ad8242');rect(6,6,w-12,h-12,'#27231a');
  text('錦 天 満 宮',w/2,39,45,'#f4d489',w-25,true);
 });
 streets.forEach(([, ,s],i)=>area('street'+i,'#2e473b',(w,h)=>{
  text(s,w*.5,h*.506,19,cream,w-9,true);rect(7,h-8,w-14,1,'#d5a45e');
 }));
 names.forEach((id,i)=>{
  const [s,type]=offerings[id],color=fabrics[type];
  const pale=i%4===2||id==='aritsugu'||id==='dashimaki',bg=pale?cream:color,fg=pale?ink:cream;
  area(id,bg,(w,h)=>{
   if(i%3===1){rect(5,4,w-10,h-8,fg);rect(6,5,w-12,h-10,bg);}
   text(s,w*.5,h*.538,29,fg,w-32,i%4!==3);
   if(pale||i%5===1){
    const stamp=pale?red:'#d25531';
    rect(w-16,h-20,10,13,stamp);
    rect(w-14,h-17,6,1.5,cream);rect(w-14,h-13,6,1,cream);
   }
  });
 });
 area('shoes','#f7c332',(w,h)=>text('ABC-MART',w/2,h*.542,18,'#b6221d',w-13));
 area('urban','#e5dec6',(w,h)=>{
  text('U R B A N',w/2,14,16,ink,w-12);text('RESEARCH',w/2,30,15,ink,w-12);
 });
 area('daiso','#c51c55',(w,h)=>text('DAISO',w/2,h*.51,19,cream,w-10));
 area('shelf_grill','#412822',(w,h)=>{
  for(let j=0;j<5;j++){
   rect(j*10+6,4,2,h-8,'#ddae6d');
   for(let i=0;i<3;i++){
    rect(j*10+3,6+i*9,8,8,'#b35827');
    rect(j*10+3,7+i*9,8,2,'#e3a469');
   }
  }
 });
 area('flag',red,(w,h)=>{
  checker(0,0,w,26,4,cream);checker(0,h-25,w,26,4,cream);
  [...'錦市場商店街'].forEach((s,j)=>text(s,w/2,48+j*25,22,cream,w-9,true));
 });
 area('crest',cream,(w,h)=>{
  checker(0,0,w,25,4,red);checker(0,h-25,w,25,4,red);
  oval(w*.5,56,20,20,red);text('錦',w*.5,57,28,cream,36,true);
  [...'NISHIKI'].forEach((s,j)=>text(s,w/2,89+j*14,14,ink,23));
 });
 for(const [id,s]of [['tenma','錦天満宮'],['donor','奉納']]){
  area(id,'#ffebbc',(w,h)=>{
   const n=s.length;
   [...s].forEach((a,i)=>text(a,w/2,(i+.55)*(h-13)/n,id==='tenma'?31:29,ink,w-10,true));
   oval(w/2,h-9,4.3,4.3,red);
  });
 }
 area('plum','#ffebbc',(w,h)=>{
  const x=w*.5,y=h*.5;
  for(let i=0;i<5;i++)oval(x+9*Math.sin(i*1.257),y-9*Math.cos(i*1.257),6,6,red);
  oval(x,y,4,4,'#daa449');
 });
 area('fresh','#ac3127',(w,h)=>text('旬',w/2,h*.51,31,cream,w-6,true));
 area('tag','#efe3c2',(w,h)=>{
  rect(4,5,w-8,16,red);text('特 選',w/2,13,11,cream,w-11);
  text('本 日 の',w/2,31,11,ink,w-12);text('おすすめ',w/2,49,13,red,w-10);
 });
}

function glazing({area,rect,band}){
 const colors=['#db3730','#f7b331','#eae7c9','#48a579','#e9eab9','#f6b432','#d9362f','#f6c54c'];
 for(const key of ['canopy','sky'])area(key,'#8e9695',(w,h)=>{
  const n=key==='sky'?4:8,b=w/n;
  for(let i=0;i<n;i++){
   const tint=key==='sky'?i%2?'#e7eee6':'#b9d9e5':colors[i];
   rect(i*b+1,2,b-2,h-4,tint);
   rect(i*b+2,3,b-4,h-6,band(0,h,'#fffcdd70','#4c5b7040'));
   for(let j=1;j<=4;j++)rect(i*b+b*j/5,4,.96,h-8,'#fffdee28');
   rect(i*b+2,4,1.21,h-8,'#fff9ce63');
  }
 });
 area('floor','#968477',(w,h)=>{
  for(let j=0;j<7;j++)for(let i=0;i<14;i++){
   const u=i*28-j%2*14,v=j*22;
   const k=(i*7+j*4)%9;
   rect(u,v,27,21,'rgb('+(153+k)+','+(142+k)+','+(124+k)+')');
   rect(u,v,27,1,'#e8dac17b');
  }
  for(const j of [0,h-24]){
   rect(0,j,w,24,'#654c39');
   for(let i=0;i<20;i++)rect(i*19+.9,j+1,17,22,i%2?'#69564e':'#bca682');
  }
  rect(0,0,w,46,band(0,46,'#2a13119c','#27150700'));
  rect(0,h-46,w,46,band(h-46,46,'#27150700','#2a13119c'));
  colors.forEach((color,i)=>rect(i*w/8,37,w/8,65,color+'19'));
 });
 area('lattice','#32261e',(w,h)=>{
  rect(3,3,w-6,h-6,band(2,h,'#ffdc92','#b68652'));
  for(let j=0;j<=9;j++)rect(j*15,0,4,h,'#573727');
  for(const j of [49,106,144])rect(0,j,w,6,'#442919');
 });
 area('back','#2d251e',(w,h)=>{
  for(let i=0;i<4;i++){
   const y=i*37;
   rect(2,y,w-4,32,band(y,32,'#3c3328','#947043'));
   for(let j=0;j<9;j++){
    const x=j*15+5,f=15+(j*7+i*13)%12;
    const color=['#8a4333','#ddc499','#565d48','#cc9872','#9a7046'][(i*8+j)%5];
    rect(x,y+32-f,11,f,color);rect(x+2,y+35-f,7,4,'#efe6d1');
   }
   rect(0,y+32,w,3,'#aa814e');
  }
 });
 area('shutter','#776d64',(w,h)=>{
  for(let j=0;j<h;j+=8)rect(0,j,w,7,band(j,7,'#c7bbaa','#8d8478'));
 });
}

function atlas(){
 const canvas=globalThis.document?.createElement('canvas');
 if(!canvas?.getContext)return null;
 canvas.width=canvas.height=1024;
 const c=canvas.getContext('2d');if(!c)return null;
 const art=primitives(c);
 art.rect(0,0,1024,1024,'#fff');placards(art);glazing(art);
 paintGoods(art,goods);
 const texture=new THREE.CanvasTexture(canvas);
 texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
 return texture;
}

export function marketPaint(){
 const map=atlas(),signs=uniform(.27),bounce=uniform(.23),sky=uniform(.67);
 const material=new THREE.MeshLambertNodeMaterial({map,vertexColors:true,side:THREE.DoubleSide});
 if(map){
  const u=uv().x,v=uv().y;
  const led=u.greaterThan(.786).and(v.greaterThan(.413)).and(v.lessThan(.505));
  const window=u.greaterThan(.203).and(v.greaterThan(.411)).and(v.lessThan(.505));
  const wood=u.lessThan(.08).and(v.greaterThan(.26)).and(v.lessThan(.285));
  const light=v.greaterThan(.505).or(led).select(signs,window.select(sky,wood.select(.055,bounce)));
  material.emissiveNode=texture(map).rgb.mul(attribute('color','vec3')).mul(light);
 }
 return {material,setLight(v,rain=0){
  signs.value=.29+v*.654;bounce.value=.219+v*.246;
  sky.value=.714-.423*v-.155*rain;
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
