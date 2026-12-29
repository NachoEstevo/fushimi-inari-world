import {matchesStreetSurvey} from './keihan-street-survey.mjs';

// First and opposite X/Z, number of open-ring vertices, measured roof
// height and edges visible from the walk. See docs/omotesando-approach.md.
// Kamiya's narrow lot keeps the OSM storey estimate. The corresponding
// CityGML outline spans more than one mapped property.
const street={
 // Two measured rear lots of NPC. Their elevations belong to the approach
 // and the existing Hommachi finish, not to a new open shop recess.
 'way/795552055':[-153.293,-22.887,-140.604,-29.366,4,8.6,[]],
 'way/305214940':[-122.852,-15.574,-134.118,-28.398,4,6.4,[]],
 'way/1325611854':[-148.148,39.107,-134.647,51.786,6,6.8,[0,5,1,4],'annex'],
 'way/305215298':[-136.782,54.335,-149.79,49.047,4,11.9,[1,2,0,3],'cosmo'],
 'way/305215308':[-153.43,56.016,-136.079,61.293,4,13.5,[3,0,2,1],'salmon'],
 'way/305215309':[-119.066,61.448,-135.605,55.637,4,8.5,[1,2,3]],
 'way/305215287':[-121.793,78.079,-149.927,70.087,10,12.2,[5,4,6,9,8],'matsui'],
 'way/1325603036':[-149.89,71.1,-138.433,75.096,4,null,[0,1,3],'kamiya'],
 'way/305215290':[-152.417,76.387,-136.827,79.694,4,10.5,[3,0,2],'kirin'],
 'way/305215320':[-120.644,100.321,-144.709,110.184,8,16.4,[6,7,1,2,3,0],'apartments'],
 'way/305286270':[-139.518,133.494,-132.85,139.962,4,5,[3,0,2],'jizo'],
 'way/305286245':[-137.037,144.493,-139.026,140.274,4,2.9,[1,2,0],'gate']
};

export function inariStreetParcel(id,points){
 const spec=street[id];
 if(!matchesStreetSurvey(points,spec))return null;
 const [,,,,,measured,edges,kind]=spec;
 return {measured,edges,kind};
}

export const atInariBend=(x,z)=>x> -165&&x< -114&&z>96&&z<205&&(z<161||x< -135);

// The road changes sides of the railway at the chapel. Existing 10 m
// terrain vertices interpolate the edge behind these short street blocks.
export function inariBendFinish(features,smooth){
 const verified=id=>{
  const b=features.buildings?.find(b=>b.id===id);
  return b?.points&&inariStreetParcel(id,b.points.slice(0,-1));
 };
 if(!verified('way/305286270')||!verified('way/305286245')||!verified('way/305215320'))return null;
 const junction=features.paths?.find(p=>p.id==='way/52908154')?.points?.at(-1);
 if(!junction||Math.hypot(junction[0]+144.85,junction[2]-126.36)>.03)return null;
 const street=features.paths.find(p=>p.id==='way/58060491')?.points;
 const crossing=street?.at(-2),south=street?.at(-4);
 const west=crossing&&south&&Math.hypot(crossing[0]+147.09,crossing[2]-146.385)<.03&&
  Math.hypot(south[0]+148.54,south[2]-186.16)<.03;
 return (x,z)=>{
  const shoulder=smooth(-156,-150,x)*(1-smooth(-139,-131,x))*
   smooth(96,101,z)*(1-smooth(120,129,z));
  const apron=smooth(-146,-140,x)*(1-smooth(-120,-114,x))*
   smooth(107,119,z)*(1-smooth(150,160,z));
  if(!west||z<=150||x>=-135)return Math.max(shoulder,apron);
  // Sujikaibashi-dori runs alongside the western rail before diverging.
  // Keep the nearest ballast edge clear, even on the first occupied row.
  const verge=crossing[0]+(z-crossing[2])*.444-x;
  const strip=smooth(-165,-159,x)*(1-smooth(-140,-135,x))*smooth(2.35,3.44,verge)*
   smooth(150,157,z)*(1-smooth(199,205,z));
  return Math.max(strip,apron);
 };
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
