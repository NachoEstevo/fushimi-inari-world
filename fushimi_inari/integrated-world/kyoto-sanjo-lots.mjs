import {aisleX,sanjoZ,shinkyogoku,teramachi} from './kyoto-sanjo-access.mjs';
import {signTypes,typeNames} from './kyoto-sanjo-signs.mjs';

const east='meitengai',north='museumkyoto',south='sanjowest',covered='teramachi';
const retail=['style','meal','paper','shoes','cloth','candy','style','mart','fans','shoes','crane','tea','ceramic','meal','style'];
const oldTown=['ceramic','tea','cloth','meal','paper','sake','fans','candy','style','meal','cloth','tea','shoes'];

// Break both the wall and its obstruction at every cross street. The
// distances to the centreline were measured against fitted LOD2 plots.
export const fronts=[];
function row(site,lane,side,cuts,marks){
 const shops=[];
 for(const [a,b,d,n,body=0]of cuts){
  const w=(b-a)/n;
  for(let i=0;i<n;i++){
   const t=a+w*(i+.5),x=lane?aisleX(lane,t)+side*d:t,z=lane?t:sanjoZ(t)+side*d;
   const slope=lane?aisleX(lane,t+.5)-aisleX(lane,t-.5):sanjoZ(t-.5)-sanjoZ(t+.5);
   const angle=lane?-side*Math.PI/2:side<0?0:Math.PI;
   const seed=Math.round((x+361)*19.37+z*79.321+5e5);
   shops.push({site,lane,side,x,z,t,w:w-.062,a:angle+Math.atan(slope),seed,body});
  }
 }
 for(const [v,name]of marks){
  const best=shops.filter(o=>!o.name).reduce((a,b)=>Math.abs(a.t-v)<Math.abs(b.t-v)?a:b);
  best.name=name;
 }
 const pool=site===north||site===south?oldTown:retail;
 const count={},start=fronts.length%pool.length;
 for(const [i,o]of shops.entries()){
  const kind=o.name?signTypes.get(o.name):pool[(start+i*7)%pool.length];
  const names=typeNames[kind];
  const j=count[kind]??(fronts.length%names.length);
  o.name??=names[j%names.length];
  o.kind=kind;count[kind]=j+1;
  fronts.push(o);
 }
}

row(covered,teramachi,-1,[
 [-4613.26,-4579.42,4.123,4],[-4579.39,-4548.36,4.109,4],[-4548.32,-4517.61,4.122,4],
 [-4517.56,-4482.41,4.11,4],[-4474.62,-4448.86,4.13,3],[-4448.82,-4413.08,4.16,5],
 [-4413.04,-4371.96,4.119,5],[-4371.94,-4350.48,4.119,3],[-4344.45,-4311.99,4.12,4],
 [-4311.96,-4284.14,4.141,3],[-4284.11,-4254.92,4.125,4]
],[
 [-4549,'マリオンクレープ'],[-4525,'メロンブックス'],[-4459,'版画'],[-4444,'3COINS'],[-4414,'キャンドゥ'],[-4395,'炭火焼']
]);
row(covered,teramachi,1,[
 [-4606.2,-4582.1,4.188,2],[-4577.54,-4559.19,4.187,2],[-4559.16,-4521.25,4.123,5],
 [-4512.99,-4483.73,4.127,4],[-4475.14,-4446.08,4.129,4],[-4446.02,-4416.82,4.118,4],
 [-4411.57,-4402.87,4.132,1],[-4379.55,-4351.61,4.154,4],[-4341.94,-4314.14,4.147,4],
 [-4308.14,-4284.1,4.116,3],[-4277.16,-4254.99,4.139,3]
],[
 [-4596.2,'三嶋亭'],[-4545,'JINS'],[-4433,'Carhartt'],[-4301.5,'京和麺'],[-4261.86,'B-SIDE LABEL']
]);

row(covered,shinkyogoku,-1,[
 [-4621.61,-4602.22,3.306,3],[-4602.16,-4581.62,2.912,3],
 [-4576.01,-4559.04,2.932,2],[-4559.01,-4518.1,3.536,6],
 [-4512.58,-4484.61,3.014,3],[-4458.847,-4440.09,2.917,3],[-4440.05,-4414.51,3.16,3],
 [-4409.24,-4403.28,3.191,1],[-4379.36,-4369.74,3.314,1],[-4369.7,-4349.6,3.03,3],
 [-4342.63,-4317.06,3.632,3,7.92],[-4308.52,-4283.33,2.7,3],[-4277.7,-4253.13,2.707,3]
],[
 [-4586.3,'南海堂'],[-4574.8,'京和堂'],[-4571.3,'お好み焼 永楽'],[-4556.6,'元祖 八ッ橋'],
 [-4548,'牛かつもと村'],[-4520,'tutuanna'],[-4454.66,'ToP to ToP'],[-4426,'さらしな'],
 [-4357.7,'TANIMURA'],[-4305.4,'FamilyMart'],[-4296.4,'Cardpro']
]);
row(covered,shinkyogoku,1,[
 [-4621.61,-4590.02,3.153,4],[-4590,-4562.11,3.605,1],[-4553,-4519.05,3.374,4],
 [-4508.72,-4484,3.017,3],[-4454.45,-4413.75,2.691,5],[-4407.74,-4375.51,2.689,4],
 [-4364.7,-4350.61,2.71,2],[-4342.74,-4321.62,2.817,3],
 [-4294.71,-4284.16,3.682,1],[-4272.67,-4253.14,2.717,3]
],[
 [-4577.7,'MOVIX 京都'],[-4535,'BEAMS'],[-4490,'GiGO'],[-4404.7,'CARRYME'],[-4325.3,'マツモトキヨシ']
]);

row(east,null,-1,[
 [-500.42,-478.552,3.472,2],[-478.5,-445.3,3.46,4],[-445.28,-413.84,3.458,4],
 [-413.78,-386.4,3.441,4],[-386.37,-355.434,3.49,4],
 [-313.04,-303.761,7.612,1],[-302.09,-276.4,9.71,2],[-275.18,-257.231,8.41,1],[-257.206,-243.371,7.706,2]
],[
 [-500.45,'かに道楽'],[-477,'BIG TIME'],[-430.2,'かつくら'],[-355.8,'寿しのむさし'],
 [-289,'公長斎小菅'],[-265.3,'明治屋'],[-253.8,'池田屋'],[-247,'FamilyMart']
]);
row(east,null,1,[
 [-508.41,-481.11,4.82,4],[-472.601,-450.78,4.299,3],[-450.77,-408.224,4.324,6],
 [-408.19,-379.73,4.033,4],[-379.68,-361.3,3.469,3],
 [-313.231,-304.703,7.563,1],[-302.54,-280.41,7.588,3],[-280.34,-261.63,7.449,2],[-258.17,-243.127,7.062,2]
],[
 [-506.4,'Evans'],[-500.6,'GOHOBI'],[-489.3,'鳴門鯛焼本舗'],[-483.3,'au'],[-382.4,'若狭屋'],[-364.3,'牛角'],
 [-307.7,'鳴門鯛焼本舗'],[-300.2,'喫茶葦島']
]);

row(north,null,-1,[
 [-1173.5,-1141.75,5.32,3,9.498],[-1141.71,-1123.08,6.463,2],
 [-1122.89,-1098,5.736,2,10.98],[-1097.93,-1080.09,6.131,2,8.89],
 [-1080.04,-1067,7.965,1],[-1020.08,-998.35,8.992,2],[-998.3,-974.11,6.725,3],
 [-920.49,-900.25,7.18,2],[-900.2,-891.16,6.193,1],[-890.22,-867.68,7.219,3],
 [-855.52,-845.6,4.381,1],[-845.32,-816.52,6.231,3],[-814.14,-800.86,4.85,1],
 [-787.117,-770.12,4.383,2],[-768.113,-761.58,7.635,1],[-760.6,-738.192,4.294,3],
 [-732.83,-723.1,4.623,1],[-722.74,-706.153,4.341,1],
 [-698.734,-660.91,4.367,4],[-658.27,-646.48,9.39,1],[-645.189,-640.56,4.326,1],
 [-631.73,-611.47,4.312,2],[-611.418,-572.325,4.491,5],[-562.541,-544.08,4.329,2],[-544,-515.83,4.454,4]
],[
 [-1167,'酒処'],[-1038,'古書舗'],[-808,'三条珈琲'],[-744.4,'Paul Smith'],[-728.6,'うしのほね'],[-714.2,'工芸品']
]);
row(south,null,1,[
 [-1172.87,-1149.982,4.356,3],[-1146.73,-1138.45,6.132,1],[-1128.12,-1118.76,4.371,1],
 [-1106.92,-1092.58,8.426,2],[-1092.44,-1083.931,4.353,1],[-1083.89,-1074.31,5.43,1],
 [-1054.661,-1046.19,4.387,1],[-1040.143,-1031.38,5.828,1],[-1018.11,-1010.94,6.554,1],
 [-1002.4,-988.18,4.371,2,6.918],[-967.12,-956.027,4.969,1],[-956.011,-947.66,5.947,1],
 [-945.8,-930.73,7.342,2],[-920.77,-908.67,4.271,1],[-908.65,-895.14,8.841,2],
 [-893.12,-884.14,4.362,1],[-884.06,-876.27,5.928,1],[-875.31,-865.016,4.347,1],
 [-854.719,-830.01,4.314,3],[-829.53,-805.11,4.332,3],[-804.96,-796,4.314,1],
 [-786.72,-767.93,5.933,2],[-767.73,-753.09,5.032,2],[-728.4,-705.4,4.358,3],
 [-698.823,-686.79,4.346,2],[-686.39,-672.112,6.198,2],[-669.421,-660.25,4.333,1],
 [-659.47,-648.075,7.514,1],[-648.04,-641.121,4.321,1],
 [-631.23,-618.255,4.334,2],[-618.23,-607.32,4.551,1],[-607.23,-600.128,4.31,1],
 [-589.77,-573.484,6.736,2],[-564.16,-553.93,5.554,1],[-553.91,-543.06,5.719,1],
 [-542.95,-526.65,4.291,2]
],[
 [-1120.4,'炭火焼'],[-1052,'びお亭'],[-948.8,'ひゃくてんまんてん'],[-916.9,'FamilyMart'],
 [-852.6,'大鶴'],[-845.3,'Apollo Plus'],[-796.8,'IL BISONTE'],[-706.9,'京都一和'],[-549.6,'ショコラ']
]);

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
