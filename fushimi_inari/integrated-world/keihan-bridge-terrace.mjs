import {merchantDisplay} from './keihan-merchant-display.mjs';
import {matchesStreetSurvey} from './keihan-street-survey.mjs';

// The host photographs at kitchen-cardell.com space 86 and the 03:51
// walk show open ground instead of two small roof outlines beside Pico.
// Fit one parked vendor within the advertised 6 × 3 m space. Products and
// equipment are illustrative. The private apron adds no walking surface.
const ink='#25272b',steel='#686c70',navy='#254f69',bone='#e9e1cf',red='#b73538';

function truck(d){
 const tire='#22232a',body='#254254';
 for(const x of [-1.509,1.442]){
  const pt=(j,r,v)=>[x+r*Math.cos(j*Math.PI/5),.326+r*Math.sin(j*Math.PI/5),v];
  for(let j=0;j<10;j++){
   d.quad(pt(j,.172,1.027),pt(j,.343,1.019),pt(j+1,.343,1.019),pt(j+1,.172,1.027),tire);
   d.triangle(pt(j,.177,1.025),pt(j+1,.177,1.025),[x,.326,1.073],j%2?'#96958f':'#b3b2ad');
   d.quad(pt(j,.343,1.019),pt(j,.343,.784),pt(j+1,.343,.784),pt(j+1,.343,1.019),tire);
  }
  d.panel(x,.326,1.078,.089,.084,'paper',steel);
  // Only the lower half of the opposite wheel is visible below the cab.
  const far=(i,z)=>[x-.326*Math.cos(i*Math.PI/4),.326-.326*Math.sin(i*Math.PI/4),z];
  for(let i=0;i<4;i++){
   d.quad(far(i,-.673),far(i,-.894),far(i+1,-.894),far(i+1,-.673),tire);
   d.triangle(far(i,-.673),far(i+1,-.673),[x,.326,-.673],tire);
  }
 }
 // The cab faces north. The inner roof and both sides of the hatch are
 // separate from the illuminated panel and the printed flank.
 d.block(0,.566,0,4.297,.642,1.952,body);
 d.block(-1.442,1.155,-.017,1.392,.851,1.931,navy);
 // Use painted reflections. An ordinary storefront window here would
 // acquire an interior room and blinds at night.
 const sky='#708698';
 d.quad([-2.09,1.464,.962],[-.789,1.464,.962],[-.787,2.168,.89],[-1.673,2.168,.89],ink,'paper',.88,.87,sky);
 d.quad([-2.159,1.464,-.962],[-2.159,1.464,.962],[-1.673,2.168,.89],[-1.673,2.168,-.91],ink,'paper',1,1,sky);
 d.quad([-2.161,1.464,.967],[-2.055,1.464,.971],[-1.601,2.168,.894],[-1.673,2.168,.894],body);
 const front=(x,y,w,h,tint,depth=0)=>{
  const p=(u,t)=>[-2.16-depth,t,u];
  d.quad(p(x-w*.5,y-h*.5),p(x+w*.5,y-h*.5),p(x+w*.5,y+h*.5),p(x-w*.5,y+h*.5),tint);
 };
 front(0,.866,1.951,1.221,navy);front(0,.42,1.921,.137,ink,.016);
 front(0,.828,1.083,.374,ink,.009);
 for(const y of [.739,.83,.92])front(0,y,1.113,.04,steel,.022);
 front(0,.595,.316,.193,'#f0d897',.032);
 for(const s of [-1,1]){
  front(s*.789,.976,.305,.246,bone,.011);
  front(s*.789,.806,.305,.067,'#ba7432',.012);
  d.block(-1.922,1.549,s*.986,.055,.278,.182,ink,'paper','post');
  d.block(-1.913,1.664,s*1.122,.122,.198,.157,ink);
 }
 d.panel(-.927,1.031,.964,.019,.752,'paper',body);
 d.panel(-1.649,.743,.986,.903,.075,'paper',steel);
 d.block(-1.183,2.194,-.012,1.073,.123,1.954,navy);
 d.block(-.808,1.63,.912,.113,1.108,.164,body,'paper','post');
 d.panel(-1.068,1.287,.957,.232,.048,'paper',steel);
 d.panel(-2.031,1.073,.958,.143,.142,'paper',bone);
 d.block(.737,1.644,-.139,2.966,1.925,1.583,navy);
 d.block(.737,2.639,0,3.074,.126,2.024,body);
 d.block(-.47,1.627,.851,.611,1.946,.328,body);
 d.panel(-.473,1.742,1.019,.553,.766,'burger');
 d.block(.978,.923,.863,2.276,.491,.31,navy);
 d.panel(1.004,1.659,.672,2.073,1.071,'kitchen');
 d.block(.993,1.196,1.052,2.256,.079,.521,bone,'board','rail');
 d.block(2.133,1.645,.819,.174,1.891,.413,navy,'paper','post');
 d.block(.998,2.399,.949,2.167,.382,.164,navy);
 d.panel(.989,2.355,1.826,.872,.184,'terrace');
 for(let j=0;j<4;j++){
  const x=1.513+.089*j;
  d.panel(x,1.312,.908,.077,.156,'paper',j%2?red:'#c18743');
  d.panel(x,1.416,.908,.039,.052,'paper',bone);
 }
 d.block(.467,1.338,.916,.412,.22,.193,ink);
 d.panel(.465,1.344,1.018,.339,.137,'blinds');
 const a=[-.175,2.275,.961],b=[2.164,2.275,.961],c=[2.164,2.371,1.794],e=[-.175,2.371,1.794];
 d.quad(a,e,c,b,navy);d.quad(a,b,c,e,steel);
 d.block(.994,2.343,1.79,2.376,.213,.055,navy,'paper','rail');
 for(const x of [-.128,2.074])d.quad([x,1.704,1.00],[x,2.332,1.653],[x,2.373,1.653],[x,1.749,1.00],steel);
 // Close the rear wall on the southbound approach.
 d.quad([2.228,.418,-.939],[-.799,.418,-.939],[-.799,2.611,-.939],[2.228,2.611,-.939],body,'board');
 d.quad([2.23,.281,.978],[2.23,.281,-.982],[2.23,2.601,-.982],[2.23,2.601,.978],body);
 d.quad([2.235,.538,.83],[2.235,.538,-.83],[2.235,2.355,-.83],[2.235,2.355,.83],'#425765','shutter');
 d.block(2.263,.425,0,.072,.174,2.044,ink);
}

function parasol(d){
 // The host shows a blue shade. A larger red one is visible in March.
 const x=3.174,z=.96;
 d.block(x,.11,z,.427,.226,.487,ink);
 d.block(x,1.224,z,.058,2.233,.068,'#585552','paper','post');
 const rim=i=>[x+.908*Math.cos(i*Math.PI/5),2.072,z+1.061*Math.sin(i*Math.PI/5)];
 const hub=[x,2.382,z];
 for(let i=0;i<10;i++){
  d.triangle(rim(i+1),rim(i),hub,i%2?red:'#de3548');
  d.triangle(rim(i),rim(i+1),hub,'#7e2729');
  const edge=k=>{const [a,b,c]=rim(k);return [a,b-.085,c];};
  d.quad(edge(i+1),edge(i),rim(i),rim(i+1),red);
 }
 d.block(x,.748,z,1.172,.077,.681,'#8b735b','board');
 d.block(x,.809,z,.626,.045,.384,'#ac7a42');
 for(let j=-1;j<=1;j++){
  const point=(i,y,r)=>[x+j*.196+r*Math.sin(i*Math.PI*.4),y,z+.039+r*Math.cos(i*Math.PI*.4)];
  const rim=i=>point(i,.999,.056);
  for(let i=0;i<5;i++)d.quad(point(i,.831,.037),point(i+1,.831,.037),rim(i+1),rim(i),j?red:ink,'paper',.68,1,bone);
  for(let i=1;i<4;i++)d.triangle(rim(0),rim(i),rim(i+1),bone);
 }
 d.panel(x,.466,1.331,.951,.467,'terrace');
 for(const j of [-1,1])d.block(x+j*.467,.356,1.19,.048,.705,.059,steel,'paper','post');
}

function blueCabinet(d){
 // The machine is behind the private stand and well back from the lane.
 const u=4.659,z=.711;
 d.block(u,.058,z,.984,.116,.819,'#94938b','tile');
 d.block(u,1.004,z,.936,1.796,.719,'#274570');
 d.panel(u,1.467,1.081,.848,.747,'cabinet');
 for(const v of [1.104,1.341,1.572])d.panel(u,v,1.084,.867,.042,'paper',navy);
 d.panel(u-.098,.812,1.079,.54,.338,'asahi');
 d.panel(u+.298,.866,1.079,.157,.349,'paper',ink);
 d.panel(u+.298,.945,1.087,.126,.081,'paper','#6d9568');
 d.block(u,.36,1.089,.729,.206,.077,ink);
 d.panel(u,.362,1.131,.649,.151,'blinds');
 const side=u+.476;
 d.quad([side,.737,1.029],[side,.737,.388],[side,1.145,.388],[side,1.145,1.029],bone,'asahi');
}

// The four-storey west face of 305218189 overlooks the private court.
// Retain the bright balcony edges, paired sliding lights, iron rails and
// wall-mounted condensers without reproducing the letting advertisements.
function flats(s,floor){
 if(!s||s.height!==9.79||!matchesStreetSurvey(s.points,[-189.318,-99.92,-161.677,-105.776,4]))return null;
 const [a,b]=s.points,w=Math.hypot(b[0]-a[0],b[2]-a[2]),top=s.floor+s.height-floor;
 const d=merchantDisplay([(a[0]+b[0])/2,(a[2]+b[2])/2],[(b[2]-a[2])/w,(a[0]-b[0])/w],floor);
 d.panel(0,top/2,.072,w-.018,top,'linen','#baafa1');
 for(const side of [-1,1])d.block(side*(w/2-.146),top/2,.261,.243,top,.577,'#b8ab9f','linen','post');
 for(let level=0;level<4;level++){
  const y=.21+level*(top-.21)/4;
  for(const x of [-1.094,1.094]){
   d.panel(x,y+1.116,.089,1.816,1.863,'glass','#bcc2cb');
   d.panel(x,y+1.116,.106,.051,1.873,'paper',ink);
   d.block(x+.478,y+1.759,.224,.565,.442,.299,'#b5b5ab');
   d.panel(x+.478,y+1.759,.379,.427,.33,'blinds');
  }
  d.block(0,y-.081,.33,w-.21,.242,.793,'#988579','linen','rail');
  d.block(0,y+.323,.621,w-.24,.766,.218,'#c6bab2','linen','rail');
  d.block(0,y+.806,.658,w-.19,.058,.09,ink,'paper','rail');
 }
 return d.finish();
}

// No new crossing or paved owner. The west edge follows the existing
// three-metre lane east of the railway. The fence sits beyond its curb.
function yard(d,floor,ground,pending){
 const west=z=>-199.024+(z+84.948)*6.048/100.154;
 const deck=(x,z)=>[x,floor+Math.max(0,x+193.195)*.025+Math.max(0,-z-106)*.004-Math.max(0,z+94.28)*.022,z];
 const edge=z=>[west(z)+1.532,ground(west(z),z)+.014,z];
 const rows=[[-88.328,-196.74],[-94.28,-196.74],[-94.31,-187.21],[-105.92,-187.21],
  [-106.14,-193.83],[-111.67,-193.82],[-112.14,-194.98],[-122.23,-195.18],[-123.42,-197.27],[-128.26,-197.27]]
  .map(([z,x])=>[z,x,edge(z)]);
 if(rows.some(([,,p])=>!Number.isFinite(p[1])))return null;
 // Close the vertical edge beside the low coffee shop. Viewed from the
 // crossing the drop is enough to expose the underside of an open slab.
 const [start,side,corner]=rows[0],tip=deck(-197.375,start);
 for(const [a,b]of [[corner,tip],[tip,deck(side,start)]]){
  d.quad([a[0],floor-.56,start],[b[0],floor-.56,start],b,a,'#817e78');
 }
 for(let j=1;j<rows.length;j++){
  const [a,t,left]=rows[j-1],[b,s,right]=rows[j],p=deck(-197.375,a),q=deck(-197.375,b);
  d.quad(right,left,p,q,'#999799','paper',.93,.96);
  // Break the slope behind the truck. Both axles, the table feet and
  // the machine base share the exact same level before the uphill strip.
  const r=deck(Math.min(t,-193.195),a),l=deck(Math.min(s,-193.195),b);
  d.quad(q,p,r,l,'#96918b','paper',.94,.88);
  if(s>l[0]&&t>r[0])d.quad(l,r,deck(t,a),deck(s,b),'#96918b');
  else if(s>l[0])d.triangle(l,r,deck(s,b),'#96918b');
  else if(t>r[0])d.triangle(l,r,deck(t,a),'#96918b');
 }
 d.quad(deck(-193.76,-94.3052),deck(-193.76,-91.859),deck(-193.195,-91.859),deck(-193.195,-94.31),'#938c87');
 d.quad(deck(-193.195,-94.31),deck(-193.195,-91.859),deck(-187.21,-91.859),deck(-187.21,-94.31),'#938c87');
 // Narrow contact shadows on the level portion of the private apron.
 for(const [l,r,a,b]of [[-195.413,-193.46,-102.389,-98.058],[-195.48,-194.525,-96.13,-95.101],
   [-195.662,-195.107,-97.343,-96.863]]){
  const y=floor+.009,t='#524f50',point=(x,z)=>[x,y,z];
  d.quad(point(l,a),point(l,b),point(r,b),point(r,a),t);
  d.quad(point(l-.132,a),point(l-.132,b),point(l,b),point(l,a),'#96918b','paper',.95,.95,t);
  d.quad(point(l,b+.115),point(r,b+.115),point(r,b),point(l,b),'#96918b','paper',.95,.95,t);
  d.quad(point(r,a-.115),point(l,a-.115),point(l,a),point(r,a),'#96918b','paper',.95,.95,t);
 }
 const a=-89.612,b=-117.584,x=west(a)-1.664,u=west(b)-1.664;
 const length=Math.hypot(x-u,a-b),yaw=Math.atan2(a-b,u-x),y=ground(west((a+b)/2),(a+b)/2);
 if(!Number.isFinite(y))return null;
 const mid=[(x+u)/2,(a+b)/2],n=[Math.sin(yaw),Math.cos(yaw)],f=merchantDisplay(mid,n,y);
 f.block(0,-.082,0,length,.401,.154,'#85817b','tile','rail');
 for(let i=0;i<=12;i++)f.block((i/12-.5)*length,.562,0,.052,1.039,.062,steel,'paper','post');
 for(const h of [.218,1.027]){
  f.block(0,h,0,length,.045,.082,'#a9abad','paper','rail');
  f.quad([length*.5,h-.023,-.041],[-length*.5,h-.023,-.041],[-length*.5,h+.023,-.041],[length*.5,h+.023,-.041],steel);
 }
 for(let j=0;j<12;j++){
  const l=(j/12-.5)*length,r=l+length/12;
  for(const h of [1,.225]){
   const t=1.225-h,A=[l,h,0],B=[r,t,0],C=[r,t+.019,0],D=[l,h+.019,0];
   f.quad(A,B,C,D,steel);f.quad(D,C,B,A,steel);
  }
 }
 // In the rail-side host photo low cones carry a striped bar. Keep both
 // feet and bar inside the rail margin beyond the three-metre lane.
 for(let j=0;j<5;j++){
  const v=-12.503+j*1.862;
  f.block(v,.051,.111,.276,.107,.093,ink,'paper','rail');
  const p=(i,h,r)=>[v+r*Math.sin(i*Math.PI/3),h,.103+.44*r*Math.cos(i*Math.PI/3)];
  for(let k=0;k<6;k++)f.quad(p(k,.106,.127),p(k+1,.106,.127),p(k+1,.724,.029),p(k,.724,.029),'#cd3d32');
  if(j<4){
   f.panel(v+.931,.541,.13,1.789,.052,'paper',ink);
   for(let k=0;k<5;k++)f.panel(v+.222+.345*k,.541,.142,.163,.052,'paper','#d7b24b');
  }
 }
 pending.push({type:'box',args:[...mid,length*.5,.041,yaw,y-.308,y+1.227,'inari_terrace_fence_305218188']});
 return f.finish();
}

export function inariTerrace(records,features,surfaces,pending){
 const building=id=>records.find(s=>s.id==='way/'+id);
 const rear=building(305213532),stall=building(305218188),pico=building(305213551);
 if(rear?.bridgeFinish!=='house'||stall?.bridgeFinish!=='house'||pico?.bridgeFinish!=='pico')return null;
 const path=features.paths?.find(p=>p.id==='way/223276739')?.points;
 if(!path||!matchesStreetSurvey(path.slice(-2),[-205.072,-185.102,-199.024,-84.948,2]))return null;
 const ground=surfaces.height;
 if(typeof ground!=='function'||![stall.floor,pico.floor,rear.floor].every(Number.isFinite))return null;
 // Keep the source footprint and original indices for the eastern Hommachi
 // facade while setting back only the three vertices facing the terrace.
 const shell=rear.points.slice();
 for(let i=4;i<=6;i++){
  const [x,,z]=shell[i];
  if(Math.hypot(x+193.73,z+[93.531,94.31,97.716][i-4])>.074)return null;
 }
 const [x,y,z]=shell[7];
 if(Math.hypot(x+187.429,z+97.816)>.018||Math.hypot(pico.points[1][0]+193.724,pico.points[1][2]+94.31)>.018)return null;
 shell[4]=[x+.114,y,z+4.191];shell[5]=[x+.096,y,z+3.531];shell[6]=[x+.037,y,z+3.53];
 const floor=stall.floor+.018,cx=-194.411,cz=-100.274;
 const d=merchantDisplay([cx,cz],[-1,0],floor),apron=merchantDisplay([0,0],[0,1],0);
 const fence=yard(apron,floor,ground,pending);
 if(!fence)return null;
 truck(d);parasol(d);blueCabinet(d);
 pending.push({type:'box',args:[cx-.601,cz,2.148,.0515,-Math.PI/2,floor+.065,floor+2.696,'inari_terrace_truck_305218188']},
  {type:'box',args:[cx-.96,cz+3.174,.029,.034,-Math.PI/2,floor,floor+2.33,'inari_terrace_shade_305218188']},
  {type:'box',args:[cx-1.02,cz+4.659,.468,.0505,-Math.PI/2,floor,floor+1.901,'inari_terrace_drinks_305218188']});
 return {rear,stall,shell,fence,north:picoNorth(pico),apron:apron.finish(),stand:d.finish(),flats:flats(building(305218189),floor)};
}

// The photos from the yard show a blind return beside the vending machine
// with ivy over the corner. The fittings and trails are an approximation.
function picoNorth(s){
 const [a,b]=s.points,h=s.height,w=Math.hypot(b[0]-a[0],b[2]-a[2]);
 const d=merchantDisplay([(a[0]+b[0])/2,(a[2]+b[2])/2],[(b[2]-a[2])/w,(a[0]-b[0])/w],s.floor);
 d.panel(0,h*.5,.079,w,h,'linen','#d6d2c7');
 d.panel(0,.105,.089,w,.547,'paper','#7f7b72');
 d.block(0,h-.127,.121,w+.064,.148,.195,steel,'paper','rail');
 d.block(-w/2+.138,h/2,.121,.091,h,.132,'#645e53','paper','post');
 d.block(-1.023,1.72,.173,.482,.439,.196,'#aaa69b');
 d.panel(-1.023,1.817,.277,.296,.109,'blinds');
 for(const x of [-1.104,-.974])d.panel(x,.857,.107,.031,1.323,'paper',steel);
 for(const y of [.707,1.247])d.panel(-1.039,y,.118,.219,.038,'paper','#3e3b37');
 for(let j=0;j<9;j++){
  const x=.109+.178*j,n=3+(j*5)%7;
  for(let i=0;i<n;i++){
   const u=x+.081*Math.sin(j*37+i*1.81),t=h-.082*i-.043*Math.sin(j*1.712);
   const v=.244-.095*i/n+.026*Math.cos(j*19+i*.77);
   d.triangle([u-.102,t+.028,v],[u+.034,t-.173,v+.078],[u+.125,t-.023,v],i%2?'#455737':'#273e25');
   d.triangle([u+.071,t-.021,v+.026],[u-.064,t-.139,v+.136],[u+.108,t-.111,v+.03],'#738043');
  }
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
