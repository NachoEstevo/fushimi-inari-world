// The three wide building plates and the smaller wayfinding strips share
// the street sheet. All lettering drawn here, no fetched logos or fonts.
export const westPrints={
 aeon:[852,96,168,64],miyakoHotel:[852,160,168,64],toji:[852,224,168,64],
 sakuraHall:[0,288,108,32],kaedeHall:[112,288,106,32],omo:[222,288,120,32],
 plaza:[346,288,125,32],coron:[475,288,105,32],toKyoto:[584,288,124,32],toNara:[712,288,124,32],
 fresco:[840,288,88,32],lawson:[932,288,88,32],
 postJa:[0,568,188,30],postEn:[192,568,248,30],hankyu:[444,568,242,30],
 hatoya:[690,568,157,30],rihga:[851,568,169,30],
 awa0:[943,926,36,35],awa1:[905,962,36,35],awa2:[943,962,36,35]
};

export function westLettering({rect,text,area,disk}){
 const ivory='#fffcec',gold='#f8cd7e',blue='#15426d',plum='#a31a61';
 const stone='#273136';
 // Three square glyphs retain more pixels than a single narrow plaque.
 [...'粟嶋堂'].forEach((s,i)=>area('awa'+i,'#d6d0bf',(w,h)=>{
  text(s,w/2,h*.51,29,stone,w-6,true);
 }));
 area('postJa',stone,(w,h)=>{
  [...'京都中央郵便局'].forEach((s,i)=>text(s,w/2+25*(i-3),h*.53,23,ivory,24));
 });
 area('postEn',stone,(w,h)=>text('KYOTO CENTRAL POST OFFICE',w/2,h*.51,17,ivory,w-14));
 area('hankyu','#362929',(w,h)=>text('HOTEL new HANKYU KYOTO',w/2,h*.54,20,ivory,w-12,true));
 area('hatoya','#332f29',(w,h)=>text('ハトヤ瑞鳳閣',w/2,h*.54,22,'#f6d192',w-9,true));
 area('rihga','#273736',(w,h)=>text('RIHGA ROYAL',w/2,h*.53,21,gold,w-11,true));
 area('aeon','#fef9f5',w=>{
  text('AEON MALL',w/2,25,35,plum,w-10);
  text('K  Y  O  T  O',w/2,49,16,'#7d1b58',w-14);
 });
 area('miyakoHotel','#46322a',w=>{
  for(const y of [5,58])rect(6,y,w-12,1,gold);
  text('MIYAKO HOTEL',w/2,20,22,ivory,w-13,true);
  text('KYOTO HACHIJO',w/2,36,12,gold,w-11,true);
  text('都ホテル  京都八条',w/2,49,12,ivory,w-8,true);
 });
 area('toji','#fffef2',w=>{
  rect(0,56,w,8,blue);
  rect(6,8,31,42,blue);text('近',21,19,19,ivory,25);text('鉄',21,39,19,ivory,25);
  text('東寺駅',83,20,28,'#212429',83);
  text('TOJI STATION',84,44,13,'#212429',83);
  disk(144,28,19,'#cf6430');disk(144,28,16.5,ivory);
  text('B',144,21,13,blue,21);text('02',144,35,15,blue,25);
 });
 for(const [key,bg,s]of [['sakuraHall','#a23862','Sakura 館'],['kaedeHall','#81532e','Kaede 館'],
  ['plaza','#284b65','京都プラザホテル'],['omo','#473b34','OMO3 京都東寺']]){
  area(key,bg,(w,h)=>text(s,w/2,h*.528,22,ivory,w-12));
 }
 area('fresco','#147142',(w,h)=>{
  rect(3,3,w-6,h-6,ivory);
  text('FRESCO',w/2,h*.535,22,'#db382c',w-10);
 });
 area('lawson','#1b5798',(w,h)=>text('LAWSON',w/2,h*.536,19,ivory,w-8));
 area('coron','#fffaf0',(w,h)=>{
  for(const y of [4,27])rect(4,y,w-8,1,'#be995c');
  text('Petite Coron',w/2,h*.546,17,'#544336',w-11,true);
 });
 for(const [key,number,label]of [['toKyoto',2,'京都  Kyoto'],['toNara',1,'奈良  Nara']]){
  area(key,blue,(w,h)=>{
   rect(4,4,26,h-8,ivory);text(number,17,h*.53,23,blue,20);
   text(label,w/2+13,h*.53,19,ivory,w-41);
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
