// Rows follow the aerial photograph. The exact stalls, occupied spaces,
// paint wear and vehicle mix are scenic choices inside the mapped lots.
// Origin is the middle of the westernmost stall. v grows toward the aisle.
export const lotRows=[
 {x:-139.36,z:24.776,n:21,yaw:.056,d:-1,cars:[[2,'van',0],[3,'kei',3],[11,'sedan',4],[17,'van',2]]},
 {x:-122.36,z:46.41,n:7,yaw:0,d:-1,cars:[[1,'sedan',2]]},
 {x:-93.87,z:38.53,n:12,yaw:.051,d:1,cars:[[1,'van',1],[6,'kei',0]]},
 {x:-51.41,z:16.414,n:11,yaw:.044,d:1,cars:[[5,'van',3]]},
 {x:-51.41,z:29.54,n:11,yaw:.044,d:-1,cars:[[1,'sedan',0]]},
 {x:-51.19,z:34.76,n:11,yaw:.044,d:1,cars:[]},
 {x:-51.41,z:48.875,n:12,yaw:.036,d:-1,cars:[]},
 {x:-51.23,z:62.635,n:11,yaw:.034,d:-1,cars:[]},
 // The pay lot north of the torii is a separate parcel.
 {x:-150.954,z:-10.689,n:12,yaw:.01,d:1,width:2.46,cars:[[2,'kei',1],[7,'sedan',3]]}
];

function rowFrame({x,z,yaw,d,width=2.52}){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 return (i,v,u=0)=>[x+(i*width+u)*c+v*d*s,z-(i*width+u)*s+v*d*c];
}

export function visitorParkingLayout(ground){
 const bays=[],places=[];
 for(const row of lotRows){
  const at=rowFrame(row);
  const {width=2.52,n,cars,d,yaw}=row;
  // Reject a changed boundary instead of seeding scenery on a building,
  // through route or exposed DEM. The same triangles seat all four tyres.
  for(let i=-.5;i<n;i++)for(const v of [-2.49,0,2.49]){
   if(!Number.isFinite(ground(...at(i,v))))return null;
  }
  bays.push({...row,at,width});
  for(const [i,kind,seed]of cars){
   const offset=kind==='kei'?-.279:.003;
   const [x,z]=at(i,offset,.102*Math.sin(i*16+seed));
   places.push({x,z,kind,seed,yaw:yaw+(d<0?Math.PI:0)+.024*Math.cos(seed*3+i),ground});
  }
 }
 return {bays,places};
}

function wheelBlock(p,at,ground,i,u){
 const pos=(du,v,h)=>{
  const [x,z]=at(i,v,u+du);
  return [x,ground(x,z)+h,z];
 };
 // Chamfered concrete stop with an ochre reflector facing the tyre.
 const end=sign=>[
  pos(.322*sign,-1.974,-.018),pos(.322*sign,-1.778,-.018),
  pos(.274*sign,-1.804,.118),pos(.274*sign,-1.949,.118)
 ];
 const a=end(-1),b=end(1);
 const tint=i%3===0?'#9f9e91':'#aeada3';
 for(let j=0;j<4;j++){
  if(j===0)continue;
  if(j===1)p.quad(a[1],b[1],b[2],a[2],'#fff','reflector',.57,.98);
  else p.quad(a[j],b[j],b[(j+1)%4],a[(j+1)%4],tint,'paper',.85,j===3?.58:.98);
 }
 p.quad(...a,tint);p.quad(...b,tint);
}

export function markBays(p,ground,rows){
 for(const {at,n,width} of rows){
  const point=(i,v,u=0)=>{
   const [x,z]=at(i,v,u);
   return [x,ground(x,z)+.012,z];
  };
  const line=(i,l,r,a,b,paint)=>{
   const q=(u,v)=>point(i,v,u);
   p.quad(q(l,a),q(r,a),q(r,b),q(l,b),paint,'paper',.83,1);
  };
  for(let i=0;i<=n;i++){
   const tint=['#e2e2d2','#efe9d8','#d3d0c5'][(i+n)%3];
   for(let j=-2;j<2;j++)line(i-.5,-.04,.04,1.228*j,1.228*(j+1),tint);
   if(i===n)break;
   for(const u of [-.658,.658])wheelBlock(p,at,ground,i,u);
   line(i,-width/2+.04,width/2-.04,-2.456,-2.385,tint);
   line(i,-width/2+.04,-width/2+.318,2.392,2.456,tint);
   line(i,width/2-.318,width/2-.04,2.392,2.456,tint);
  }
 }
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
