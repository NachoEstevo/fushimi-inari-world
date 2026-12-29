// Door and side elevations interpreted from the dark timberwork visible
// behind the lattice. Keep the opaque sanctuary and original wall volumes.
export function okushaSanctuary({box,face},rear){
 const {front,back,minX,maxX}=rear;
 const cx=(minX+maxX)/2,cz=(front+back)/2,width=maxX-minX,depth=front-back;
 const chestnut=0x69391d,dark=0x382118,wood=0x986239,iron=0x29211b,brass=0xe1b758;
 const lacquer=0x962813,orange=0xe34b1c,slate=0x665f53;
 box(cx,2.12,front+.032,width*.8,2.846,.076,dark);
 // Boarded double doors, dark carved screens and hinged straps.
 for(const side of [-1,1]){
  const x=cx+side*.652;
  box(x,2.05,front+.078,1.264,2.47,.062,chestnut);
  for(let i=0;i<9;i++){
   const sx=x+(i-4)*.135;
   box(sx,1.52,front+.105,.124,1.19,.035,i%3?chestnut:wood);
  }
  box(x,2.701,front+.105,1.124,1.012,.025,iron);
  for(let i=0;i<13;i++)box(x+(i-6)*.084,2.695,front+.141,.036,1.015,.045,wood);
  for(const y of [.93,1.92,2.153,3.197])box(x,y,front+.139,1.26,.072,.1,wood);
  for(const dx of [-.59,.59])box(x+dx,2.06,front+.139,.084,2.391,.11,wood);
  for(const y of [1.162,1.774,3.273]){
   box(x+side*.426,y,front+.201,.413,.067,.023,iron);
   const tip=(u,h)=>[x+side*u,y+h,front+.209];
   face([tip(.17,0),tip(.239,.05),tip(.274,0),tip(.239,-.05)],iron);
   for(const d of [.23,.392,.56]){
    for(let k=0;k<6;k++){
     const rivet=i=>[x+side*d+.015*Math.cos(i*Math.PI/3),y+.015*Math.sin(i*Math.PI/3),front+.213];
     face([rivet(k),rivet(k+1),[x+side*d,y,front+.225]],brass);
    }
   }
  }
  const u=cx+side*.153;
  box(u,1.574,front+.187,.145,.225,.038,iron);
  box(u,1.62,front+.217,.048,.076,.048,brass);
  const point=(i,r)=>[u+r*Math.cos(i*Math.PI*.2),1.552+r*Math.sin(i*Math.PI*.2),front+.23];
  for(let i=0;i<10;i++)face([point(i,.054),point(i+1,.054),point(i+1,.072),point(i,.072)],brass);
  box(cx+side*1.49,2.098,front+.106,.133,2.787,.181,lacquer);
 }
 box(cx,.803,front+.115,width-.33,.13,.194,wood);
 box(cx,3.511,front+.09,width,.133,.204,lacquer);
 box(cx,3.417,front+.11,width-.26,.054,.197,brass);

 // A shallow slatted offering rail replaces the deep box visible through
 // the closed front fence in the photograph. Stay within the door reveal.
 box(cx,.832,front+.186,2.04,.404,.109,dark);
 for(let i=0;i<18;i++)box(cx+(i-8.5)*.108,.835,front+.233,.054,.342,.034,wood);
 for(const y of [.667,1.014])box(cx,y,front+.199,2.11,.051,.113,wood);
 for(const x of [cx-1,cx+1]){
  box(x,.832,front+.208,.091,.41,.11,iron);
  for(const y of [.705,.967])box(x,y,front+.264,.026,.026,.012,brass);
 }

 // A dark rail, stone plinth and uninterrupted vermilion battens return
 // around the unphotographed rear. Avoid introducing extra entry points.
 for(const side of [-1,1]){
  const u=side<0?minX:maxX;
  for(const y of [.66,1.17,2.935,3.89])box(u,y,cz-.091,.155,.105,depth-.182,y===1.17?iron:lacquer);
  box(u,2.299,front-.154,.18,3.377,.139,lacquer);
  for(let i=0;i<=18;i++){
   const z=back+.18+(depth-.36)*i/18;
   box(u,1.77,z,.097,2.22,.074,i%6?orange:lacquer);
   if(i%6===0)box(u,3.988,z,.217,.157,.27,lacquer);
  }
  for(const y of [.38,.574])box(u,y,cz,.082,.019,depth,slate);
  for(let i=0;i<7;i++)box(u,.258,back+.48+i*.964,.08,.225,.017,slate);
 }
 for(const y of [.665,1.17,2.935,3.89])box(cx,y,back,width,.11,.157,y===1.17?iron:lacquer);
 for(let i=0;i<12;i++)box(minX+.23+(width-.46)*i/11,2.285,back,.078,3.221,.11,orange);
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
