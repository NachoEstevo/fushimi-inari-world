import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {streetBeam} from './keihan-rail-parts.mjs';

const conductor='#2c2929',zinc='#64635f',concrete='#918c83',iron='#424245';

export function cable(d,a,b,r,sag,steps){
 const point=t=>a.map((v,i)=>v+(b[i]-v)*t-(i===1?4*sag*t*(1-t):0));
 let last=a;
 for(let i=1;i<=steps;i++){
  const next=point(i/steps);
  streetBeam(d.quad,d.triangle,last,next,r,conductor,3);
  last=next;
 }
}

// Keep a span and its receiving pole in one of the existing facade sectors.
// All stations are outside the paved path. These are distribution lines,
// separate from the railway equipment and the existing pair of bridge lights.
export function streetLines(d,trace,ground,across,start,end){
 let previous;
 for(const [x,z,arm] of trace){
  const y=ground(x,z),p=(u,h)=>across?[x,y+h,z+u]:[x+u,y+h,z];
  // Cantilever over the street, clear of corner roofs and balconies even
  // where the line changes sides. The third coordinate is the arm centre.
  const sockets=[p(arm-.56,8.736),p(arm+.56,8.736),p(arm*.83,6.41)];
  if(z>=start&&z<end){
   const bar=(a,b,r,paint,n=4)=>streetBeam(d.quad,d.triangle,a,b,r,paint,n);
   bar(p(0,-.29),p(0,9.162),.152,concrete,7);
   bar(p(Math.min(-.194,arm-.695),8.546),p(Math.max(.194,arm+.695),8.546),.073,zinc);
   bar(p(0,7.936),p(arm,8.546),.038,iron);
   bar(p(0,6.41),sockets[2],.049,zinc);
   for(const u of [arm-.56,arm+.56])bar(p(u,8.54),p(u,8.817),.062,'#bfbcb3');
   for(const t of [1.36,6.37,8.51])bar(p(0,t),p(0,t+.079),.181,iron,6);
   if(previous)for(let j=0;j<3;j++)cable(d,previous[j],sockets[j],j===2?.022:.015,j===2?.459:.313,4);
  }
  previous=sockets;
 }
 return previous;
}

const towpath=[
 [-231.454,-107.92],[-233.473,-132.501],[-234.17,-149.93],[-236.22,-176.18],
 [-238.77,-200.2],[-241.27,-229.63],[-242.36,-255.6],[-243.04,-281.12]
].map(([x,z])=>[x,z,1.157]);
const crossingPoles=[[-196.26,-79.44,-1.26],[-182.66,-88.38,1.997],[-161.742,-79.56,-1.849]];

// March 2026 walk, 03:53–04:04. Single cylindrical transformer and sleeve
// outside the confectioner's corner. Service drops end on the two return walls.
function crossing(d,ground){
 streetLines(d,crossingPoles,ground,true,-Infinity,Infinity);
 const [x,z]=crossingPoles[0],y=ground(x,z),p=(u,h,v)=>[x+u,y+h,z+v];
 const bar=(a,b,r,paint,n=4,caps=false)=>streetBeam(d.quad,d.triangle,a,b,r,paint,n,caps);
 bar(p(.018,6.919,-.42),p(.018,7.06,-.42),.371,zinc,8,true);
 bar(p(.018,7.05,-.42),p(.018,7.82,-.42),.322,concrete,8);
 bar(p(.018,7.819,-.42),p(.018,7.965,-.42),.371,zinc,8,true);
 for(const h of [6.84,7.812])bar(p(0,h,0),p(0,h,-.826),.071,iron);
 cable(d,p(0,8.72,-.70),p(0,7.897,-.415),.028,.08,2);
 bar(p(0,.376,0),p(0,1.656,0),.163,'#dcd7c4',8);
 bar(p(0,.676,0),p(0,1.113,0),.171,'#dfae43',8);
 for(const u of [-.156,.156]){
  for(const v of [-.094,0,.094])bar(p(u,.673,v),p(u,1.118,v),.021,iron);
 }
 cable(d,p(0,6.44,0),[-196.891,ground(-196.85,-88.95)+4.74,-88.95],.021,.318,5);
 cable(d,p(0,6.36,0),[-196.278,y+4.511,-78.401],.022,.328,3);
}

export function canalUtilityLines(parts,start,end,ground,street,houses){
 const shop=kind=>street.records?.some(s=>s.bridgeFinish===kind);
 const canal=start<=towpath[0][1]&&end>towpath.at(-1)[1]&&shop('rentals')&&
  [223276591,831207324,831207325].every(id=>houses.some(h=>h.id===id));
 const bridge=start<=-88.95&&end>-78.401&&['pico','honke','omiya'].every(shop);
 if(!canal&&!bridge)return 0;
 const d=merchantDisplay([0,0],[0,1],0);
 if(canal)streetLines(d,towpath,ground,false,start,end);
 if(bridge)crossing(d,ground);
 const geometry=d.finish();
 if(!geometry)return 0;
 parts.push(geometry);
 return geometry.attributes.position.count/3;
}

const hommachi=[
 [-152.61,69.8,-1.81],[-151.45,84.31,-1.831],[-150,100.011,-1.35],
 [-146.332,111.26,-1.07],[-142,122.78,-.81]
];

// The station-side black crook and the concrete utility pole on the opposite
// shoulder are distinct in the January 2024 south-facing street view.
export function streetLamp(d,put,ground,colliders,{pole,foot=[-158.19,86.04],dir=pole?-1:1,across=false,rings=6}={}){
 const [x,z]=pole??foot,y=ground(x,z),metal='#363331';
 const p=(u,v)=>across?[x,y+v,z+dir*u]:[x+dir*u,y+v,z];
 const bar=(a,b,r,n=4)=>streetBeam(d.quad,d.triangle,p(...a),p(...b),r,metal,n);
 if(pole){
  // The pair serving the stationery and liquor shops shares the existing
  // service pole. Do not plant a second foot on the edge of this lane.
  bar([0,4.65],[0,4.767],.177,8);
  bar([0,.206],[0,.681],.169,8);
 }else{
  bar([0,-.239],[0,5.556],.091,7);
  bar([0,-.201],[0,1.042],.145,8);
  for(const h of [.244,.987,3.67,4.71,5.257])bar([0,h],[0,h+.072],h<1?.161:.113,7);
  colliders.push({type:'cylinder',args:[x,z,.161,y-.21,y+5.56,'jr_street_lamp']});
 }
 const arc=[[0,4.696],[.382,4.971],[.874,5.153],[1.388,5.248],[1.847,5.262]];
 for(let j=1;j<arc.length;j++)bar(arc[j-1],arc[j],.041);
 bar([0,4.696],[.797,4.264],.043);
 bar([.797,4.264],[.797,4.675],.058);
 bar([1.847,5.262],[1.847,5.486],.052);
 for(const [u,h]of [[1.847,5.256],[.797,4.261]]){
  bar([u,h],[u,h-.211],.042);
  bar([u,h-.211],[u,h-.31],.105,7);
  put(new THREE.SphereGeometry(.236,rings+3,rings).translate(...p(u,h-.498)),'#fffbeb','paper',true);
 }
 return p(0,5.275);
}

export function southStreetServices(parts,out,ground,colliders,facades,lastPole){
 if(![305215308,305215287,305215290,305215320].every(id=>facades?.some(f=>f.id==='way/'+id)))return;
 const d=merchantDisplay([0,0],[0,1],0);
 streetLines(d,hommachi,ground,false,-Infinity,Infinity);
 for(const [x,z] of hommachi){
  const y=ground(x,z);
  colliders.push({type:'cylinder',args:[x,z,.181,y-.29,y+9.162,'jr_street_utility']});
 }
 const lamp=streetLamp(d,out.put,ground,colliders);
 streetLamp(d,out.put,ground,colliders,{pole:hommachi[0]});
 const low=([x,z])=>[x,ground(x,z)+6.412,z];
 cable(d,low(hommachi[1]),lamp,.02,.222,4);
 const [x,y,z]=lastPole;
 cable(d,[x,y+6.26,z],[-152.816,38.81,55.73],.023,.21,3);
 cable(d,low(hommachi[0]),[-153.051,39.208,61.933],.023,.25,4);
 cable(d,low(hommachi[0]),[-150.877,38.798,68.824],.021,.287,3);
 cable(d,low(hommachi[1]),[-152.095,39.287,80.528],.018,.258,3);
 parts.push(d.finish());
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
