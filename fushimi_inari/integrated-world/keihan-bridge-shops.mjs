import {shopRecess} from './keihan-merchant-street.mjs';
import {ribbon,serviceRun} from './keihan-merchant-crossing.mjs';
import {boxedStock,lacquerTray} from './keihan-merchant-display.mjs';
import {streetBeam} from './keihan-rail-parts.mjs';

const ink='#312b29',steel='#56666c',ivory='#f5ecdb',wood='#aa6c44',red='#b82f38';

// Both street windows and signs are placed in the existing wall reveals.
// The drip filters sit on the counter, with the flared paper above the pot.
function filter(d,x,z,tint){
 const ring=(i,y,r)=>[x+Math.sin(i*Math.PI/3)*r,1.041+y,z+Math.cos(i*Math.PI/3)*r];
 for(const [a,b,r,s,c]of [[0,.094,.057,.045,tint],[.094,.115,.062,.062,ink],[.115,.20,.021,.071,'#ede3c9']]){
  for(let i=0;i<6;i++)d.quad(ring(i,a,r),ring(i+1,a,r),ring(i+1,b,s),ring(i,b,s),c,'paper',.57,1);
 }
 for(const i of [0,3])d.quad(ring(i,.20,.07),ring(i+1,.20,.07),ring(i+2,.20,.07),ring(i+3,.20,.07),'#613522');
}

// Each fabric stripe follows the inclined return and its vertical valance.
function canopy(d,left,right,count,color,depth=.70){
 const step=(right-left)/count;
 for(let i=0;i<count;i++){
  const l=left+i*step,r=l+step,tint=i%2?ivory:color;
  d.quad([l,2.676,depth],[r,2.676,depth],[r,3.08,.05],[l,3.08,.05],tint,'linen',.88,1);
  d.panel((l+r)/2,2.566,depth,step,.22,'linen',tint);
 }
 d.quad([left,3.06,.05],[right,3.06,.05],[right,2.653,depth],[left,2.653,depth],color,'linen',.36,.60);
 d.block((left+right)/2,2.51,depth-.048,right-left,.088,.086,color,'board','rail');
 for(const side of [left,right]){
  const p=[side,3.08,.05],q=[side,2.455,depth],t=[side,2.676,depth],a=[side,2.455,.05];
  if(side===left)d.quad(a,q,t,p,color,'linen');else d.quad(q,a,p,t,color,'linen');
 }
}

export function pico(d,w,h,side){
 if(side){
  // West face of the corner, looking in from the rail crossing.
  const x=w/2-1;
  d.block(x,1.05,.099,2.02,2.82,.108,ivory,'wall');
  d.panel(x,-.168,.157,2.039,.399,'tile','#b8ac9b');
  d.block(x+.32,1.49,.162,.83,1.48,.075,'#d8cebd','paper','post');
  d.panel(x+.32,1.49,.201,.73,1.38,'window');
  d.panel(x+.25,1.48,.211,.52,.74,'picoMenu');
  d.panel(x-.56,1.02,.163,.55,2.02,'glass');
  d.block(x-.57,1.05,.174,.044,.267,.049,steel);
  d.block(x+.55,4.39,.112,.92,2.88,.11,'#597184','paper','post');
  for(let i=0;i<6;i++)d.panel(x+.55,3.3+i*.475,.171,.92,.021,'paper',steel);
  for(const y of [1.57,4.86])ribbon(d,-1.61,y,1.40,.60,3);
  d.block(-1.61,3.17,.11,1.43,2.39,.078,ivory,'picoPoster');
  d.panel(-1.61,.775,.157,1.46,.84,'picoMint',ivory,.06);
  // The downspout jogs over the awning. The stickered silver post reaches
  // the outer valance instead of the higher wall attachment.
  const pipe=(a,b,r=.048,t='#393939')=>streetBeam(d.quad,d.triangle,a,b,r,t,6);
  const bend=[.647,3.187,.137],corner=[2.782,3.617,.239];
  pipe([.647,-.349,.137],bend);
  pipe(bend,corner);
  pipe(corner,[2.782,h,.239]);
  for(const y of [-.065,1.454,2.786])pipe([.647,y,.137],[.647,y+.074,.137],.064,steel);
  d.panel(.647,1.339,.181,.047,.139,'wrappers','#c5bba5');
  const u=1.714;
  pipe([u,-.35,.641],[u,2.513,.641],.069,'#bdbdb4');
  pipe([u,-.364,.641],[u,-.106,.641],.102,'#807f74');
  for(const [j,id] of ['window','wrappers','floral','picoMint','linen','berries','picoMenu','board','slats','picoBar','foxPack'].entries()){
   const y=.087+j*.217;
   d.panel(u+(j%3-1)*.009,y,.702,.087,j%3?.125:.18,id,j%2?'#adb4c1':'#eee4dc');
   const a=[u-.061,y-.061,.601],b=[u-.061,y-.061,.678];
   d.quad(a,b,[b[0],y+.079,b[2]],[a[0],y+.079,a[2]],ivory,id);
  }
  canopy(d,.52,w/2,13,'#d0ae83');
  return;
 }
 shopRecess(d,w,ivory,'bottles','#ece3d6');
 d.block(-w/2+.236,4.4,.123,.50,2.96,.126,'#597184','paper','post');
 ribbon(d,.37,4.42,1.53,1.39,2);
 d.block(-.82,.648,-.116,1.39,1.07,.25,ivory,'wall');
 d.block(.774,.563,-.20,1.47,.833,.347,'#64a696','shutter');
 d.block(.77,1.003,-.169,1.61,.076,.535,wood,'board');
 for(const x of [-1.395,-.17,1.494])d.block(x,1.702,.065,.078,1.392,.127,wood,'board','post');
 d.panel(-.808,1.643,-.17,1.128,.952,'glass','#b7a586');
 d.block(-.809,1.172,-.062,1.205,.06,.319,wood,'board');
 for(const x of [-1.22,-.94,-.66,-.38])d.block(x,1.277,-.011,.171,.144,.18,'#ccb693',x<-.9?'teaWrap':'foxPack');
 d.block(.72,2.134,-.041,1.442,.405,.149,ivory,'picoBar');
 for(const x of [.234,.427,.615])filter(d,x,-.119,x>.50?'#c37462':'#a9b3ab');
 d.block(1.112,1.073,-.16,.50,.064,.254,wood,'board');
 for(let j=0;j<4;j++)d.block(.935+j*.116,1.167,-.14,.103,.11,.117,j%2?wood:'#c48856','floral');
 d.panel(1.158,1.154,.02,.285,.186,'picoMint',ivory,.036);
 d.panel(-1.35,1.702,.137,.254,.376,'picoMenu');
 d.block(.68,1.888,-.411,1.377,.026,.096,'#ffdda5','paper','rail');
 d.block(1.412,.575,.123,.417,1.09,.063,ink,'board');
 d.panel(1.412,.642,.164,.38,.519,'picoMenu');
 d.panel(1.412,.978,.164,.38,.128,'picoBar');
 canopy(d,-w/2,w/2,19,'#d0ae83');
 // Chamfer over the corner between the two measured, nearly square faces.
 const e=-w/2;
 d.triangle([e-.7,2.676,.015],[e,2.676,.7],[e,3.08,.015],'#ddc09d');
 d.quad([e-.7,2.456,.015],[e,2.456,.7],[e,2.676,.7],[e-.7,2.676,.015],'#d7b889','linen');
 d.triangle([e,3.06,.015],[e,2.666,.7],[e-.7,2.666,.015],'#97704e');
}

export function honke(d,w,h,side){
 if(side){
  // The lettering runs down the plaster face. Sparse openings and the
  // raised rear enclosure make the silhouette legible from the bridge.
  d.panel(-2.174,5.858,.069,2.30,5.82,'honkeWall');
  ribbon(d,-4.27,8.144,1.19,1.14,2,true);
  ribbon(d,3.72,4.66,1.294,.99,2);
  d.block(0,1.12,.099,w,2.36,.099,'#604f42','slats','rail');
  d.block(0,2.393,.181,w,.17,.348,steel,'board','rail');
  d.block(0,-.155,.113,w,.42,.104,'#888578','tile','rail');
  d.block(4.72,h*.5,.125,.116,h,.125,'#9e9990','paper','post');
  const line=(a,b,r=.018)=>streetBeam(d.quad,d.triangle,a,b,r,steel);
  line([-4.712,2.468,.147],[-4.712,4.103,.147]);
  line([-4.712,4.098,.143],[-4.712,4.098,.297],.029);
  line([-4.712,4.098,.297],[-4.712,4.281,.297],.036);
  d.block(-4.712,2.998,.118,.395,.555,.174,'#a9a79f','board');
  d.panel(-4.712,3.069,.212,.296,.187,'glass');
  d.panel(-4.712,2.814,.212,.177,.051,'paper',ivory);
  for(const y of [1.651,3.647,5.638,7.627])d.block(4.72,y,.167,.175,.055,.077,steel,'paper','rail');
  line([4.72,h-.234,.128],[4.72,h-.148,.314],.053);
  const y=h+1.27;
  d.block(1.09,y,-1.114,2.62,2.45,2.1,'#d9d0c1');
  d.quad([2.4,y-1.225,-2.165],[-.22,y-1.225,-2.165],[-.22,y+1.225,-2.165],[2.4,y+1.225,-2.165],'#d5cfc0');
  d.quad([-.24,y+1.23,-.04],[2.42,y+1.23,-.04],[2.42,y+1.23,-2.19],[-.24,y+1.23,-2.19],steel);
  for(let i=0;i<8;i++)d.block(2.63+i*.339,h+.37,.048,.033,.641,.045,steel,'paper','post');
  d.block(3.82,h+.69,.05,2.46,.048,.044,steel,'paper','rail');
  return;
 }
 shopRecess(d,w,'#99897a','shelf');
 // A half-open shutter combines the 2026 orange awning with the open
 // packet shelves visible in the 2020 visitor photograph.
 d.block(1.04,1.256,.026,1.37,2.285,.102,'#9b9b98','shutter');
 d.block(-.624,.408,-.39,1.808,.55,.59,'#542d28','board');
 for(let i=0;i<3;i++){
  const y=.708+i*.355;
  boxedStock(d,-.641,y,-.224,1.674,7,[ivory,'#f1c689','#fff3de'],i%2?'wrappers':'foxPack');
  d.block(-.641,y-.045,-.084,1.776,.039,.053,red,'paper','rail');
 }
 for(const x of [-1.533,.24])d.block(x,1.143,-.166,.063,1.125,.188,ink,'paper','post');
 d.block(-.811,2.17,-.442,1.264,.341,.06,ivory,'senbei');
 d.block(-.66,2.297,-.133,1.643,.043,.094,ivory,'paper','rail');
 d.block(0,2.669,.493,w-.06,.428,.91,'#dc5424','linen');
 d.block(0,2.913,.463,w,.097,.91,'#ba432a','board');
 d.blade(-w/2+.16,4.578,'miso',2.99,.78);
 d.blade(w/2-.31,4.46,'yuko',2.51,.645);
 ribbon(d,-.16,7.51,2.36,1.46,3,true);
 d.block(0,6.56,.135,w,.232,.185,'#b1ac9c','paper','rail');
 d.block(.7,4.5,.121,.082,2.911,.091,'#817d70','paper','post');
}

export function omiya(d,w){
 shopRecess(d,w,'#663e2a','kitchen');
 // Noren door between two red-skirted dish cases, behind the survey line.
 for(const side of [-1,1]){
  const x=side*1.91;
  d.block(x,.502,-.31,1.714,.741,.611,red,'linen');
  for(const y of [.176,.828])d.block(x,y,-.031,1.788,.063,.111,'#583433','board');
  for(let j=-3;j<=3;j++)d.panel(x+j*.221,.502,.001,.018,.592,'linen','#933942');
  lacquerTray(d,x,.876,-.17,1.52,5,'#faf0d9',side>0?'#a98244':'#77442c');
  for(const j of [-1,1])d.block(x+j*.782,1.356,-.164,.042,.914,.079,ink,'paper','post');
  d.block(x,1.866,-.192,1.705,.125,.457,wood,'board');
  d.panel(x,1.448,-.527,1.502,.701,side<0?'kitchen':'blinds','#9f9479');
  d.block(x,1.25,-.442,1.522,.031,.25,wood,'board','rail');
  for(let j=-2;j<=2;j++)d.block(x+j*.282,1.362,-.371,.247,.185,.133,ivory,j%2?'wrappers':'foxPack');
 }
 d.block(-1.879,2.094,-.192,1.93,.377,.22,wood,'board');
 d.panel(-1.879,2.094,-.079,1.438,.342,'omiyaDoor','#c2986b');
 d.panel(.0,1.252,-.45,1.936,2.144,'lattice','#978668');
 for(let i=0;i<3;i++){
  const x=(i-1)*.622;
  d.quad([x-.301,1.757,.114],[x+.301,1.764,.137],[x+.301,2.355,.091],[x-.301,2.355,.091],ivory,'omiyaDoor',1,.82,ivory,i/3,(i+1)/3);
 }
 d.block(0,2.599,.308,w,.291,.719,'#704734','board');
 d.block(0,2.762,.397,w+.08,.088,.842,ink,'board');
 d.block(0,3.236,.306,w-.162,.819,.49,'#636060','shutter');
 for(let i=-3;i<=3;i++)d.block(i*.89,3.316,.553,.047,.953,.044,ink,'paper','post');
 d.panel(-.262,3.263,.58,2.167,.67,'omiya');
 ribbon(d,0,4.605,w-1.012,1.718,5);
 d.block(0,5.715,.337,w,.191,.692,ink,'board');
 serviceRun(d,w*.5-.183,5.587);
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
