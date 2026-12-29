import {smallTorii} from './mountain-stall-fittings.mjs';
import {gate,memorial} from './osanba-shrines.mjs';
import {longRoof} from './osanba-houses.mjs';

const granite='#aeaa9c',moss='#888676',foot='#686154',wood='#896245';
const white='#f5ebdc',dark='#403127',tile='#505154';

// Kuchiire figures sit in groups of three. The central attendant stands
// higher than the seated orange and blue figures, even on the far steps.
export function foxTrio(d,x,y,z){
 for(let i=-1;i<=1;i++){
  const u=x+i*.099,h=i?.097:.129,w=i?.054:.045;
  const tint=i<0?'#e96134':i>0?'#5987a4':'#9563a4';
  const a=[u-w,y,z+.012],b=[u+w,y,z+.012],c=[u+.032,y+h,z],e=[u-.032,y+h,z];
  d.quad(a,b,c,e,tint,'paper',.61,1);
  d.triangle(a,e,[u,y,z-.066],tint);
  d.triangle(c,b,[u,y,z-.066],tint);
  d.triangle(e,c,[u,y,z-.066],tint);
  const brow=s=>[u+s*.035,y+h+.046,z+.011],jaw=s=>[u+s*.017,y+h-.004,z+.029];
  const back=[u,y+h+.02,z-.029];
  d.quad(jaw(-1),jaw(1),brow(1),brow(-1),white,'foxFigure');
  d.triangle(brow(-1),brow(1),back,white);
  for(const s of [-1,1]){
   const k=u+.023*s;
   d.triangle([k-.011,y+h+.043,z+.013],[k+.011,y+h+.043,z+.013],[k+s*.008,y+h+.065,z+.009],white);
   const base=s<0?e:c;
   d.quad(s<0?base:jaw(s),s<0?jaw(s):base,s<0?brow(s):back,s<0?back:brow(s),white);
  }
  d.panel(u,y+h*.46,z+.019,.053,.017,'paper',i?'#e9d9b6':'#473353');
 }
}

function lanternHouse(d,x,y,z){
 d.block(x,y+.163,z,.528,.326,.508,foot,'ashlar');
 d.block(x,y+.749,z,.219,.899,.222,moss,'timber');
 d.block(x,y+1.202,z,.538,.128,.542,granite,'timber');
 d.block(x,y+1.49,z,.363,.469,.368,wood,'boards');
 d.panel(x,y+1.497,z+.188,.27,.382,'paper','#f1d5a1');
 for(const i of [-1,1]){
  d.quad([x+i*.403,y+1.766,z+.38],[x,y+2.009,z+.38],[x,y+2.009,z-.38],[x+i*.403,y+1.766,z-.38],tile,'copper');
  d.triangle([x+i*.403,y+1.766,z+.38],[x,y+2.009,z+.38],[x,y+1.766,z+.38],dark);
 }
 d.block(x,y+1.747,z,.812,.073,.783,dark,'timber');
}

// Model only the part of the votive court readable from the public walk.
// The small stone shrine and returned figures are beside the Fudō roof.
export function kuchiire(d,{low,width}){
 d.block(0,low/2,-1.657,width,-low,3.312,granite,'ashlar');
 d.block(0,.521,-1.735,1.846,1.039,1.422,moss,'ashlar');
 d.block(0,1.032,-1.556,2.112,.14,1.671,granite,'timber');
 d.block(0,1.736,-2.183,1.579,1.453,.362,foot,'ashlar');
 for(const s of [-1,1]){
  d.block(s*.721,1.758,-1.887,.155,1.434,.592,granite,'timber','post');
  d.block(s*.958,1.415,-1.947,.491,.507,.712,moss,'ashlar');
  lanternHouse(d,1.433*s,0,-1.554);
 }
 d.block(0,2.513,-1.887,1.941,.183,1.206,moss,'timber');
 d.block(0,2.617,-1.887,2.141,.122,1.441,granite,'timber');
 smallTorii(d,0,1.321,-1.874,.912);
 for(let j=0;j<3;j++){
  const z=-.845-.218*j,y=1.129+.11*j;
  d.block(0,y-.067,z,j?1.042:2.151,.132,.238,granite,'timber');
  for(let i=j?-1:-2;i<=(j?1:2);i++)foxTrio(d,i*.321,y,z+.043);
 }
 gate(d,-.137,2.824,1.032,false,false);
 d.block(0,.638,-.485,.48,.643,.37,granite,'ashlar');
 d.block(0,.928,-.501,.949,.128,.469,moss,'timber');
}

export function fudoShelter(d,{width,depth,low}){
 d.block(0,low/2,-depth/2,width,-low,depth,granite,'ashlar');
 d.panel(0,low/2,-depth,width,-low,'ashlar',granite);
 longRoof(d,0,width,.017,depth,2.369,.597,tile);
 for(const s of [-1,1]){
  const u=s*(width/2-.142);
  for(const z of [-.21,-depth+.236])d.block(u,1.168,z,.139,2.382,.148,wood,'timber','post');
  d.block(u,2.243,-depth/2,.214,.194,depth+.129,dark,'timber');
 }
 d.panel(0,1.163,-depth+.067,width,2.343,'boards',wood);
 d.block(0,.371,-1.825,width-.326,.72,1.313,moss,'ashlar');
 d.block(0,1.248,-2.295,.796,1.217,.388,foot,'ashlar');
 d.noren(0,2.183,-.551,width-.33,.384,5,'#8d2e27','plain');
 d.block(0,.394,-.796,1.136,.786,.494,dark,'boards');
 d.panel(0,.387,-.541,.226,.412,'votive');
 for(const s of [-1,1])d.lantern(s*.598,1.637,-1.479,'#f1d1a5',.167,2.289);
}

export function waterBasin(d){
 const copper='#637671';
 for(const s of [-1,1]){
  d.block(s*.831,.881,0,.116,2.523,.112,wood,'timber','post');
  d.quad([-1.17,2.147,s*.67],[1.17,2.147,s*.67],[1.17,2.472,0],[-1.17,2.472,0],copper,'copper');
  d.block(0,2.105,s*.671,2.332,.112,.076,dark,'timber','rail');
 }
 d.block(0,2.47,0,2.443,.095,.143,copper,'timber');
 d.block(0,.124,0,1.241,1.035,.854,moss,'ashlar');
 d.quad([-.571,.65,.374],[.571,.65,.374],[.571,.65,-.374],[-.571,.65,-.374],'#69827c');
 d.block(0,.728,-.203,1.401,.044,.053,'#bdb697','timber');
 for(const x of [-.247,.237]){
  d.block(x,.792,-.213,.109,.081,.111,'#d9b586');
  d.block(x,.754,.107,.023,.031,.537,'#c19b65');
 }
}

export function courtGate(d,level,painted){
 gate(d,0,level,painted?1.522:1.341,painted,painted?'araki':null);
 for(const s of [-1,1]){
  d.block((painted?1.522:1.341)*s,-.218,0,.522,.447,.513,foot,'ashlar');
 }
}

export function entranceMarker(d){
 d.block(0,-.094,0,.864,.667,.822,foot,'ashlar');
 d.block(0,1.282,0,.443,2.086,.448,granite,'timber');
 d.panel(0,1.348,.228,.327,1.561,'arakiStone','#afada4');
}

export function directionBoard(d){
 d.block(0,.467,0,.497,1.043,.114,wood,'timber');
 d.panel(0,.514,.064,.466,.928,'guide');
}

export function forecourtMonuments(d){
 lanternHouse(d,-1.749,0,0);
 for(const [x,z,h]of [[-.498,-.099,.627],[.158,.172,1.359],[.692,-.264,.946]])memorial(d,x,z,h);
 smallTorii(d,.137,.314,.618,.534);
 d.block(0,.171,.57,1.354,.321,.494,moss,'ashlar');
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
