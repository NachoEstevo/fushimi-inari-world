// Urasando and the three asphalt ribbons meet on OSM node 717498947.
// Match both observed centreline gradients across their overlap. A transverse
// grade here closes a 13 cm gap on the north edge of the Keihan approach.
const roads=['way/79699849','way/79699850','way/57832384','way/1057050892'];
const walks=['way/1057050893','way/1057050894','way/1057050895'];

export function hommachiJunction(paths,ground){
 const corner=roads.map(id=>{
  const p=paths.find(p=>p.id===id);
  return p?.points[p.nodeIds?.indexOf(717498947)];
 });
 if(!corner.every(q=>q&&Math.hypot(q[0]+157.252,q[2]+85.95)<.01))return null;
 return ground(corner[0][0],corner[0][2])+.14;
}

// A side street meets the six metre carriageway at its centre. Match the
// crown for the first two segments before resuming the uphill survey.
// The service street at the tea house runs in the opposite direction.
export function tieHommachiDrives(segments){
 for(const [id,x,z,endX,endZ,reverse]of [
  ['way/626313863',-157.198,31.926,-143.727,31.234,false],
  ['way/223276668',-157.161,-230.943,-143.738,-230.455,true],
  ['way/105449714',-157.024,-264.428,-143.596,-263.98,false],
  ['way/223276772',-155.61,-317.895,-168.928,-319.132,false],
  ['way/127324443',-159.706,-387.503,-146.355,-388.038,true],
  ['way/223276697',-160.354,-411.392,-146.945,-411.713,false],
  ['way/1034370623',-160.819,-427.589,-174.061,-427.385,true],
  ['way/1034370623',-161.585,-453.761,-174.828,-453.808,false],
  ['way/127324369',-162.023,-468.944,-148.591,-469.368,true],
  ['way/222868377',-163.921,-535.469,-177.173,-535.336,true],
  ['way/222868373',-164.021,-538.742,-151.084,-539.343,true]
 ]){
  const road=segments.filter(s=>s.id===id);
  const drive=reverse?road.reverse().slice(0,9):road.slice(0,9);
  if(drive.length!==9||drive.some(s=>s.stair))continue;
  const a=reverse?drive[0].b:drive[0].a,b=reverse?drive[8].a:drive[8].b;
  if(Math.hypot(a[0]-x,a[2]-z,b[0]-endX,b[2]-endZ)>.025)continue;
  const start=reverse?'yb':'ya',end=reverse?'ya':'yb';
  const v=drive[0][start],rise=drive[8][end]-v;
  const at=i=>v+rise*Math.max(0,i-2)/7;
  drive.forEach((s,i)=>{s[start]=at(i);s[end]=at(i+1);});
  // The north end climbs at 3.5%. A level mouth alone leaves a step
  // at its south lip. Carry the main road slope across the full drive
  // width, easing the crossfall to zero well beyond the gutter.
  if(z> -260)continue;
  const main=segments.find(s=>s.id==='way/57832384'&&s.a[2]>=z&&s.b[2]<z);
  if(!main||main.stair)continue;
  const grade=(main.yb-main.ya)/(main.b[2]-main.a[2]);
  const bank={x,z,grade,bearing:(b[2]-z)/(b[0]-x)};
  for(const s of drive.slice(0,6))s.hommachiBank=bank;
 }
}

export function driveGrade(x,z,original,bank){
 const dx=x-bank.x,dz=z-bank.z-dx*bank.bearing;
 const weight=Math.min(1,Math.max(0,(7.4-Math.abs(dx))/4.4));
 return original+bank.grade*dz*weight;
}

export function cornerSegment(s){
 return Math.abs(s.a[0]+157.252)<10&&Math.abs(s.a[2]+85.95)<10&&
  !s.stair&&(roads.includes(s.id)||walks.includes(s.id));
}

export function cornerGrade(x,z,original,level){
 const a=x+157.252,b=z+85.95;
 const plane=level+a*.0248-b*.0171;
 const t=Math.max(0,Math.min(1,(Math.max(Math.abs(a),Math.abs(b))-4.63)/3.38));
 return plane+(original-plane)*t;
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
