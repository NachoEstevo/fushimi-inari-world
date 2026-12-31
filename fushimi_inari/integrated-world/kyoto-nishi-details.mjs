import {lens} from './kyoto-traffic-lights.mjs';
import {cedar,shadow,bronze,granite} from './kyoto-honganji-timber.mjs';
import {boards,pathLights,terrace as y} from './kyoto-nishi-access.mjs';

function information(p,x,z,a,id){
 const map=id==='plan',w=map?2.163:1.398,h=map?1.414:id==='ginkgo'?1.072:id==='guide'?.807:.534;
 const c=Math.cos(a),s=Math.sin(a),level=y+(map?1.514:1.329);
 for(const k of [-1,1]){
  const u=x+k*w*.376*c,v=z-k*w*.376*s;
  p.box(u,y+.638,v,.117,1.371,.129,shadow,a);
  p.box(u,y+.063,v,.341,.189,.344,granite,a);
 }
 p.box(x,level,z,w+.105,h+.09,.149,shadow,a);
 p.panel(x+.084*s,level,z+.084*c,w,h,id,'#fff',a);
 p.box(x,level+h*.5+.114,z,w+.263,.163,.314,bronze,a);
 p.box(x,level-h*.5-.064,z,w+.191,.072,.201,cedar,a);
}

function pathLight(p,x,z){
 const bronze='#3a504a';
 p.box(x,y+.036,z,.51,.146,.51,granite);
 p.box(x,y+.243,z,.378,.326,.378,bronze);
 p.box(x,y+.631,z,.431,.503,.431,'#3c3935');
 for(let j=0;j<4;j++){
  const a=j*Math.PI/2;
  p.panel(x+.223*Math.sin(a),y+.642,z+.223*Math.cos(a),.38,.43,'lantern','#f9e1bd',a);
 }
 p.box(x,y+.917,z,.547,.107,.547,bronze);
 p.box(x,y+.991,z,.296,.069,.296,bronze);
}

export function wayfinding(p){
 for(const b of boards)information(p,...b);
 for(const b of pathLights)pathLight(p,...b);
 // Fallen leaves gather along either side of the two stone walks.
 for(let i=0;i<152;i++){
  const a=i*2.39996,b=i*17.32,k=i%3;
  const x=k?-1862.4+Math.sin(a)*9.67:-1857.6+Math.sin(a)*8.819;
  const z=(k?-2701.276:-2779.42+.43*(x+1857.61))+(i%5?-1:1)*(1.726+1.981*Math.cos(b)**5);
  const r=.072+.046*Math.cos(b*.317);
  const v=(t,d,h)=>[x+r*Math.cos(a+t)*d,y+h,z+r*Math.sin(a+t)*d];
  const tint=['#c09d46','#c79129','#d5a944','#deaf2b','#eabb39'][i%5];
  p.tri(v(0,-.63,.041),v(-.946,1.07,.049),v(.031,1.25,.057),tint);
  p.tri(v(0,-.63,.041),v(.894,1.12,.048),v(.031,1.25,.057),tint);
 }
}

const steel='#465051';
function signal(p,x,z,y,s){
 p.beam([x,y-.09,z],[x,y+6.54,z],.118,steel,7);
 p.beam([x,y,z],[x,y+.624,z],.179,bronze,7);
 p.beam([x,y+6.2,z],[x+5.58*s,y+6.2,z],.09,steel,5);
 p.beam([x,y+5.23,z],[x+s*2.256,y+6.2,z],.061,steel);
 const a=x+4.811*s;
 p.box(a,y+5.826,z,1.694,.641,.242,'#3e494a');
 for(let j=0;j<3;j++){
  const u=a+s*(j-1)*.513;
  p.box(u,y+6.092,z+s*.219,.462,.071,.375,'#232f32');
  lens(p,true,j,color=>p.beam([u,y+5.819,z+s*.119],[u,y+5.819,z+s*.162],.198,color,8,true));
 }
 // Pedestrian crossing signals face the opposite bank of the street.
 p.box(x,y+2.595,z,.321,.771,.361,'#24332e');
 for(const j of [0,2])lens(p,false,j,color=>p.box(x+.168*s,y+2.443+j*.164,z,.042,.216,.224,color));
 p.box(x,y+3.008,z,.643,.111,.447,steel);
}

function bus(p,x,z,ground,s){
 const y=ground(x,z),a=s*Math.PI/2;
 p.box(x,y+.137,z,.679,.244,.707,granite);
 p.beam([x,y+.166,z],[x,y+3.06,z],.085,steel,6);
 p.box(x,y+2.66,z,.149,.761,1.117,'#306556');
 p.panel(x+.083*s,y+2.654,z,1.062,.681,'bus','#fff',a);
 p.box(x,y+1.47,z,.149,1.262,.698,steel);
 p.box(x+.08*s,y+1.47,z,.019,1.176,.653,'#eeeadb');
 for(let j=0;j<10;j++)p.box(x+.094*s,y+1.976-j*.112,z,.015,j%5?.011:.04,.539,j%5?'#81776a':'#437368');
}

export function shomenStreet(p,ground){
 // Horikawa-Shōmen lights. The paired bus markers are on the two sides
 // given by the temple's access notice, without speculative timetables.
 // https://www.hongwanji.kyoto/info/000954.html
 for(const [x,z,s] of [[-1803.89,-2722.589,1],[-1779.093,-2700.594,-1]]){
  signal(p,x,z,ground(x,z)+.101,s);
 }
 bus(p,-1806.61,-2746.94,ground,1);bus(p,-1778.78,-2698.14,ground,-1);
 for(const [x,z] of [[-1810.86,-2726.94],[-1810.14,-2696.14]]){
  const y=ground(x,z);
  p.box(x,y+.834,z,.167,1.842,.112,bronze);
  p.box(x,y+1.494,z,.179,1.234,1.901,shadow);
  p.panel(x+.102,y+1.497,z,1.789,1.166,'plan','#fff',Math.PI/2);
  p.box(x,y+2.157,z,.412,.137,2.016,bronze);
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
