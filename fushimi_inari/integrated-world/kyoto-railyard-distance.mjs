// The view from the free passage sits entirely inside the two station
// walls. The buildings beyond both railway throats are outside the far
// clip plane. Keep their elevations in the wire batch as skyline profiles.
// Central PLATEAU survey, world metres [x, north edge, south edge, roof].
const profiles=[
 [-1560,-2104,-2061,58.5],[-1612,-1966,-1948,44.3],[-1615,-2159,-2120,50],
 [-1621,-2104,-2087,51],[-1636,-2151,-2120,56.3],[-1644,-1885,-1835,47],
 [-1656,-2103,-2082,45.8],[-1665,-2210,-2159,75.5],[-1699,-2016,-1995,53.5],
 [-1703,-2080,-2069,40.6],[-1078,-2176,-2126,76],[-1043,-2093,-2081,47.6],
 [-1033,-2108,-2094,46],[-1025,-1914,-1886,51],[-1000,-1913,-1886,61.8],
 [-978,-1915,-1886,58.6],[-939,-2071,-2063,43.3],[-933,-2107,-2080,59],
 [-836,-1961,-1944,46],[-790,-1905,-1838,53.6],[-746,-1983,-1944,43.7],
 [-745,-1905,-1895,60.8],[-735,-2189,-2154,59.7],[-714,-1980,-1958,46.4]
];

function skyline(p){
 for(const [i,[x0,n,s,roof]] of profiles.entries()){
  const depth=Math.abs(x0+1311),side=Math.sign(x0+1311);
  const distance=104+.041*(depth-200),x=-1311+side*distance,k=distance/depth;
  const left=Math.max(-2064,-2017+(n+2017)*k),right=Math.min(-1967,-2017+(s+2017)*k);
  if(right-left<.45)continue;
  const top=39.17+(roof-39.17)*k,width=right-left,mid=(left+right)/2;
  const tint=['#93a9b1','#c6c8ba','#b4c0c0','#95a8ac'][i%4];
  const inset=(dz,y,w,h,c,t='paper')=>p.panel(x-side*.06,y,mid+dz,w,h,t,c,-side*Math.PI/2);
  p.quad([x,36,left],[x,36,right],[x,top,right],[x,top,left],tint,'paper',1.21,.97);
  inset(0,top,width+.06,.2,'#889a9b');
  inset(.13*width,top+.163,width*.38,.25+.9*k,'#758c94');
  for(let y=top-2*k;y>38.2;y-=3.8*k){
   const n=Math.ceil(width/4.3);
   for(let j=0;j<n;j++)inset(width*((j+.5)/n-.5),y,.9*width/n,k*1.64,'#a2b3b7','window');
  }
  if(i%3===0)inset(-width*.24,top+.94,.124,2.1,'#677f83');
 }
}

function throat(p,side,line){
 const yaw=-side*Math.PI/2;
 const panel=(d,y,z,w,h,c,t='paper')=>p.panel(-1311+side*d,y,z,w,h,t,c,yaw);
 // Keep the distant profile above the through tracks and train envelope.
 // Angular separation between the low chord and the rail heads tapers out
 // under the last portals, so every line can continue into the distance.
 for(let j=0;j<20;j++){
  const l=-2064.5+j*4.85,r=l+4.85,top=38.6+((j*19+side*13)%8)*.203;
  const x=-1311+side*123;
  p.quad([x,35.63,l],[x,35.63,r],[x,top,r],[x,top,l],j%3?'#abb9b9':'#b7c5c4','paper',1.4,1);
  // Foreshorten the haze at the foot of the profile towards the outer
  // portal. The light gradient meets the fog without a hard lower edge.
  const rim=z=>[-1311+side*(99+4*Math.sin(.4*z)),35.63,z];
  p.quad(rim(l),rim(r),[x,35.63,r],[x,35.63,l],'#adbdc3','paper',1.02,.73);
  panel(122.9,top-.54,l+2.425,4.09,.59,'#89969b','window');
  if(j%3===2)panel(122.8,top-.545,l+1.6,.65,.34,'#a39980','beacon');
 }
 for(let k=0;k<3;k++){
  const d=116+k*3,h=36.12+.5*k;
  panel(d,h,-2016.5,96,.18,'#798788');
  for(const z of [-2063.3,-2042.8,-2036,-2014.5,-1994,-1969]){
   const centre=side*k*.8+z;
   panel(d,h-2.62,centre,.25,5.3,'#748282');
   if(k===1)panel(d-.1,h-2.28,centre,1.41,2.3,'#667371','vent');
  }
 }
 // Auxiliary signal gantry between the last two double-height portals.
 const x=-1311+side*98;
 panel(98,37.12,-2016.5,96,.24,'#566368');
 panel(98,38.58,-2016.5,96,.13,'#6c7978');
 for(let j=0;j<40;j++){
  const z=-2064.5+j*2.4,h=j%2?37.12:38.58,b=j%2?38.58:37.12;
  p.quad([x,h-.062,z],[x,b-.062,z+2.4],[x,b+.062,z+2.4],[x,h+.062,z],'#667879');
 }
 for(const z of [-2063,-2040.2,-2013.9,-1996.8,-1969]){
  panel(98,34.53,z,.43,8.1,'#606d6e');
  panel(97.92,36.74,z,.84,.81,'#465756');
 }
 for(const [i,z] of [-2053,-2048,-2033.2,-2028.4,line(x),-2007,-2003,-1986.6,-1982].entries()){
  panel(97.92,36.43,z,.108,1.8,'#455251');
  if(i%3===1)continue;
  const offset=z+(side+i%2*.25)*1.11;
  panel(97.85,37.1,offset,.5,1.34,'#677378');
  panel(97.8,37.1,offset,.44,1.24,'#2c363a');
  panel(97.78,37.36,offset,.26,.29,i%3?'#e74625':'#66c290','beacon');
 }
}

export function distantYard(p,line){
 skyline(p);
 throat(p,-1,line);throat(p,1,line);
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
