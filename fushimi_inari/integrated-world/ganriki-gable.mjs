// Ganriki-tei, way/301554311. The street photo in trail-shop-frontages
// shows a gutter, deep eave and dark timber framing. The winding approach
// sees the return first. Its closed boarding and plinth are inferred. Keep
// the timbers, downpipe and masonry inside the surveyed footprint.
export function appendGanrikiGable({P,quad,end,face,post,base,eave,rise,depth}){
 const peak=depth/2;
 const roof=v=>eave+rise*(1-Math.abs(v-peak)/peak);
 // Recess the wall behind the edge of the existing pitched roof.
 for(const [a,b] of [[0,peak],[peak,depth]]){
  quad('cedar',P(.103,0,a),P(.103,0,b),P(.103,roof(b),b),P(.103,roof(a),a));
  quad('joinery',P(.011,roof(a),a),P(.011,roof(b),b),P(.011,roof(b)-.15,b),P(.011,roof(a)-.15,a));
  quad('recess',P(.011,roof(a)-.15,a),P(.011,roof(b)-.15,b),P(.108,roof(b)-.15,b),P(.108,roof(a)-.15,a));
  quad('weathered',P(.004,roof(a)+.008,a),P(.004,roof(b)+.008,b),P(.004,roof(b)-.039,b),P(.004,roof(a)-.039,a));
 }
 // Two staggered stone courses with a continuous backing behind the joints.
 end('stone',.046,base,.016,0,depth);
 quad('coping',P(.012,.015,0),P(.117,.015,0),P(.117,.015,depth),P(.012,.015,depth));
 for(const v of [0,depth])face('stone',.046,.11,base,.012,v);
 for(let row=0;row<2;row++){
  const top=.012-row*.315;
  for(let i=0;i<=7;i++){
   const left=(i-row*.5)*depth/7,right=left+depth/7;
   if(left>=depth)continue;
   end((i+row)%3?'granite':'coping',.034,top-.307,top,Math.max(0,left)+.005,Math.min(right,depth)-.005);
  }
 }
 for(const y of [.014,.756,eave-.23]){
  end('joinery',.029,y,y+.115,0,depth);
  quad('recess',P(.029,y,0),P(.029,y,depth),P(.105,y,depth),P(.105,y,0));
 }
 // Squared posts and narrow battens in the five closed bays. No new
 // public opening on a wall that the photograph does not document.
 for(let i=0;i<=5;i++){
  const at=(depth-.127)*i/5;
  const top=Math.min(roof(at),roof(at+.125))-.125;
  end('joinery',.019,.012,top,at,at+.125);
  for(const edge of [at,at+.125])face('cedar',.019,.106,.012,top,edge);
  if(i===5)continue;
  for(let j=1;j<=3;j++){
   const start=at+.062+(depth-.127)*j/20;
   end(j===3?'weathered':'joinery',.08,.10,eave-.20,start,start+.043);
  }
 }
 // Slatted vent and a narrow shadow just under the bargeboards.
 end('recess',.095,eave-.07,eave+rise*.56,peak-.57,peak+.57);
 for(let j=0;j<5;j++){
  const y=eave-.065+j*(.065+rise*.56)/5;
  quad('weathered',P(.046,y,peak-.57),P(.046,y,peak+.57),P(.089,y+.058,peak+.57),P(.089,y+.058,peak-.57));
 }
 // The gutter turns down at the visible corner beside the counter.
 post(.137,.042,.012,eave-.14,.065,.067);
 for(const y of [.28,1.88])face('bronze',.122,.213,y,y+.036,.037);
 face('joinery',.102,.14,0,eave-.10,0);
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
