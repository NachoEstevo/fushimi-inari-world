// The Gion arcade follows OSM footways 465066440, 609145330,
// 465066434 (south), 609145332, 1307758874, 687654563, 554578398,
// 465066433 (north). Preserve the bend across the district line at x=324.
const north=[
 [-41.315,-4093.596],[-33.698,-4093.529],[-6.231,-4093.707],[.821,-4093.774],
 [25.397,-4094.108],[31.427,-4094.13],[44.043,-4093.964],[48.787,-4094.264],
 [154.853,-4093.997],[157.48,-4095.578],[205.455,-4095.867],[210.755,-4095.745],
 [229.575,-4097.036],[234.145,-4094.787],[255.61,-4094.453],[315.982,-4093.24],
 [339.254,-4093.173],[364.851,-4090.769],[391.489,-4088.264]
];
const south=[
 [-36.262,-4073.514],[-28.69,-4073.614],[25.698,-4074.304],[31.874,-4074.405],
 [42.31,-4074.494],[48.376,-4074.594],[67.643,-4074.661],[205.254,-4075.139],
 [210.381,-4075.073],[233.908,-4075.039],[303.494,-4073.314],[373.846,-4068.783],
 [380.98,-4068.059],[389.327,-4067.213],[393.806,-4064.353]
];

export function footway(x,side){
 const line=side<0?north:south;
 let i=1;
 while(i<line.length-1&&x>line[i][0])i++;
 const [a,z]=line[i-1],[b,v]=line[i];
 return z+(x-a)*(v-z)/(b-a);
}

// Pull back only the eaves and walls over the public arcade. The
// second and rear lots stay untouched, as do the turn into Hanamikoji
// and the theatre. Keep the source used by the streaming cache immutable.
export function fitShijoStreet(row){
 const {x,z,p,r}=row;
 if(x< -8||x>390||z< -4125||z> -4045)return row;
 const side=z< -4083?-1:1;
 if(side>0&&x>205&&x<248||side<0&&x>209&&x<229)return row;
 let distance=Infinity;
 for(const [u,v]of p)distance=Math.min(distance,side*(v-footway(u,side)));
 if(distance>=2.26||distance<-.33)return row;
 const amount=2.26-distance;
 const fit=(u,v)=>v+side*amount*Math.max(0,1-(side*(v-footway(u,side))-distance)/5.2);
 const plot={...row,p:p.map(([u,v])=>[u,fit(u,v)])};
 if(r)plot.r=r.map((n,i)=>i%3===2?fit(r[i-2],n):n);
 return plot;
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
