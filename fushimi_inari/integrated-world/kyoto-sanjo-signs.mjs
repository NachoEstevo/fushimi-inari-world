// Fixed names go on their surveyed corner. Fill-in shops between them
// advertise a trade rather than claiming an exact business address.
export const typeNames={
 meal:'京の台所|京うどん|炭火焼|おばんざい|蕎麦|食事処|寿し|とんかつ',
 tea:'お茶処|珈琲店|茶舗|京都抹茶|喫茶室',
 candy:'京あめ|クレープ|京の和菓子|あんぱん|八ッ橋',
 cloth:'和装小物|京友禅|紬|古着屋|西陣織',
 ceramic:'うつわ|清水焼',
 paper:'京の文具|古書舗|和紙|版画|書房',
 fans:'扇子|工芸品|竹細工',
 style:'VINTAGE|SELECT|帽子店|きもの',
 mart:'くすり|雑貨店',
 shoes:'鞄の店|SHOES',
 crane:'GAME|カプセル',
 sake:'京の酒|酒処|立ち飲み'
};
export const landmarks={
 meal:'三嶋亭|かに道楽|さらしな|牛かつもと村|若狭屋|かつくら|牛角|寿しのむさし|びお亭|ひゃくてんまんてん|大鶴|池田屋|お好み焼 永楽|京和麺',
 tea:'喫茶葦島|ショコラ|三条珈琲',
 candy:'京和堂|鳴門鯛焼本舗|マリオンクレープ|元祖 八ッ橋|南海堂',
 mart:'FamilyMart|マツモトキヨシ|明治屋|キャンドゥ|3COINS',
 paper:'B-SIDE LABEL|西春|Cardpro|メロンブックス',
 crane:'GiGO|MOVIX 京都',
 fans:'公長斎小菅|GOHOBI',
 style:'BIG TIME|JINS|BEAMS|tutuanna|CARRYME|ToP to ToP|Carhartt|au|Paul Smith',
 cloth:'京都一和|IORI',
 shoes:'TANIMURA|IL BISONTE|Evans',
 sake:'うしのほね|Apollo Plus|やまや',
 venue:'Hotel Gracery|ボンサルーテ|京都伝統工芸館|大垣書店|ローソン|セブン-イレブン|烏丸御池|1LDK|コトココ|スギ薬局|ドラッグユタカ|GYOZA OHSHO|烏丸三条|京都国際マンガミュージアム'
};
export const signTypes=new Map();
for(const names of [typeNames,landmarks]){
 for(const [kind,list]of Object.entries(names)){
  names[kind]=list.split('|');
  for(const name of names[kind])signTypes.set(name,kind);
 }
}

// Short names gain bigger glyphs. Use the saved width for long names
// without stretching any lettering to fill a particular frontage.
export function labelTiles(tiles){
 const widths=new Map([...signTypes.keys()].map(name=>{
  const n=Array.from(name).reduce((l,c)=>l+(c.charCodeAt(0)>255?1:.68),0);
  return [name,Math.min(229,Math.max(68,Math.round(n*21.61+20)))];
 }));
 const ends=[];
 const size=i=>i===13?173:i>=11?948:i===9||i===10?957:i===4||i===5||i===6?978:1024;
 for(const [name,w]of [...widths].sort((a,b)=>b[1]-a[1])){
  let row=ends.findIndex((x,i)=>x+w<size(i));
  if(row<0){row=ends.length;ends.push(0);}
  tiles[name]=[ends[row],row*36,w,34];
  ends[row]+=w+3;
 }
 return ends.length;
}

export const colors={
 venue:'#2d2c2e',meal:'#722e21',tea:'#304c42',candy:'#b54a47',cloth:'#4d3656',paper:'#784229',fans:'#855029',
 style:'#25313b',mart:'#176d5b',shoes:'#613627',crane:'#1069b2',ceramic:'#294866',sake:'#612830'
};
export function paintLabels({area,rect,text}){
 const milk='#fff9e8',black='#282321',red='#aa1f19';
 let i=0;
 for(const [name,kind]of signTypes){
  const pale=i++%4===0,modern=['style','crane','shoes','mart'].includes(kind);
  const bg=name==='GiGO'?'#035bc7':name==='MOVIX 京都'?'#14131a':name==='FamilyMart'?milk:
   name==='マツモトキヨシ'?'#f2ce16':pale?milk:colors[kind];
  const fg=bg===milk||name==='マツモトキヨシ'?black:name==='三嶋亭'?'#fada89':milk;
  area(name,bg,(w,h)=>{
   if(name==='セブン-イレブン'){
    rect(0,0,w,h,milk);
    for(const [k,c]of ['#dc6526','#c13421','#277252'].entries()){
     rect(0,1+k*2,w,2,c);rect(0,h-7+k*2,w,2,c);
    }
    text(name,w*.5,h*.51,18,'#974431',w-7);return;
   }
   if(name==='ローソン'){
    rect(0,0,w,h,'#306ca4');rect(0,5,w,2,milk);rect(0,h-7,w,2,milk);
    text('LAWSON',w*.5,h*.52,20,milk,w-9);return;
   }
   if(name==='FamilyMart'){
    rect(0,0,w,6,'#168854');rect(0,h-6,w,6,'#235fb8');text(name,w/2,17.7,20,'#164ca3',w-18);
    return;
   }
   if(!modern&&i%3===2){
    rect(4,3,w-8,h-6,fg);rect(5,4,w-10,h-8,bg);
   }
   const seal=!modern&&i%2===0&&w>107&&kind!=='venue';
   text(name,(w-(seal?8:0))*.5,h*.536,25,fg,w-(seal?26:18),!modern);
   if(seal){rect(w-15,h-16,8,10,red);text('京',w-11,h-11,7,milk,7,true);}
  });
 }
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
