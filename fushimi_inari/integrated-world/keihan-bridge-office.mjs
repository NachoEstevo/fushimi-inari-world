import {ribbon,serviceRun} from './keihan-merchant-crossing.mjs';
import {parkedCycles} from './keihan-parked-cycles.mjs';

const pearl='#d9dcdb',trim='#66707a',slate='#444852',ink='#303137';

// Visible external stair on HTO's recessed north face. The projection ends
// in the building notch, south of the canal-bank path. The steps and landing
// are outside public walk support, with the original wall blocker behind.
function officeStair(d,w){
 const left=-w*.5+.32,right=1.56,bottom=-.277,top=2.98,front=1.34;
 const step=(right-left)/18,rise=(top-bottom)/18;
 const slope=(a,b,c,e,color)=>{
  d.quad([left,a,c],[right,b,c],[right,b+e,c],[left,a+e,c],color,'paper',.51,.94);
 };
 for(let i=0;i<18;i++){
  const x=left+step*i,y=bottom+rise*i;
  d.quad([x,y,.231],[x,y,front],[x,y+rise,front],[x,y+rise,.231],trim,'paper',.36,.78);
  d.quad([x,y+rise,front],[x+step,y+rise,front],[x+step,y+rise,.231],[x,y+rise,.231],pearl);
 }
 d.quad([left,bottom-.096,.231],[right,top-.096,.231],[right,top-.096,front],[left,bottom-.096,front],slate);
 slope(bottom-.14,top-.14,front+.004,.347,pearl);
 for(const f of [.33,.44,.55,.66,.77,.88,1.04])slope(bottom+f,top+f,front+.021,f===1.04?.071:.031,f===1.04?ink:trim);
 for(let j=0;j<=6;j++)d.block(left+j*step*3,bottom+.612+rise*j*3,front,.056,1.01,.068,slate,'paper','post');
 const end=w/2-.076,bay=end-right;
 d.block(right+bay/2,top-.103,.79,bay,.214,1.36,pearl);
 d.block(right+bay/2,top+1.028,1.393,bay,.066,.06,pearl);
 for(const x of [right,right+bay*.5,end])d.block(x,top+.497,1.398,.069,1.002,.066,pearl,'paper','post');
 for(let j=1;j<7;j++)d.panel(right+bay/2,top+j*.143,1.398,bay,.053,'paper',trim);
 // Separate steel weather hood and rear support under the upper landing.
 d.quad([left,2.138,1.45],[right,5.395,1.45],[right,5.395,.116],[left,2.138,.116],slate);
 d.quad([left,2.028,.116],[right,5.285,.116],[right,5.285,1.45],[left,2.028,1.45],ink);
 slope(2.028,5.285,1.451,.154,trim);
 for(const x of [right+.176,end-.139])d.block(x,1.26,1.145,.138,3.24,.146,trim,'paper','post');
 d.block(left+.282,.98,1.19,.082,2.76,.081,slate,'paper','post');
}

export function hto(d,w,h,i){
 const layer=i===2?-.38:-.57;
 d.panel(0,(h+layer)*.5,.066,w,h-layer,'shutter','#a4a5ac');
 d.panel(0,.217,.073,w,1.585,'brick','#8b5d52');
 d.block(0,1.279,.113,w,.506,.111,pearl,'paper','rail');
 d.block(0,h-.08,.119,w,.167,.17,trim,'paper','rail');
 if(i===2){
  ribbon(d,-1.917,4.634,2.137,1.302,2);
  d.block(2.426,4.061,.141,1.36,2.311,.126,trim,'glass');
  d.block(2.57,4.026,.217,.063,.469,.046,pearl);
  officeStair(d,w);
  parkedCycles(d);
  return;
 }
 if(i===1){
  d.block(-1.259,4.707,.203,.495,7.89,.12,trim);
  d.panel(-1.259,4.71,.269,.384,7.716,'tile');
  for(const y of [3.25,6.11])d.block(.669,y,.074,2.096,.237,.137,slate,'paper','rail');
  return;
 }
 if(i===3){
  d.block(1.44,3.12,.229,4.75,1.38,.218,pearl,'hto');
  d.block(1.44,2.383,.223,4.803,.084,.35,slate,'paper','rail');
  ribbon(d,-2.407,3.577,2.44,2.134,3);
  ribbon(d,-.239,5.255,6.84,1.35,6,true);
  ribbon(d,1.952,7.302,2.956,1.276,3);
  serviceRun(d,-w*.5+.34,h-.058);
 }else{
  ribbon(d,-1.972,7.331,2.98,1.39,3);
  ribbon(d,-2.479,4.269,2.102,1.56,2);
  d.block(.728,1.016,.134,3.447,2.749,.118,trim,'shutter');
  d.panel(1.427,1.59,.197,.48,.236,'hto');
  d.block(-1.502,4.402,.112,.559,8.579,.14,pearl,'paper','post');
 }
 // Return the balconies around the prominent chamfer facing the footbridge.
 const x=w*.5-1.113;
 d.block(x,7.442,.215,2.14,2.531,.13,slate,'glass');
 d.block(x,6.542,.416,2.22,1.019,.809,'#818691','shutter');
 d.block(x,8.703,.419,2.251,.266,.93,trim);
 for(const dx of [-.925,.925])d.block(x+dx,7.561,.68,.071,1.046,.08,slate,'paper','post');
 d.block(x,6.98,.749,2.172,.081,.113,pearl);
}

export function bridgeRentals(d,w,i){
 // The upper window lettering and the black corner fascia can be seen
 // from the crossing. The lower display is an unlabelled glazed cabinet.
 const brown='#926b52';
 if(i===10){
  d.panel(0,1.003,.074,w,3.025,'glass');
  d.panel(0,5.853,.071,w,6.539,'wall',brown);
  ribbon(d,-2.064,4.834,6.335,1.52,5,true);
  ribbon(d,1.169,7.389,7.424,1.404,6);
  d.block(-1.33,3.117,.148,7.33,1.074,.125,pearl,'kimono');
  d.block(4.129,2.693,.332,3.162,.663,.654,ink);
  d.panel(4.129,2.693,.667,3.039,.564,'yayoi');
  d.block(4.069,.448,.179,2.919,1.166,.259,ink,'board');
  d.panel(4.064,1.106,.298,2.61,.315,'glass','#b4cdca',.068);
  d.block(-.889,2.304,.239,6.12,.527,.325,brown,'board');
  for(const x of [-3.72,-1.58,.346,1.459]){
   d.block(x,.334,.112,1.037,1.38,.168,brown,'wall');
   d.block(x,1.026,.183,1.042,.067,.323,ink,'board');
   d.panel(x,1.423,.123,.932,.655,x<0?'kitchen':'shelf');
   d.panel(x,2.315,.406,.976,.438,x>0?'ice':'taiyaki');
  }
  for(const x of [-4.42,-2.65,-.667,2.412,5.669])d.block(x,1.186,.134,.123,2.821,.174,ink,'paper','post');
  return;
 }
 for(const y of [2.84,5.996])d.block(0,y,.132,w,.171,.147,trim,'board','rail');
 for(const y of [1.443,4.565,7.364])ribbon(d,i===9?.26:-.434,y,w-1.42,1.525,4);
 if(i===9){
  d.panel(0,5.996,.223,3.213,1.019,'floral');
  d.panel(.129,4.606,.231,2.617,.877,'kimono','#e4efea');
  d.block(.127,2.642,.131,4.747,.78,.149,pearl,'yayoi');
  d.panel(.127,.738,.094,4.686,.791,'tile','#81614d');
 }else{
  d.block(-.63,2.708,.224,4.244,.727,.307,pearl,'linen');
  d.panel(-.63,2.708,.382,2.139,.481,'takeout');
  serviceRun(d,w/2-.224,8.866);
 }
}

export function bridgeRestroom(d,w,i){
 if(i%2===0){
  d.panel(0,1.222,.067,w,2.762,'brick');
  d.panel(0,2.22,.077,w-.285,.425,'blinds');
  return;
 }
 d.panel(0,1.213,.068,w-.031,2.882,'brick');
 d.block(0,2.788,.14,w+.064,.189,.491,trim,'board');
 for(let j=-1;j<=1;j++){
  const x=j*1.92;
  d.block(x,1.105,.092,1.062,2.38,.067,trim,'paper','post');
  d.panel(x,1.097,.129,.933,2.271,'slats','#b5a999');
  d.panel(x,2.034,.139,.271,.294,'paper',j<0?'#a34348':'#3d6382');
  d.block(x-.373,.987,.16,.028,.362,.044,pearl,'paper','post');
 }
 d.block(0,.032,.116,w,.232,.282,slate,'board','rail');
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
