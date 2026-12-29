// The 2016 visitor describes the view across Kyoto from the seating room.
// https://kyoto1966.blog.fc2.com/blog-date-201601.html
// The uphill return, suspended number sign and pipe follow the 2019 photo.
// https://livingkyo.com/2145/
export function appendHyoteiRoom({P,quad,face,end,shelf,post,board,print,width,left,right,depth,porch,eave}){
 const rear=depth-.042;
 // Keep the shutters at either end. The slid-open middle frames the actual
 // valley in the scene, with no panorama, alpha sorting or extra render pass.
 board('cedar',left,right,.36,porch-.19,rear,.36);
 shelf('tatami',left+.08,right-.08,.379,porch-.06,rear-.08);
 face('tatami',left+.08,right-.08,.36,.379,porch-.06);
 for(const u of [left,right]){
  const inside=u===left?u+.025:u-.025;
  end('cedar',u,.36,eave,porch,depth);
  end('coping',inside,1.04,2.18,porch+.12,rear);
  for(const v of [porch+1.16,porch+3.4,porch+5.62])end('joinery',2*inside-u,.36,eave,v,v+.087);
 }
 shelf('recess',left,right,eave-.08,porch,rear);
 face('cedar',left,right,.36,1.05,rear);
 face('cedar',left,right,2.17,eave,rear);
 for(const y of [1.05,2.17]){
  face('joinery',left,right,y-.04,y+.04,rear-.135);
  for(const h of [y-.04,y+.04])shelf('cedar',left,right,h,rear-.135,depth);
 }
 const pane=(right-left)/7;
 for(const u of [left,right-pane])face('glazing',u,u+pane,1.05,2.17,rear-.025);
 for(let i=0;i<=7;i++){
  const u=left+pane*i;
  face('joinery',u-.041,u+.041,.36,eave,rear-.07);
  end('cedar',u,1.05,2.17,rear-.07,depth);
 }
 for(const v of [porch+1.16,porch+3.4,porch+5.62])face('cedar',left,right,eave-.21,eave-.08,v);
 face('cedar',left,right,2.25,eave,porch);
 face('grey',0,width,2.36,eave+.03,porch-.012);
 board('joinery',0,width,2.40,.12,porch+.04,.145);
 for(const u of [left,left+1.06,right-.97,right-.11])post(u,porch-.12,.36,2.27,.11,.18);
 for(const u of [.06,width-.19,right+.08])post(u,porch-.14,.012,2.27,.12,.13);
 // Sliding sashes in the uphill grey wall. Muted light at the top of each
 // pane and a darker lower rail pick up the forest across the footpath.
 const sash=(left-.56)/3;
 for(let i=0;i<3;i++){
  const x=.22+i*sash,v=porch-.05-(i%2)*.036;
  face('glazing',x,x+sash,.75,2.05,v);
  face('pine',x,x+sash,.75,1.05,v-.008);
  quad('sky',P(x,1.65,v-.006),P(x+sash,1.68,v-.006),P(x+sash,2.04,v-.006),P(x,2.04,v-.006));
  for(const y of [.75,1.65,2.04])face('bronze',x,x+sash,y-.025,y+.025,v-.019);
  post(x,v-.043,.738,2.07,.051,.08);
 }
 post(left-.36,porch-.089,.738,2.07,.05,.08);
 board('grey',.16,left-.24,.74,porch-.225,porch,.055);
 // Closed timber screen on the downhill side, below the long lintel.
 for(const y of [.17,.60,2.06])face('joinery',right,width,y,y+.095,porch-.06);
 face('recess',right+.23,width-.22,.694,2.06,porch-.012);
 const span=width-right-.46;
 for(let i=0;i<14;i++){
  const u=right+.23+i*span/14;
  face('weathered',u,u+.06,.694,2.06,porch-.072);
  end('cedar',u,.694,2.06,porch-.072,porch-.012);
 }
 // Reed mat borders and the single step onto the raised dining floor.
 for(let i=1;i<5;i++){
  const u=left+(right-left)*i/5;
  shelf('matEdge',u-.018,u+.018,.383,porch-.06,rear-.08);
 }
 for(let v=porch+.87;v<rear-.1;v+=.91)shelf('matEdge',left+.08,right-.08,.382,v,v+.013);
 board('weathered',left+2,left+3.52,.184,.042,porch-.178,.172);
 for(const [u,glaze] of [[left+1.50,'plaster'],[left+4.40,'sky']]){
  for(const v of [porch+1.08,porch+4.31]){
   board('weathered',u,u+1.26,.75,v,v+.66,.067);
   shelf('recess',u+.35,u+.86,.756,v+.21,v+.45);
   face('joinery',u+.35,u+.86,.75,.756,v+.21);
   const cup=(i,h,r)=>P(u+.62+r*Math.cos(i*Math.PI/3),h,v+.33+r*Math.sin(i*Math.PI/3));
   for(let i=0;i<6;i++)quad(glaze,cup(i,.756,.039),cup(i+1,.756,.039),cup(i+1,.875,.058),cup(i,.875,.058));
   for(const i of [0,2])quad('cedar',cup(0,.869,.054),cup(i+1,.869,.054),cup(i+2,.869,.054),cup(i+3,.869,.054));
   if(v>3)for(const x of [u+.15,u+1.04]){
    end('joinery',x,.379,.69,v+.08,v+.58);
    face('cedar',x,x+.082,.379,.69,v+.08);
    end('joinery',x+.082,.379,.69,v+.08,v+.58);
   }
  }
  for(const off of [.10,1.10])for(const v of [porch+1.14,porch+1.56])post(u+off,v,.379,.689,.06,.095);
  for(const x of [u-.34,u+1.60]){
   const pt=(n,inset)=>P(x+(n===0||n===3?-1:1)*(.277-inset),.384+inset,porch+1.41+(n<2?-1:1)*(.255-inset));
   quad('shop-print',pt(0,.036),pt(1,.036),pt(2,.036),pt(3,.036),'cushion');
   for(let i=0;i<4;i++)quad('shop-print',pt(i,0),pt((i+1)%4,0),pt((i+1)%4,.036),pt(i,.036),'cushion');
   shelf('matEdge',x-.257,x+.257,.387,porch+4.4,porch+4.88);
  }
 }
 quad('shop-print',P(left+2.01,.385,porch),P(left+3.48,.385,porch),P(left+3.48,.385,porch+.67),P(left+2.01,.385,porch+.67),'cushion');
 print('udon',left+.31,left+.61,1.35,2.26,porch-.14);
 print('amazake',right-.85,right-.635,1.5,2.26,porch-.14);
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
