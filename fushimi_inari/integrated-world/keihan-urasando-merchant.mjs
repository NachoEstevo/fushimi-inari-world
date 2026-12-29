import {merchantDisplay} from './keihan-merchant-display.mjs';

// Bay order follows the original OSM edge, right to left for a viewer on
// the street. Existing merch racks are a separate, short-distance owner.
// Open bays reference the March walkthrough; assignments within each facade
// are inferred. Closed bays retain their shutters and all blockers stay put.
export const urasandoMerchants={
 'way/296201563':{awning:'#496078',wall:'#e7dec7',upper:'slats'},
 'way/305214377':{awning:'#335751',wall:'#77372c',upper:'lattice',bays:['ice']},
 'way/295577541':{awning:'#544133',wall:'#e2d8bd',upper:'balcony',sign:'chaya',blade:'chayaSide'},
 'way/296201558':{awning:'#178167',wall:'#edeae1',upper:'window',bays:['rack','table']},
 'way/296201560':{awning:'#ce816e',wall:'#eeeeea',upper:'siding',sign:'souvenir',bays:['rack','souvenirs',null,'parcels']},
 'way/305214369':{awning:'#964f49',wall:'#754640',upper:'slats',sign:'mochi',blade:'mochiSide',bays:['mochi','mochi','souvenirs','parcels']},
 'way/305214378':{awning:'#ab9183',wall:'#f4e2c8',upper:'balcony',bays:[null,'parcels','fabric']},
 'way/305213645':{awning:'#955054',wall:'#d8d6cd',upper:'balcony',sign:'meal',bays:['eatery','bowls','griddle','eatery']},
 'way/305213646':{awning:'#de4961',wall:'#a67855',upper:'slats',sign:'textiles',blade:'fabric',bays:['bowls','eatery','fabric','fabrics']},
 'way/305213643':{awning:'#099586',wall:'#c2b997',upper:'window',sign:'gifts',blade:'shrine',bays:['parcels','offerings','torii','offerings']},
 'way/305213640':{awning:'#d54958',wall:'#dedacb',upper:'lattice',sign:'yatsuhashi',bays:['sweets','sweets']},
 'way/305213641':{awning:'#e4533c',wall:'#36323a',upper:'slats',blade:'wafer',sign:'inariya',bays:['senbei','senbei']},
 'way/305213638':{awning:'#45836f',wall:'#ece0cd',upper:'window',bays:['griddle','eatery']},
 'way/305213639':{awning:'#b98b89',wall:'#e3b75c',upper:'siding',bays:['strawberries','strawberries']}
};
export const videoOpenBays=Object.freeze(Object.fromEntries(
 Object.entries(urasandoMerchants).filter(([,m])=>m.bays).map(([id,m])=>[id,Object.freeze(m.bays.flatMap((b,i)=>b?[i]:[]))])
));

const dark='#3b302e',wood='#7e533c';
export function merchantUpper(d,s,m,bays){
 const {width:w,height:h,kind}=s,bw=w/bays,center=Math.min(4.14,h-.87);
 const south=kind==='entry-south',northern=kind==='entry-north',chaya=kind==='sando-chaya';
 const slats=m.upper==='slats',inariya=m.sign==='inariya';
 d.block(0,2.692,.03,w,.149,1.21,dark,'board','rail');
 for(let j=0;j<=bays;j++)d.block(w/2-j*bw,2.63,.22,.064,.112,.759,wood);
 if(s.id==='way/305213639'){
  d.block(0,2.711,.682,2.366,.251,.044,'#a45c60','linen','rail');
  d.panel(0,2.711,.711,2.29,.232,'strawberry');
 }
 d.panel(0,(h+2.7)/2,.005,w,h-2.7,m.upper==='siding'?'shutter':'linen',m.wall);
 for(let i=0;i<bays;i++){
  const x=(i-(bays-1)/2)*bw,trim=inariya?'#373039':south?'#924b3b':dark;
  const wide=slats||south,y=wide?(h+2.86)/2:center,wh=wide?h-3.03:1.07;
  if(m.upper==='siding')continue;
  d.panel(x,y,.022,bw-(wide?.034:.22),wh,wide?m.upper:i%2?'glass':'window',wide?m.wall:'#ebe8db');
  const edge=bw/2-(wide?.017:.11);
  for(const j of wide?[-1]:[-1,0,1])d.block(x+j*edge,y,.046,.063,wh+.06,.082,trim,'board','post');
  for(const j of [-1,1])d.block(x,y+wh/2*j,.044,edge*2+.06,.08,.11,trim,'board','rail');
  if(chaya){
   d.panel(x,6.7,.016,bw-.4,1.49,i%2?'lattice':'window');
   for(const j of [-1,1])d.block(x+j*(bw-.32)/2,6.7,.055,.09,1.61,.10,wood,'board','post');
  }
 }
 if(m.upper==='balcony'||northern){
  const base=Math.max(3.12,center-.65);
  d.block(0,base,.14,w-.2,.11,.34,dark,'board','rail');
  if(chaya||northern)d.panel(0,base+.42,.3,w-.36,.78,'slats',chaya?'#72503e':'#392829');
  for(const y of [base+.24,base+.53,base+.82])d.block(0,y,.31,w-.25,.044,.06,dark,'board','rail');
  const count=Math.ceil(w/.69);
  for(let j=0;j<=count;j++)d.block((j/count-.5)*(w-.35),base+.42,.31,.034,.84,.048,dark,'board','post');
 }
 // A tapered ceramic eave with a dark drip edge and raised convex tiles.
 d.block(0,h-.11,.11,w+.16,.15,.39,dark,'board','rail');
 // The narrow ridges taper into a continuous tile bed at the wall.
 // Keep the full relief of the visible noses without hidden back faces.
 const edge=w*.5+.08;
 d.quad([-edge,h-.04,.325],[edge,h-.04,.325],[edge,h+.06,-.08],[-edge,h+.06,-.08],'#454c4d');
 const ridges=Math.ceil(w/.39),pitch=w/ridges;
 for(let j=0;j<ridges;j++){
  const x=(j+.5)*pitch-w*.5;
  for(const sign of [-1,1]){
   const a=x+Math.min(0,.091*sign),b=x+Math.max(0,.091*sign);
   const ya=h+(sign<0?-.04:.015),yb=h+(sign<0?.015:-.04);
   d.triangle([a,ya,.325],[b,yb,.325],[x,h+.06,-.08],'#707671');
  }
  d.triangle([x-.091,h-.04,.325],[x+.091,h-.04,.325],[x,h+.015,.325],'#7a7774');
 }
 if(m.sign){
  const x=m.sign==='textiles'?-w*.235:0,y=inariya?3.77:chaya?3.27:3.51,z=chaya||m.upper==='balcony'?.37:.14;
  const width=inariya?3.96:m.sign==='gifts'?1.26:chaya?1.41:2.03;
  d.block(x,y,z,width+.11,inariya?.86:.57,.119,dark,'board');
  d.panel(x,y,z+.065,width,inariya?.77:.48,m.sign);
 }
 if(m.blade)d.blade(.25-w/2,3.85,m.blade,1.34,.42);
}

// Gori Lion 05:42–05:51. The south side has a long rain hood, a sign on
// light wood and a fabric poster. The north window contains a reed shade
// and pinned notices. Its southern end is behind the two vending machines.
export function hommachiReturn(s){
 const north=s.kind==='entry-north',edge=north?3:0,a=s.points[edge],b=s.points[(edge+1)%s.points.length];
 const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz),h=s.height;
 const d=merchantDisplay([(a[0]+b[0])/2,(a[2]+b[2])/2],[dz/w,-dx/w],s.floor);
 d.panel(0,h/2,.064,w-.1,h,'linen',north?'#e4d7bd':'#893b2d');
 d.block(0,2.73,.19,w,.14,.36,dark,'board','rail');
 d.block(0,.19,.082,w,.38,.045,'#82776d','tile','rail');
 for(let i=-1;i<=1;i++){
  const x=w*.31*i,span=w*.29;
  d.panel(x,north?4.19:3.63,.083,span,north?1.56:1.31,'slats',north?'#846459':'#584640');
  for(const sign of [-1,1])d.block(x+sign*span/2,north?4.19:3.63,.117,.085,north?1.68:1.40,.128,dark,'board','post');
  const opaque=i===1;
  d.panel(x,1.48,.083,span,2.14,opaque?'shutter':north?'reed':'glass',opaque?'#635957':north?'#9e8566':'#a79178');
  for(const sign of [-1,1])d.block(x+sign*span/2,1.49,.093,.079,2.39,.067,wood,'board','post');
  if(i===1)continue;
  d.block(x,.503,north?.102:.129,span,.353,north?.113:.138,dark,'board','rail');
  d.block(x,.717,north?.116:.167,span+.051,.073,north?.112:.199,wood,'board','rail');
  if(north){
   const u=x-(i?.063:.524);
   d.block(u,1.62,.097,.305,.419,.024,'#ece9db','paper','post');
   for(let k=0;k<4;k++)d.panel(u,1.746-.065*k,.117,k===3?.147:.238,.021,'paper',k===0?'#965033':'#7e6955');
   d.panel(x+.307,1.339,.112,.078,1.198,'board',wood);
  }else{
   for(const u of [x-.527,x+.312])d.block(u,1.614,.121,.057,1.876,.103,dark,'board','post');
   d.block(x,2.279,.125,span,.075,.109,dark,'board','rail');
  }
 }
 if(north){
  for(const i of [-1,0]){
   d.block(i*1.05,3.67,.244,.92,.57,.37,'#e0dccc','shutter');
   d.panel(i*1.05-.18,3.67,.437,.45,.45,'lattice','#d7d2bd');
  }
  d.block(0,3.32,.24,3.15,.094,.48,dark,'board');
  // March 2026 at 05:32. Leave the service wall under the small
  // overhang, between the equipment and the corner column.
  d.block(3.089,1.421,.145,1.433,2.476,.113,'#e9dac0','paper','post');
  d.panel(3.089,1.59,.211,1.348,1.348,'entryRound');
  d.block(3.089,2.304,.277,.127,.132,.176,dark,'paper');
  d.block(3.089,2.261,.346,.206,.071,.243,dark,'board');
 }else{
  d.panel(0,2.936,.412,w-.096,.716,'board','#604d44',.247);
  d.block(0,2.564,.625,w,.077,.114,dark,'board','rail');
  for(let k=-5;k<=5;k++)d.panel(k*w/11,2.926,.436,.047,.738,'paper',dark,.248);
  d.block(-1.944,2.941,.616,2.571,.683,.159,wood,'board');
  d.panel(-1.944,2.941,.707,2.512,.612,'terakoya');
  d.block(-3.001,2.361,.217,1.108,.035,.055,wood);
  d.panel(-3.001,1.463,.244,1.016,1.736,'senbeiPoster','#ffffff',.03);
  d.block(2.476,1.298,.142,.948,2.282,.146,dark,'paper','post');
  d.panel(2.476,1.477,.226,.783,1.811,'window','#9f9280');
  d.panel(2.476,1.656,.235,.197,.252,'paper','#ebe6d6');
  d.block(2.187,1.11,.247,.042,.511,.074,'#b9b1a7','paper','post');
 }
 return d.finish();
}

// Façades turn into the exposed returns where adjacent setbacks differ.
// Stop well short of the rear lot and keep small boards against the wall.
const sideFinishes={
  'way/296201560':{0:'shutter'},'way/295577541':{1:'chayaSide',3:'slats'},
  'way/305213645':{2:'rice'},'way/305213646':{7:'slats'},
  'way/305213643':{1:'shrine',5:'shutter'},'way/305213640':{1:'slats'},
  'way/305213639':{1:'berries'}
 };
export function urasandoReturn(s,edge){
 const item=sideFinishes[s.id]?.[edge];if(!item)return null;
 const a=s.points[edge],b=s.points[(edge+1)%s.points.length],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
 const w=Math.min(length-.075,item==='berries'?4.27:3.6);
 const t=((edge+1)%s.points.length===s.edge?length-w/2:w/2)/length;
 const d=merchantDisplay([a[0]+dx*t,a[2]+dz*t],[dz/length,-dx/length],s.floor);
 const shrine=item==='shrine',closed=item==='shutter'||item==='slats';
 d.panel(0,1.39,.071,w,2.80,closed?item:shrine?'board':'lattice',shrine?'#048573':closed?'#b7a291':'#c79879');
 d.block(0,.14,.116,w,.33,.11,'#7b736a','tile','rail');
 d.block(0,2.743,.162,w,.155,.374,dark,'board','rail');
 d.panel(0,3.617,.076,w,1.537,'slats','#987355');
 for(const sign of [-1,1]){
  d.block((w/2-.035)*sign,1.44,.114,.086,2.51,.117,dark,'board','post');
  d.block((w/2-.035)*sign,3.665,.101,.069,1.69,.094,wood,'board','post');
 }
 if(!closed){
  const width=item==='berries'?1.163:.626;
  d.block(-.307,1.543,.124,width+.098,1.26,.08,dark,'board');
  d.panel(-.307,1.543,.169,width,1.158,item);
  d.block(.835,1.393,.11,.713,1.762,.069,wood,'reed');
 }
 return d.finish();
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
