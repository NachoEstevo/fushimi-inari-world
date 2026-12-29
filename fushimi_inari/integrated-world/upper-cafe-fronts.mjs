// Architectural motifs from firsthand 2019 photographs:
// https://livingkyo.com/2699/ (Tsujitei and Okamoto). Footprints are OSM;
// exact bay spacing, height and which edge faces the shrine are inferred.
const SHOPS=new Map([
 ['way/626313740',{shrine:'way/626313736',kind:'tsujitei'}],
 ['way/626313752',{shrine:'way/626313751',kind:'okamoto'}],
 ['way/301527776',{shrine:'way/626342335',kind:'santokutei',route:'way/649037626',corner:[715.544,-290.043],source:'https://livingkyo.com/wp-content/uploads/2019/07/200_50.png'}],
]);
export const isReferencedUpperCafe=building=>SHOPS.has(building.id);
// The exterior photos show low shopfronts; exact dimensions are not surveyed.
export const upperCafeInferredHeight=building=>SHOPS.get(building.id)?.kind==='tsujitei'?3.1:SHOPS.has(building.id)?3.3:null;

// Static opaque frontage details reuse the existing facade buckets. Dimensions
// and the depth of the joinery are inferred from the photographs, not surveyed.
export function upperCafeFront({building,buildings,ring}){
 const spec=SHOPS.get(building.id),shrine=spec&&buildings.find(b=>b.id===spec.shrine);
 if(!spec||(!spec.route&&!shrine)||ring.length<3)return null;
 const center=ring.reduce((p,q)=>[p[0]+q[0]/ring.length,p[1]+q[2]/ring.length],[0,0]);
 if(spec.route){
  // Santokutei occupies the north-facing long edge opposite its shrine.
  // Select the geographic edge, allowing reversed ring order.
  const i=ring.findIndex(p=>Math.hypot(p[0]-spec.corner[0],p[2]-spec.corner[1])<.15);
  if(i<0||ring.length!==4)return null;
  const edge=[i,(i+3)%4].find(e=>{const a=ring[e],b=ring[(e+1)%4];return Math.abs(b[0]-a[0])>9&&Math.abs(b[2]-a[2])<2;});
  if(edge===undefined)return null;
  const a=ring[edge],b=ring[(edge+1)%4],dx=b[0]-a[0],dz=b[2]-a[2];
  return {a,b,dx,dz,length:Math.hypot(dx,dz),edge,spec,center};
 }
 const target=shrine.points.reduce((p,q)=>[p[0]+q[0]/shrine.points.length,p[1]+q[2]/shrine.points.length],[0,0]);
 let best=null;
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
  if(length<2.8)continue;
  const t=Math.max(0,Math.min(1,((target[0]-a[0])*dx+(target[1]-a[2])*dz)/(length*length)));
  const distance=Math.hypot(target[0]-a[0]-t*dx,target[1]-a[2]-t*dz);
  if(!best||distance<best.distance)best={a,b,dx,dz,length,distance,edge:i};
 }
 if(!best)return null;
 return {...best,spec,center};
}

export function appendUpperCafeFront({building,buildings,ring,base,roof,append,front=upperCafeFront({building,buildings,ring})}){
 if(!front||roof-base<2.4)return null;
 const {spec,center,...best}=front;
 const {a,dx,dz,length,edge}=best,ux=dx/length,uz=dz/length;
 let nx=-uz,nz=ux;
 if(nx*(center[0]-(a[0]+best.b[0])/2)+nz*(center[1]-(a[2]+best.b[2])/2)>0){nx=-nx;nz=-nz;}
 const margin=Math.min(.3,length*.08),width=length-2*margin;
 // Existing mapped torii bases overlap this OSM roof edge at Tsujitei. Set the
 // whole reconstructed frontage back inside it, keeping the route and gates.
 const setback=spec.kind==='tsujitei'?.90:spec.route ? .26 : 0;
 const rect=(kind,u0,y0,u1,y1,offset,clothLabel=true)=>{
  const p=(u,y)=>[a[0]+ux*u+nx*(offset-setback),base+y,a[2]+uz*u+nz*(offset-setback)];
  const pts=[p(u0,y0),p(u1,y0),p(u1,y1),p(u0,y1)],uw=kind==='cloth'?1:(u1-u0)/(kind==='timber'||kind==='plaster'?1:3),vh=kind==='cloth'?1:(y1-y0)/(kind==='timber'||kind==='plaster'?1:3),uv=[[0,0],[uw,0],[uw,vh],[0,vh]];
  // The edge winding can face into the footprint. Reverse the sign's U on
  // back-facing edges so its lettering reads from the shrine side.
  if(kind==='cloth'){
   if(!clothLabel)for(const v of uv){v[0]=0;v[1]=0;}
   else if(nx* -uz+nz*ux<0)for(const v of uv)v[0]=1-v[0];
  }
  for(const i of [0,1,2,0,2,3])append(kind,pts[i],uv[i]);
 };
 // The facing shell wall is opened by mapped-building-finishes. A continuous
 // inset back and end returns close that opening within the OSM footprint.
 const point=(u,y,depth)=>[a[0]+ux*u+nx*(depth-setback),base+y,a[2]+uz*u+nz*(depth-setback)];
 const quad=(kind,points)=>{const tile=kind==='timber'||kind==='plaster'?1:3;const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))/tile;const uv=[[0,0],[dist(points[0],points[1]),0],[dist(points[0],points[1]),dist(points[1],points[2])],[0,dist(points[1],points[2])]];for(const i of [0,1,2,0,2,3])append(kind,points[i],uv[i]);};
 const shelf=(u0,u1,y,back,front)=>quad('timber',[point(u0,y,back),point(u1,y,back),point(u1,y,front),point(u0,y,front)]);
 const side=(u,y0,y1,back,front)=>quad('timber',[point(u,y0,back),point(u,y0,front),point(u,y1,front),point(u,y1,back)]);
 const inset=-.16;
 rect('plaster',0,0,length,roof-base,inset);
 const jambEnd=spec.route?setback:0;
 side(0,0,roof-base,inset,jambEnd);side(length,0,roof-base,inset,jambEnd);
 // An overhanging eave with an exposed underside and fascia. Its exact slope
 // is inferred; the source shows the shaded upper edge rather than a survey.
 const eaveY=Math.min(spec.route?2.83:2.66,roof-base-.12),eaveDepth=spec.route ? .61 : .30;
 quad('roof',[point(margin,eaveY,.01),point(length-margin,eaveY,.01),point(length-margin,eaveY-.08,eaveDepth),point(margin,eaveY-.08,eaveDepth)]);
 rect('roof',margin,eaveY-.15,length-margin,eaveY-.08,eaveDepth);
 side(margin,eaveY-.15,eaveY,.01,eaveDepth);side(length-margin,eaveY-.15,eaveY,.01,eaveDepth);
 if(spec.route){
  // The old walls extended more than a storey below the mountain shops.
  // These details are measured from the public edge, on the uphill datum.
  const bays=5,bay=width/bays;
  for(let i=0;i<bays;i++){
   const lo=margin+i*bay,hi=lo+bay;
   rect('timber',lo,.08,hi,.66,-.06);
   rect('glazing',lo,.66,hi,2.32,-.06);
   rect('timber',lo,.10,lo+.07,2.38,-.015);
   rect('timber',lo,.6,hi,.69,-.014);
   side(lo,.08,2.38,-.05,.07);
   rect('roof',lo+.04,1.97,hi-.04,2.47,.15);
  }
  for(let i=0;i<=bays*2;i++){const u=margin+i*width/(2*bays);side(u,2.58,2.66,.01,eaveDepth);}
  rect('timber',margin,2.30,length-margin,2.40,.06);
 }else if(spec.kind==='tsujitei'){
  // Dark hanging cloth over timber-framed offering shelves; simplified goods.
  rect('roof',margin,.18,length-margin,2.52,.018);
  rect('timber',margin,.20,length-margin,1.68,.025);
  for(let i=0;i<=4;i++){const u=margin+width*i/4;rect('roof',u-.035,.20,u+.035,1.72,.035);}
  for(const y of [.50,.83,1.16,1.49]){shelf(margin,length-margin,y,.03,.15);rect('roof',margin,y-.025,length-margin,y+.025,.15);}
  const cols=Math.min(24,Math.max(8,Math.floor(width/.22)));
  for(let row=0;row<3;row++)for(let i=0;i<cols;i++){
   const u=margin+width*(i+.5)/cols,w=Math.min(.055,width/cols*.25),y=.55+row*.33;
   rect(i%3?'plaster':'mineral',u-w,y,u+w,y+.17,.043);
  }
  // Dark stiles and the low opaque panels frame two separate offering racks.
  for(const u of [margin,margin+width*.5,length-margin]){
   side(u,.20,1.72,.025,.17);rect('roof',u-.035,.20,u+.035,1.72,.17);
  }
  rect('plaster',margin+.08,.20,margin+width*.5-.06,.42,.075);
  rect('plaster',margin+width*.5+.06,.20,length-margin-.08,.42,.075);
  shelf(margin,length-margin,.18,.02,.19);
  // Individual narrow dark-brown noren panels, with small open seams.
  const panels=Math.ceil(width);for(let i=0;i<panels;i++)rect('cloth',margin+width*i/panels+.015,1.72,margin+width*(i+1)/panels-.015,2.48,.19,i===Math.floor(panels/2));
 }else{
  // Glazed timber frontage and ochre valance; the pictured brick is a narrow
  // side pier, rather than a brick wall across the entire shop front.
  const pier=margin+width*.84;
  rect('roof',margin,.12,pier,2.45,.018);
  for(let i=0;i<=5;i++){const u=margin+(pier-margin)*i/5;rect('timber',u-.035,.12,u+.035,2.45,.026);}
  rect('timber',margin,.65,pier,.70,.027);rect('timber',margin,1.93,pier,1.99,.027);
  rect('awning',margin,2.02,pier,2.48,.13);
  // Set the window panels behind projecting rails and vertical stiles.
  for(let i=0;i<=5;i++){const u=margin+(pier-margin)*i/5;side(u,.12,2.02,.026,.12);rect('timber',u-.026,.12,u+.026,2.02,.12);}
  for(const y of [.65,1.93]){shelf(margin,pier,y,.026,.12);rect('timber',margin,y-.025,pier,y+.025,.12);}
  shelf(margin,pier,.12,.02,.15);
  rect('brick',pier,.12,length-margin,2.45,.018);
  for(let row=0;row<8;row++){
   const y=.12+row*.29;rect('roof',pier,y,length-margin,y+.018,.024);
   for(let u=pier+(row%2?.30:0);u<length-margin;u+=.60)rect('roof',u,y,Math.min(u+.018,length-margin),Math.min(y+.29,2.45),.025);
  }
 }
 return {id:building.id,shrine:spec.shrine,edge,kind:spec.kind,setback,facadeWidth:width,...(spec.route?{route:spec.route,windowFaces:5}:{}),source:spec.source??'https://livingkyo.com/2699/'};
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
