import * as THREE from 'three';

// Counter origin faces the street. The measured parcel uses the reverse
// convention: the right-hand case has its centre 94 cm from the low-u edge.
const cedar='#b27c4f',bark='#68422e',brass='#e4b675',cream='#fff4da',green='#3e6748';

function cupStack(d,x,y,z,h,tea){
 const p=(i,r,v)=>[x+r*Math.sin(i*Math.PI/4),y+v,z+r*Math.cos(i*Math.PI/4)];
 const paper=tea?'teaCup':'soyCup';
 // The four front facets carry a single band. A flared rim catches the light
 // around the opening and the remaining stacked rims are part of the print.
 for(let i=-2;i<6;i++){
  const k=(i+2)%4;
  d.quad(p(i,.046,0),p(i+1,.046,0),p(i+1,.062,h),p(i,.062,h),cream,paper,.66,1.17,cream,k/4,(k+1)/4);
  d.quad(p(i,.064,h-.014),p(i+1,.064,h-.014),p(i+1,.066,h+.006),p(i,.066,h+.006),cream,'porcelain',.82,1.26);
 }
 for(let i=1;i<7;i++)d.triangle(p(0,.066,h+.006),p(i,.066,h+.006),p(i+1,.066,h+.006),'#9e805f');
}

function syrupBottle(d,x,y,z,tea,i){
 const h=.151+.017*(i%3),tone=tea?'#446229':'#bd5122';
 const p=(j,r,v)=>[x+r*Math.sin(j*Math.PI/3),y+v,z+r*Math.cos(j*Math.PI/3)];
 for(let j=-1;j<5;j++){
  const pane=j===1?'#e6b165':tone;
  d.quad(p(j,.043,0),p(j+1,.043,0),p(j+1,.043,h),p(j,.043,h),pane,'paper',.14,.93);
  d.quad(p(j,.043,h),p(j+1,.043,h),p(j+1,.018,h+.037),p(j,.018,h+.037),pane,'paper',1.3,.61);
  d.quad(p(j,.018,h+.037),p(j+1,.018,h+.037),p(j+1,.018,h+.105),p(j,.018,h+.105),i%3?brass:bark,'porcelain');
  if(j<1)d.quad(p(j,.044,.032),p(j+1,.044,.032),p(j+1,.044,h-.022),p(j,.044,h-.022),
   cream,tea?'teaCup':'soyCup',.92,1.23,cream,(j+1)*.5,(j+2)*.5);
 }
 for(let j=1;j<5;j++)d.triangle(p(0,.018,h+.105),p(j,.018,h+.105),p(j+1,.018,h+.105),brass);
}

function coneHolder(d,x,y,z){
 d.block(x,y+.036,z,.142,.072,.127,green,'board');
 d.panel(x,y+.055,z+.064,.14,.012,'paper',brass);
 const p=(i,h,r)=>[x+r*Math.sin(i*Math.PI/4),y+h,z+r*Math.cos(i*Math.PI/4)];
 for(let i=0;i<8;i++){
  d.quad(p(i,.072,.026),p(i+1,.072,.026),p(i+1,.184,.062),p(i,.184,.062),'#eeac50','flour',.52,1.28);
  d.quad(p(i,.184,.062),p(i+1,.184,.062),p(i+1,.228,.064),p(i,.228,.064),'#eabc65','porcelain');
 }
 for(let i=1;i<7;i++)d.triangle(p(0,.228,.064),p(i,.228,.064),p(i+1,.228,.064),'#824929');
}

function shelves(d,x,bw,matcha){
 const base=1.6025,upper=2.0725;
 // The shadow falls onto the tiles behind the existing 32 cm deep shelves.
 for(const h of [base,upper]){
  const l=x-bw/2+.058,r=x+bw/2-.058;
  d.quad([l,h-.219,-1.344],[r,h-.219,-1.344],[r,h-.035,-1.344],[l,h-.035,-1.344],
   '#dbc395','board',.86,.31);
  d.panel(x,h-.024,-.958,bw-.124,.019,'paper','#ce9c61');
 }
 for(let i=0;i<4;i++){
  const u=x+(i-1.5)*.161+.223;
  cupStack(d,u,base,-1.088,.141+.028*(i%3),i%2===0);
 }
 for(const u of [-.352,-.17])coneHolder(d,x+u,base,-1.113);
 for(let i=0;i<6;i++){
  const u=x+(i-2.5)*.158,h=.159+.026*(i%2);
  const tint=[cream,'#c6d19b','#f7c786','#edb599'][(i+(matcha?0:2))%4];
  d.block(u,upper+h/2,-1.12,.144,h,.14,tint,i%3?'gift':'teaWrap');
 }
}

function showcase(d,x,width,matcha){
 const sheet=matcha?'teaCup':'soyCup';
 d.panel(x,.369,-.088,width-.055,.621,'slats',matcha?'#777537':'#9b6b45');
 d.panel(x,.378,-.085,.553,.152,sheet,cream);
 d.panel(x,1.199,-.107,width-.04,.051,'board',green);
 d.panel(x,1.216,-.105,width-.04,.008,'paper',brass);
 for(const y of [.797,.976]){
  const z=y<.9?-.241:-.441;
  d.panel(x,y-.004,z,width-.13,.022,'paper','#c79b5d');
  for(let i=-1;i<=1;i+=2)d.panel(x+i*width*.243,y+.009,z+.003,.12,.046,sheet,cream,.009);
 }
}

export function dessertCounter(d,w){
 d.panel(0,1.321,-1.352,w-.108,2.56,'tile','#f6deb5');
 d.panel(0,.425,-1.345,w-.108,.85,'wall','#927149');
 d.block(0,.872,-1.31,w-.12,.069,.088,cedar,'board','rail');
 d.panel(0,1.707,-1.343,1.22,1.642,'screen','#d3bd91');
 for(const s of [-1,1]){
  d.block(s*.603,1.298,-1.315,.059,2.59,.069,bark,'board','post');
  d.block(s*.429,1.747,-1.307,.183,.513,.025,cedar,'board');
  d.panel(s*.429,1.747,-1.291,.166,.485,s>0?'uji':'soy');
 }
 const right=w/2-.94,left=.83-w/2;
 shelves(d,right,1.4,true);shelves(d,left,1.21,false);
 showcase(d,right,1.4,true);showcase(d,left,1.21,false);
 // The dispenser sits against the other side. Keep the staff opening free.
 d.block(right,1.166,-1.137,1.271,.048,.29,bark,'board');
 for(let i=0;i<4;i++)syrupBottle(d,right-.411+.104*i,1.19,-1.134,i%2===0,i);
 for(let i=0;i<3;i++){
  const x=right+.04+i*.172;
  d.block(x,1.302,-1.128,.161,.224,.121,i===1?'#f2d5a3':cream,i===1?'soyCup':'gift');
  d.block(x,1.423,-1.128,.163,.019,.123,i===1?cedar:green,'board','rail');
 }
}

// A shallow lacquered coaster has one top, an inlaid rim and an open
// underside where it rests on the tray. Keep all four in the food batch.
export function coaster(item){
 const profile=[[.082,0,'#553123'],[.079,.009,'#875438'],[.071,.013,'#ffca67'],
  [.066,.016,item==='matcha'?'#45683e':'#ac3927']];
 const positions=[],colors=[],indices=[],n=12;
 for(const [j,[r,h,tint]]of profile.entries()){
  const tone=new THREE.Color(tint);
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n,k=(i+1)%n;
   positions.push(r*Math.sin(a),h,r*Math.cos(a));colors.push(tone.r,tone.g,tone.b);
   if(j){
    const t=n*j;
    indices.push(t+i-n,t+k-n,t+k,t+k,t+i,t+i-n);
   }
  }
 }
 const top=n*(profile.length-1);
 for(let i=1;i<n-1;i++)indices.push(top,top+i,top+i+1);
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(positions.length/3*2),2));
 g.setIndex(indices);g.computeVertexNormals();
 return g;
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
