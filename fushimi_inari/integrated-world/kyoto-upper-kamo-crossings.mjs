import {points} from './kyoto-gojo-kamo-profile.mjs';
import {bridgeSpan} from './kyoto-gojo-kamo-crossings.mjs';
import {riverY} from './kyoto-upper-kamo-profile.mjs';

// Deck widths in metres, Kyoto municipal bridge inventory. Split carriageways
// on Oike and Imadegawa give a single deck halfway between the road axes.
// https://www.city.kyoto.lg.jp/kensetu/cmsfiles/contents/0000296/296183/R712bessatu04.pdf
const lower=[
 ['Sanjō',27794399,16.7,4.09,2,[.254,.499,.751]],
 ['Oike',27794268,29.8,10.36,0,[.32,.67],27794277],
 ['Nijō',27574821,12.6,3.78,2,[.333,.667]],
 ['Marutamachi',318977729,22.8,7.452,3,[.33,.67]]
];
const upper=[
 ['Kōjin',30113394,10.7,3.35,2,[.323,.667]],
 ['Kamo',25144483,23.2,7.59,3,[.219,.41,.593,.78],272793963],
 ['Demachi',24042402,12.6,3.33,2,[.335,.64]],
 ['Kawai',24042400,10.9,3.12,2,[.333,.647]]
];
export function upperBridges(paths,gyoen){
 function ends(id){
  const line=points(paths,id);
  if(line[0][0]>line.at(-1)[0])line.reverse();
  return [line[0],line.at(-1)];
 }
 return (gyoen?upper:lower).map(([name,id,width,road,index,slots,pair])=>{
  const line=ends(id);
  if(pair){
   const second=ends(pair);
   for(const [i,p]of line.entries())for(let j=0;j<2;j++)p[j]=(p[j]+second[i][j])*.5;
  }
  // The historic bridge over the west walk has a single sidewalk
  // on the north. Its road centre is offset from the structural axis.
  const offset=id===30113394?-1.19:0;
  return bridgeSpan(line,{name,id,index,slots,n:slots.length+1,road,water:riverY,
   lo:-width/2+offset,hi:width/2+offset,
   split:id===24042400?{x:-83,z:-6966}:undefined});
 });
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
