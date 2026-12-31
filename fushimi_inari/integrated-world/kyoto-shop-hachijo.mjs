import {stationArcades,mkStand} from './kyoto-shop-arcades.mjs';
import {shopFrame,lantern} from './kyoto-shop-wares.mjs';
import {signAspect} from './kyoto-avenue-prints.mjs';

// Authored on the north faces of PLATEAU parcels. Both entrances opposite
// the station are set back from OSM footway 476023724 and the crossings.
const gold='#c29551',bronze='#846247',charcoal='#302f2d',chrome='#b2aaa0',warm='#ffd794';

// The long walls at 1224 and 1200 each take three small tenancies.
export const southFronts={
 9:[
  {x:-1241.295,z:-1860.41,w:4.48,a:-3.11601,style:'noodle',clearance:true},
  {x:-1236.65,z:-1862.015,w:4.52,a:-3.09249,style:'bread',clearance:true},
  {x:-1229.8,z:-1860.28,w:5.67,a:-3.13086,style:'store',clearance:true},
  {x:-1223.945,z:-1860.345,w:5.82,a:-3.13086,style:'sake',clearance:false},
  {x:-1218.06,z:-1860.408,w:5.75,a:-3.13086,style:'cafe',clearance:true}
 ],
 10:[
  {x:-1211.18,z:-1860.925,w:4.91,a:-3.11977,style:'book',clearance:false},
  {x:-1205.9,z:-1861.03,w:5.39,a:-3.1215,style:'grill',clearance:true},
  {x:-1200.45,z:-1861.145,w:5.37,a:-3.1215,style:'lobby',clearance:false},
  {x:-1195,z:-1861.25,w:5.39,a:-3.1215,style:'wagashi',clearance:true},
  {x:-1190.435,z:-1861.345,w:3.49,a:-3.1222,style:'tea',clearance:false},
  {x:-1089.16,z:-1854.405,w:7.64,a:3.1173,style:'cafe',clearance:false}
 ]
};

const hotels={
 9:[
  {x:-1364.915,z:-1863.87,w:25.16,a:-3.13291,id:'south',h:27.7,edge:'#413933',accent:gold},
  {x:-1294.385,z:-1858.95,w:26.98,a:3.14085,id:'ibis',h:21.96,edge:'#434645',accent:'#90ad57'}
 ],
 10:[{x:-1074.785,z:-1853.915,w:14.7,a:3.11541,id:'grande',h:45.4,edge:'#493933',accent:'#d0b06f'}]
};

function luggage({box,shaft,face},x,v){
 // A low brass bell cart and two ridged suitcases by reception.
 box(x,.21,v,1.06,.089,.63,'#703022');
 for(const d of [-1,1]){
  const u=x+d*.455;
  shaft([u,.24,v],[u,1.48,v],.022,gold);
  shaft([u,1.48,v],[x+d*.21,1.714,v],.022,gold);
  shaft([u,.12,v-.19],[u,.12,v+.207],.094,charcoal,7);
  const h=d===1?.627:.488,k=x+d*.209;
  box(k,.246+h/2,v,.39,h,.39,d===1?'#495868':'#9c522c');
  for(let j=-2;j<=2;j++)face(k+j*.066,.246+h/2,v+.201,.016,h-.051,chrome);
  box(k,h+.273,v,.177,.051,.065,charcoal);
 }
 shaft([x-.21,1.714,v],[x+.21,1.714,v],.022,gold);
}

// Stone laid under the awnings, below the survey's raised footway paint.
// The far edge never paints over a road or changes the height sampler.
export function paving(p,ground,{x,z,a,w},depth){
 const n=Math.ceil(w/3.34),m=Math.ceil(depth/1.74),c=Math.cos(a),s=Math.sin(a);
 function at(i,j){
  const u=(i/n-.5)*w,v=depth*j/m;
  const l=x+c*u+s*v,h=z-s*u+c*v;
  return [l,ground(l,h)+.023,h];
 }
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  p.quad(at(i,j+1),at(i+1,j+1),at(i+1,j),at(i,j),'#c7c0b2','paving',.71+.28*(j+1)/m,.71+.28*j/m);
 }
}

function planter(f,u,v,w){
 const {face,jamb,shelf,p,pt}=f;
 const a=u-w/2,b=u+w/2;
 face(u,.198,v+.304,w,.443,'#8c7967');
 face(u,.198,v-.304,w,.443,'#8c7967');
 for(const x of [a,b])jamb(x,.198,v,.443,.608,'#8c7967','paper');
 shelf(u,.422,v,w,.609,'#504231','paper');
 face(u,.386,v+.31,w,.051,chrome);
 // The clipped hedge is lower than the windows and follows the planter.
 const n=Math.ceil(w/.724);
 for(let j=0;j<n;j++){
  const h=.73+.081*Math.sin(j*2.157+u);
  const x=a+j*w/n,l=x+w/n;
  for(const d of [-1,1])p.quad(pt(x,.421,v+d*.241),pt(l,.421,v+d*.241),
   pt(l-.046,h,v+d*.171),pt(x+.046,h,v+d*.171),'#48673c','paper',.46,1);
  shelf((x+l)/2,h,v,w/n-.092,.342,j%2?'#75884b':'#6c8142','paper',1,.87);
 }
}

function corner(p,ground,row){
 // Returns beside the crosswalk are seen well before the main door.
 const {id,edge,accent}=row;
 const side=id==='ibis'?{x:-1307.94,z:-1852.95,a:-Math.PI/2}:{x:-1352.205,z:-1858.46,a:1.562};
 const f=shopFrame(p,side,ground(side.x,side.z)+.062),{box,panel,face}=f;
 box(0,1.772,.102,10.69,3.943,.214,edge);
 for(let j=-3;j<=3;j++){
  panel(j*1.504,1.711,.221,1.371,2.454,j%3===0?'lattice':'glass');
  face(j*1.504,.378,.25,1.371,.083,accent);
 }
 box(0,3.24,.51,10.733,.259,1.042,edge);
 face(0,3.176,1.037,10.729,.069,accent,'room');
 box(0,4.059,1,3.746,1.561,.171,edge);
 panel(0,4.059,1.094,3.589,3.589/signAspect(id),id);
}

function hotel(p,ground,row){
 const {id,x,z,w,h,edge,accent}=row;
 const frame=shopFrame(p,row,ground(x,z)+.062),{face,box,shelf,panel,pt,jamb}=frame;
 const compact=id==='grande',east=id==='ibis',depth=compact?1.46:east?2.73:2.21;
 const count=compact?8:14,bay=w/count;
 paving(p,ground,row,compact?2:east?4.974:3.347);
 box(0,1.896,.093,w,4.131,.192,edge);
 for(let j=0;j<count;j++){
  const start=(j-count/2)*bay,u=start+bay*.5;
  const entry=Math.abs(u)<bay,light=!entry&&j%3===1;
  const print=light?(east?'window':'lattice'):'glass';
  panel(u,1.512,.198,bay-.103,2.857,print,entry?'#e4efe3':'#eed3ab');
  face(u,.234,.229,bay-.099,.278,edge);
  face(u,1.064,.213,bay-.097,.039,entry?accent:chrome);
  if(entry){
   box(u*.163,1.243,.253,.04,.743,.077,gold);
   face(u,2.241,.246,bay*.41,.04,warm,'lamp');
  }else if(!light&&j%3===0){
   face(u,1.371,.237,.821,1.109,charcoal);
   panel(u,1.37,.242,.766,.766/signAspect(id),id);
   face(u,.958,.242,.553,.019,gold,'lamp');
  }
  if(j===0||j%3===2){
   box(start,1.643,.28,.216,3.42,.403,edge);
   face(start,1.665,.492,.055,2.593,accent,'room');
  }
 }
 const siding=east?'#91887c':compact?'#804939':'#494543';
 box(0,4.24,.154,w,1.618,.313,siding);
 for(let j=0;j<count;j++)face((j-count/2)*bay,4.24,.319,.021,1.594,charcoal);
 face(0,4.996,.33,w,.062,accent);
 box(0,3.194,depth*.5,w*.771,.322,depth,edge);
 face(0,3.128,depth+.013,w*.771,.092,accent,'room');
 for(let i=-2;i<=2;i++){
  const u=i*w*.142;
  shelf(u,3.012,depth*.615,w*.109,.124,warm,'lamp',1,1);
  shelf(u,3.022,depth*.539,w*.137,depth*.867,'#d1a56f','wash',1,.72);
 }
 // Inset projecting blade panels are readable along the pavement too.
 const b=compact?2.883:3.277,t=b/signAspect(id);
 box(0,3.71,depth-.023,b+.165,t+.145,.193,edge);
 panel(0,3.71,depth+.083,b,t,id);
 const blade=(east?1:-1)*(w*.5-.459),d=1.154;
 box(blade,4.137,d,.126,.724,1.649,edge);
 for(const side of [-1,1])p.panel(...pt(blade+side*.07,4.137,d),1.553,1.553/signAspect(id),id,'#fff',row.a+side*Math.PI/2);
 if(east)mkStand(frame);
 if(!compact){
  luggage(frame,3.85,1.078);
  corner(p,ground,row);
  planter(frame,-3.84,.918,3.403);
  planter(frame,7.129,.918,3.403);
 }
 // A vertical strip leaves most upper-storey PLATEAU windows exposed.
 const u=w*.5-1.956;
 for(const side of [-1,1]){
  face(u*side,(5+h)/2,.181,.721,h-5,edge);
  jamb(u*side+.36,(5+h)/2,.095,h-5,.171,edge,'paper');
  face(u*side,(5+h)/2,.187,.052,h-5,accent);
 }
 box(0,h-1.178,.156,5.986,2.443,.312,edge);
 panel(0,h-1.178,.327,5.717,5.717/signAspect(id),id);
}

function courtyard(p,ground){
 const row={x:-1334.48,z:-1849.775,a:3.11668,w:29.884};
 paving(p,ground,row,3.941);
 const f=shopFrame(p,row,ground(row.x,row.z)+.094),{box,face,panel}=f;
 box(0,1.77,.133,29.877,3.841,.27,'#49342c');
 box(0,3.602,.74,29.898,.222,1.489,charcoal);
 face(0,3.582,1.497,29.9,.049,bronze);
 for(let j=-8;j<=8;j++){
  const u=j*1.746;
  panel(u,1.657,.275,1.607,2.644,j%4===0?'wood':'lattice');
  face(u,.263,.304,1.617,.38,'#7e5b3f');
  if(j%2===0)face(u,3.262,.286,1.542,.081,warm,'lamp');
 }
 const width=3.374;
 box(0,4.161,.298,width+.209,1.131,.633,charcoal);
 panel(0,4.161,.623,width,width/signAspect('hotel'),'hotel');
 for(const d of [-1,1]){
  planter(f,7.47*d,1.883,5.628);
  box(2.72*d,1.7,1.24,.194,3.66,.187,'#483022');
  f.shaft([d*2.347,3.293,1.192],[d*2.347,3.591,1.192],.014,charcoal);
  lantern(f,d*2.347,3.019,1.192,false);
 }
}

function fashion({face,p,pt},u,color){
 // Hanging clothes behind a brass rail, in the mall's lit display cases.
 face(u,1.437,.158,1.375,2.639,'#f4d9b1','wash');
 face(u,2.336,.166,1.322,.036,bronze);
 const at=(x,h)=>pt(u+x,h,.171);
 for(const d of [-1,1]){
  p.tri(at(0,2.348),at(d*.304,2.141),at(0,2.193),bronze);
  p.quad(at(d*.343,1.866),at(d*.474,1.924),at(d*.311,2.157),at(d*.134,2.201),color,'room');
 }
 p.quad(at(-.224,1.426),at(.224,1.426),at(.288,2.163),at(-.288,2.163),color,'room');
 p.quad(at(-.386,.661),at(.386,.661),at(.218,1.459),at(-.218,1.459),color,'room');
 face(u,1.449,.176,.446,.056,gold,'room');
 face(u,2.152,.176,.164,.061,'#fff8e1','room');
}

function arcade(p,ground){
 // The broad, pale AVANTI elevation opposite the eastern taxi stand.
 // Ground-floor frames project less than the setback at the central walk.
 const row={x:-1124.715,z:-1850.6,a:3.11748};
 const f=shopFrame(p,row,ground(row.x,row.z)+.093),{face,box,panel,shelf}=f;
 const width=62.025,stone='#d0c3a8',b=width/14;
 paving(p,ground,{...row,w:width},3.89);
 box(0,2.525,.069,width,5.79,.142,'#4d4940');
 face(0,17.6,.139,width,24.73,stone);
 for(let i=0;i<14;i++){
  const x=(i-6.5)*b;
  face(x-b/2+.024,17.6,.147,.032,24.714,'#8f846e');
  for(let j=-1;j<=1;j++){
   const u=x+j*b/3;
   if(i===4||i===9)fashion(f,u,['#933e37','#304963','#8f6a47'][j+1]);
   else{
    panel(u,1.475,.152,b/3-.072,2.811,i%4===0?'window':'glass');
    if(i===1||i===5||i===12)panel(u,1.64,.169,1.321,.774,i===1?'books':'bakes');
    face(u,1.212,.163,b/3-.067,.057,chrome);
   }
  }
  face(x,3.363,.16,b-.159,.702,i%2?'#3f474c':'#31373d');
  face(x,3.568,.169,b-.23,.033,warm,'lamp');
  box(x-b/2+.14,1.92,.098,.276,4.398,.193,stone);
  if(i%3===1){
   const key=['book','store','cafe','bread','wagashi'][(i-1)/3];
   panel(x,4.648,.154,3.182,3.182/signAspect(key),key);
  }
 }
 // Panel joints, continuous horizontal trim and deep cream pilasters.
 for(let j=0;j<8;j++)face(0,5.952+j*3.182,.153,width,.041,'#948575');
 for(let j=-2;j<=2;j++){
  box(j*2.8*b,17.583,.257,1.464,24.78,.402,'#e4dac4');
  face(j*2.8*b,17.58,.467,.063,24.674,'#b7a18a');
 }
 for(const x of [-18.342,18.342]){
  box(x,3.841,1.302,23.688,.214,2.613,'#beb8a3');
  shelf(x,3.726,2.086,22.941,.145,warm,'lamp',1,1);
  for(let i=-1;i<=1;i++)box(x+i*6.13,1.769,2.23,.241,3.972,.226,stone);
  planter(f,x-3,1.778,3.762);
  // A second, projecting sign is visible from the eastern approach.
  box(x,3.145,1.231,.112,.941,2.271,bronze);
  for(const d of [-1,1])p.panel(...f.pt(x+d*.065,3.145,1.231),2.16,2.16/signAspect('avanti'),'avanti','#fff',row.a+d*Math.PI/2);
 }
 for(const [x,h]of [[-11.99,9.473],[11.99,25.119]]){
  const w=8.141;
  box(x,h,.449,w+.384,w/signAspect('avanti')+.312,.389,'#9c8973');
  panel(x,h,.655,w,w/signAspect('avanti'),'avanti');
 }
}

export function hachijoShops(p,k,ground){
 stationArcades(p,k,ground);
 for(const row of hotels[k])hotel(p,ground,row);
 if(k===9){
  paving(p,ground,{x:-1228.95,z:-1860.435,w:28.14,a:-3.1309},3.779);
  courtyard(p,ground);
 }
 else{
  paving(p,ground,{x:-1201.08,z:-1861.113,w:25.095,a:-3.12147},3.918);
  arcade(p,ground);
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
