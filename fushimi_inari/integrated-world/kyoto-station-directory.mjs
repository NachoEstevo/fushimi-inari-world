// Shared by the wayfinding cabinets at Shichijō, Porta and both station
// exits. A north-up schematic, never a marker claiming the reader's GPS.
export function stationDirectory(c,area,label){
 const cream='#fff9e8',ink='#173443',red='#ab3826',green='#17584c',water='#79b7bf';
 const box=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h);};
 const dot=(x,y,r,t)=>{c.fillStyle=t;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 const road=(x,y,w,h)=>{
  box(x-1,y-1,w+2,h+2,'#aa9a7e');box(x,y,w,h,cream);
 };
 const txt=(s,x,y,h,t=ink,w=132)=>label(s,x,y,h,t,w);
 area('directory','#e8dac3',w=>{
  box(0,0,w,57,ink);
  dot(28,28,18,cream);txt('i',28,27,29,ink);
  txt('京 都 駅 周 辺',139,19,22,cream,168);
  txt('Kyoto Station area',139,41,15,cream,169);
  txt('N',258,15,15,cream);
  c.beginPath();c.moveTo(258,23);c.lineTo(267,47);c.lineTo(258,41);c.lineTo(249,47);c.fill();
  for(const x of [21,49,79,110,180,215,239])box(x,58,3,303,cream);
  for(const y of [88,138,162,213,331])box(0,y,w,3,cream);
  box(250,57,19,300,water);box(253,57,3,300,'#a5d2d0');
  for(const y of [136,157])txt(y===136?'鴨':'川',259,y,15,ink,15);
  road(36,57,9,295);road(141,57,10,171);
  road(0,106,w,12);road(0,189,w,9);road(0,294,w,12);
  box(55,61,82,42,'#b0c499');box(158,61,62,42,'#b0c499');
  txt('東本願寺',95,75,15);txt('Hongan-ji',95,92,12);
  txt('渉成園',189,82,15);
  txt('七 条 通',83,112,11,ink,75);
  dot(278,112,9,green);dot(278,112,5,cream);
  txt('七条駅',255,88,14,green,55);
  box(50,148,60,34,'#c2b8ac');box(157,149,51,34,'#c2b8ac');
  txt('烏 丸 通',187,130,13,ink,69);
  // Distinctive red collar and spire of Kyoto Tower.
  box(123,123,3,24,red);box(120,151,9,30,cream);dot(124,151,9,red);
  box(113,150,23,4,ink);box(111,180,26,6,red);
  txt('京都タワー',80,158,13,red,63);txt('Tower',79,174,13,red,60);
  txt('塩小路通',80,194,11,ink,65);
  for(const x of [72,102,132]){
   box(x,202,27,17,green);txt('BUS',x+13,211,11,cream,25);
  }
  for(let i=0;i<7;i++)box(3,236+i*6,242,3,'#837969');
  box(55,224,158,58,ink);
  box(55,224,158,6,'#0082b0');box(55,276,158,6,'#db712c');
  txt('京 都 駅',144,242,19,cream,98);txt('Kyoto Station',145,264,15,cream,120);
  box(82,220,6,66,'#f5bd44');
  for(const y of [224,282]){dot(85,y,7,ink);dot(85,y,5,'#f5bd44');}
  txt('八 条 通',143,301,12,ink,80);
  box(8,313,75,36,'#c9b5ac');txt('AEON',45,331,15);
  box(154,313,56,36,'#c9b5ac');txt('Avanti',182,331,14);
  dot(114,332,9,green);txt('T',114,332,13,cream);
  box(0,356,w,56,ink);
  box(15,366,16,6,'#f5bd44');txt('2F   南北自由通路',130,370,15,cream,184);
  txt('North–South Passage',143,392,15,cream,216);
 });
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
