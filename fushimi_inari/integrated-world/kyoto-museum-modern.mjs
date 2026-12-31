import {southWallZ,westGateX} from './kyoto-museum-access.mjs';

// The dark steel eave projects beyond a recessed curtain wall. Set out
// from the south-east end of the long PLATEAU wing, parallel to Meiji.
export const heisei={x:-4,z:-2585.78,yaw:-.049,y:42.33};

export function modernWing(p,full){
 const steel='#333a3a',stone='#c4c1b5',shadow='#585d5b';
 p.box(-34.52,2.87,-28.16,94.36,14.74,30.03,stone);
 p.box(-15.18,8.44,-32.33,133.14,10.52,24.74,'#b6b8b3');
 p.box(-45.56,12.16,-31.58,72.54,3.71,30.68,stone);
 p.box(-45.56,14.12,-31.58,73.2,.42,31.11,steel);
 p.box(-45.56,13,-16.06,66.82,1.43,.48,shadow);
 p.box(-18.57,11.74,-43.9,125.4,.39,1.25,steel);
 p.box(-40.86,3.35,-9.93,81.71,11.66,6.62,'#45606a');
 p.box(-40.86,2.1,-7.18,81.73,8.67,1.13,'#313e41');
 p.box(-39.72,-.81,-6.22,86.42,2.61,12.98,steel);
 p.box(-41,9.14,-11.57,86.4,.72,24.72,steel);
 p.box(-41,8.73,-10.16,85.98,.12,21.38,'#505658');
 p.box(-41,9.51,-11.57,86.62,.11,24.97,'#818585');
 for(let i=0;i<12;i++){
  const x=-81.7+(i+.5)*6.81;
  p.panel(x,4.46,-6.583,6.81,8.32,'glass',i%4?'#d8e0da':'#eef2eb');
  p.box(x-3.405,4.56,-6.56,.134,8.42,.176,steel);
  if(full){
   p.box(x,6.78,-6.44,6.83,.078,.116,'#293531');
   p.box(x,4.44,-6.44,6.83,.096,.126,'#293531');
   p.box(x,2.16,-6.44,6.83,.084,.126,'#293531');
   p.box(x+3.35,8.73,-2.84,.27,.32,7.24,'#3b4449');
   p.box(x,8.55,-2.84,6.46,.08,6.24,'#66645f');
   p.box(x,8.485,-1.76,4.11,.082,.126,'#dddbcd');
   p.box(x+3.39,4.36,-2.66,.214,8.76,.214,steel);
  }
 }
 for(let i=0;i<6;i++){
  const x=-81.7+(i+.5)*13.62;
  p.box(x,4.68,-3.69,.39,8.19,.39,steel);
 }
 // Sand-coloured stone blade rising through the wide roof projection.
 p.box(-33.84,4.62,-4.39,47.81,8.13,.67,stone);
 for(let j=0;j<16;j++){
  const x=-57.69+(j+.5)*2.98;
  p.panel(x,4.64,-4.03,2.98,7.99,'limestone','#cecac6');
 }
 p.box(-33.84,8.49,-4.36,48.19,.51,.99,shadow);
 p.box(-33.84,.77,-4.03,48.19,.45,.28,'#827e72');
 if(full){
  p.panel(-6.82,3.95,-6.32,4.61,1.37,'gallery');
  for(let j=0;j<4;j++){
   const x=-8.35+j*1.04;
   p.box(x,1.92,-6.29,1.04,2.92,.07,steel);
   p.panel(x,1.96,-6.24,.936,2.76,'glass');
   p.box(x+.29,1.61,-6.12,.075,.71,.16,stone);
  }
 }
}

const dark='#30393a',light='#dad7ca';
export const turnstiles=[[-40.86,-2467.12],[-35.25,-2466.85],[-32.54,-2466.73]];
export function southEntry(p,ground,full){
 const y=39.94;
 // The open slit in the long stone and steel South Gate is framed
 // by the ticket counter on the left and the shop on the right.
 p.box(-47.71,y+1.04,-2467.1,11.18,4.38,4.58,dark,-.049);
 p.box(-27.74,y+1.28,-2483.56,7,5.22,35.8,'#555d5c',-.049);
 p.box(-27.74,y+3.99,-2483.56,7.61,.31,36.23,dark,-.049);
 p.box(-40.59,y+3.41,-2466.5,26.05,.43,6.45,dark,-.049);
 p.box(-40.59,y+3.66,-2466.5,26.26,.1,6.61,'#878982',-.049);
 p.box(-39.76,y+3.19,-2466.51,10.67,.132,6.01,'#202628',-.049);
 p.panel(-47.71,y+1.68,-2464.77,10.88,2.88,'glass','#757f7e',-.049);
 p.panel(-47.71,y+3.39,-2463.47,2.9,.78,'ticket','#fff',-.049);
 p.panel(-38.6,y+3.28,-2463.06,2.37,.74,'south','#fff',-.049);
 p.panel(-34.2,y+3.34,-2469.65,1.71,.86,'exit','#fff',Math.PI-.049);
 p.box(-27.97,y+1.61,-2462.94,6.66,3.64,.56,dark,-.049);
 p.panel(-27.97,y+2.02,-2462.621,5.66,1.49,'museum','#fff',-.049);
 for(const [x,z] of turnstiles){
  const a=ground(x,z)+.15;
  p.box(x,a+.52,z,.43,1.07,1.47,'#515e61');
  p.box(x,a+1.093,z,.47,.097,1.49,'#adb4b3');
  p.box(x,a+1.201,z+.36,.254,.136,.331,'#2b4347');
  if(full){
   p.panel(x,a+.79,z+.745,.298,.297,'paper','#283439');
   p.panel(x,a+.79,z+.757,.196,.056,'south','#e1c398');
   p.panel(x,a+.253,z+.745,.319,.273,'louvre','#c1c2b5');
   p.panel(x,a+1.207,z+.536,.186,.043,'paper','#80c4ab');
  }
 }
 if(!full)return;
 p.box(-47.72,y+.46,-2464.35,11.52,.17,.97,'#828c88',-.049);
 p.panel(-46.18,y+2.39,-2464.52,3.21,.84,'museum','#fff',-.049);
 for(let j=0;j<5;j++){
  const x=-51.71+j*2.04,z=southWallZ(x)+2.44;
  if(j===0||j===4){
   p.panel(x,y+1.58,z,1.11,1.35,'leaflet','#fff',-.049);
   continue;
  }
  p.box(x,y+.94,z,1.16,.78,.113,'#233036',-.049);
  p.panel(x,y+.91,z+.091,.96,.44,'ticket','#fff',-.049);
  p.box(x,y+.607,z+.2,.59,.084,.37,'#a5a691',-.049);
  p.box(x,y+1.43,z+.016,1.79,.059,.12,'#c1bfb4',-.049);
 }
 p.box(-41.91,y+1.04,-2465.91,.23,2.27,1.41,dark,-.049);
 p.panel(-41.74,y+1.34,-2465.91,1.02,1.37,'leaflet','#fff',Math.PI/2-.049);
 for(let j=0;j<6;j++){
  const x=-52.73+j*2.04;
  p.box(x,y+1.72,southWallZ(x)+2.37,.1,3.22,.19,'#242d31',-.049);
 }
 for(let j=0;j<8;j++){
  const z=-2498.75+j*4.17,x=-31.31-.049*(z+2483.56);
  p.panel(x,42.13,z,4.17,3.27,'glass','#c4c7c1',-Math.PI/2-.049);
  p.box(x-.09,42.13,z-2.04,.19,3.41,.08,dark);
 }
 for(let j=0;j<9;j++)p.box(-41.73+j*1.18,y+3.08,-2466.24,.068,.11,5.76,light);
 for(const z of [-2463.55,-2469.41]){
  p.box(-36.71,y+3.03,z,11.16,.171,.198,'#8a8f87',-.049);
  p.box(-36.71,y+2.941,z,10.85,.057,.119,'#eecf94',-.049);
 }
 for(let j=0;j<4;j++){
  const z=-2472.24-2.46*j,x=-31.48-.049*(z+2483.56);
  p.box(x,y+1.75,z,.079,1.62,1.37,dark,-.049);
  p.panel(x-.056,y+1.75,z,1.25,1.53,'leaflet','#fff',-Math.PI/2-.049);
 }
}

function historicGate(p,ground,full){
 const y=40.89;
 for(const s of [-1,1]){
  const z=-2548.54+s*10.45,x=westGateX(z);
  p.box(x,y+1.19,z,5.85,6.17,5.08,'#a15a48');
  p.box(x,y+.03,z,6.12,2.87,5.32,'#ae9e89');
  p.box(x,y+4.24,z,6.37,.44,5.71,'#dacebc');
  p.box(x,y+4.75,z,5.73,.68,5.16,'#575f65');
  p.box(x,y+5.32,z,4.23,.67,3.74,'#586369');
  p.box(x,y+5.79,z,3.06,.28,2.73,'#727d7e');
  for(const a of [-1,1])p.panel(x+2.96*a,y+2.76,z,2.21,2.52,'bronze','#fff',a*Math.PI/2);
  for(const off of [3.2,7.26]){
   const zz=-2548.54+s*off,xx=westGateX(zz),h=off===3.2?5.53:5.11;
   p.box(xx,y+1.69,zz,1.55,h+2.18,1.54,'#a3523c');
   p.box(xx,y-.1,zz,1.82,2.54,1.81,'#baaa94');
   for(const j of [1.36,3.86,h])p.box(xx,y+j,zz,1.79,.26,1.78,light);
   p.box(xx,y+h+.26,zz,2.06,.21,2.05,'#b9ab94');
   if(full){
    for(const a of [-1,1])p.panel(xx+a*.79,y+2.69,zz,1.52,2.49,'brick','#fff',a*Math.PI/2);
    p.box(xx,y+h+.54,zz,1.04,.48,1.04,light);
    p.beam([xx,y+h+.76,zz],[xx,y+h+1.57,zz],.38,light,8,true);
    p.box(xx,y+h+1.551,zz,.88,.17,.88,light);
   }
  }
 }
 for(const center of [-5.1,0,5.1]){
  const z=-2548.54+center,x=westGateX(z),w=center?3.93:5.75;
  p.box(x,y+1.4,z,.175,4.63,w,'#273332',-.049);
  const n=center?2:3;
  for(const s of [-1,1])for(let j=0;j<n;j++){
   p.panel(x+.119*s,y+1.84,z+(j-(n-1)/2)*w/n,w/n,3.7,'iron','#fff',s*Math.PI/2);
  }
 }
}

export function perimeter(p,ground,full){
 historicGate(p,ground,full);
 for(const [start,end,vertical] of [[-100.23,-53.14,false],[-2536.21,-2469.45,true],[-2588.35,-2560.91,true]]){
  const n=Math.ceil((end-start)/4.82),d=(end-start)/n;
  for(let i=0;i<n;i++){
   const a=start+(i+.5)*d,x=vertical?westGateX(a):a,z=vertical?a:southWallZ(a);
   const y=ground(x,z),yaw=vertical?Math.PI/2+Math.atan((westGateX(a+d*.5)-westGateX(a-d*.5))/d):-.049;
   // Continuous wall. Adjacent runs share the same terrain sample.
   const at=(j,s,h)=>{
    const q=a+j*d/2,u=vertical?westGateX(q):q,v=vertical?q:southWallZ(q);
    return [u+s*Math.sin(yaw),ground(u,v)+h,v+s*Math.cos(yaw)];
   };
   for(const s of [-1,1]){
    const band=(w,l,h,tone,id)=>p.quad(at(-s,w*s,l),at(s,w*s,l),at(s,w*s,h),at(-s,w*s,h),tone,id);
    band(.28,.64,2.21,'#fff','brick');
    band(.29,-.18,.68,'#ad9c85');
    band(.31,2.21,2.45,'#c5b99f');
   }
   p.quad(at(-1,.32,2.45),at(1,.32,2.45),at(1,-.32,2.45),at(-1,-.32,2.45),'#d8c8b0');
   if(full)p.box(x+d*.5*Math.cos(yaw),y+1.15,z-d*.5*Math.sin(yaw),.54,2.52,.72,'#baab95',yaw);
  }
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
