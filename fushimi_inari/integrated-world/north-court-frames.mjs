import {boxedStock} from './keihan-merchant-display.mjs';

// Local +Z faces the court. The closed shutters and latticed upper screens
// follow r49/north-close and the reverse walk, pzqrZKD0eR8 at 10:24.
const cedar='#7b5235',dark='#493125',paper='#f0e2cb',slate='#5d6063';

export function tileRun(d,x,z,width,depth,eave,rise){
 const left=x-width/2,right=x+width/2,n=Math.max(4,Math.ceil(depth/.29));
 const point=(u,j,dy=0)=>[u,eave+rise*j/n+dy,z-depth*j/n];
 for(let j=0;j<n;j++){
  d.quad(point(left,j),point(right,j),point(right,j+1),point(left,j+1),slate,'tile',.84,1.14);
 }
 // At grazing angles the round caps separate from the darker pan tiles.
 if(depth>1){
  const count=Math.ceil(width/.284);
  for(let i=1;i<count;i++){
   const u=left+i*width/count;
   d.quad(point(u-.048,0),point(u,0,.041),point(u,n,.041),point(u-.048,n),'#808184');
   d.quad(point(u,0,.041),point(u+.048,0),point(u+.048,n),point(u,n,.041),'#595d62');
  }
 }
 d.quad(point(left,0,-.125),point(right,0,-.125),point(right,0),point(left,0),slate,'tile');
 d.quad(point(left,0,-.13),point(right,0,-.13),point(right,n,-.13),point(left,n,-.13),dark,'board',1,.6);
 for(const u of [left,right])d.quad(point(u,0,-.131),point(u,n,-.131),point(u,n),point(u,0),slate);
 d.block(x,eave-.132,z-.032,width+.012,.062,.083,dark,'board','rail');
}

export function closedReturn(d,w){
 d.panel(w/2,2.55,.008,w,5.14,'wall',paper);
 const count=5,gap=(w-.3)/count;
 for(let i=0;i<count;i++){
  const x=.15+(i+.5)*gap;
  d.block(x,1.24,.043,gap-.014,2.16,.106,'#c99359','board','post');
  for(let j=1;j<7;j++)d.block(x+gap*(j/7-.5),1.244,.104,.018,2.112,.013,'#966237','paper','post');
  const u=x+gap/2;
  d.block(u,1.29,.093,.076,2.46,.098,cedar,'board','post');
  if(i!==0&&i!==4){
   d.block(x,3.63,.052,gap,1.24,.164,'#544235','board');
   d.panel(x,3.695,.138,gap-.105,.918,'lattice','#d2c3ad');
   for(let j=-3;j<=3;j++)d.block(x+j*gap/7,3.625,.157,.036,1.13,.056,dark,'board','post');
  }
 }
 const cx=w/2;
 for(const [y,h]of [[.131,.17],[2.331,.18],[2.78,.109],[4.72,.15]])d.block(cx,y,.108,w+.14,h,.217,cedar,'board','rail');
 for(const x of [.086,w-.09]){
  d.block(x,2.555,.052,.135,5.01,.14,dark,'board','post');
  d.block(x,.184,.068,.182,.31,.17,'#928981','tile');
 }
 d.block(cx,3.063,.136,w*.623,.134,.297,cedar,'board','rail');
 tileRun(d,cx,.765,w+.31,.78,2.46,.317);
 tileRun(d,cx,.343,w*.66,.40,4.307,.14);
}

// The south side has a staffed window, long writing tables, a paper
// announcement and exposed rafter ends (iqK2tg-TxbY, 04:59). The
// contents of the notices are not readable in the published walk.
export function officeReturn(d,w,depth,eave){
 const cx=w/2,span=w-2.28;
 d.panel(cx,eave/2,.008,w,eave,'board',cedar);
 d.panel(cx,.50,.02,w,.91,'board','#ad7752');
 d.block(cx,.016,.035,w+.08,.266,.18,'#9c9587','tile','rail');
 d.panel(cx,2.87,.021,w,.68,'wall',paper);
 d.panel(cx,1.664,.022,span,1.584,'paper','#291e1a');
 for(let i=0;i<8;i++){
  const width=span/8,x=cx+width*(i-3.5);
  d.panel(x,1.675,.036,width-.036,1.474,'glass',i%3?'#d0b7a3':'#a38b77');
  d.block(x+width/2,1.685,.068,.053,1.501,.075,cedar,'board','post');
  if(i===0||i===2||i===5||i===6){
   const h=i===2 ? .31 : .23;
   d.panel(x-.078,1.28+h*.5,.045,.212,h,'paper',paper);
   d.panel(x-.078,1.21+h*.65,.05,.146,.029,'paper','#966146');
  }
 }
 for(const x of [0,1.14,cx,cx+span/2,w])d.block(x,eave*.5,.084,.143,eave,.16,cedar,'board','post');
 for(const h of [.149,2.465,eave-.174])d.block(cx,h,.09,w+.138,.135,.22,dark,'board','rail');
 d.block(cx,.955,.232,w+.053,.117,.538,'#8b5738','board');
 for(let i=0;i<4;i++){
  const size=span/4,x=cx+(i-1.5)*size;
  d.block(x,.772,.51,size-.024,.322,.412,'#ede9e3','paper');
  for(const side of [-1,1])d.block(x+side*(size/2-.206),.19,.562,.044,.856,.044,'#846f58','paper','post');
 }
 for(const [x,y]of [[2.35,1.11],[4.58,1.1],[7.07,1.14],[7.56,1.093],[8.9,1.124]]){
  d.block(x,1.035,.322,.344,.037,.243,'#543f32','board');
  d.panel(x,y,.353,.202,(y-1.057)*2,'paper',paper,.042);
 }
 d.panel(w-.57,1.661,.024,.923,1.285,'paper','#c65549');
 d.panel(w-.57,2.062,.027,.923,.41,'paper','#edd692');
 d.triangle([w-1,1.028,.032],[w-.144,1.028,.032],[w-.571,1.367,.032],'#eee5d9');
 for(let i=0;i<30;i++)d.block((i+.5)*w/30,eave-.144,.505,.085,.117,.99,dark,'board','post');
 for(const side of [-1,1]){
  const x=side>0?w+.033:-.033,step=depth/6;
  for(let i=0;i<6;i++){
   const l=-step*i,t=l-step;
   d.quad([x,1.15,l],[x,1.15,t],[x,2.94,t],[x,2.94,l],'#a3977a',i===3?'board':'lattice');
   d.quad([x,.17,l],[x,.17,t],[x,1.15,t],[x,1.15,l],cedar,'board');
   d.block(x,eave*.5,l,.145,eave,.126,cedar,'board','post');
  }
  for(const h of [1.2,2.96]){
   const edge=x+side*.066;
   d.quad([edge,h,0],[edge,h,-depth],[edge,h+.144,-depth],[edge,h+.144,0],dark,'board');
  }
 }
}

// Local washroom photograph (Goriluckey, north of the main hall). Frosted
// upper panes flank the vent. Leave the full mapped path clear at the mouth.
export function washroom(d,w,entry){
 const x=entry.center,l=x-entry.half,r=x+entry.half;
 const stone='#bdb5a7',ceramic='#655f68',trim='#8a8379';
 for(const [a,b]of [[0,l],[r,w]]){
  const u=(a+b)/2,span=b-a;
  d.block(u,.412,-.01,span,.87,.22,stone,'paper','post');
  d.block(u,1.863,-.034,span,2.014,.181,ceramic,'tile','post');
  for(let i=1;i<9;i++){
   d.block(a+i*span/9,1.877,.059,.006,1.96,.012,'#362c2a','paper','post');
  }
  for(let i=1;i<=15;i++)d.panel(u,.89+i*.122,.062,span,.008,'paper','#3c3534');
  d.block(u,.875,.052,span+.037,.052,.167,stone,'paper','rail');
  d.block(u,2.011,.111,.239,.274,.132,trim);
  d.panel(u,2.011,.181,.196,.229,'paper','#f8fcf8');
 }
 d.block(w/2,2.928,0,w+.133,.168,.309,stone,'paper','rail');
 d.block(x,2.633,-.468,r-l,.559,1.101,stone,'paper','rail');
 d.block(x,2.622,.102,.212,.284,.088,'#383332');
 d.panel(x,2.623,.149,.175,.242,'paper','#efede5');
 for(const sign of [-1,1]){
  const u=x+sign*.041;
  d.panel(u,2.622,.154,.039,.075,'paper','#2a2726');
  d.panel(u,2.688,.154,.031,.033,'paper','#2a2726');
  for(const side of [-1,1])d.panel(u+side*.013,2.569,.154,.014,.048,'paper','#2a2726');
 }
 for(const sign of [-1,1]){
  const u=x+sign*entry.half;
  d.quad([u,-.24,.091],[u,-.24,-1.607],[u,2.372,-1.607],[u,2.372,.091],stone,'wall',.45,.74);
  d.block(u+sign*.071,1.413,.017,.147,2.91,.183,stone,'paper','post');
 }
 d.panel(x,1.17,-1.553,r-l+.1,2.77,'tile','#b0a89b');
 d.quad([l,2.35,0],[r,2.35,0],[r,2.35,-1.596],[l,2.35,-1.596],trim);
 d.quad([l,-.003,.067],[r,-.003,.067],[r,.164,-1.59],[l,.164,-1.59],trim,'tile');
 d.block(x,.198,-1.526,r-l,.107,.043,'#706961','paper','rail');
 // Frosted clerestory above the tiled lower block.
 d.panel(w/2,3.349,-.012,w,.746,'paper',stone);
 d.triangle([0,3.7,-.012],[w,3.7,-.012],[w/2,5.187,-.012],'#ccd0c4');
 for(const [a,b]of [[.17,x-.54],[x+.54,w-.17]]){
  const y=u=>3.702+Math.min(u,w-u)*2.89/w;
  d.quad([a,3.027,.027],[b,3.027,.027],[b,y(b),.027],[a,y(a),.027],'#bfcbc7','paper',1,.66);
  for(const u of [a,b])d.block(u,(y(u)+3)/2,.064,.046,y(u)-3,.08,stone,'paper','post');
 }
 d.block(x,3.87,.018,1.115,1.81,.129,'#342e30','shutter','post');
 for(let i=0;i<22;i++)d.block(x,3.04+i*.08,.108,1.16,.029,.085,'#635e5d','paper','rail');
}

const parcels=['#934037','#e3b770','#f0d9b5','#52434a','#cb6352'];

// Goods stay inside the original bays. The narrow blue end display in
// north-close is visible, but neither its lettering nor prices are legible.
export function stockEndBay(d,w){
 const width=w/3-.21;
 for(const [i,y]of [.686,1.286,1.886].entries()){
  boxedStock(d,w-width/2-.115,y,.145,width,7+i,parcels,i===1?'floral':'foxPack');
 }
 const x=w-width-.105;
 d.block(x,.946,.137,.52,1.76,.244,'#293952','board');
 d.panel(x,1.604,.264,.432,.267,'paper','#e9dfd7');
 for(const y of [.24,.56,.86,1.16])d.panel(x,y,.267,.43,.215,'shelf');
}

// Photo of the canopy immediately to the west of the washroom. The
// individual patterns and the number of closed rear bays are inferred.
export function courtStall(d,w){
 d.panel(w/2,1.474,-.61,w,3.12,'slats','#644c39');
 for(const x of [0,w])d.quad([x,0,0],[x,0,-.633],[x,3,-.633],[x,3,0],dark,'board');
 d.block(w/2,2.804,-.13,w,.415,.312,cedar,'board','rail');
 d.block(w/2,2.368,-.217,w,.101,.833,dark,'board','rail');
 const step=w/5;
 for(let i=0;i<5;i++){
  const x=step*(i+.5);
  d.block(x-step/2,1.376,-.079,.112,2.757,.19,dark,'board','post');
  if(i<2){
   d.block(x,1.22,-.096,step-.115,2.44,.094,'#955d39','wall','post');
   continue;
  }
  d.block(x,.358,-.241,step-.064,.751,.463,i===2?dark:cedar,'board');
  d.block(x,1.55,-.519,step-.124,1.663,.17,'#b1a68f','shelf');
  for(const [j,y]of [.789,1.06].entries()){
   boxedStock(d,x,y,-.182,step-.213,7+j,parcels,j===0?'foxPack':'floral');
  }
  d.block(x,2.191,-.19,step,.049,.069,dark,'board','rail');
  for(let j=0;j<8;j++){
   const u=x+step*(j/8-.44),h=.331+.147*Math.sin(j*2+i);
   d.block(u,2.173-h/2,-.169,.141,h,.074,parcels[(i+j)%5],j%3?'floral':'paper');
   d.panel(u,2.14,-.128,.088,.049,'paper',paper);
  }
  d.block(x,1.295,-.276,step-.12,.048,.421,cedar,'board','rail');
  for(let j=0;j<4;j++){
   const pos=x+(j-1.5)*.342;
   d.block(pos,1.448,-.166,.197,.264,.06,j%2?'#a23c25':'#ddd1b1','floral');
   d.panel(pos,1.444,-.131,.048,.183,'paper','#f4edd3');
  }
 }
 d.block(w-.056,1.398,-.071,.111,2.824,.177,cedar,'board','post');
 for(let i=0;i<3;i++){
  const left=w/3*i,right=left+w/3,tint=i===2?'#d2b095':'#ddd0b5';
  d.quad([left,2.431,.774],[right,2.431,.774],[right,2.748,-.07],[left,2.748,-.07],tint,'linen');
  d.block((left+right)/2,2.383,.769,w/3,.106,.034,tint,'linen','rail');
  d.quad([right,2.363,.76],[right,2.343,-.031],[right,2.739,-.031],[right,2.411,.76],tint,'linen');
 }
}

// The mapped path ends under a bell-shaped gable in the contractor's
// photograph (Mokuei public017). Keep its opening and grade unobstructed.
export function officePortal(d,width){
 // The tiled roof behind the portal rises above the karahafu. Keep its
 // front apron over the entrance projection and out of the mapped passage.
 for(const [center,half,z]of [[.18,3.84,0],[7.04,3.63,-3.04]]){
  const l=center-half,r=center+half;
  const p=(x,t)=>[x,3.24+3.13*t,z+1.22-t*.89];
  for(let i=0;i<5;i++)d.quad(p(l,i/5),p(r,i/5),p(r,(i+1)/5),p(l,(i+1)/5),'#605e5e','tile');
  for(let i=1;i<24;i++){
   const x=l+2*half*i/24;
   d.quad(p(x-.05,0),[x,3.325,z+1.22],[x,6.455,z+.33],p(x-.05,1),'#787771');
  }
  d.block(center,3.18,z+1.15,2*half,.124,.145,dark,'board');
  d.block(center,3.065,z+.61,2*half,.128,1.15,cedar,'board');
  d.block(center,6.35,z+.14,2*half+.11,.159,.509,slate,'tile');
  for(const x of [l,r])d.triangle(p(x,0),p(x,1),[x,3.24,z+.33],dark);
 }

 const post=width/2+.24,span=post+.92;
 for(const sign of [-1,1]){
  const x=sign*post;
  d.block(x,1.524,.495,.249,3.06,1.197,cedar,'board','post');
  d.block(x,.122,.5,.309,.252,1.254,'#9f988b','tile');
  d.block(x,.291,1.102,.252,.08,.069,'#4b3828');
  for(const [i,y]of [2.539,2.682,2.811].entries())d.block(x,y,1.132,.32+.185*i,.123,.205+.267*i,dark,'board');
  d.block(x,2.976,.681,.161,.168,1.865,cedar,'board');
  for(const dy of [.279,1.14,2.419])d.block(x+sign*1.22,dy,.075,2.45,.126,.28,dark,'board','rail');
  for(const dx of [1.18,2.424])d.block(x+sign*dx,1.32,.057,.111,2.641,.251,cedar,'board','post');
  d.block(x+sign*1.22,-.183,.079,2.45,.836,.264,'#837f70','tile','post');
  d.block(x+sign*.676,1.348,.077,1.025,2.032,.104,'#c4b597','lattice','post');
  for(const z of [-1.09,-2.21]){
   const u=sign*(post-.07);
   d.quad([u,-.28,z+1.12],[u,-.28,z],[u,2.456,z],[u,2.456,z+1.12],cedar,'wall',.41,.73);
   d.block(x,1.103,z,.198,2.735,.152,dark,'board','post');
  }
 }
 d.block(0,2.448,.461,post*2,.235,1.19,dark,'board','rail');
 d.quad([-post,2.34,0],[post,2.34,0],[post,2.34,-2.276],[-post,2.34,-2.276],cedar,'board');
 d.block(0,2.404,-.104,post*2,.229,.224,dark,'board','rail');
 // The path ends at the existing lintel. Its rounded walking cap reaches
 // another metre inside. Carry the sill under that cap, leaving both sides
 // of the recessed screen open beyond the supported walk boundary.
 const edge=post+1.54;
 d.quad([-edge,-.009,-.015],[edge,-.009,-.015],[edge,-.009,-5.1],[-edge,-.009,-5.1],'#a78f75','tile',.92,.35);
 d.quad([-edge,2.478,-2.21],[edge,2.478,-2.21],[edge,2.478,-5.1],[-edge,2.478,-5.1],dark,'board');
 // The private space is unmodelled. Stop the view behind both side
 // passages so the hill and the inner faces of the outer walls stay hidden.
 d.quad([-edge,-.07,-5.1],[edge,-.07,-5.1],[edge,2.5,-5.1],[-edge,2.5,-5.1],'#665546','wall');
 for(const y of [.31,2.12])d.block(0,y,-5.07,edge*2,.086,.082,dark,'board','rail');
 for(const sign of [-1,1])d.block(sign*(post+.51),1.226,-5.04,.122,2.48,.15,cedar,'board','post');
 d.block(0,1.231,-4.385,post*2+.21,2.52,.16,dark,'board');
 for(const sign of [-1,1]){
  const x=sign*post/2;
  d.panel(x,1.397,-4.292,post-.135,1.845,'screen','#b79569');
  for(let i=-2;i<3;i++)d.block(x+post*i/5,1.397,-4.26,.033,1.872,.055,cedar,'board','post');
 }
 for(const y of [.102,.443,1.187,2.351])d.block(0,y,-4.271,2*post+.08,.097,.124,cedar,'board','rail');
 d.quad([-.72,.003,-2.26],[.72,.003,-2.26],[.72,.003,-4.25],[-.72,.003,-4.25],'#913d32','linen');
 for(const sign of [-1,1]){
  const x=edge*sign;
  d.quad([x,-.034,-2.21],[x,-.034,-5.1],[x,2.491,-5.1],[x,2.491,-2.21],dark,'board');
 }
 d.block(0,2.826,.732,post*2,.538,.531,cedar,'wall','rail');
 d.block(0,2.904,1.283,post*2+.985,.156,.67,cedar,'board','rail');
 const point=(i,h,z)=>[i*span/10,3.283+.534*Math.cos(i*.339)*Math.exp(-i*i/74)+h,z];
 for(let i=-10;i<10;i++){
  d.quad(point(i,0,1.731),point(i+1,0,1.731),point(i+1,.988,-1.42),point(i,.988,-1.42),slate,'tile');
  d.quad(point(i,.011,1.731),point(i+1,.011,1.731),point(i+1,-.174,1.731),point(i,-.174,1.731),dark,'board');
  d.quad(point(i,-.046,1.733),point(i+1,-.046,1.733),point(i+1,-.076,1.733),point(i,-.076,1.733),'#d3b682');
  d.quad(point(i,-.171,1.731),point(i+1,-.171,1.731),point(i+1,.2,-.363),point(i,.2,-.363),cedar,'board',1,.49);
  if(Math.abs(i+.5)<6)d.quad([i*span/10,2.807,1.385],[(i+1)*span/10,2.807,1.385],point(i+1,-.063,1.385),point(i,-.063,1.385),dark,'wall');
 }
 d.block(0,3.451,1.479,.734,.213,.199,'#805427','board');
 d.panel(0,3.447,1.581,.513,.135,'paper','#bc975d');
 for(const u of [-.18,0,.18]){
  d.quad([u-.055,3.447,1.586],[u,3.392,1.586],[u+.055,3.447,1.586],[u,3.502,1.586],dark);
 }
 for(let i=-4;i<5;i++){
  const x=i*.28,y=2.736+.075*Math.abs(i);
  d.block(x,y,1.098,.286,.051,.062,'#a98b55','reed','rail');
  if(i%2===0)d.panel(x,y-.123,1.164,.052,.245,'paper','#ece5cc',.028);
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
