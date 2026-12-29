// The last 84 × 192 pixels of the existing station sheet. Only the LED
// field reverses between gates. Lettering and ticket markings stay upright.
const arrow=[1452,576,84,50],access=[1452,626,84,87],ticket=[1452,713,84,55];

export function paintGateFront(c){
 c.save();c.translate(1452,0);
 const fill=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const gradient=(end,...colors)=>{
  const g=c.createLinearGradient(0,0,...end);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
 };
 const bolt=(x,y)=>{
  fill('#37464b',x-2,y-2,4,4);fill('#cbd5d2',x-1,y-1,2,3);fill('#515959',x-1,y,2,1);
 };
 fill('#132025',0,0,84,192);
 // A matrix behind smoked acrylic. A little green in the unlit dots
 // keeps the arrow legible through the filtered mip levels.
 fill(gradient([7,45],'#344147','#0d191a','#071312'),4,3,76,44);
 for(let y=-7;y<=7;y++)for(let x=-11;x<=11;x++){
  const on=x<=8&&x>=-8&&(Math.abs(y)<2||x>=1&&Math.abs(y)<=8-x);
  fill(on?'#77ffac':'#233331',41+x*2.75,24+y*2.75,2.28,2.28);
 }
 fill('#b8f5ee27',6,6,72,2);
 // The lower service hatch has folded returns and a brushed finish.
 const steel=gradient([84,0],'#606d72','#c7d3d2','#90999d','#aab4b7','#677576');
 fill(steel,0,50,84,87);
 for(let j=50;j<137;j+=2)fill(j%6?'#15232612':'#fcfff62a',2,j,80,1);
 fill('#19282d',3,50,78,35);
 fill(gradient([84,0],'#183565','#277fb4','#173d72'),9,53,66,27);
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f1fbff';c.font='bold 18px sans-serif';
 c.fillText('IC',25,67);
 for(let i=0;i<3;i++){
  c.strokeStyle='#e2fcff';c.lineWidth=1.8;c.beginPath();c.arc(37,66,6+i*4,-.78,.78);c.stroke();
 }
 fill('#e8f5fd',55,60,16,11);fill('#176ba2',55,62,16,3);
 fill('#495557',3,89,78,1);fill('#dee1d4',4,90,76,1);
 for(const x of [10,74])for(const y of [97,129])bolt(x,y);
 for(let y=98;y<=126;y+=5){
  fill('#233035',17,y,50,2);fill('#ecece3',17,y+2,50,1);
 }
 // Yellow slot surround with a printed ticket, feed arrow and raised comb.
 fill('#1e282d',0,137,84,55);
 fill('#d8891b',3,139,78,50);fill('#ffcf4e',5,141,74,45);
 fill('#915c1c',15,144,54,5);fill('#152027',16,145,52,3);
 fill('#fff8dd',12,155,23,14);fill('#915c1c',15,158,12,2);fill('#915c1c',15,162,18,2);
 c.fillStyle='#413620';c.font='bold 11px sans-serif';c.fillText('きっぷ',56,162,35);
 for(let x=11;x<76;x+=4)fill('#bf8c39',x,174,2,9);
 c.restore();
}

export function fareGateFaces({box,panel},spec){
 const z=spec.gate.center[2]-.05,iron='#18252b',steel='#88989c';
 for(const x of [-305,-303.4,-301.8]){
  // The outer concrete pad sits one centimetre below the platform finish.
  box(.403,.067,1.458,x,.017,z,iron);
  // Lid shoulders and the raised deck bridge the original recessed plinth.
  box(.372,.024,1.424,x,.946,z,'#35454d');
  for(const side of [-1,1]){
   box(.014,.018,1.403,x+side*.184,.94,z,steel);
   const face=z+side*.729,yaw=side<0?Math.PI:0;
   const direction=x===-305?1:x===-301.8?-1:-side;
   box(.348,.555,.018,x,.421,face,iron);
   panel(arrow,.328,.19,x,.59,face+side*.011,yaw,direction!==side);
   panel(access,.328,.34,x,.325,face+side*.011,yaw);
   box(.333,.036,.017,x,.718,face,'#eab439');
   box(.336,.067,.015,x,.078,face,iron);
   box(.268,.019,.018,x,.108,face+side*.004,steel);
   // Fascia apertures are visible in both modes. High adds folded lips.
   box(.225,.026,.004,x,.77,z+side*.726,iron);
  }
  box(.316,.024,.224,x,.969,z-.472,iron);
  panel(ticket,.295,.191,x,.983,z-.472,Math.PI,false,'floor');
 }
 // The outer machine straddles the narrowing approach to the ramp.
 box(1.81,.712,2.36,-304.72,-.366,-151.012,'#908e87');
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
