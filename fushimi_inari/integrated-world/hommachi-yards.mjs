import {merchantDisplay} from './keihan-merchant-display.mjs';
import {pottedPlant} from './mountain-stall-fittings.mjs';
import {turnedDish} from './hommachi-stock.mjs';

const zinc='#aaa7a2',dark='#494541';
function partition(d,x,z,y,w,h,along=false){
 const u=along?0:w/2,v=along?w/2:0;
 const draw=(a,b,c,e)=>{
  d.quad(a,b,c,e,'#958f83','brickField',.49,.98);
 };
 const pt=(s,h,t=0)=>[x+s*u+(along?t:0),y+h,z+s*v+(along?0:t)];
 for(const sign of [-1,1])draw(pt(-1,-.218,.09*sign),pt(1,-.218,.09*sign),pt(1,h,.09*sign),pt(-1,h,.09*sign));
 for(const s of [-1,1])draw(pt(s,-.218,-.09),pt(s,-.218,.09),pt(s,h,.09),pt(s,h,-.09));
 d.quad(pt(-1,h,-.09),pt(1,h,-.09),pt(1,h,.09),pt(-1,h,.09),zinc);
}

function hardstanding(d,axis,x,z,depth,w){
 const a=z-w/2,b=z+w/2;
 const corner=(u,v,h=0)=>[x+u,axis(v)[1]+.035+h,v];
 d.quad(corner(0,a),corner(0,b),corner(depth,b),corner(depth,a),'#888680','limewash',.99,.69);
 for(const v of [a,b])d.quad(corner(0,v,-.618),corner(depth,v,-.62),corner(depth,v),corner(0,v),dark);
 d.quad(corner(0,a,-.57),corner(0,b,-.57),corner(0,b),corner(0,a),'#777571');
}

export function shopCourts({axis},colliders,ids){
 const d=merchantDisplay([0,0],[0,1],0),machines=[];
 function cabinet(id,x,z){
  const y=axis(z)[1]+.073;
  d.block(x,y-.315,z,.756,.623,1.211,'#a9a39a');
  const corner=(u,v)=>[x+u,y,z+v];
  d.quad(corner(-.376,.607),corner(.376,.607),corner(.376,-.607),corner(-.376,-.607),'#b7b5af','paving');
  machines.push({id,position:[x,y,z],yaw:-Math.PI/2,color:'#ece8de',existingCollider:false});
 }
 if(ids.includes('way/768795453')){
  cabinet('hommachi_residence',-153.649,-150.326);
  const y=axis(-150)[1];
  partition(d,-152.224,-150.993,y,3.805,1.874);
  partition(d,-153.971,-148.905,y,1.332,1.818,true);
  d.block(-153.986,y+.973,-149.54,.064,1.993,.054,zinc);
  d.block(-153.939,y+2.003,-149.537,.096,.054,.582,zinc);
  d.panel(-153.841,y+1.187,-149.46,.412,1.65,'kashiya');
 }
 if(ids.includes('way/829085428')&&ids.includes('way/829085427')){
  hardstanding(d,axis,-153.972,-181.582,4.146,2.106);
  cabinet('hommachi_office',-153.623,-181.09);
  cabinet('hommachi_parking',-153.49,-198.395);
  const y=axis(-181.32)[1];
  partition(d,-152.194,-181.881,y,3.425,1.706);
  d.block(-152.076,y+.103,-181.48,2.516,.223,.569,'#817a69','brickField');
  d.quad([-153.338,y+.218,-181.19],[-150.814,y+.218,-181.19],[-150.814,y+.218,-181.78],[-153.338,y+.218,-181.78],zinc);
  for(let i=0;i<5;i++)pottedPlant(d,-153.035+i*.482,y+.218,-181.482,.204+i%2*.037,'#94694e');
  hardstanding(d,axis,-153.903,-200.767,9.26,7.269);
  partition(d,-153.575,-201.279,y,3.406,.544,true);
  partition(d,-152.92,-197.58,y,2.012,1.833);
  for(const z of [-199.539,-200.761]){
   d.block(-152.75,y+.453,z,.754,.857,.928,zinc);
   d.block(-152.75,y+.88,z,.773,.081,.941,'#777467');
   d.panel(-152.748,y+.891,z+.474,.371,.041,'paper',dark);
   const cap=(a,b)=>[-152.75+.391*a,y+.924,z+.474*b];
   d.quad(cap(-1,1),cap(1,1),cap(1,-1),cap(-1,-1),'#bbb9af','board');
   d.quad(cap(-1,-1),cap(1,-1),[-152.37,y+.021,z-.472],[-153.13,y+.021,z-.472],zinc);
  }
  for(const z of [-180.272,-199.357]){
   turnedDish(d,-153.544,y+.067,z,[[.151,0],[.192,.635],[.177,.721]],'#dcd9d3');
  }
 }
 if(ids.includes('way/776488804')&&ids.includes('way/829085491')){
  // The lower hardstanding in the gap south of the spice shop. Clad
  // only the existing return. No extra block on the parking forecourt.
  hardstanding(d,axis,-160.687,-195.801,-9.118,7.362);
  const y=axis(-195.34)[1],x=-164.603,z=-199.306;
  partition(d,x,z,y,7.151,.728);
  d.block(x,y+1.306,z,7.151,1.291,.14,'#574f48','slats');
  d.block(x+2.616,y+1.849,z+.109,.859,2.219,.149,dark);
  d.panel(x+2.616,y+1.849,z+.191,.767,2.132,'meikaku');
  for(const u of [-2.251,.151,2.688])d.block(x+u,y+.393,z+.267,.061,.761,.064,zinc);
  for(let i=0;i<3;i++){
   const u=-161.038-2.591*i,v=y+.054;
   d.quad([u-.063,v,z+.276],[u+.063,v,z+.276],[u+.063,v,z+5.748],[u-.063,v,z+5.748],'#d59d51');
  }
  colliders.push({type:'box',args:[x,z,3.653,.117,0,y-.26,y+2.81,'hommachi_return']});
 }
 return {courts:d.finish(),machines};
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
