// Main roads retain their surveyed carriageways. In a divided street a
// positive offset takes the inner lane. Elsewhere both directions keep
// left of a single centreline. The first stop in a pair faces east.
const flow=(ids,offset)=>ids.map(id=>[id,offset]);
const back=ids=>ids.slice().reverse().map(id=>-id);
const omiya=[1569208503,1569208504,296206310,54978821,27427872,27427868,724814700,968070113];
const kujoEast=[968070109,27029347,968070114,27029358,595890004,979481475,'979481475#2',27877525,
 680781383,1508078041,1504975738];
const kujoWest=[967822093,285535722,'979481474#2',979481474,64515548,968070112,968070111,26513679];
// The two carriageways converge on a single node. Keep the full lane
// separation at this end of the underpass, including on the first bend.
const underpass=[-1559051289,-277005611,-533276341];
const shijoWest=[273924625,977465923,1496344393,-964931603,-678103923];
const shijoCentre=[-465069436,465069431,380083522,174762073];
// Turn north at the red gate. Car and bus positions stay continuous
// across the x=324 seam even if the pedestrian is in the other district.
const shijoEast=[843727820,28322073,27427466,1510539685,854442449];
const higashioji=[-58413931,-854442455,-550582599,-550582598];
const karasumaN=[27524670,174762084,384086830,20927292,981951782,978085966];
const karasumaS=[978085963,973565732,1502800560,174762085,795257402,46699200];
const gojoE=[28273585,987918280,795257401,154263017,843908923,28144474,27031137,154263020,275439114];
const gojoW=[27428240,585303014,27031179,154263069,28144477,28144472,174762068,384086832,154263015];

// These also position the painted stop bars and direction arrows.
export const shijoEastStops=[[-1212,-4065,1],[-936,-4067,1],[-594,-4070,1],[-515,-4072,1],
 [-349,-4077,1],[-210,-4081,1],[-84,-4083,1],[17,-4085,1],[193,-4085,1],[372,-4080,1]];
export const shijoWestStops=[[422,-4101,1],[245,-4085,1],[59,-4085,1],[-26,-4084,1],
 [-173,-4082,1],[-265,-4080,1],[-498,-4072,1],[-557,-4070,1],[-903,-4067,1],[-1163,-4065,1]];

export const districtRoutes=[
 [[...flow(omiya,-2.74),[-27574563,-1.49]],
  [[-2140,-2468,0],[-2135,-1935,0],[-2132,-1645,0],[-2130,-1389,0]]],
 [[[27574563,-1.49],...flow(back(omiya),-2.74)],
  [[-2135,-1327,0],[-2131,-1616,0],[-2134,-1892,0],[-2138,-2434,0]]],
 [[...flow(kujoEast,.72),[680781386,.72,.72,-2.04],...flow(underpass,-2.04)],
  [[-2436,-1349,1],[-2157,-1362,1],[-1870,-1369,1],[-1755,-1370,1],[-1204,-1388,1]]],
 [[...flow(back(underpass),-2.04),[277005610,.77,-2.04],...flow(kujoWest,.77)],
  [[-1155,-1379,1],[-1707,-1357,1],[-1832,-1355,1],[-2109,-1350,1],[-2387,-1338,1]]],
 [[...flow(shijoWest,-2.48),...flow(shijoCentre,-1.61),...flow(shijoEast,-4.91),...flow(higashioji,-2.82)],
  shijoEastStops],
 [[...flow(back(higashioji),-2.82),...flow(back(shijoEast),-4.91),...flow(back(shijoCentre),-1.61),...flow(back(shijoWest),-2.48)],
  shijoWestStops],
 [flow(karasumaN,.81),[[-1187,-3202,0],[-1190,-3563,0],[-1191,-4042,0],[-1192,-4346,0]]],
 [flow(karasumaS,.87),[[-1182,-4373,0],[-1182,-4091,0],[-1178,-3592,0],[-1177,-3271,0]]],
 [flow(gojoE,.47),[[-1214,-3248,1],[-936,-3236,1],[-650,-3216,1],[-483,-3192,1],[-114,-3132,1]]],
 [flow(gojoW,.44),[[-79,-3103,1],[-375,-3161,1],[-616,-3190,1],[-904,-3206,1],[-1151,-3225,1]]]
];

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
