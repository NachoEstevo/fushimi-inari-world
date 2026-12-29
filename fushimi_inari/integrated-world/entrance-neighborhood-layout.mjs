import {matchesStreetSurvey} from './keihan-street-survey.mjs';
import {inariStreetParcel} from './inari-street-survey.mjs';

// Survey controls for the little metal shed and the returns on the alley.
// The shed has no CityGML match. The 103 match has under 50% overlap.
const parking={
 'way/305215301':[-84.428,53.578,-90.467,50.25,4,3.16,'shed',true],
 'way/795552619':[-115.134,80.384,-111.038,80.406,8,4.6,'wing'],
 'way/795552102':[-109.25,79.571,-101.067,87.497,10,3.5,'store'],
 'way/795552103':[-95.065,79.749,-87.721,82.321,8,6.2,'house',true],
 'way/795552622':[-95.183,85.928,-90.412,94.132,4,6.6,'return']
};

function parkingRecord(b,points,alley){
 const row=parking[b.id];
 if(!row||b.tags?.building!=='yes'||b.tags.height||b.tags['building:levels']||!matchesStreetSurvey(points,row))return null;
 if(row[6]!=='shed'&&!alley)return null;
 const height=row[5],heightSource=row[7]?'estimated from roof and adjacent lots':'PLATEAU 2025 measured height';
 return {id:b.id,points,height,heightSource,parking:row[6],publicFacadeEdge:null};
}

// Retain the three remaining authored southern shop assets pending source-led replacement.
// These positions are only an overlap exclusion, never geographic authority.
const oldShopCenters=[[-89.16,20.07],[-78.68,19.45],[-68.70,18.85]];
export function entranceNeighborhoodLayout(features){
 const records=[],skipped=[];
 const alley=features.paths?.find(p=>p.id==='way/305218202')?.points;
 const verified=alley?.length===5&&alley[1][0]===-119.458&&alley[1][2]===78.035&&alley[2][0]===-95.968&&
  alley[2][2]===78.903&&alley[3][0]===-96.223&&alley[3][2]===97.182;
 for(const building of features.buildings){
  if(building.tags?.building==='roof')continue; // An open mapped canopy does not justify solid walls.
  const points=building.points.slice(0,-1);if(points.length<3)continue;
  const cx=points.reduce((n,p)=>n+p[0],0)/points.length,cz=points.reduce((n,p)=>n+p[2],0)/points.length;
  const lot=parkingRecord(building,points,verified);
  if(lot){records.push({...lot,center:[cx,cz]});continue;}
  const station=inariStreetParcel(building.id,points);
  const north=cx>=-160&&cx<=-18&&cz>=-100&&cz<=0,south=cx>=-160&&cx<=-20&&cz>=20&&cz<=65;if(!north&&!south&&!station)continue;
  // Conservative rectangle tests cover each retained shop's approximately
  // 4.2m world-X depth and 6.2m world-Z frontage, plus its awning.
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[2]);
  const overlaps=oldShopCenters.some(([sx,sz])=>Math.min(...xs)<sx+3&&Math.max(...xs)>sx-3&&Math.min(...zs)<sz+3.6&&Math.max(...zs)>sz-3.6);
  if(overlaps){skipped.push(building.id);continue;}
  const explicit=Number.parseFloat(building.tags?.height),levels=Number.parseFloat(building.tags?.['building:levels']);
  const photographedMinami=building.id==='way/260121332',photographedGishikiden=building.id==='way/223276575';
  const measured=station?.measured&&!(explicit>0)?station.measured:null;
  const height=measured??(photographedGishikiden?16:photographedMinami?5.2:Number.isFinite(explicit)&&explicit>0?explicit:Number.isFinite(levels)&&levels>0?levels*3:4.5);
  records.push({id:building.id,points,height,publicFacadeEdge:photographedMinami?1:station?.edges[0]??null,heightSource:measured?'PLATEAU 2025 measured height':photographedGishikiden?'2021 photographs, estimated16m overall; screen bands are not storeys':photographedMinami?'2016 photograph two storeys; estimated5.2m':Number.isFinite(explicit)&&explicit>0?'OSM height':Number.isFinite(levels)&&levels>0?'OSM storeys at estimated3m':'estimated4.5m',center:[cx,cz]});
 }
 return {records,skippedLegacyShopOverlap:skipped};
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
