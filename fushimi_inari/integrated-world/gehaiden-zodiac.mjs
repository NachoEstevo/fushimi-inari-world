import {Vector2,ShapeUtils} from 'three';

// Original openwork silhouettes, simplified from the guide's twelve
// individual photographs. Each pattern touches its rim. No font or alpha map.
// Coordinates are hundredths of the front disc's diameter with Y up.
const figures={
  aries:[
    [4,25, 9,40, 29,47, 49,44, 60,51, 52,62, 43,63, 39,69, 48,74, 58,71, 57,80, 67,85, 77,78, 80,68, 76,58, 70,65, 78,46, 94,39, 98,27, 77,31, 66,17, 57,22, 51,2, 37,-1, 24,6, 21,18],
    [70,71, 66,76, 61,74, 60,68, 64,65, 69,68],
  ],
  taurus:[
    [0,58, 14,59, 23,51, 41,54, 55,50, 62,56, 56,65, 47,66, 43,70, 58,71, 67,65, 77,62, 83,51, 94,45, 90,38, 77,39, 69,31, 53,25, 23,26, 25,14, 31,8, 21,10, 13,23, 15,35, 8,44, 3,43],
    [64,60, 65,73, 71,81, 82,82, 74,76, 72,65, 79,73, 89,76, 81,68, 77,58],
  ],
  gemini:[
    [0,28, 16,37, 14,60, 9,66, 27,62, 34,74, 43,70, 47,57, 44,50, 52,42, 53,20, 64,15, 58,-2, 33,-1, 21,11],
    [43,24, 54,38, 55,55, 52,59, 63,61, 65,71, 70,78, 77,71, 81,60, 90,62, 81,49, 82,37, 95,30, 84,18, 65,13],
  ],
  cancer:[
    [18,42, 25,55, 45,63, 68,61, 84,50, 78,39, 58,29, 41,26, 26,30],
    [20,47, 12,56, 16,71, 29,80, 44,79, 36,75, 32,68, 32,75, 23,69, 21,59, 30,49],
    [67,54, 72,67, 64,74, 51,77, 58,81, 47,86, 64,87, 82,78, 86,60, 78,48],
  ],
  leo:[
    [29,2, 16,13, 21,20, 30,30, 36,43, 34,55, 29,62, 33,74, 27,79, 40,80, 47,91, 60,84, 70,85, 71,73, 81,67, 79,55, 67,52, 54,57, 51,47, 64,38, 74,38, 84,25, 77,18, 64,21, 69,11, 58,3, 54,-1],
  ],
  virgo:[
    [12,9, 16,25, 26,33, 25,49, 19,54, 25,59, 38,61, 49,54, 58,56, 60,62, 55,67, 59,75, 64,77, 66,87, 73,91, 76,83, 83,73, 79,62, 77,55, 82,53, 75,39, 59,32, 44,15, 35,-2],
    [13,18, 22,25, 26,43, 17,43, 13,52, 18,63, 9,62, 3,50, 8,36, 15,32],
  ],
  libra:[
    [37,-2, 36,10, 26,12, 29,19, 43,20, 47,32, 47,67, 42,71, 44,79, 48,82, 48,104, 52,104, 52,82, 57,79, 59,72, 53,67, 53,33, 59,20, 73,18, 74,12, 62,10, 64,-2],
    [2,72, 98,72, 96,67, 4,67],
    [-1,26, 32,26, 27,20, 16,16, 7,20], [68,26, 101,26, 92,20, 84,16, 73,20],
  ],
  scorpio:[
    [22,4, 30,23, 33,38, 40,45, 47,36, 47,26, 44,16, 50,12, 60,18, 62,28, 57,36, 62,41, 58,51, 40,54, 34,62, 49,64, 70,57, 84,41, 87,27, 77,10, 56,1, 38,-2],
    [38,52, 23,75, 25,91, 40,84, 33,79, 35,73, 44,59],
    [45,56, 58,75, 58,84, 51,90, 64,94, 71,85, 68,71, 54,55],
  ],
  sagittarius:[
    [3,49, 85,49, 84,44, 3,44], [78,40, 101,47, 78,54, 82,47],
    [13,52, 17,61, 48,82, 49,104, 54,104, 54,88, 66,85, 72,76, 70,65, 58,55, 47,54, 61,65, 58,77, 50,79, 23,59, 19,51],
    [13,45, 20,45, 27,37, 45,22, 55,22, 59,30, 51,39, 65,36, 72,27, 65,16, 54,14, 54,-1, 48,-1, 48,17, 18,34],
  ],
  capricorn:[
    [19,1, 30,17, 30,26, 20,36, 14,56, 12,65, 20,60, 29,48, 25,69, 34,77, 38,61, 43,48, 55,45, 48,65, 45,70, 57,73, 62,68, 75,71, 90,61, 85,54, 75,56, 67,48, 74,33, 93,39, 96,31, 74,21, 69,9, 54,1, 43,-2],
  ],
  aquarius:[
    [12,6, 18,22, 39,28, 23,34, 18,49, 11,48, 4,38, 0,44, 5,59, 14,65, 31,60, 41,66, 41,70, 30,73, 33,80, 67,80, 71,73, 59,70, 59,66, 69,60, 86,65, 95,59, 100,44, 96,38, 89,48, 82,49, 77,34, 61,28, 82,22, 88,6, 55,-2, 45,-2],
  ],
  pisces:[
    [2,73, 19,65, 49,69, 70,64, 83,54, 68,49, 54,50, 21,58, 13,47, 8,56],
    [95,23, 80,31, 67,22, 32,24, 15,38, 33,43, 76,37, 88,52, 90,36],
  ],
};

// Flat iron motifs are seen through a bevelled circular frame. The narrow
// claw, leg and suspension bars are separate strips on the same face.
export function zodiacTriangles(sign){
  const verts=[];
  const polygon=data=>{
    const points=[];
    for(let i=0;i<data.length;i+=2)points.push(new Vector2((data[i]-50)*.00225,(data[i+1]-50)*.00225));
    for(const tri of ShapeUtils.triangulateShape(points,[]))for(const j of tri)verts.push(points[j].x,points[j].y);
  };
  for(const data of figures[sign])polygon(data);
  if(sign==='libra')for(const x of [16,84])for(const delta of [-14,14]){
    polygon([x-1,69,x+1,69,x+delta+2,24,x+delta-2,24]);
  }
  if(sign==='cancer'||sign==='scorpio'){
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const x=50+side*(29-i*6),y=48-i*7;
      polygon([x-side*4,y, x+side*11,y-5, x+side*16,y-19, x+side*8,y-9, x-side*9,y-4]);
    }
  }
  return verts;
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
