import {boxedStock} from './keihan-merchant-display.mjs';
import {ribbon,serviceRun} from './keihan-merchant-crossing.mjs';
import {hommachiStock,turnedDish,gardenPot,matchaModel} from './hommachi-stock.mjs';

const oak='#9f643d',ash='#75604a',dark='#36251f',metal='#a59d8c',cream='#f7e5c1';

// Each illustration uses the same street origin as its registered wall.
// A true recess lets the counters separate from the back as the eye moves.
function recess(d,w,brow,trim,back,inside){
 const floor=.083,h=brow-floor;
 d.block(0,-.37,-.79,w,.9,1.8,'#a19a8c','paving');
 d.block(0,brow+.034,-.76,w,.103,1.927,trim,'board');
 d.panel(0,floor+h*.5,-1.644,w,h,back,inside);
 d.quad([-w/2,floor,.11],[w/2,floor,.11],[w/2,floor,-1.636],[-w/2,floor,-1.636],'#b7aea3','tile',1,.3);
 for(const s of [-1,1]){
  const x=s*(w/2-.076);
  d.block(x,brow/2,-.77,.152,brow,1.907,trim,'wall','post');
  d.block(x,brow/2,.184,.166,brow,.078,trim,'board','post');
 }
 d.block(0,brow-.027,.093,w,.08,.294,dark,'board','rail');
}

function shed(d,w,y,edge,z,depth,tint,id='kyotoTile'){
 const x=w/2;
 for(const s of [-1,1]){
  const a=s*x;
  d.triangle([a,y,z],[a,y,z-depth],[a,edge,z-depth],tint);
 }
 const n=Math.ceil(w/2.73);
 for(let i=0;i<n;i++){
  const a=w*i/n-x,b=w*(i+1)/n-x;
  d.quad([a,y,z],[b,y,z],[b,edge,z-depth],[a,edge,z-depth],tint,id,.78,1.06);
 }
 d.block(0,y-.051,z,w,.087,.13,'#635c54','board','rail');
}

function futaba(d,w,h,{footprint,pane}){
 recess(d,w,2.523,dark,'lattice','#bb8151');
 // The two short dormers stand behind two distinct rows of ceramic tiles.
 d.panel(0,3.071,-.056,w,1.152,'board',ash);
 shed(d,w+.092,2.863,3.187,.592,.957,'#ded0bf');
 shed(d,w,3.423,h,.18,3.532,'#e0d6cf');
 for(const x of [-1.006,.525]){
  d.block(x,4.35,-1.684,.737,.558,.626,'#65574e','slats');
  shedDormer(d,x);
 }
 // Taupe fabric, rolled lip, separate metal gutter and weathered plank.
 shed(d,w+.093,2.309,2.672,.792,.795,'#84584c','linen');
 for(let i=0;i<22;i++){
  const x=(i-10.5)*(w-.055)/22;
  d.block(x,2.834,.639,.157,.066,.164,'#837c78');
  d.panel(x,2.842,.727,.106,.037,'paper','#575351');
 }
 d.block(0,2.251,.79,w+.119,.103,.063,'#543c33','linen','rail');
 d.block(0,3.296,.624,2.074,.597,.129,oak,'board');
 d.panel(0,3.306,.693,2.031,.555,'futaba');
 for(const x of [-.782,.732])d.block(x,3.583,.341,.034,.144,.595,'#4c4442');
 d.noren(.033,2.431,.171,w-.271,.342,9,'#ac7954','board');
 // Sliding wood and glass behind the trays. Vertical red-rice notice,
 // a framed senbei receipt and the openings are at different depths.
 d.block(-.457,1.183,-1.435,.89,2.234,.093,'#443028','board','post');
 for(const x of [-1.598,.135,1.128,2.227])d.block(x,1.286,-1.172,.086,2.404,.157,dark,'board','post');
 d.panel(-.143,1.748,-1.056,.277,.736,'linen','#dfbd83');
 d.panel(-.143,1.82,-1.042,.154,.162,'floral','#cc774e');
 d.panel(-.143,1.611,-1.042,.123,.042,'paper','#ae4325');
 d.panel(-1.963,1.794,-1.309,.647,.656,'senbeiPoster','#f3e8ce');
 d.panel(1.673,1.762,-1.077,.913,.371,'cake','#dfdbc5');
 d.panel(1.841,1.232,-1.131,1.121,.577,'shelf','#e3d3bf');
 const right=1.058;
 d.block(right,.387,-.247,2.843,.609,.708,'#a14823','paper');
 for(let i=-2;i<=2;i++)d.panel(right+.568*i,.387,.111,.568,.607,'terracotta');
 for(const s of [-1,1]){
  const x=right+s*1.422;
  d.quad([x,.09,-.588],[x,.09,.114],[x,.689,.114],[x,.689,-.588],'#d6aaa1','terracotta');
 }
 d.block(-1.768,.338,-.284,1.336,.513,.588,'#6e4533','board');
 d.block(-1.061,.454,-.302,.381,.746,.661,ash,'board');
 for(const [x,w,b]of [[right,2.845,.688],[-1.778,1.284,.605]]){
  // A glass case reads through bevelled sill reflections and back panes.
  // Keep the daifuku and their paper tickets visible through the opening.
  pane(x,b+.022,.089,w-.031,.595,.63);
  footprint(x,-.283,w,.617);
  d.panel(x,b+.333,-.564,w-.027,.657,'screen','#b6997d');
  d.block(x,b+.31,-.28,w-.004,.028,.61,'#e3d9b6','paper','rail');
  for(const dy of [0,.637])d.block(x,b+dy,-.258,w+.026,.044,.734,metal,'paper','rail');
  d.panel(x,b+.656,.113,w-.05,.012,'opal');
  for(const a of [-1,0,1])d.block(x+a*(w/2-.014),b+.329,.084,.026,.653,.027,metal,'paper','post');
  for(let i=0;i<2;i++)hommachiStock(d,x,b+.025+.315*i,-.162,w-.113,'mochi',x<0?2:4,i);
 }
 d.panel(-1.092,1.203,.132,.25,.62,'ricePot');
 d.block(-1.092,1.024,.069,.039,.62,.051,ash,'paper','post');
 turnedDish(d,-.446,.082,.104,[[.09,0],[.142,.376],[.09,.399],[.1,.443]],'#b15f30');
 turnedDish(d,-1.565,.078,.178,[[.105,0],[.135,.228],[.148,.259]],'#ba2922');
 gardenPot(d,2.397,.015,.39,.221,'#a34b34');
}
function shedDormer(d,x){
 const p=(s,u,w)=>[x+s*.441,u,w];
 d.quad(p(-1,4.604,-1.309),p(1,4.604,-1.309),p(1,4.81,-2.204),p(-1,4.81,-2.204),'#cdc5bf','kyotoTile');
 d.block(x,4.562,-1.321,.943,.09,.121,dark);
}

function spice(d,w,h,{footprint,pane}){
 recess(d,w,2.62,'#e6ddd1','reed','#c58a54');
 shed(d,w+.039,2.986,h,.383,2.542,'#93908d','linen');
 for(let i=0;i<11;i++){
  const x=(i-5)*.506;
  d.quad([x,2.99,.392],[x+.028,2.99,.392],[x+.028,h+.013,-2.159],[x,h+.013,-2.159],'#686866');
 }
 d.block(0,2.808,.077,w,.361,.484,'#b48a68','board','rail');
 for(const x of [-2.686,2.684])d.block(x,1.379,.273,.126,2.719,.144,dark,'slats','post');
 d.panel(-1.959,1.245,-1.59,.996,2.397,'board','#39291e');
 d.panel(.159,1.614,-1.444,.983,1.845,'shichimi');
 for(const s of [-1,1])d.block(.159+.501*s,1.54,-1.422,.055,1.975,.044,'#564031','board','post');
 d.noren(1.315,2.357,-1.517,1.216,.894,3,cream);
 for(const x of [-2.055,-.832,.348,1.543]){
  d.block(x,2.455,-.442,.017,.314,.018,metal,'paper','post');
  d.block(x,2.439,-.483,.035,.023,.861,metal);
  turnedDish(d,x,2.097,-.178,[[.087,0],[.059,.154],[.045,.175]],'#fffce9',6,'opal');
  d.panel(x,2.181,-.117,.076,.107,'opal');
 }
 // Two black fluted counters of different heights and a small wall case.
 for(const [x,y]of [[-.071,.986],[1.539,.827]]){
  footprint(x,-.409,1.572,.716);
  d.block(x,(y+.082)/2,-.409,1.572,y-.082,.716,'#665958','slats');
  d.block(x,y-.02,-.363,1.641,.084,.865,ash,'board');
  hommachiStock(d,x,y+.022,-.25,1.51,'spice',8,0);
  d.block(x,y+.061,-.566,1.405,.082,.244,'#845330','board','post');
  boxedStock(d,x,y+.151,-.566,1.435,7,['#dc7858','#ffdc86','#ffe9bf','#cc9054'],'gift');
 }
 d.block(1.939,1.741,-.926,1.03,.755,.24,oak,'board');
 d.panel(1.91,1.757,-.798,.909,.635,'shelf');
 for(let j=0;j<4;j++)d.block(1.456+.302*j,1.749,-.767,.044,.641,.033,'#b48954','paper','post');
 pane(1.91,1.46,-.772,.898,.582);
 d.block(1.291,1.751,-.937,.318,.733,.224,'#a36131','board');
 d.panel(1.283,1.751,-.816,.294,.661,'shichimi','#ffc874');
 d.panel(2.246,.452,.208,.444,.749,'spiceLabel','#fff',.132);
 d.block(-1.984,.286,-.294,.59,.401,.37,dark,'board');
 gardenPot(d,-1.637,.086,-1.09,.349,'#be8d51');
 gardenPot(d,-2.337,.075,.002,.163,'#977446');
}

function imoya(d,w,h,{footprint,pane}){
 recess(d,w,2.44,'#504135','lattice','#a8815d');
 d.panel(0,(h+2.473)/2,-.034,w,h-2.473,'slats','#b49872');
 ribbon(d,-.054,4.079,w-.579,1.421,4,true);
 d.block(0,3.471,.129,w,.294,.569,dark,'board');
 for(let i=-8;i<=8;i++)d.block(i*.302,3.91,.419,.047,.767,.052,ash,'paper','post');
 d.block(0,4.285,.419,w,.063,.079,dark,'paper','rail');
 shed(d,w+.034,h-.082,h+.119,.39,.524,'#c6b7aa');
 shed(d,w+.047,2.74,3.087,.591,.641,'#e6c7af','linen');
 d.block(0,2.51,.583,w,.357,.096,'#d6b58c','linen','rail');
 d.panel(.405,2.514,.673,w-.956,.308,'imoya');
 d.noren(-1.724,2.362,-.725,1.506,1.812,3,'#86271d');
 d.noren(.73,2.341,.038,3.473,.281,7,'#885135','reed');
 d.panel(2.406,1.772,.233,.247,1.079,'imoyaki');
 d.block(-2.01,.636,-.318,.714,1.099,.663,'#312826','paper');
 d.block(-2.01,1.201,-.298,.79,.067,.681,metal);
 d.panel(-2.01,.885,.025,.359,.162,'paper','#ecd082');
 d.block(-2.01,1.31,-.292,.449,.109,.345,dark);
 gardenPot(d,-2.187,.063,.262,.186,'#725646');
 turnedDish(d,-1.175,.409,-.153,[[.189,0],[.305,.21],[.336,.479],[.255,.674],[.24,.744]],'#e1a262',10,'bakedClay');
 for(let k=0;k<3;k++){
  d.block(-1.19,.166+.156*k,.019,.574,.144,.391,'#cd932a','board');
  d.panel(-1.19,.166+.156*k,.224,.486,.112,'imoya','#e2644c');
 }
 pane(.852,.911,-.046,2.923,.7,.586);
 footprint(.852,-.336,2.98,.61);
 footprint(-2.01,-.318,.714,.663);
 d.block(.852,.459,-.336,2.98,.75,.61,'#a17049','slats');
 d.block(.852,.829,-.339,3.073,.075,.729,dark,'board');
 d.panel(.852,1.23,-.769,2.884,.69,'shelf');
 for(const x of [-.592,.861,2.333])d.block(x,1.254,-.043,.045,.762,.053,'#c4996b','paper','post');
 d.block(.853,1.639,-.341,2.997,.052,.641,oak);
 hommachiStock(d,.841,.867,-.237,2.787,'yam',4,0);
 d.block(.31,1.397,-.477,.038,.446,.043,metal,'paper','post');
 d.panel(.31,1.398,-.435,.293,.316,'dialScale');
}

function tea(d,w,h,{footprint,pane}){
 recess(d,w,2.943,'#e3d9c5','slats','#916347');
 for(let j=0;j<5;j++)d.panel((j-2)*1.448,1.225,-1.577,1.437,2.18,j%2?'bottles':'shelf','#dcc6a3');
 for(const s of [-1,1])for(let j=0;j<2;j++){
  const x=s*w*.25,y=2.96+(j+.5)*(h-2.96)*.5;
  for(let u=-1;u<=1;u++)for(let v=0;v<2;v++)d.panel(x+u*w/6,y+(v-.5)*(h-2.96)*.25,-.012,w/6,(h-2.96)*.25,'brickField','#efd7b6');
  if(j)ribbon(d,x,y-.17,2.16,2.343,2,true);
 }
 d.block(0,h-.093,.058,w,.19,.257,'#c8b9a6','paper','rail');
 d.block(0,3.88,.094,w,.041,.112,'#a39b91','paper','rail');
 serviceRun(d,w/2-.128,h-.24,false);
 d.blade(-w*.429,4.524,'ohtani',2.349,.731);
 d.blade(-1.144,4.09,'kyotoTea',.517,.602);
 for(const x of [-w*.463,w*.463])d.block(x,1.466,.068,.547,2.96,.343,'#e9cda7','brickField');
 for(let j=0;j<9;j++){
  const x=(j-4)*.836;
  const at=(u,y,z)=>[x+.418*u,y,z];
  const blue=j%2?'#567096':'#536991';
  for(const s of [-1,1]){
   const a=at(s,2.774,.527),b=at(0,2.819,.572);
   const v=at(s,2.472,.587),t=at(0,2.461,.624);
   if(s<0){
    d.quad(a,b,at(0,3.468,.042),at(s,3.468,.042),blue,'linen',1.08,.74);
    d.quad(v,t,b,a,blue,'linen',.92,1.094);
   }else{
    d.quad(b,a,at(s,3.468,.042),at(0,3.468,.042),blue,'linen',1.08,.74);
    d.quad(t,v,a,b,blue,'linen',.92,1.094);
   }
  }
 }
 for(const x of [-3.46,-2.41,-1.233,.861,2.471,3.437])d.block(x,1.221,-.163,.068,2.416,.123,dark,'paper','post');
 d.noren(-1.782,2.471,-.113,1.345,.928,4,'#eeb499','linen');
 for(const x of [-2.97,1.653,2.938]){
  const w=x>0&&x<2?1.569:.902;
  d.panel(x,1.287,-.25,w,2.275,'glass','#cbc3a6');
  d.block(x,.246,-.209,w,.268,.066,'#584a43','board');
  d.panel(x,1.389,-.185,w-.116,.67,x>2?'bottles':x>0?'shelf':'teaWrap',cream);
 }
 for(let i=0;i<4;i++)boxedStock(d,-.537,.644+i*.397,-1.347,2.218,8,[cream,'#778751','#af4742','#dbc079'],'teaWrap');
 d.panel(-1.535,1.669,-.088,.225,.599,'teaLabel');
 d.quad([-1.406,.09,.107],[.736,.09,.107],[.736,.09,-.262],[-1.406,.09,-.262],'#294e39','linen');
 for(const x of [-1.464,.416])d.block(x,2.216,-.806,.097,.336,.124,'#e5bf87','opal');
 const x=-2.833;
 for(const s of [-1,1])for(const z of [-.144,.224])d.block(x+s*.57,.268,z,.044,.451,.054,oak,'paper','post');
 d.block(x,.497,.094,1.284,.057,.438,'#d9b15e','board');
 footprint(-.281,-.52,.614,.605);
 pane(1.653,1.05,-.158,1.412,.679);
 pane(2.939,1.05,-.156,.783,.679);
 d.block(-.281,.394,-.52,.614,.719,.605,'#593828','slats');
 d.block(-.281,.764,-.52,.701,.062,.613,'#749139','linen');
 hommachiStock(d,-.28,.799,-.468,.605,'tea',3,1);
 turnedDish(d,-1.822,.077,.094,[[.136,0],[.13,.123],[.228,.509],[.24,.563]],'#e09b38');
 matchaModel(d,-1.822,.69,.094);
 d.block(3.361,.557,.206,.947,1.033,.104,ash);
 d.panel(3.361,.585,.275,.898,.923,'teaWrap','#eac89f');
 for(let j=0;j<3;j++){
  d.panel(3.361,.283+j*.206,.284,.84,.186,'shelf','#f3ead8');
  d.panel(3.361,.26+j*.206,.293,.84,.039,'paper','#f4d3a5');
 }
 d.block(3.748,1.201,.504,.034,2.351,.046,metal,'paper','post');
 d.panel(3.435,1.381,.513,.603,1.912,'shincha');
 d.block(3.463,2.363,.498,.632,.041,.046,metal);
}

export function hommachiStores(d,lot,glass){
 const draw={futaba,spice,imoya,tea}[lot.kind];
 if(!draw)return false;
 draw(d,lot.w,lot.h,glass.at(lot));return true;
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
