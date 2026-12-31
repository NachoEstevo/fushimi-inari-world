// Ground plots in survey order, west to east. Horizontal end points and
// roof heights follow the PLATEAU edges after the sidewalk adjustment.
// A positive depth adds a shallow building where the path filter removed
// the whole shell or where a single rear parcel misses its street wing.
// Retail references and POIs: https://www.gion.or.jp/ and the city survey.
// Small displays, unlabelled tenants and missing bays are interpretations.
const south=[
 [-9.72,-2.92,-4071.59,-4071.21,'meal:和牛ぱんが'],
 [-2.55,1.62,-4071.24,-4070.98,'meal:神座'],
 [1.69,7.17,-4071.69,-4071.81,'mart:FamilyMart'],
 [7.37,11.77,-4071.81,-4071.56,'cloth:京小物'],
 [11.84,16.8,-4071.87,-4071.53,'tea:辻利'],
 [17.11,31.84,-4071.7,-4070.59,'cloth:きものレンタル umbrella:北斎グラフィック meal:京料理'],
 [42.35,52.17,-4072.02,-4071.35,'tea:伊藤久右衛門'],
 [60.56,65.28,-4071.69,-4071.5,'dry:月待庵'],
 [65.87,68.85,-4071.78,-4071.74,'cloth:西陣織'],
 [68.84,71.82,-4070.6,-4070.69,'mochi:月ヶ瀬'],
 [72.38,84.9,-4072.42,-4072.12,'paper:中井白金堂 ceramic:京焼'],
 [85.83,92.68,-4072.18,-4072.09,'cloth:宇野商店'],
 [93.1,97.44,-4072.34,-4072.23,'paper:祇園のお箸やさん'],
 [98.08,101.78,-4072.51,-4072.44,'ceramic:京土産'],
 [102.54,108.15,-4072.06,-4071.92,'cloth:香鳥屋'],
 [109.28,114.76,-4072.38,-4072.28,'fans:舞扇堂'],
 [114.75,120.4,-4071.82,-4071.59,'pickle:京つけもの西利'],
 [121.34,125.35,-4072.27,-4072.25,'dry:祇園味幸'],
 [126.23,129.19,-4071.86,-4071.89,'paper:おみやげ'],
 [130.21,136.09,-4072.39,-4072.36,'mochi:本家西尾八ッ橋'],
 [136.53,150.39,-4072.63,-4072.4,'meal:ぎおん為次郎 cloth:和雑貨 tea:抹茶甘味'],
 [150.94,157.02,-4072.69,-4072.62,'drug:ギオン薬舗'],
 [157.02,162.48,-4072.62,-4072.57,'cloth:汐織'],
 [162.7,168.05,-4072.73,-4072.66,'tea:祇園辻利'],
 [168.16,173.26,-4072.66,-4072.62,'mart:FamilyMart',7.45,6.8],
 [174.02,183.54,-4072.52,-4072.42,'candy:CANDY·SHOW·TIME'],
 [184,189.15,-4072.81,-4072.77,'umbrella:京都祇園'],
 [189.45,194.86,-4072.78,-4072.84,'paper:松葉屋'],
 [195.63,200.34,-4072.7,-4072.67,'mochi:おやつ堂'],
 [200.43,205.27,-4072.74,-4072.71,'pickle:土井志ば漬本舗'],
 [251.41,258.65,-4072.35,-4072.14,'cloth:京のきもの',7.55,6.23],
 [259.18,264.93,-4072.06,-4072.01,'meal:志満もと'],
 [265.39,272.28,-4071.98,-4071.83,'dry:京煎堂'],
 [273.03,279.57,-4071.75,-4071.63,'tea:宇治茶',7.3,5.4],
 [280.72,296.38,-4071.62,-4071.08,'ceramic:京焼 fans:京扇子 paper:和雑貨',3.2,5.4],
 [307.57,324,-4069.26,-4068.46,'cloth:きものレンタル mochi:わらび餅 meal:そば処'],
 [324,331.61,-4068.46,-4068.09,'sake:地酒'],
 [331.61,335.97,-4068.09,-4067.88,'paper:石の店'],
 [335.97,339.32,-4067.88,-4067.24,'ceramic:工芸'],
 [344.92,348.79,-4067.46,-4067.2,'cloth:京小物'],
 [349.45,358.11,-4067.14,-4066.55,'tea:抹茶甘味',4.9,5.4],
 [358.16,373.49,-4066.55,-4065.49,'meal:京料理 paper:おみやげ mochi:生八ッ橋',5.1,6.9],
 [374.29,377.65,-4065.43,-4065.19,'dry:京せんべい'],
 [382.56,388.88,-4064.58,-4063.99,'umbrella:和傘']
];
const north=[
 [-40.42,-29.69,-4095.66,-4095.34,'meal:そば処 dry:京土産'],
 [-20.89,-15.02,-4095.62,-4095.69,'mochi:京菓子'],
 [4.03,21.81,-4096.15,-4096.32,'meal:やぐ羅 tea:甘味処 dry:十六五'],
 [24.4,32.57,-4096.35,-4096.44,'mochi:福栄堂'],
 [44.19,50.61,-4096.96,-4097.22,'meal:壹錢洋食'],
 [50.65,57.9,-4096.52,-4096.62,'mochi:おはぎの丹波屋'],
 [58.02,64.13,-4096.5,-4096.59,'sake:地酒'],
 [64.26,68.71,-4096.49,-4096.56,'cloth:永楽屋'],
 [70.89,90.27,-4096.47,-4096.67,'mochi:鍵善良房 ceramic:奥田連峰堂 meal:天周 cloth:リリイ'],
 [91.16,96.3,-4096.59,-4096.4,'pickle:京つけもの'],
 [96.7,103.19,-4096.46,-4096.39,'meal:むら田'],
 [103.31,107.43,-4096.5,-4096.38,'paper:京小物'],
 [108.61,119.8,-4096.91,-4096.57,'drug:ダイコクドラッグ'],
 [119.87,123.89,-4096.55,-4096.36,'meal:スシロー'],
 [124.15,129.71,-4096.5,-4096.32,'dry:ちりめん山椒'],
 [130.54,136.37,-4096.56,-4096.41,'paper:オリセン祇園'],
 [136.76,141.23,-4096.32,-4096.29,'paper:あぶらとり紙'],
 [141.37,145.13,-4096.29,-4096.28,'fans:京扇子'],
 [145.67,154.25,-4096.32,-4096.26,'cloth:ぽっちり dry:進々堂',4.1,5.16],
 [159.42,165.69,-4097.86,-4097.89,'cloth:京なでしこ'],
 [165.69,174,-4098.37,-4098.41,'mochi:栗阿弥'],
 [174.36,180.37,-4097.94,-4097.98,'paper:京に咲く梅'],
 [180.4,185.75,-4098,-4098.01,'cloth:金竹堂'],
 [186.11,196.16,-4098.13,-4098.07,'umbrella:和傘 sake:祇園いわい'],
 [197,202.24,-4098.21,-4098.11,'meal:麺匠'],
 [202.86,210.13,-4098.11,-4098.09,'dry:原了郭'],
 [234.18,240.28,-4097.13,-4096.95,'paper:よーじや',7.55,10.94],
 [240.28,247.5,-4097.04,-4096.89,'tea:よーじやカフェ',7.3,10.94],
 [247.92,254.43,-4096.83,-4096.91,'art:何必館',8.6,12.21],
 [256.76,261.24,-4096.69,-4096.74,'paper:和雑貨',7.53,8.4],
 [261.51,266.31,-4096.59,-4096.62,'sake:與市兵衛'],
 [266.5,271.3,-4096.49,-4096.52,'paper:銀座堂'],
 [271.6,276.37,-4096.39,-4096.39,'fans:京扇子'],
 [277.24,293.98,-4096.4,-4096.09,'cloth:倭美坐 tea:宇治茶 ceramic:京焼',5.6,6.4],
 [294.39,300.93,-4095.95,-4095.9,'paper:豊田愛山堂'],
 [301.39,306.15,-4095.79,-4095.75,'dry:近藤'],
 [306.72,311.48,-4095.72,-4095.59,'meal:ぎおん家'],
 [311.84,314.91,-4095.58,-4095.6,'paper:BRISK',6.7,8.5],
 [317.09,321.34,-4095.51,-4095.48,'meal:祇園ラーメン',5.9,8.3],
 [324.35,328.96,-4095.65,-4095.46,'meal:舞妓飯'],
 [331.59,337.93,-4095.92,-4095.84,'dry:京菓子',7.68,5.54],
 [340.51,352.47,-4095.3,-4094.69,'paper:和風のあかり cloth:PARIS',7.81,5.54],
 [352.85,358.01,-4094.16,-4094.04,'fans:京扇子'],
 [359.27,363.72,-4093.55,-4093.38,'tea:甘味処'],
 [366.03,371.36,-4093.04,-4092.83,'candy:祇園小石',5.59,7.9],
 [371.7,376.28,-4092.38,-4092.21,'mochi:笹屋昌園',5.9,7.89],
 [378.68,382.43,-4091.78,-4091.73,'sake:地酒',6.8,8.85],
 [382.75,385.93,-4091.35,-4091.12,'dry:柿善商店'],
 [386.65,390.42,-4090.98,-4090.74,'paper:DAMDAM']
];
export const lots=[];
for(const side of [1,-1]){
 for(const [l,r,b,d,list,depth,h]of side>0?south:north){
  const shops=list.split(' '),n=shops.length;
  const a=Math.atan2(side*(d-b),side*(l-r)),w=Math.hypot(r-l,d-b)/n-.054;
  for(const [i,spec]of shops.entries()){
   const [kind,name]=spec.split(':'),t=(i+.5)/n;
   const x=l+(r-l)*t,z=b+(d-b)*t,seed=lots.length;
   lots.push({name,kind,x,z,w,a,side,depth,h,seed});
  }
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
