// First value is the actual width / height of the board, then its padded
// pixel rectangle. The two main strips (0–592 and 1152–1280) plus a few gaps
// among the architectural swatches keep related signs on a single sheet.
// The primary fascia keeps the plain id.
const layouts={
 ramen:[[5.26,436,0,352,80],[2.77,520,1244,100,36]],
 tea:[[5.26,436,80,336,76],[2.01,620,1244,60,36]],
 pharmacy:[[9.31,868,156,536,68]],
 nezameya:[[5.26,772,80,336,76],[3.64,808,1236,148,44],[1.29,956,1236,52,44]],
 suguki:[[4.73,1004,404,200,52]],
 coffee:[[5.35,1204,404,208,52]],
 matcha:[[2.56,376,292,128,56],[0.85,1392,1220,52,60],[3.99,544,916,96,36]],
 souvenir:[[4.23,0,408,200,52]],
 okaki:[[4.73,200,408,184,52]],
 chaya:[[2.94,384,408,144,52]],
 inariya:[[5.14,788,0,328,80]],
 mochi:[[4.23,528,408,176,52]],
 sake:[[3.04,704,408,148,52],[0.71,1476,1152,44,64]],
 sushi:[[4.73,852,456,192,52],[2.86,0,512,104,40]],
 chopsticks:[[5.26,216,156,316,72]],
 yatsuhashi:[[4.23,1044,456,168,52],[3.23,532,512,88,32]],
 textiles:[[4.56,1212,456,176,52]],
 gifts:[[2.62,820,292,144,56]],
 senbei:[[3.71,0,460,164,52],[0.81,1212,292,40,52]],
 meal:[[4.23,164,460,180,52],[2.8,104,512,100,40],[1.49,852,408,64,48]],
 ice:[[4.73,344,460,200,52],[2.96,1388,456,108,48],[2.23,1168,560,84,32]],
 cake:[[4.12,544,460,168,52],[2.65,204,512,96,40]],
 takeout:[[4.45,712,508,176,52],[2.64,300,512,100,40],[0.79,964,292,44,56]],
 strawberry:[[9.87,0,552,316,40]],
 noodles:[[0.3,120,0,48,164],[.46,980,408,24,48]],
 teaSide:[[0.29,168,0,48,160]],
 drug:[[0.26,0,0,60,212]],
 nezameSide:[[0.334,216,0,40,136]],
 giftSide:[[0.39,44,1152,48,124]],
 sweetSide:[[0.31,256,0,40,136],[.5,352,352,24,56]],
 daruma:[[0.32,60,0,60,184]],
 wafer:[[0.31,128,1152,40,120]],
 amazake:[[0.29,324,1152,32,112]],
 cold:[[0.29,92,1152,36,124]],
 zenzai:[[0.29,356,1152,32,112],[0.63,1476,1216,40,64]],
 mochiSide:[[0.33,208,1152,40,116]],
 teaBag:[[0.34,388,1152,36,104]],
 giftBox:[[0.31,488,1152,32,96]],
 chayaSide:[[0.31,168,1152,40,120],[0.58,520,1152,52,92]],
 fabric:[[0.45,296,0,60,136],[0.31,424,1152,32,104]],
 rice:[[0.333,248,1152,36,116],[0.54,572,1152,48,92]],
 dango:[[0.27,396,0,40,132]],
 soy:[[0.34,0,1152,44,128]],
 fox:[[0.5,1444,1220,28,60]],
 shrine:[[0.31,284,1152,40,116],[0.54,808,1152,44,84]],
 pickle:[[0.31,356,0,40,136]],
 uji:[[0.31,620,1152,28,92]],
 teahouse:[[0.34,456,1152,32,100]],
 beef:[[5.1,1116,0,368,80],[10.15,316,552,260,32],[1.32,916,408,64,48]],
 yuba:[[3.86,1108,80,276,76],[2.08,1008,1236,80,44],[0.39,1364,1152,28,76]],
 nigiri:[[2.98,536,228,164,60],[0.59,1484,0,40,64],[1.43,1088,1236,56,44],[4.29,576,544,100,28],[1,72,184,48,44]],
 seaStick:[[4.42,1008,292,204,56],[0.59,1484,64,40,64],[1.28,1144,1236,56,44]],
 gyoza:[[2.98,700,228,156,60],[0.63,1384,80,40,64],[1.34,1200,1236,56,44],[4.29,676,560,100,28]],
 seaGrill:[[4.42,1004,348,200,56],[0.59,1424,80,40,64]],
 daifuku:[[7.61,1316,548,196,32],[4.81,536,288,240,60],[0.59,1464,128,40,64],[1.41,712,460,68,48],[2.48,716,1240,76,40],[3.48,1056,560,112,32]],
 sweets:[[2.21,1412,404,104,52]],
 takoyaki:[[3.57,1260,288,188,60],[0.59,1404,144,40,64],[1.35,1256,1236,56,44]],
 yakitori:[[3.57,0,292,188,60],[0.63,168,160,40,64],[1.28,780,460,56,44]],
 tempura:[[3.57,188,292,188,60],[0.59,120,164,40,64],[1.28,1388,504,56,44]],
 steak:[[1.08,716,1152,92,88],[.73,1504,128,32,64],[.4,1516,1216,20,64]],
 chouchin:[[0.6,1364,1228,28,48]],
 barrel:[[1.2,1312,1236,48,44]],
 visitorMap:[[1.34,1444,192,92,64]],
 sandwich:[[1.08,0,212,72,64],[1.6,1444,504,72,44]],
 yomeiri:[[7.87,852,1152,512,84],[0.78,648,1152,68,92]],
 owl:[[6.71,868,224,392,68],[4.41,888,508,196,52],[1.26,1392,1152,84,68]],
 boba:[[1.19,1260,224,72,64],[2.36,1204,348,120,56],[.67,504,292,32,56],[.89,676,512,36,48],[1.54,1456,368,60,36]],
 inariBar:[[2.6,1324,348,132,56]],
 mako:[[4.88,72,228,244,64]],
 gou:[[3.95,316,228,220,64]],
 ippachi:[[5.26,532,156,336,72],[1.68,1456,316,76,52]],
 ohanabatake:[[12.14,376,348,628,60]],
 cone:[[1.17,1332,224,72,64],[2.14,1316,508,72,40],[0.49,1404,208,40,60],[.81,1496,456,40,48],[1.6,1216,808,64,30]],
 waffle:[[1.39,1448,256,72,60],[2.71,0,352,136,56],[0.81,776,288,44,60],[3.81,776,560,124,32]],
 maru:[[3.98,400,512,132,40]],
 mochiCloth:[[4.28,136,352,216,56]],
 kanoko:[[5.54,1084,508,232,52]],
};

// The street painters also reuse artwork at different aspect ratios.
// Keep the large fascia, counter panel and window decal in the same family.
const street={
 daily:[[2.93,0,1024,184,64],[1.53,1476,1056,60,32]],
 kimono:[[6.83,0,1408,504,84],[5.46,1408,1024,128,32],[2.98,300,1024,156,64],[1.83,1408,1056,68,32],[.77,382,1088,52,64]],
 doraimon:[[3.32,456,1024,152,64],[1.6,308,1088,74,64]],
 hto:[[3.44,504,1408,336,84],[2.03,1278,916,104,54]],
 terrace:[[2.04,1368,1280,168,68],[4.74,900,560,156,32]],
 imoya:[[14.39,0,1492,428,44],[4.34,0,1357,108,51]],
 hashimoto:[[2.04,108,1357,132,51],[1.18,240,1357,72,51]],
};

export const signArt=new Map();
const choices=new Map();
for(const [id,faces]of Object.entries({...layouts,...street})){
 const keys=faces.map(([aspect,...rect],i)=>{
  const key=i?id+'-'+i:id;
  signArt.set(key,{id,aspect,rect});
  return key;
 });
 if(keys.length>1)choices.set(id,keys);
}

// The night sheet derives all formats from the same paint as the day one.
export function signKeys(id){
 return choices.get(id)??[id];
}

export function signRects(...ids){
 return ids.flatMap(signKeys).map(key=>[key,signArt.get(key).rect]);
}
export const signCells=new Map(signRects(...Object.keys(layouts)));

function length(a,b){
 return Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
}

// Called only while building the static mesh. Measure both axes in 3D so
// sloping canopies and double-sided projecting boards get the right print.
export function panelPrint(id,a,b,d){
 const keys=choices.get(id);
 if(!keys)return id;
 const ratio=length(a,b)/length(a,d);
 let best=id,error=Infinity;
 for(const key of keys){
  const q=signArt.get(key).aspect/ratio,stretch=Math.max(q,1/q);
  if(stretch<error){best=key;error=stretch;}
 }
 return best;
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
