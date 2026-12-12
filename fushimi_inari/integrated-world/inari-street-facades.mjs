import {merchantDisplay} from './keihan-merchant-display.mjs';
import {ribbon,serviceRun} from './keihan-merchant-crossing.mjs';
import {inariStreetParcel} from './inari-street-survey.mjs';
import {salmon,matsui,kamiya,kirin} from './inari-street-shops.mjs';

const steel='#525956',white='#e4e0d9',cedar='#795343',wood='#4e362f';
const counter={salmon,matsui,kamiya,kirin};

// The apartment photograph places the small round opening high on the
// building immediately north of it. The long side faces a staff driveway.
// Keep the secondary annex closed, with no speculative entrance or name.
function secondAnnex(d,w,h,side){
 const street=side===0;
 d.panel(0,h/2,.076,w-.016,h-.121,'wall',street?'#ba8b73':'#bf9f81');
 d.panel(0,.007,.089,w,1.898,'tile','#a69c88');
 d.block(0,.976,.114,w,.115,.252,wood,'board');
 d.block(0,3.002,.29,w+.114,.171,.611,wood,'board');
 d.block(0,h-.187,.326,w+.276,.392,.653,steel,'shutter');
 d.block(0,h-.409,.212,w+.193,.111,.411,wood,'board');
 const bays=street?4:Math.max(2,Math.round(w/3.654)),step=w/bays;
 for(let j=0;j<=bays;j++){
  const x=(j-bays/2)*(step-.022);
  d.block(x,h*.451,.122,.106,h*.927,.173,wood,'board','post');
  d.block(x,h-.573,.261,.098,.177,.396,cedar,'board');
  if(j===bays)continue;
  d.panel(x+step/2,1.921,.093,step-.136,1.762,j===0&&!street?'lattice':'slats',white);
  if(!street){
   d.panel(x+step/2,4.641,.089,step-.118,2.942,'linen','#dfc5a6');
   d.block(x+step/2,4.88,.142,step*.648,1.219,.123,wood,'lattice');
   d.block(x+step/2,4.213,.176,step*.706,.108,.248,wood,'board');
  }
 }
 if(street){
  // Circular window with a shallow reveal and stepped timber edge.
  for(let i=0;i<20;i++){
   const p=(j,r,z)=>[Math.cos(j*Math.PI/10)*r,4.816+Math.sin(j*Math.PI/10)*r,z];
   d.quad(p(i,.682,.282),p(i,.775,.261),p(i+1,.775,.261),p(i+1,.682,.282),wood);
   d.quad(p(i,.682,.222),p(i,.682,.282),p(i+1,.682,.282),p(i+1,.682,.222),cedar);
   d.triangle([0,4.816,.222],p(i,.682,.222),p(i+1,.682,.222),'#8095a3');
  }
  for(const j of [-1,0,1])d.panel(j*.339,4.816,.233,.029,j?1.171:1.368,'paper',steel);
  d.block(0,4.816,.246,1.357,.035,.036,steel);
 }
}

function cosmo(d,w,h){
 const side=w*.5;
 d.panel(0,(h+2.591)*.5,.074,w-.018,h-2.591,'tile','#f1f1e9');
 d.panel(0,1.373,-1.062,w,2.978,'glass','#6b5c58');
 d.block(0,2.857,-.408,w,.388,1.181,'#b49980','board');
 d.block(0,3.056,.186,1.935,.436,.083,white,'cosmo');
 d.block(0,.063,-.444,w,.129,1.329,'#8c8a7e','tile');
 for(const s of [-1,1]){
  d.block(s*(side-.219),1.338,-.437,.432,2.903,1.196,'#b1967e','wall');
  d.block(s*1.642,1.383,-.339,1.273,2.516,.211,'#aabbc3','tile');
  for(let j=-3;j<=3;j++)d.panel(s*1.642+j*.186,1.383,-.213,.021,2.489,'paper',steel);
  for(let j=0;j<12;j++)d.panel(s*1.642,.231+.209*j,-.212,1.261,.016,'paper',steel);
  d.block(s*.477,1.366,-.867,.922,2.37,.06,steel,'window');
 }
 ribbon(d,0,5.234,w-.815,1.835,5,true);
 ribbon(d,0,8.928,w-.755,2.172,4);
 d.block(0,8.061,.362,w-.199,.978,.756,'#c6c2b8','tile');
 d.block(0,8.537,.689,w-.166,.074,.211,steel);
 d.block(0,10.396,.312,w+.122,.208,.622,steel,'board');
}

function apartmentSide(d,w,h,kind,i){
 const tint=kind==='cosmo'?'#c6c1b9':kind==='kirin'?'#aaa397':kind==='kamiya'?'#9b6258':'#cecabe';
 d.panel(0,h/2,.07,w-.025,h-.082,'linen',tint);
 d.panel(0,-.027,.087,w,.855,'tile','#a7a198');
 d.block(0,h-.147,.171,w+.067,.127,.342,steel,'board');
 const levels=h>8?3:1,step=h/levels,n=Math.max(1,Math.floor(w/3.91)),bay=w/n;
 for(let l=0;l<levels;l++){
  const y=(l+.52)*step;
  if(l)d.block(0,l*step,.097,w-.164,.107,.172,steel,'board','rail');
  for(let j=0;j<n;j++){
   const x=(j-(n-1)/2)*bay;
   if(kind==='salmon'&&l===0){
    d.panel(x,y-.192,.124,bay-.427,2.807,'linen','#e6ded1');
    if(j===n-1&&i===0)d.panel(x+.449,1.903,.132,.921,1.902,'salmonBowl');
   }else if(kind==='salmon'&&i===0&&l===1){
    d.block(x,y,.184,.975,2.004,.324,'#87847b','blinds');
   }else{
    d.block(x,y,.092,Math.min(2.61,bay*.648),Math.min(1.822,step*.48),.109,steel,'board','post');
    d.panel(x,y,.151,Math.min(2.497,bay*.62),Math.min(1.723,step*.46),j%2?'window':'blinds');
    d.panel(x,y,.157,.048,Math.min(1.723,step*.46),'paper',steel);
   }
  }
 }
 if(w>8.6)serviceRun(d,w*.5-.165,h-.329);
}

// The existing entrance shell continues to own all wall blockers and roof
// caps. Each recess has its own floor and a solid, inset back. The opening
// at pedestrian height is cut on the observed street side only.
export function inariStreetFacade(s,floor){
 const spec=inariStreetParcel(s.id,s.points);
 if(!spec||spec.measured&&Math.abs(spec.measured-s.height)>.03)return null;
 const {edges,kind}=spec,parts=[],litParts=[];
 let merchantLight;
 const openEdge=counter[kind]||kind==='cosmo'?edges[0]:null;
 for(const i of edges){
  const a=s.points[i],b=s.points[(i+1)%s.points.length],dx=b[0]-a[0],dz=b[2]-a[2];
  const w=Math.hypot(dx,dz),mid=[(a[0]+b[0])/2,(a[2]+b[2])/2];
  if(w<2.17)continue;
  const normal=[dz/w,-dx/w];
  if(normal[0]*(mid[0]-s.center[0])+normal[1]*(mid[1]-s.center[1])<0){
   normal[0]*=-1;normal[1]*=-1;
  }
  const display=merchantDisplay(mid,normal,floor);
  if(i===openEdge){
   const lit=merchantDisplay(mid,normal,floor);
   if(kind==='salmon'||kind==='kamiya'){
    merchantLight=[mid[0]+normal[0]*.994,floor+2.227,mid[1]+normal[1]*.994];
   }
   display.block(0,-.282,-.433,w-.01,.631,.998,'#817970','tile');
   (counter[kind]??cosmo)(display,w,s.height,lit);
   const lights=lit.finish();if(lights)litParts.push(lights);
  }
  else if(kind==='annex')secondAnnex(display,w,s.height,i);
  else apartmentSide(display,w,s.height,kind,i);
  parts.push(display.finish());
 }
 return {parts,litParts,openEdge,evidence:{id:s.id,edges,merchantLight,reference:'docs/omotesando-approach.md',
  inferred:'Hommachi elevations and retail displays estimated from photographs. Existing mapped footprint and pavement.'}};
}
