import {vessel} from './kyoto-shop-wares.mjs';
import {marketAspect} from './kyoto-nishiki-paint.mjs';

const wood='#90613e',black='#32251c',red='#b43923',ivory='#fff2c9',gold='#f1bd62';
const iron='#454345',steel='#9ea9a9',cream='#eee2c8',lamp='#ffe1aa',navy='#1a3348';

export function specialWall(f,key,v){
 if(key!=='kimura'&&key!=='aritsugu'&&key!=='dashimaki')return false;
 const egg=key==='dashimaki',fish=key==='kimura';
 const color=egg?wood:fish?navy:black,span=egg?5.496:4.235,u=egg?0:-.431;
 const {face,panel,shelf}=f;
 face(u,1.478,v+.116,span,2.13,color);
 const w=egg?2.145:1.723;
 panel(u,2.067,v+.145,w,w/marketAspect(key),key);
 face(u,1.775,v+.158,span,.052,gold);
 shelf(u,2.344,v+.325,span,.372,wood);
 shelf(u,2.325,v+.386,span-.239,.067,lamp,'lamp');
 for(const side of [-1,1]){
  const x=u+side*(span*.5-.471);
  for(let j=0;j<3;j++){
   face(x+side*(j-1)*.288,2.051,v+.282,.256,.516,egg?red:fish?'#2c5772':cream);
   face(x+side*(j-1)*.288,1.863,v+.296,.232,.031,egg||fish?cream:red);
  }
  const a=u+side*span*.284;
  if(egg){
   panel(a,1.241,v+.139,2.211,.943,'lattice','#ae733b');
   face(a,1.066,v+.198,2.266,.183,metal);
   shelf(a,1.129,v+.486,2.27,.648,steel);
   for(let j=0;j<3;j++){
    const x=a+(j-1)*.651;
    f.box(x,1.189,v+.523,.531,.091,.426,black);
    face(x,1.201,v+.749,.43,.068,ring);
    f.shaft([x+.22,1.23,v+.612],[x+.427,1.318,v+.972],.043,wood,4);
   }
  }else panel(a,1.328,v+.157,1.67,.819,fish?'shelf_fish':'shelf_knife');
 }
 if(!egg){
  panel(u,1.359,v+.152,.494,.642,fish?'fresh':'plum');
  return true;
 }
 for(const s of [-1,1]){
  const x=s*2.512;
  f.shaft([x,1.631,v+.658],[x,2.431,v+.658],.016,black,4);
  vessel(f,x,1.952,v+.652,[[-.27,.087],[-.188,.169,lamp,'lamp'],[.174,.169,lamp,'lamp'],[.26,.097,black]],black,7);
  panel(x,1.956,v+.827,.196,.194,'plum');
 }
 return true;
}
const metal='#6d675d',ring='#b87445';

// Rounded, folded cross section rather than a rectangular price block.
// The centre of the counter stays clear for the hand-off animation.
function rolled(f,x,y,z,i){
 const {p,pt}=f;
 const end=(j,v)=>{
  const a=(j+.5)*Math.PI/4;
  return pt(x+.178*Math.cos(a),y+.086+.093*Math.sin(a),z+v);
 };
 for(let j=0;j<8;j++){
  const a=end(j,.186),b=end(j+1,.186);
  p.quad(a,b,end(j+1,-.186),end(j,-.186),j%3===i?'#dc8831':'#f3b744','room');
  p.tri(pt(x,y+.086,z+.186),a,b,'#ffcf63','room');
 }
 const coil=(j,r)=>{
  const a=j*.732,k=(1-j*.072)*r;
  return pt(x+Math.cos(a)*k+.006,y+.088+Math.sin(a)*k*.515,z+.191);
 };
 for(let j=0;j<10;j++)p.quad(coil(j,.125),coil(j+1,.125),coil(j+1,.087),coil(j,.087),'#d98d2e','room');
}

function eggCase(f,y){
 for(const d of [-1,1]){
  f.box(d*1.436,y+.049,-1.614,1.502,.102,.631,black);
  f.shelf(d*1.436,y+.106,-1.602,1.417,.572,ivory);
  f.face(d*1.438,y+.077,-1.288,1.504,.031,red);
  for(let j=0;j<4;j++)rolled(f,d*(.907+.351*j),y+.111,-1.584,j%3);
 }
 for(let j=0;j<4;j++){
  f.box(2.807,y+.084+j*.12,-1.667,.614,.111,.429,black);
  f.face(2.807,y+.106+j*.12,-1.445,.611,.032,red);
 }
 f.box(-2.484,y+.247,-1.441,.621,.487,.069,wood);
 f.panel(-2.484,y+.253,-1.396,.338,.411,'tag');
}

function fillet(f,x,y,z,d,color){
 const {pt,p}=f;
 const at=(u,h,v)=>pt(x+d*u,y+h,z+v);
 const tip=at(.366,.022,0),tail=at(-.286,.027,0);
 const top=at(.047,.142,-.053),front=at(.078,.017,.069),bottom=at(.027,-.018,.063);
 const back=at(.071,.028,-.121);
 p.tri(tail,front,top,color,'room');p.tri(tip,top,front,color,'room');
 p.tri(tail,bottom,front,'#c9cfbf');p.tri(tip,front,bottom,'#c9cfbf');
 p.tri(tail,top,back,color);p.tri(tip,back,top,color);
 p.tri(tail,at(-.391,.127,-.092),at(-.391,-.012,.079),color,'room');
 p.tri(at(.083,.088,-.006),at(.198,.076,-.007),at(.16,.019,.034),cream);
 f.face(x+d*.254,y+.053,z+.048,.024,.025,black);
}

function fishCase(f,x,w,y,v){
 const {face,shelf,panel}=f;
 const n=4,b=w/n;
 face(x,y+.126,v-.054,w,.227,steel);
 face(x,y+.152,v-.038,w,.078,cream);
 shelf(x,y+.18,v-.354,w,.604,'#d0e1df');
 for(let i=0;i<n;i++){
  const u=x+(i-1.5)*b;
  shelf(u,y+.19,v-.371,b-.057,.467,'#bed2d6');
  face(u,y+.218,v-.064,b-.04,.093,steel);
  for(let j=0;j<2;j++){
   fillet(f,u,y+.222,v-.45+.207*j,(i+j)%2?1:-1,i===j?'#b15747':'#627c8f');
  }
  if(i%2===1)panel(u-.191,y+.284,v-.037,.181,.219,'tag');
 }
 f.face(x,y+.472,v-.524,w,.046,iron);
 for(const u of [x-w*.482,x+w*.482])f.face(u,y+.258,v-.53,.037,.441,iron);
}

function knifeCase(f,x,w,y,v){
 const {face,panel,shelf}=f;
 const b=w/3;
 for(const side of [-1,1]){
  const u=x+b*side;
  const edge=(i,t)=>f.pt(u+i*b*.471,y+.031+t*.345,v-.051-.551*t);
  f.p.quad(edge(-1,0),edge(1,0),edge(1,1),edge(-1,1),'#fff','shelf_knife');
  face(u,y+.054,v-.047,b*.963,.066,wood);
  for(let j=0;j<3;j++)f.jamb(u+(j-1)*b*.48,y+.162,v-.595,.364,.082,iron);
 }
 const z=v-.33;
 face(x,y+.272,z,b-.052,.528,'#1c1c1c');
 for(let i=-3;i<=3;i++){
  const u=x+i*.129,t=y+.183+.014*(i+3);
  face(u,t,z+.069,.082,.262,steel,'room');
  face(u-.024,t,z+.079,.031,.244,'#edeae1','room');
  face(u,t+.217,z+.054,.056,.175,i%2?wood:black);
  face(u,t+.159,z+.084,.062,.044,gold);
 }
 face(x,y+.078,z+.096,b-.052,.144,wood);
 shelf(x,y+.147,z+.02,b-.052,.152,wood);
}
export function specialCase(f,key,x,w,y,v){
 if(key==='dashimaki')eggCase(f,y);
 else if(key==='kimura')fishCase(f,x,w,y,v);
 else knifeCase(f,x,w,y,v);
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
