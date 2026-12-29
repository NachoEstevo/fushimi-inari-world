import {timberWalls} from './precinct-timber-panels.mjs';
import {ochayaRoof} from './ochaya-roof.mjs';

const cedar=0x72452d,dark=0x412e26,oak=0xb57643,ink=0x28221f,ivory=0xf2dfb9;
const paper=[0xc84936,0x748bb1,0xe4a840,0x996497,0x5e9278];

// Small folded paper figures. The two overlapped sleeves sit proud of
// the coloured paper skirt and the split cord hangs from a wooden rail.
function doll({face,box},x,y,z,colour){
 const at=(u,v,d=0)=>[x+u,y+v,z+d];
 face([at(-.086,0),at(.086,0),at(.046,.141),at(-.046,.141)],colour);
 face([at(-.081,.018,.002),at(.081,.018,.002),at(.078,.029,.002),at(-.078,.029,.002)],ivory);
 for(const s of [-1,1]){
  face([at(-.046*s,.057,.008),at(.104*s,.033,.008),at(.085*s,.135,.002),at(.046*s,.158,.002)],colour,1.17);
  face([at(s*.047,.159,.01),at(s*.031,.16,.01),at(-s*.026,.084,.01),at(-s*.042,.084,.01)],ivory);
  face([at(s*.049,.143),at(s*.055,.143),at(.003*s,.285),at(-.003*s,.285)],0xc29863);
 }
 box(x,y+.085,z+.014,.139,.031,.012,0xe6b555);
 box(x,y+.196,z,.082,.085,.031,ink);
 box(x,y+.18,z+.017,.059,.055,.017,ivory);
}

// The recessed serving bay faces the approach. Keep the mapped rear return
// and close the other seven edges with the precinct's timber construction.
export function office(p,ring,foot){
 const {face,box}=p;
 timberWalls(face,ring,foot,0,2.59,'annex',6);
 ochayaRoof(face,0,[0,-3.22,9.14,7.65,0,2.73,1.23,'bark']);
 ochayaRoof(face,0,[.22,-7.14,3.89,2.58,0,2.66,.57,'gable']);
 box(0,.5+foot/2,-.58,8.39,1-foot,1.16,0x5a3c2a);
 box(0,1.71,-1.044,8.39,1.56,.12,ink);
 box(0,2.37,-.23,8.41,.39,.55,cedar);
 box(0,2.47,.092,8.64,.135,.223,dark);
 box(0,2.19,.034,8.54,.096,.192,oak);
 for(let i=-3;i<=3;i++){
  if(i===0)continue; // The service opening spans two bays.
  const x=i*1.38;
  box(x,1.24,.021,.117,2.56,.139,cedar);
  box(x,.132,.021,.188,.264,.197,0x847f71);
  box(x,2.316,.074,.223,.161,.245,dark);
 }
 for(let i=-22;i<=22;i++){
  const x=i*.184;
  face([[x-.087,.17,.024],[x+.087,.17,.024],[x+.087,.99,.024],[x-.087,.99,.024]],i%3?cedar:0x845839);
  box(i*.184,2.546,.317,.069,.074,.446,i%2?dark:cedar);
 }
 for(const side of [-1,1]){
  // Side shutters and lower timber skirting.
  const x=2.783*side;
  box(x,1.59,-.088,2.74,1.21,.125,0xb19d7e);
  for(let i=-8;i<=8;i++)box(x+i*.153,1.57,.001,.031,1.16,.076,0x573728);
  for(const y of [1.07,1.384,1.7,2.014])box(x,y,.013,2.66,.035,.089,cedar);
  box(side*1.39,1.556,-.46,.124,1.24,1.06,0x6b452e);
  box(side*2.79,1,.09,2.79,.108,.216,dark);
 }
 box(0,.18,.049,8.34,.139,.133,dark);
 box(0,.934,.022,2.97,.129,.66,oak);
 box(0,.057,.45,2.96,.163,.95,0x898478);
 box(0,.863,.192,2.96,.084,.157,dark);
 box(0,2.35,.237,1.085,.337,.096,ink);
 // Back shelf and folded kanae-bina on their cords.
 for(let i=-9;i<=9;i++){
  const x=i*.137;
  face([[x-.065,1.02,-.919],[x+.065,1.02,-.919],[x+.065,2.26,-.919],[x-.065,2.26,-.919]],i%4?0x73432e:0x663725);
 }
 for(const y of [1.03,1.47,1.915])box(0,y,-.68,2.68,.06,.58,dark);
 for(let i=-4;i<=4;i++)doll(p,i*.264,1.617,-.508,paper[(i+6)%5]);
 // Bamboo charms, bound books and individual folded-paper packets.
 for(let i=0;i<7;i++){
  const x=.226+i*.137,y=1.055;
  box(x,y+.109,-.47,.08,.219,.082,i%2?0x82904a:0x9a934c);
  for(const t of [.063,.196])box(x,y+t,-.47,.091,.012,.091,0xd9b95a);
  box(x,y+.114,-.422,.034,.067,.018,0xcd4736);
 }
 for(let i=0;i<6;i++){
  const x=-1.09+i*.155;
  box(x,1.191,-.451,.122,.266,.056,paper[i%5]);
  box(x,1.241,-.419,.048,.112,.012,ivory);
 }
 for(const side of [-1,1]){
  box(side*.825,1.036,.118,.571,.063,.291,0x48281e);
  for(let i=0;i<4;i++){
   const x=side*(.644+i*.121);
   box(x,1.092,.131,.107,.051,.174,paper[(i+2)%5]);
   box(x,1.12,.135,.023,.009,.167,0xf8e4ab);
  }
 }
 // The new wish hangs freely from a peg directly below the upper row.
 box(0,1.478,-.44,.058,.036,.125,oak);
 return ()=>doll(p,0,1.191,-.415,0xe83d2e);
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
