import {matchesStreetSurvey} from './keihan-street-survey.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {plantingMesh} from './omotesando-planting.mjs';
import {makeOmotesandoShoulderExclusion} from './omotesando-shoulders-layout.mjs';

export const entranceGuardhouseId='way/260121327';

// TOTO's exterior view from the second torii and IMG_7599 place two pruned
// pines east of the path. Keep the existing r55 tree nodes and colliders.
// Both nodes lack a species tag. Only their appearance is inferred.
const pines=[
 {id:'node/10564299673',root:[-33.552,-11.711],height:5.47},
 {id:'node/10564299672',root:[-29.091,-12.089],height:6.61}
];
const marker=[-38.775,-10.335];
const lantern=[-32.84,-8.417];
const a=-34.68,b=-28.54,l=-13.48,r=-10.51;

export function guardhousePines(features){
 const points=features.buildings?.find(b=>b.id===entranceGuardhouseId)?.points;
 if(!points||!matchesStreetSurvey(points.slice(0,-1),[-43.961,-20.572,-26.145,-16.887,12]))return [];
 const way=features.paths?.find(p=>p.id==='way/1133052437')?.points;
 if(!way||way.length!==4||Math.hypot(way[3][0]+39.099,way[3][2]+13.926)>.025)return [];
 const excluded=makeOmotesandoShoulderExclusion(features,[-43,-28,-14,-8]);
 for(const [x,z,pad]of [[...marker,.32],[...lantern,.37],[-41.34,-12.46,.831],[a,r,.18],[a,l,.18],
  [b,r,.18],[b,l,.18],...pines.map(p=>[...p.root,.3])]){
  if(excluded(x,z,pad))return [];
 }
 return pines;
}

// Small wayfinding pictograms from the gate photograph, drawn with the
// opaque joinery. This is a closed exterior, with no in-game service.
function washroomMarker(y){
 const d=merchantDisplay(marker,[.8,.6],y),ink='#393634';
 d.block(0,.876,0,.376,1.886,.129,ink);
 d.panel(0,.876,-.0645,.376,1.886,'paper',ink);
 for(const v of [1.65,1.362])d.panel(0,v,.067,.328,.263,'paper','#f5f3ef');
 for(const x of [-.08,.08]){
  d.panel(x,1.726,.07,.041,.043,'paper',ink);
  if(x<0)d.triangle([x-.055,1.605,.07],[x+.055,1.605,.07],[x,1.724,.07],ink);
  else d.panel(x,1.654,.07,.081,.087,'paper',ink);
  for(const sign of [-1,1])d.panel(x+.019*sign,1.586,.07,.022,.07,'paper',ink);
 }
 d.panel(0,1.65,.07,.009,.224,'paper',ink);
 for(let i=0;i<8;i++){
  const at=(n,r)=>[-.031+Math.cos((n-.1)*.59)*r,1.325-Math.sin((n-.1)*.59)*r,.07];
  d.quad(at(i,.049),at(i+1,.049),at(i+1,.067),at(i,.067),ink);
 }
 d.panel(-.041,1.449,.07,.036,.036,'paper',ink);
 d.panel(-.041,1.395,.07,.021,.078,'paper',ink);
 d.panel(.007,1.356,.07,.107,.019,'paper',ink);
 d.quad([.046,1.347,.07],[.062,1.362,.07],[.112,1.283,.07],[.096,1.273,.07],ink);
 return d.finish();
}

// The freestanding lantern is in front of the planted edge in TOTO's view.
// Its four panes use the existing evening atlas, with no scene light.
function courtLantern(y){
 const d=merchantDisplay(lantern,[0,1],y),iron='#403832';
 const v=(i,r,h,sides=8)=>[r*Math.sin(i*2*Math.PI/sides),h,r*Math.cos(i*2*Math.PI/sides)];
 const profile=[[-.132,.249],[.134,.249],[.176,.131],[.696,.108],[.753,.129],[.896,.066],
  [3.117,.05],[3.224,.084],[3.307,.159],[3.392,.169]];
 for(let i=0;i<8;i++)for(let j=1;j<profile.length;j++){
  const [h,r]=profile[j-1],[t,q]=profile[j];
  d.quad(v(i,r,h),v(i+1,r,h),v(i+1,q,t),v(i,q,t),j===1?'#9b9489':j===7?'#82684c':iron);
 }
 for(let i=0;i<4;i++){
  const p=(side,h,r)=>v(i+side+.5,r,h,4);
  d.quad(p(0,3.39,.165),p(1,3.39,.165),p(1,3.704,.225),p(0,3.704,.225),'#f5eedb','lantern');
  d.quad(p(-.077,3.38,.173),p(.077,3.38,.173),p(.064,3.717,.235),p(-.064,3.717,.235),iron);
  d.quad(p(0,3.702,.314),p(1,3.702,.314),p(1,3.743,.311),p(0,3.743,.311),iron);
  d.triangle(p(0,3.739,.317),p(1,3.739,.317),[0,3.934,0],'#635b4f');
 }
 return d.finish();
}

export function guardhouseGarden(ground,colliders){
 const bed=plantingMesh('Guardhouse clipped hedge, pine needles and short rope');
 const point=(x,z,h)=>[x,ground(x,z)+h,z];
 // Inside mapped wall 1133052418. A clipped top and smaller perimeter
 // shoots leave some of the scored base visible behind the foliage.
 for(let i=0;i<4;i++){
  const x=-42.086+i*.477,z=-12.522-i*.027;
  bed.shrub(...point(x,z,.018),.61,2.04+.075*Math.cos(i),.704,i%2?'#687442':'#60703e',45);
  bed.shrub(...point(x+.104,z+.413,-.022),.453,.645,.449,'#668542',14);
 }
 const hedge=ground(-41.31,-12.54);
 colliders.push({type:'box',args:[-41.31,-12.54,1.253,.697,.056,hedge-.12,hedge+2.12,'guardhouse_clipped_hedge']});
 const markerY=ground(...marker);
 colliders.push({type:'box',args:[...marker,.193,.068,Math.atan2(.8,.6),markerY-.09,markerY+1.83,'guardhouse_marker']});
 const lampY=ground(...lantern);
 colliders.push({type:'cylinder',args:[...lantern,.25,lampY-.132,lampY+3.94,'guardhouse_lantern']});
 // The low shrubs in front of the wall turn the corner at the marker.
 for(let i=0;i<6;i++){
  const x=-41.64+.449*i,z=-10.337+.037*Math.sin(i);
  bed.shrub(...point(x,z,.012),.428,.449+.097*Math.cos(i*1.46),.453,i%3?'#81974d':'#698044',22);
  const edge=(u,h)=>point(x+u,-9.779,h);
  bed.strip(edge(-.224,-.08),edge(.224,-.08),edge(.224,.151),edge(-.224,.151),'#b5b0a2',.47,.96);
  bed.strip(edge(-.224,.151),edge(.224,.151),point(x+.224,-9.93,.151),point(x-.224,-9.93,.151),'#c2beb6',1,.56);
 }
 const low=ground(-40.521,-10.351);
 colliders.push({type:'box',args:[-40.521,-10.351,1.389,.537,0,low-.182,low+.527,'guardhouse_forecourt_border']});
 // The ropes end before the approach and the bed is carried on the slope.
 const posts=[[a,l],[a,(l+r)/2],[a,r],[(a+b)/2,r],[b,r],[b,(l+r)/2],[b,l]];
 for(let i=0;i<posts.length;i++){
  const p=posts[i];
  bed.stem(point(...p,-.06),point(...p,.401),.023,.018,'#978364');
  if(i)bed.stem(point(...posts[i-1],.319),point(...p,.319),.009,.01,'#cebc99',4);
 }
 for(let i=0;i<6;i++){
  const x=a+(b-a)*i/6,u=a+(b-a)*(i+1)/6;
  bed.strip(point(x,r,.074),point(u,r,.074),point(u,l,.074),point(x,l,.074),'#b7a275',.87,.41);
  bed.strip(point(x,r,-.071),point(u,r,-.071),point(u,r,.074),point(x,r,.074),'#b4a893',.28,1.15);
  bed.shrub(...point(x+.477,r-.43,.048),.55,.151+.065*Math.sin(i*1.51),.442,'#a1934b',12);
  if(i%2===0)bed.shrub(...point(x+.845,l+.644,.049),.846,.16+.04*Math.cos(i*1.77),.616,'#907c48',11);
 }
 for(const x of [a,b])bed.strip(point(x,r,-.061),point(x,l,-.061),point(x,l,.074),point(x,r,.074),'#998f83',.34,1);
 bed.strip(point(a,l,-.061),point(b,l,-.061),point(b,l,.074),point(a,l,.074),'#998f83',.34,1);
 const y=ground(a,r);
 colliders.push({type:'box',args:[(a+b)/2,(l+r)/2,(b-a)/2,(r-l)/2,0,y-.1,ground(b,l)+.41,'guardhouse_pine_bed']});
 return {bed:bed.finish(),sign:washroomMarker(markerY),lamp:courtLantern(lampY)};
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
