import {ShapeUtils,Vector2} from 'three';
import {appendSuginoyaCounter,appendGanrikiBales} from './trail-shop-counterwares.mjs';
import {shopPrintUv} from './trail-shop-signs.mjs';

// Linear RGB modulation, packed into the existing opaque batches. These
// finishes share the cedar grain and mineral relief maps with nearby buildings.
const finish={
 cedar:{kind:'timber',tint:[100,76,59]},joinery:{kind:'timber',tint:[63,48,39]},
 stone:{kind:'mineral',tint:[68,72,64]},coping:{kind:'mineral',tint:[116,114,99]},
 tatami:{kind:'timber',tint:[225,201,148]},
};
const shops=new Map([
 ['way/301527780',{kind:'hyotei',name:'Hyōtei',route:'way/649037626',a:[661.129,-280.347],b:[647.099,-283.564],corners:4,eave:2.68,material:'plaster',
   source:'https://blog-imgs-90.fc2.com/k/y/o/kyoto1966/370-13.jpg'}],
 ['way/301554311',{kind:'ganriki',name:'Ganriki-tei',route:'way/60272187',a:[973.581,-235.329],b:[980.833,-239.326],corners:4,eave:2.64,material:'timber',
   source:'https://livingkyo.com/wp-content/uploads/2019/08/300_22.png'}],
 ['way/301554317',{kind:'suginoya',name:'Suginoya',route:'way/60272187',a:[919.056,-189.121],b:[927.422,-194.642],corners:6,eave:2.48,material:'timber',
   source:'https://gajalife.com/wp-content/uploads/2020/10/fushimi-37-s.jpg'}],
]);
export const isTrailShop=building=>shops.has(building.id);

// Each documented public edge is oriented left-to-right as seen from the route.
// Do not attach a facade to a different edge if the source polygon changes.
export function trailShopFront(building){
 const spec=shops.get(building?.id);
 if(!spec||building.points?.length!==spec.corners+1||building.tags?.amenity!=='cafe')return null;
 const ring=building.points.slice(0,-1);
 const matches=(p,q)=>Math.hypot(p[0]-q[0],p[2]-q[1])<.15;
 const edge=ring.findIndex((p,i)=>{
  const q=ring[(i+1)%ring.length];
  return matches(p,spec.a)&&matches(q,spec.b)||matches(p,spec.b)&&matches(q,spec.a);
 });
 if(edge<0)return null;
 const a=ring.find(p=>matches(p,spec.a)),b=ring.find(p=>matches(p,spec.b));
 return {kind:spec.kind,route:spec.route,source:spec.source,a:[a[0],a[2]],b:[b[0],b[2]],edge};
}

export function appendTrailShop({building,ring,ground,append,approachHeight}){
 const front=trailShopFront(building);
 if(!front)return null;
 const spec=shops.get(building.id),{edge}=front;
 const a=[front.a[0],0,front.a[1]],b=[front.b[0],0,front.b[1]];
 const width=Math.hypot(b[0]-a[0],b[2]-a[2]),ux=(b[0]-a[0])/width,uz=(b[2]-a[2])/width;
 const plan=ring.map(p=>[(p[0]-a[0])*ux+(p[2]-a[2])*uz,(p[0]-a[0])*uz-(p[2]-a[2])*ux]);
 const depth=Math.max(...plan.map(p=>p[1])),grade=ring.map(p=>ground(p[0],p[2]));
 if(depth<2.8||plan.some(p=>p[1]<-.15)||!grade.every(Number.isFinite))return null;
 const at=(u,y,v)=>[a[0]+u*ux+v*uz,y,a[2]+u*uz-v*ux];
 const door=at(width*.5,0,-.16),floor=Number.isFinite(approachHeight)?approachHeight+.035:ground(door[0],door[2])+.07;
 const base=Math.min(floor,...grade)-.12,ridge=depth*.5;
 const declared=Number.parseFloat(building.tags.height),levels=Number.parseFloat(building.tags['building:levels']);
 const height=Number.isFinite(declared)?declared:Number.isFinite(levels)?3*levels:spec.eave+Math.min(1.15,ridge*.24);
 const rise=Math.min(height-spec.eave,ridge*.24);
 if(!Number.isFinite(floor)||rise<0)return null;
 const roofY=v=>floor+height-rise*Math.abs(v-ridge)/ridge;
 const quad=(kind,p,q,r,s,print)=>{
  const surface=finish[kind]?.kind??kind,tint=finish[kind]?.tint;
  const tile=surface==='timber'||surface==='plaster'?1:3;
  const u=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])/tile,v=Math.hypot(r[0]-q[0],r[1]-q[1],r[2]-q[2])/tile;
  const uv=print?[[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>shopPrintUv(print,x,y)):[[0,0],[u,0],[u,v],[0,v]];
  const pts=[p,q,r,s];for(const i of [0,1,2,0,2,3])append(surface,pts[i],uv[i],tint);
 };
 // Local coordinates in metres with depth increasing into the footprint.
 const P=(u,y,v)=>at(u,floor+y,v);
 const face=(kind,u0,u1,y0,y1,v,print)=>quad(kind,P(u0,y0,v),P(u1,y0,v),P(u1,y1,v),P(u0,y1,v),print);
 const end=(kind,u,y0,y1,v0,v1)=>quad(kind,P(u,y0,v0),P(u,y0,v1),P(u,y1,v1),P(u,y1,v0));
 const shelf=(kind,u0,u1,y,v0,v1)=>quad(kind,P(u0,y,v0),P(u1,y,v0),P(u1,y,v1),P(u0,y,v1));
 const wall=(p,q)=>{
  const [u,v]=p,[s,t]=q;quad(spec.material,at(u,base,v),at(s,base,t),at(s,roofY(t),t),at(u,roofY(v),v));
 };
 const split=(p,q)=>{const t=(ridge-p[1])/(q[1]-p[1]);return [p[0]+(q[0]-p[0])*t,ridge];};
 for(let i=0;i<plan.length;i++){
  if(i===edge)continue;
  const p=plan[i],q=plan[(i+1)%plan.length];
  if((p[1]-ridge)*(q[1]-ridge)<0){const seam=split(p,q);wall(p,seam);wall(seam,q);}else wall(p,q);
 }
 for(const side of [-1,1]){
  const half=[];
  for(let i=0;i<plan.length;i++){
   const p=plan[i],q=plan[(i+1)%plan.length];
   if((p[1]-ridge)*side>=0)half.push(p);
   if((p[1]-ridge)*(q[1]-ridge)<0)half.push(split(p,q));
  }
  for(const tri of ShapeUtils.triangulateShape(half.map(([x,y])=>new Vector2(x,y)),[])){
   for(const j of tri){const [u,v]=half[j];append('roof',at(u,roofY(v),v),[u/3,v/3]);}
  }
 }
 const porch=spec.kind==='suginoya'?1.28:spec.kind==='ganriki'?.82:.55,eave=height-rise;
 function board(kind,u0,u1,y,v0,v1,thickness){
  shelf(kind,u0,u1,y,v0,v1);shelf(kind,u0,u1,y-thickness,v0,v1);
  face(kind,u0,u1,y-thickness,y,v0);face(kind,u0,u1,y-thickness,y,v1);
  end(kind,u0,y-thickness,y,v0,v1);end(kind,u1,y-thickness,y,v0,v1);
 }
 function post(u,v,y0,y1,w,d){
  // Both ends meet the supported board or floor and have no exposed cap.
  face('joinery',u,u+w,y0,y1,v);face('joinery',u,u+w,y0,y1,v+d);
  end('joinery',u,y0,y1,v,v+d);end('joinery',u+w,y0,y1,v,v+d);
 }
 function brace(u,y,v0,v1){
  const w=.052,drop=.25;
  for(const x of [u,u+w]){
   const a=P(x,y,v0),b=P(x,y,v1),c=P(x,y-drop,v1);
   for(const [p,uv] of [[a,[0,0]],[b,[1,0]],[c,[1,1]]])append('timber',p,uv,finish.joinery.tint);
  }
  quad('joinery',P(u,y,v0),P(u+w,y,v0),P(u+w,y-drop,v1),P(u,y-drop,v1));
 }
 // A closed stone toe follows the slope at each end of the porch. Coping
 // slabs cover the full width, including the former gap above the apron.
 const sections=Math.ceil(width/1.05),low=c=>Math.min(-.12,ground(c[0],c[2])-floor-.13);
 for(let i=0;i<sections;i++){
  const left=width*i/sections,right=width*(i+1)/sections;
  const g0=low(P(left,0,0)),g1=low(P(right,0,0));
  quad('stone',P(left,g0,0),P(right,g1,0),P(right,-.068,0),P(left,-.068,0));
  // The closed body under narrow seams remains visible as mortar.
  shelf('stone',left,right,-.006,0,porch);
  board('coping',left+.004,right-.004,.012,0,porch,.082);
 }
 for(const u of [0,width]){
  const foot0=low(P(u,0,0)),foot1=low(P(u,0,porch));
  quad('stone',P(u,foot0,0),P(u,foot1,porch),P(u,-.067,porch),P(u,-.067,0));
  end(spec.material,u,0,eave,0,porch);
 }
 if(spec.kind==='hyotei'){
  face('plaster',0,width*.23,0,eave,porch);
  face('cedar',width*.83,width,0,eave,porch);
 }else if(spec.kind==='ganriki'){
  face('cedar',0,width*.18,0,eave,porch);face('cedar',width*.445,width,0,eave,porch);
 }else face('cedar',0,width,0,eave,porch+.68);
 // Closed soffit, projecting rafters and gutter lip. The shelf, windows and
 // porch posts stay on the building side of the registered footprint edge.
 const drip=-.13,lip=eave-.13;
 quad('timber',P(0,lip,drip),P(width,lip,drip),P(width,eave+.02,porch),P(0,eave+.02,porch));
 quad('roof',P(0,eave-.045,drip),P(width,eave-.045,drip),P(width,eave,0),P(0,eave,0));
 face('roof',0,width,lip-.035,eave-.045,drip);
 for(let u=.38;u<width-.1;u+=.68){
  quad('timber',P(u,lip-.045,drip+.02),P(u+.055,lip-.045,drip+.02),P(u+.055,eave-.02,porch),P(u,eave-.02,porch));
 }
 const glass=(u0,u1,lo,hi,v,count)=>{
  face('glazing',u0,u1,lo,hi,v);
  for(const y of [lo,hi])face('timber',u0-.04,u1+.04,y-.034,y+.034,v-.035);
  for(let i=0;i<=count;i++){const u=u0+(u1-u0)*i/count;face('timber',u-.026,u+.026,lo,hi,v-.035);}
  board('cedar',u0-.05,u1+.05,lo-.04,v-.135,v+.015,.042);
 };
 const print=(patch,u0,u1,y0,y1,v)=>face('shop-print',u0,u1,y0,y1,v,patch);
 function sign(patch,u,y){
  // The box has signs facing both directions of travel, as in the photographs.
  const wide=.29,deep=.34,bottom=y-.65,v=.13;
  for(const along of [u,u+wide]){
   const front=along===u?v+deep:v,back=along===u?v:v+deep;
   quad('shop-print',P(along,bottom,front),P(along,bottom,back),P(along,y,back),P(along,y,front),patch);
  }
  print(patch,u,u+wide,bottom,y,v);shelf('timber',u,u+wide,bottom,v,v+deep);
  end('timber',u+wide*.5,y,eave-.05,v+.1,v+.14);
 }
 if(spec.kind==='hyotei'){
  // The 2016 cross-lane and interior photos show an open central room on
  // raised mats, low tables, hanging menus and timber sash to the valley.
  // The grey sliding windows in the 2019 close-up belong to the uphill end.
  // https://blog-imgs-90.fc2.com/k/y/o/kyoto1966/370-14.jpg
  glass(.30,width*.21,.74,2.04,porch-.035,3);
  const left=width*.23,right=width*.83,rear=porch+2.36;
  board('cedar',left,right,.36,porch-.19,rear,.36);
  board('tatami',left+.08,right-.08,.379,porch-.06,rear-.08,.019);
  face('cedar',left,right,0,eave,rear);
  for(const u of [left,right])end('cedar',u,.36,eave,porch,rear);
  face('cedar',left,right,2.25,eave,porch);
  glass(left+.15,right-.14,1.08,2.02,rear-.036,7);
  for(const u of [left,left+1.06,right-.97,right-.11])post(u,porch-.035,.36,2.30,.11,.14);
  for(const u of [left+1.50,left+4.40]){
   board('cedar',u,u+1.26,.75,porch+1.08,porch+1.74,.067);
   for(const off of [.10,1.10])for(const v of [porch+1.14,porch+1.56])post(u+off,v,.379,.689,.06,.095);
  }
  // A recessed doormat and two short handwritten menu curtains.
  quad('shop-print',P(left+2.01,.381,porch),P(left+3.48,.381,porch),P(left+3.48,.381,porch+.67),P(left+2.01,.381,porch+.67),'cushion');
  print('udon',left+.31,left+.71,1.50,2.23,porch+.04);
  print('amazake',right-.90,right-.61,1.64,2.23,porch+.06);
  const x=width*.225;
  const pipe=(u,y0,y1,radius)=>{
   for(let i=0;i<8;i++){
    const ang=i*Math.PI/4,beta=(i+1)*Math.PI/4;
    const p=(theta,y)=>P(u+radius*Math.cos(theta),y,.13+radius*Math.sin(theta));
    quad('timber',p(ang,y0),p(beta,y0),p(beta,y1),p(ang,y1));
   }
  };
  pipe(x,.06,lip,.052);
  for(const y of [.55,1.74])pipe(x,y,y+.039,.06);
  sign('hyotei',width*.19,lip-.08);
 }else if(spec.kind==='ganriki'){
  // Glazed and notice-lined timber storefront opens inward to a shaded bay.
  glass(width*.46,width-.21,.22,2.28,porch-.035,3);
  const open0=width*.18,open1=width*.445;
  face('joinery',open0,open1,0,eave,porch+1.1);
  shelf('cedar',open0,open1,.026,.16,porch+1.1);
  for(const u of [open0,open1])end('cedar',u,.015,eave,porch,porch+1.1);
  face('joinery',open0,open1,2.22,eave,.18);
  for(const y of [1.12,1.54])board('cedar',open0+.06,open1-.06,y,porch+.69,porch+1.075,.05);
  for(const u of [.05,width*.445,width-.14])post(u,.16,.012,lip,.09,.10);
  board('cedar',.15,width*.40,.72,.26,.70,.075);
  for(const u of [.27,width*.21,width*.38]){
   post(u,.59,.014,.653,.075,.085);brace(u,.645,.31,.60);
  }
  appendGanrikiBales({P,quad,append,x:width*.29});
  print('notices',width*.51,width*.77,.87,2.02,porch-.087);
  print('cards',width*.78,width*.93,.85,1.66,porch-.088);
  sign('ganriki',width*.49,lip-.03);
 }else{
  // Post-and-beam counter under the broad shed, with the shop's named cedar
  // plank and veneer postcards documented by the timber merchant in 2012.
  glass(.33,width*.21,.79,1.93,porch-.04,2);
  glass(width*.69,width*.90,.91,1.96,porch-.04,2);
  const rear=porch+.64,opening0=width*.23,opening1=width*.66;
  for(const u of [0,width])end('cedar',u,.01,eave,porch,rear+.04);
  for(const u of [opening0,opening1])end('joinery',u,.43,2.09,porch-.045,rear);
  face('cedar',0,width,.015,.42,porch-.015);
  face('joinery',0,width,2.09,2.27,porch-.08);
  shelf('cedar',opening0,opening1,.43,porch,rear);
  for(const y of [.87,1.32,1.71]){
   board('cedar',opening0+.06,opening1-.09,y,rear-.39,rear,.045);
  }
  for(let i=0;i<5;i++){
   const u=opening0+.22+i*.67;
   face('timber',u,u+.07,.46,2.08,rear-.015);
  }
  for(const u of [.16,width*.48,width-.22])post(u,.07,.012,lip,.083,.10);
  const left=width*.22,right=width*.73;
  board('cedar',left,right,.78,.24,.86,.082);
  for(const u of [left+.07,(left+right)/2,right-.15]){
   post(u,.32,.012,.698,.076,.09);post(u,.71,.012,.698,.076,.09);
   brace(u,.697,.36,.71);
  }
  board('joinery',left+.07,right-.07,.615,.69,.77,.086);
  print('suginoya',width*.75,width*.75+.42,.27,2.20,porch-.06);
  // The cedar postcards hang in a two-column sleeve beneath the eave.
  const rack=left+.42;
  print('cards',rack,rack+.43,1.14,1.88,.42);
  for(const u of [rack+.04,rack+.39])end('timber',u,1.88,lip,.42,.435);
  appendSuginoyaCounter({P,quad,append,x:left+1.06});
 }
 return {id:building.id,kind:spec.kind,name:spec.name,material:spec.material,route:spec.route,source:spec.source,
  edge,facadeWidth:width,frontFloor:floor,base,roof:floor+height,height,windowFaces:spec.kind==='hyotei'?5:spec.kind==='ganriki'?3:4,
  dimensions:'OSM footprint and photographed street face. Height, pitch, joinery and unseen rear are inferred.'};
}
