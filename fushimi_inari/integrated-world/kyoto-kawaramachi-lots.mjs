import {walkZ} from './kyoto-kawaramachi-plan.mjs';

// Representative tenants and products along the two shopping streets.
// JAM has entrances in both arcades, on either side of the same block.
// https://shinkyogoku.or.jp/guide/detail.html?id=487
// The three transverse alleys and the two spurs to the east retain
// openings on OSM 1269868773, 37278120, 1269851726, 37278118, 37278119.
const shinkyogoku=[
 [-4179.55,-4173.26,'tea:茶房','sweet:京菓子'],
 [-4170.168,-4161.788,'fans:京扇子','books:古本'],
 [-4158.183,-4143.645,'ceramic:京焼 meal:小豆はん','mart:雑貨 books:古本'],
 [-4140.34,-4122.913,'books:書店 meal:うどん','meal:金のとりから tea:甘味処'],
 [-4119.574,-4108.912,'fashion:古着屋JAM','mart:薬局'],
 [-4105.114,-4089.39,'shoes:靴店 cloth:和雑貨','fans:京扇子 sweet:京みやげ'],
 [-4089.32,-4084.28,'books:宝くじ','cosmetics:化粧品']
];
const teramachi=[
 [-4179.75,-4173.28,'tea:宇治茶','fans:京扇子'],
 [-4170.181,-4161.792,'books:文具','sweet:八ッ橋'],
 [-4158.182,-4142.445,'ceramic:器の店 cloth:和雑貨','meal:つけ麺 tea:甘味処'],
 [-4142.351,-4123.031,'fashion:洋服店 shoes:靴店','books:古本 ceramic:京焼'],
 [-4119.566,-4108.24,'sweet:井筒八ッ橋本舗','fashion:古着屋JAM'],
 [-4108.156,-4093.25,'mart:オーエスドラッグ meal:鉄板焼','meal:サイゼリヤ books:文具'],
 [-4093.18,-4083.73,'meal:かつくら','cloth:きもの']
];
const rows=[
 // On Shijō-dōri the covered north pavement leads into the two arcades.
 [-1,-539.11,-534.46,'mart:チケット'],
 [-1,-524.61,-510.51,'fashion:洋服店 shoes:靴店'],
 [-1,-510.34,-502.69,'meal:鉄板焼'],
 [-1,-496.53,-487.31,'books:宝くじ'],
 [-1,-487.22,-479.56,'cloth:和雑貨'],
 [-1,-478.83,-467.56,'cosmetics:薬局'],
 [-1,-467.41,-459.87,'fans:京扇子'],
 [-1,-459.74,-451.51,'cloth:十三や'],
 [-1,-451.01,-445.34,'sweet:京菓子'],
 [-1,-440.91,-432.11,'fashion:洋服店'],
 [-1,-431.52,-426.71,'leather:鞄'],
 [-1,-425.89,-421.95,'watch:時計'],
 [-1,-421.72,-409.86,'hotel:京都セントラルイン',20.51],
 [-1,-409.14,-404.61,'mart:LAWSON'],
 [-1,-402.51,-393.26,'cloth:永楽屋'],
 [-1,-391.71,-381.71,'leather:革工房'],
 [-1,-380.46,-375.35,'watch:時計'],
 [-1,-375.17,-361.16,'shoes:靴店 cosmetics:化粧品'],
 [-1,-360.51,-352.72,'cloth:ゑり善'],
 [-1,-264.54,-259.46,'mart:薬局'],
 [-1,-258.94,-254.31,'sweet:京菓子'],
 [-1,-252.48,-242.41,'meal:京料理'],
 [-1,-242.22,-237.16,'fashion:洋服店'],
 [-1,-236.92,-232.17,'cosmetics:化粧品'],
 [-1,-231.86,-222.76,'tea:茶房'],
 [-1,-221.64,-212.16,"sweet:Ben’s·Cookies"],
 [-1,-184.31,-175.27,'meal:うどん'],
 [-1,-174.71,-166.12,'ceramic:京焼'],
 [-1,-165.63,-161.31,'meal:おめん'],
 [-1,-161.03,-157.26,'tea:甘味処'],
 [1,-538.71,-532.91,'books:書店'],
 [1,-523.19,-518.31,'ceramic:京焼'],
 [1,-503.16,-486.59,'sweet:御旅所の店 fans:京扇子'],
 [1,-478.21,-471.43,'mart:トーカイ'],
 [1,-471.24,-464.65,'leather:革工房'],
 [1,-464.36,-460.93,'cosmetics:化粧品'],
 [1,-460.36,-451.86,'sweet:京みやげ'],
 [1,-449.53,-439.58,'fashion:洋服店'],
 [1,-438.52,-430.51,'watch:時計'],
 [1,-430.32,-421.76,'shoes:靴店'],
 [1,-234.31,-224.05,'hotel:空庭テラス京都'],
 [1,-219.93,-212.37,'meal:京料理'],
 [1,-186.41,-180.53,'tea:宇治茶'],
 [1,-179.69,-176.43,'ceramic:京焼'],
 [1,-176.19,-168.44,'meal:そば処'],
 [1,-168.12,-164.97,'fans:京扇子'],
 [1,-164.41,-157.38,'meal:先斗町']
];

export const arcadeLanes=[
 {x:-529.894,start:-4180.056,end:-4082.742,axis:-529.036,w:4.165,h:7.862,name:'寺町京極',stores:teramachi},
 {x:-500.41,start:-4179.771,end:-4083.406,axis:-499.767,w:2.756,h:6.936,name:'新京極',stores:shinkyogoku}
];
export const laneX=({x,axis,start,end},z)=>x+(axis-x)*(z-start)/(end-start);
export const units=[];
function add(side,l,r,list,depth,lane){
 const shops=list.split(' '),pitch=(r-l)/shops.length;
 for(const [i,s]of shops.entries()){
  const [kind,name]=s.split(':'),m=l+(i+.5)*pitch;
  let x,z,a;
  if(lane){
   z=m;x=laneX(lane,z)+side*(lane.w>3?3.467:2.255);
   a=-side*Math.PI/2+(lane.axis-lane.x)/(lane.end-lane.start);
  }else{
   x=m;z=walkZ(x,side)+side*(depth?3.739:2.191);
   a=Math.atan2(side*(walkZ(r,side)-walkZ(l,side)),-side*(r-l));
  }
  units.push({x,z,w:pitch-.057,a,side,kind,name,depth,lane,seed:units.length});
 }
}
for(const args of rows)add(...args);
for(const lane of arcadeLanes)for(const [l,r,left,right]of lane.stores){
 add(-1,l,r,left,0,lane);add(1,l,r,right,0,lane);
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
