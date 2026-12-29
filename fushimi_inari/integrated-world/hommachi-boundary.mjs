import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {surveyHommachiLot,hommachiRow} from './hommachi-shell.mjs';
import {districtTrace,boundaryLanes,endPlaques} from './hommachi-lanes.mjs';
import {shutteredAnnex,annexFront,rearHouse} from './hommachi-workshop.mjs';
import {boundaryYards} from './hommachi-boundary-yards.mjs';
import {districtFront,cautionCones} from './hommachi-barber.mjs';

// First and opposite OSM corners, corner count, public edge, local height
// above apron, treatment, colour, optional front X. See hommachi-north.md.
// At Hie two eave corners in the source protrude 1.2 m into the asphalt.
const lots={
 829085527:[-152.992,-274.67,-142.839,-268.369,4,3,5.72,'garage','#c0ada2'],
 829085587:[-173.846,-277.664,-162.042,-271.486,4,1,5.84,'bay','#dccdb1'],
 829085526:[-152.928,-279.924,-143.258,-275.705,4,3,5.58,'roller','#bfb7ad'],
 829085586:[-172.56,-285.49,-161.312,-278.644,4,1,6.98,'laundry','#ded9d3'],
 829085532:[-153.229,-285.857,-141.489,-280.169,4,3,6.36,'cedar','#c9ba9f',-152.736],
 829085534:[-147.792,-286.225,-133.853,-292.036,4,0,6.57,'salon','#e7dace'],
 829085540:[-191.096,-291.245,-160.199,-290.321,15,7,5.64,'works','#9e948b'],
 829085535:[-147.975,-292.536,-130.524,-298.459,4,0,6.28,'bay','#c3bab0'],
 829085585:[-191.407,-297.479,-166.019,-292.837,4,1,8.17,'dentist','#d7d2c4'],
 829085584:[-188.715,-303.357,-165.28,-298.648,4,1,9.66,'flats','#e3e1dc'],
 829085568:[-177.048,-311.951,-162.224,-305.561,4,1,7.09,'shibata','#e4dcce'],
 829085539:[-152.189,-315.858,-143.587,-309.357,4,3,5.27,'cornerStore','#dbd4c6'],
 776271273:[-163.903,-327.858,-160.837,-322.448,6,4,6.31,'barber','#dfdacf',-158.919],
 829085571:[-167.36,-333.758,-159.597,-328.804,4,1,7.21,'flats','#d4ccc1'],
 718055802:[-149.836,-331.665,-140.02,-331.855,8,1,6.47,'eaves','#d5c69f',-152.06],
 718055808:[-152.563,-349.165,-137.146,-344.701,4,3,6.19,'bay','#e1dbce'],
 829085577:[-166.94,-352.838,-160.025,-346.782,4,1,6.04,'roller','#d9c7a5',-160.96],
 718055811:[-153.293,-355.042,-141.854,-350.334,4,3,6.27,'laundry','#ded8cc'],
 718055812:[-148.695,-362.2,-153.485,-356.534,8,4,5.73,'atelier','#c5b099'],
 626177627:[-153.229,-384.553,-145.576,-376.405,8,7,11.67,'flats','#e6ddd5']
};

function front(d,lot){
 if(lot.kind==='storehouse')annexFront(d,lot.w);
 else if(lot.kind==='eaves')rearHouse(d,lot.w,lot.h);
 else return districtFront(d,lot);
 return true;
}

export function buildHommachiBoundary(root,features,surfaces,shops,parking,colliders=[]){
 const name='Hommachi · Inari Han’eikai',existing=root.getObjectByName(name);
 if(existing)return existing.userData;
 const empty={built:false,builtIds:[]};
 if(!shops?.built||!parking?.streetMaterial||!parking.pools)return empty;
 const material=root.children.find(g=>g.userData===shops)?.children[0]?.material;
 const trace=districtTrace(features,surfaces);
 if(!trace||!material||!surfaces.terrainHeight)return empty;
 const used=new Set();
 for(const g of root.children)for(const id of g.userData.builtIds??[])used.add(id);
 const row=[];
 for(const b of features.buildings){
  if(used.has(b.id))continue;
  const lot=surveyHommachiLot(b,lots[b.id.slice(4)],trace,surfaces.terrainHeight);
  if(!lot)continue;
  used.add(b.id);row.push(lot);
 }
 if(!row.length)return empty;
 const pending=[],group=new THREE.Group(),d=merchantDisplay([0,0],[0,1],0);
 group.name=name;
 endPlaques(d,surfaces.height);
 cautionCones(d,trace.axis,pending);
 const builtIds=row.map(s=>s.id),annex=shutteredAnnex(features,trace,surfaces.terrainHeight);
 const far=boundaryYards(group,trace,parking,pending,builtIds,d,Boolean(annex));
 const near=row.filter(s=>s.mid[1]>-335),north=row.filter(s=>s.mid[1]<=-335);
 if(annex)north.push(annex);
 if(near.length)hommachiRow(group,name+' · fronts',material,near,trace,pending,front,d.finish());
 if(north.length)hommachiRow(group,name+' · kiln row',material,north,trace,pending,front,far);
 const distant=boundaryLanes(group,trace,parking,surfaces,pending);
 let triangles=0;
 for(const {geometry:g}of group.children)triangles+=(g.index??g.attributes.position).count/3;
 group.userData={built:true,builtIds,annex:annex?.id,triangles,distant,drawBatches:group.children.length,
  collidersAdded:pending.length,provenance:'OSM and PLATEAU, 2013 street reference. See docs/hommachi-north.md.'};
 colliders.push(...pending);root.add(group);
 return group.userData;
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
