// First and opposite OSM X/Z, vertex count, body height and storeys.
// PLATEAU Kyoto 2025, mesh 52353661. The two shop outlines with a zero
// storey count in the survey use the neighbouring bay rhythm. See
// docs/keihan-merchants.md for the role of the penthouse at Palace Inari.
const station={
 'way/162036102':[-322.049,-60.792,-327.267,-31.926,36,13.59,5,'palace'],
 'way/162036115':[-321.155,-83.746,-326.92,-66.591,8,10.7,3,'workshop'],
 'way/295577531':[-329.438,-129.353,-320.671,-109.472,4,9.7,2],
 'way/305213535':[-268.783,-123.086,-269.923,-109.26,4,8.6,2],
 'way/305213537':[-274.64,-123.943,-273.335,-110.863,4,10.1,3],
 'way/305213539':[-259.296,-121.516,-258.876,-104.696,4,9.5,2],
 'way/305213542':[-296.415,-111.965,-294.38,-101.523,4,6.6,2],
 'way/305213544':[-293.824,-120.514,-296.415,-127.338,4,10.1,3],
 'way/305213545':[-278.644,-104.741,-276.865,-95.701,4,8.1,2],
 'way/305213548':[-264.377,-122.374,-264.021,-106.8,4,9.9,3],
 'way/305213555':[-274.612,-103.06,-271.638,-95.334,6,6.7,2],
 'way/305213558':[-269.467,-100.544,-265.435,-95.312,7,10.7,3],
 'way/305213559':[-265.508,-94.299,-256.605,-95.212,8,7.3,2],
 'way/305213561':[-282.613,-106.31,-288.369,-97.271,6,9.9,3],
 'way/305213562':[-296.196,-139.105,-287.01,-131.39,9,7.5,2],
 'way/626177640':[-285.513,-98.072,-278.982,-104.752,4,9.5,3]
};

// The older crossing survey rounded its opposite corners to decimetres.
// Keep its existing per-corner tolerances. Other lots use a joint 18 mm test.
export function matchesStreetSurvey(points,row,rounded=false){
 if(!row||points.length!==row[4]||!points.flat().every(Number.isFinite))return false;
 const a=points[0],b=points[Math.floor(points.length/2)];
 const first=Math.hypot(a[0]-row[0],a[2]-row[1]),last=Math.hypot(b[0]-row[2],b[2]-row[3]);
 return rounded?first<=.026&&last<=.083:Math.hypot(first,last)<=.018;
}

export function stationParcel(id,points){
 const row=station[id];
 if(!matchesStreetSurvey(points,row))return null;
 return {height:row[5],storeys:row[6],railSide:row[7]};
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
