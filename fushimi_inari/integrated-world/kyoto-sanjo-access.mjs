// Lines run north along each arcade and east on Sanjō. The first short
// sections meet the existing cross aisles at Nishiki. Keep the survey
// break at z -4622 so either district can answer height queries alone.
export const teramachi=[
 [-529.894,-4255.556],[-528.954,-4280.301],[-528.161,-4311.515],[-527.467,-4347.204],
 [-525.917,-4414.475],[-524.649,-4478.394],[-523.435,-4516.822],[-521.109,-4579.884],
 [-520.589,-4609.261],[-515.216,-4616.542],[-511.914,-4620.861]
];
export const shinkyogoku=[
 [-500.41,-4253.571],[-500.857,-4275.103],[-500.866,-4280.824],[-500.775,-4311.07],
 [-499.015,-4345.79],[-497.537,-4367.509],[-494.59,-4412.003],[-492.684,-4459.258],
 [-475.351,-4481.033],[-475.159,-4481.366],[-475.451,-4514.94],[-476.172,-4578.771],
 [-476.72,-4622],[-476.783,-4627.017]
];
export const sanjo=[
 [-1183.634,-4616.397],[-1177.276,-4617.221],[-1067.67,-4618.635],[-1061.257,-4617.744],
 [-1052.928,-4616.586],[-924.42,-4616.586],[-859.341,-4617.733],[-791.005,-4618.223],
 [-735.075,-4619.247],[-702.116,-4619.904],[-636.125,-4619.347],[-567.451,-4619.848],
 [-511.914,-4620.861],[-504.041,-4624.902],[-476.783,-4627.017],[-359.588,-4636.112],
 [-335.55,-4637.47],[-313.994,-4638.338],[-302.563,-4639.641],[-213.638,-4649.771]
];
export function aisleX(lane,z){
 let i=1;
 while(i<lane.length-1&&z<lane[i][1])i++;
 const [a,c]=lane[i-1],[b,d]=lane[i];
 return a+(b-a)*(z-c)/(d-c);
}
export function sanjoZ(x){
 let i=1;
 while(i<sanjo.length-1&&x>sanjo[i][0])i++;
 const [a,c]=sanjo[i-1],[b,d]=sanjo[i];
 return c+(d-c)*(x-a)/(b-a);
}

// Triangle between Shinkyōgoku and the diagonal through Rokkaku (OSM
// 547209766). Leave the existing step and side paths unobstructed.
export function onPlaza(x,z){
 return z>=-4480.6&&z<=-4459.7&&x>z+3966.31&&x< -493.32-(z+4460.37)*.786;
}

export const annexX=-950.12,annexFloor=42.921;
function museumLevel(x,z,ground){
 const u=Math.abs(x-annexX);
 if(u<1.672&&z>-4631.45&&z<=-4620.54){
  const floor=ground(x,z)+.09;
  return floor+(annexFloor-floor)*Math.min(1,Math.max(0,(-4621.28-z)/1.786));
 }
 if(u<10.36&&z<=-4629.72&&z>=-4644.97)return annexFloor;
 if(z< -4622.26&&z> -4646.8&&u<17.86)return null;
}

export const seiganCourt=41.584,seiganStep=1.53;
function seiganHeight(x,z,ground){
 const floor=ground(x,z)+.09;
 if(x< -471.74)return floor+(seiganCourt-floor)*Math.max(0,(x+472.35)/.61);
 return seiganCourt+seiganStep*Math.min(1,Math.max(0,(x+467.781)/3.168));
}

export function sanjoLevel(x,z,ground){
 if(x> -1230.91&&x< -1199.67&&z> -4976.29&&z< -4928.21)return ground(x,z)+.09;
 if(z> -4253.57||z< -4647||x< -1184||x> -242)return;
 if(x> -969&&x< -931&&z< -4620.54)return museumLevel(x,z,ground);
 if(x> -476.42&&x< -463.91&&Math.abs(z+4477.32)<1.781)return seiganHeight(x,z,ground);
 if(x> -536&&x< -468){
  if(z>=-4620.86&&z<=teramachi[0][1]&&Math.abs(x-aisleX(teramachi,z))<3.45)return ground(x,z)+.09;
  if(z>=-4627.01&&Math.abs(x-aisleX(shinkyogoku,z))<2.36)return ground(x,z)+.09;
  if(z<=-4459.7&&z>=-4480.6&&onPlaza(x,z))return ground(x,z)+.09;
 }
 if(z< -4609&&x> -1178&&x< -353&&Math.abs(z-sanjoZ(x))<(x< -512?3.97:3.152))return ground(x,z)+.09;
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
