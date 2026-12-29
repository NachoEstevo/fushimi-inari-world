import {createActivity} from './activity-state.mjs';
import {prefersReducedMotion} from './walk-settings.mjs';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {turnedBands} from './peak-worship.mjs';
import {friedTofu,fruitStand,sakakiVase,sakeBottle,saltDish,waterJar} from './shrine-offering-set.mjs';
import {valleyTextiles,valleyCurtain} from './valley-textiles.mjs';

const oak=0x90674d,dark=0x4a3226,cedar=0xb48561,edge=0xdfbd89;
const paper=0xe9ddc4,gray=0xa19b89,sill=0x776e61,red=0xbd3521;

// The tie is centred under the eaves. Brass, coloured cloth and bindings
// rotate together around the same suspension, not around the rope centre.
export function ainomineBell(group,materials,targets,sound,now=()=>performance.now()){
 const panels=precinctPanels();
 const gold=0xd9a85e;
 turnedBands(panels.face,0,0,[[-.245,.015,dark],[-.224,.082,gold],[-.20,.107,0x866030],[-.184,.108,gold],
  [-.164,.098,0xeecc86],[-.098,.083,gold],[-.066,.024,dark],[-.011,.021]],12);
 const shades=[red,paper,0xc29a4d,0x557254,0xd0b679,paper,0x695381,red,0x94a6a1,paper];
 for(let i=0;i<10;i++){
  const p=(j,y,r,turn=0)=>{
   const a=j*Math.PI/5+turn;
   return [r*Math.sin(a),y,r*Math.cos(a)+.223*Math.min(1,Math.max(0,(-y-.24)/.74))];
  };
  panels.face([p(i,-.236,.037),p(i+1,-.236,.037),p(i+1,-.855,.059,.53),p(i,-.855,.059,.53)],shades[i]);
  const tip=-1.542+.024*Math.cos(i*3);
  panels.face([p(i,-.961,.056,.53),p(i+1,-.961,.056,.53),p(i+1,tip,.112),p(i,tip,.112)],shades[i]);
 }
 turnedBands(panels.face,0,.207,[[-1.017,.074,red],[-.958,.068,paper],[-.922,.061,0xd6c7b5],
  [-.879,.083,paper],[-.811,.071,0xb49e87],[-.792,.047]],10);
 const triangles=panels.finish(group,materials,'Kada-sha · suzu and bound silk');
 const target=group.children.at(-1);
 target.position.set(0,1.922,.317);
 if(!targets||typeof sound!=='function')return {triangles,bell:null};
 const activity=createActivity(1800);
 let moving=false;
 target.userData.interactable={
  title:'Suzu · shrine bell',description:'A gentle ring at Ainomine.',language:'en',
  prompt:'Ring the bell',reach:2.48,directAction(){
   if(!activity.start(now()))return 'The bell is still ringing.';
   moving=!prefersReducedMotion();
   target.rotation.z=0;sound();
   return 'The bell rings gently.';
  }
 };
 targets.push(target);
 const bell={object:target,run(){
  if(!moving)return;
  const t=activity.progress(now());
  if(t===1){moving=false;target.rotation.z=0;return;}
  target.rotation.z=.137*Math.sin(t*6*Math.PI)*(1-t)**2;
 }};
 return {triangles,bell};
}

// Supported by the visible stone table, small torii, shrine board and
// multicolour tie in https://jinja-bukkaku.net/uploadImages/159490_253814_20250727092452810_1.jpg
function offerings({box,face}){
 box(0,.16,-.171,1.208,.285,.727,sill);
 box(0,.313,-.111,1.224,.109,.792,gray);
 for(const s of [-1,1]){
  box(s*.557,.13,.321,.111,.26,.069,gray);
  const leg=(x,y,z)=>[x*s,y,z];
  for(const v of [-.201,.043]){
   face([leg(.328,.347,v),leg(.398,.347,v),leg(.52,.552,v),leg(.446,.555,v)],oak);
   face([leg(.446,.555,v),leg(.52,.552,v),leg(.445,.813,v),leg(.356,.813,v)],cedar);
  }
  box(s*.345,.508,.017,.044,.266,.071,dark);
  box(s*.436,.883,-.151,.098,.175,.379,dark);
 }
 box(0,.494,.017,.657,.238,.381,red);
 box(0,.634,.017,.692,.045,.41,dark);
 for(let i=-2;i<=2;i++)box(0,.662,.024+i*.071,.628,.038,.032,oak);
 for(const s of [-1,1])box(s*.267,.497,.209,.024,.15,.014,edge);
 box(0,.817,-.119,1.122,.068,.545,dark);
 box(0,.862,-.119,1.18,.031,.563,cedar);
 // Paired flasks with a flared lip and a tied cord keep their photographed
 // places. The smaller dishes around them are the usual set, not a record.
 for(const s of [-1,1]){
  for(let i=0;i<2;i++){
   const x=s*(.332+i*.139);
   turnedBands(face,x,.075,[[.8775,.030,0xd9d2c0],[.884,.034,paper],[.915,.048,0xfffaec],[.962,.050,0xfffaec],[1.005,.034,paper],[1.026,.0165,0xc23428],
    [1.040,.0175,0xc23428],[1.052,.0145,paper],[1.080,.0155,0xfffaec],[1.094,.024,0xfffaec],[1.097,.019,0x5a4a3a],[1.090,0]],12);
   for(const k of [-1,1])face([[x,1.036,.094],[x+k*.006,1.030,.094],[x+k*.026,.985,.121],[x+k*.017,.980,.122]],0xc23428,k>0?1:.8);
  }
  sakakiVase(face,s*.525,.8775,-.315,s,.95);
 }
 fruitStand(face,-.375,.8775,-.265,true);
 sakeBottle(face,.31,.8775,-.30,true);sakeBottle(face,.42,.8775,-.285,false);
 friedTofu(face,-.18,.8775,-.02);waterJar(face,.135,.8775,.03);saltDish(face,.225,.8775,-.05);
 for(const x of [-.626,.626])turnedBands(face,x,-.239,[[.02,.118,sill],[.093,.061,gray],[.762,.035,dark],
  [.897,.099,edge],[.932,.101,red],[.945,0]],8);
}

export function ainomineFront(group,materials,plan){
 const panels=precinctPanels(),{face,box}=panels;
 offerings(panels);
 for(const s of [-1,1]){
  box(s*1.43,.089,.28,.226,.173,.228,sill);
  box(s*1.43,.236,.28,.201,.162,.198,gray);
  box(s*1.43,2.265,.275,.243,.101,.276,oak);
  box(s*1.43,2.355,.263,.355,.094,.298,cedar);
  for(let i=0;i<9;i++){
   const x=s*(.09+.187*i),h=2.837-.323*x*s;
   box(x,h,.389,.084,.081,.21,oak);box(x,h,.499,.087,.071,.023,edge);
  }
  const arch=(t,h,z)=>[s*t,2.865-.323*t+h,z];
  for(const v of [.475,.513])face([arch(.05,0,v),arch(1.703,0,v),arch(1.703,.092,v),arch(.05,.092,v)],dark);
  face([arch(.05,0,.475),arch(1.703,0,.475),arch(1.703,0,.513),arch(.05,0,.513)],oak);
  box(s*.119,2.502,.491,.02,.406,.031,0xaa8757);
  box(0,2.502+s*.195,.491,.281,.029,.036,edge);
  // The curtain and paper folds hang from the timber across the posts.
  box(s*1.313,2.14,.318,.134,.27,.184,dark);
  box(s*1.321,2.192,.413,.147,.04,.041,cedar);
  for(let i=0;i<8;i++){
   const x=s*(.106+i*.154),l=.16+.047*Math.cos(i*4);
   face([[x-.006,2.281,.458],[x+.006,2.281,.458],[x+.012,2.281-l,.469],[x+.006,2.28-l,.471]],0xbb975f);
  }
  // A warm border and the dark neck ring beneath the stone cap.
  const h=plan.gateTop;
  turnedBands(face,s*plan.gateHalfSpan,plan.gateV,[[h-.153,.158,sill],[h-.116,.184,gray],[h-.078,.181]],12);
 }
 box(0,2.268,.377,2.771,.109,.161,oak);
 box(0,2.32,.423,2.813,.041,.081,cedar);
 box(0,2.083,.317,.038,.425,.039,dark);
 // The small wooden information board on the right has no readable
 // donation record. Keep the photographed mount and its pitched cap.
 box(1.454,1.12,.412,.407,.479,.053,cedar);
 for(const s of [-1,1]){
  const g=(u,z,y)=>[1.454+u*s,1.423-.37*u+y,z];
  face([g(0,.324,0),g(.24,.324,0),g(.24,.498,0),g(0,.498,0)],gray);
  face([g(0,.498,0),g(.24,.498,0),g(.24,.498,-.038),g(0,.498,-.038)],sill);
  face([g(0,.441,-.019),g(.216,.441,-.019),g(0,.441,-.126)],oak);
 }
 const textile=valleyTextiles(materials);
 const stamp=textile?valleyCurtain(group,textile,0,{width:2.538,top:2.263,height:.737,z:.404,pull:.272,plaque:[.214,.362,2.502,.49]}):0;
 const detail=panels.finish(group,materials,'Kada-sha · joinery, altar and offerings');
 return {triangles:stamp+detail,batches:stamp?2:1};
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
