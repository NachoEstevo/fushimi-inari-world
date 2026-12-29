const x=-222.48,z=-1572.46,readers=[-1.1,0,1.1];

export function gateBlocks(u,v){
 if(Math.abs(u-x-.77)>.85||Math.abs(v-z)>1.5)return false;
 return readers.some(d=>Math.abs(v-z-d)<.397);
}

export function drawHall(c,text){
 c.fillStyle='#17303d';c.fillRect(4,386,355,76);
 text('改札口    Ticket Gates',181,424,31,'#fff');
 c.fillStyle='#efbb35';c.fillRect(4,451,355,9);
 c.fillStyle='#e4e7e3';c.fillRect(370,386,55,121);
 c.fillStyle='#177761';c.fillRect(370,387,55,14);
 c.fillStyle='#233f47';c.fillRect(375,414,45,28);
 c.fillStyle='#95bfc9';c.fillRect(379,417,37,22);
 c.fillStyle='#424c49';c.fillRect(382,476,31,8);
 text('きっぷ',397,407,11);
 c.fillStyle='#256749';c.fillRect(5,469,36,36);
 text('↑',23,487,29,'#bafa93');
}

// The last public footway node (3944271119) meets the east façade here.
// Keep the columns outside the approach and leave an inset behind the gates.
export function entrance(p,ground){
 const y=ground(x,z);
 const block=(dx,h,d,w,t,b,ink)=>p.box(x+dx,y+h,z+d,w,t,b,ink);
 // The footway ends inside the PLATEAU ticket hall, so the street
 // clearance filter drops the solid. Rebuild its roof with an open front.
 const plan=[[-234.14,-1575.56],[-232.6,-1570.23],[-222.84,-1570.32],[-222.57,-1574.88]];
 const pt=(i,h)=>[plan[i][0],y+h,plan[i][1]];
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  p.quad(pt(i,3.14),pt(j,3.14),pt(j,4.46),pt(i,4.46),'#b6babc');
  if(i!==2)p.quad(pt(i,-.46),pt(j,-.46),pt(j,3.14),pt(i,3.14),'#79756e');
 }
 p.quad(...plan.map((_,i)=>pt(i,4.46)),'#777e80');
 p.quad(...plan.map((_,i)=>pt(i,.09)),'#b8b6ac');
 block(-3.49,1.56,0,.23,3.24,4.43,'#26323b');
 block(-1.64,3.18,0,3.76,.24,4.43,'#555a58');
 for(const d of [-1.04,0,1.04]){
  block(-3.33,1.58,d,.13,1.8,.87,'#3e565c');
  block(-3.31,2.68,d,.17,.17,.89,'#e2d8b2');
 }
 for(const s of [-1,1]){
  block(.23,1.65,s*2.04,.42,3.43,.37,'#c8c7bc');
  block(1.68,1.54,s*1.99,.18,3.25,.18,'#48616a');
  block(1.68,.27,s*1.99,.35,.69,.35,'#727a78');
  block(.26,1.64,s*1.55,.08,1.73,.58,'#607984');
 }
 block(.93,3.35,0,2.09,.31,4.68,'#526365');
 block(1.99,3.59,0,.22,1.23,4.6,'#314654');
 p.panel(x+2.108,y+3.59,z,4.36,1.09,'entry','#ffffff',Math.PI/2);
 block(1.16,3.12,0,.16,.09,3.46,'#fff4c9');
 // A narrow yellow guidance strip follows the footway to the gap
 // between the ticket readers. Use the same terrain as the walking mesh.
 for(let i=0;i<23;i++){
  const u=x+1.66+i*.562,w=z+.55-i*.022;
  const at=(a,b,h)=>[u+a,ground(u+a,w+b)+h,w+b];
  p.quad(at(0,-.16,.102),at(.55,-.16,.102),at(.55,.16,.102),at(0,.16,.102),'#deb342');
  for(const stripe of [-.08,0,.08])
   p.quad(at(0,stripe,.108),at(.55,stripe,.108),at(.55,stripe+.027,.108),at(0,stripe+.027,.108),'#fae279');
 }
 p.panel(x-1.35,y+2.58,z,3.04,.56,'hall','#fff',Math.PI/2);
 for(const d of readers){
  block(.76,.47,d,1.08,.95,.23,'#a0a8a5');
  block(.78,.99,d,1.12,.1,.24,'#304449');
  block(1.34,.83,d,.04,.14,.14,'#83c77c');
  block(1.12,1.057,d,.28,.045,.197,'#225ea7');
  p.panel(x+1.365,y+.83,z+d,.12,.12,'tap','#fff',Math.PI/2);
  p.panel(x-3.236,y+1.6,z+d*.95,.74,1.55,'ticket','#fff',Math.PI/2);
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
