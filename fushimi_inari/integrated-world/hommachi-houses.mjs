import {barberReturn} from './hommachi-barber.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {ribbon,serviceRun} from './keihan-merchant-crossing.mjs';
import {turnedDish,gardenPot} from './hommachi-stock.mjs';

const metal='#828182',sash='#433a34',cream='#ebe6dc',wood='#875737',iron='#333235';
function concrete(d,x,y,z,w,finish){
 d.block(x,y,z,w,.172,z*2+.053,finish,'board','rail');
 d.panel(x,y-.063,z*2+.038,w,.038,'paper','#564a3d');
}

function screen(d,x,h,w,kind,paint){
 d.block(x,h/2-.049,.018,w+.077,h+.146,.068,sash,'paper','post');
 d.panel(x,h/2,.069,w,h,kind,paint);
 d.block(x,.052,.146,w+.104,.101,.359,'#847f7b','tile');
}

// The crossed collar, broad obi and hanging sleeves have separate folds.
// Keep the central post inside the hollow dress, even seen from the side.
function clothes(d,x,z,tint){
 const a=Math.sin(x*6)*.164,s=Math.sin(a),c=Math.cos(a);
 const at=(u,v,k=0)=>[x+u*c+k*s,v,z+k*c-u*s];
 const hem=[[-.192,.036],[-.161,.093],[-.082,.128],[-.036,.085],[.049,.111],[.133,.116],[.192,.033]];
 for(let j=0;j<6;j++){
  const lower=([u,k])=>at(u*1.1,.13+.03*Math.cos(u*13),k);
  const top=([u,k])=>at(u,.936,k*.81);
  d.quad(lower(hem[j]),lower(hem[j+1]),top(hem[j+1]),top(hem[j]),tint,'floral',.64,1.05,tint,j/6,(j+1)/6);
 }
 d.quad(at(-.193,.942,.056),at(.194,.942,.056),at(.217,1.404,.029),at(-.215,1.404,.029),tint,'floral');
 for(const side of [-1,1]){
  const p=(r,h,v)=>at(side*r,h,v);
  d.quad(p(.177,.693,.031),p(.34,.666,.071),p(.326,1.374,.062),p(.186,1.426,.022),tint,'floral',.75,1.13,tint,0,.61);
  d.quad(p(.34,.666,.071),p(.397,.692,.006),p(.39,1.361,-.011),p(.326,1.374,.062),tint,'floral',.55,.92,tint,.61,1);
  d.quad(p(.186,1.426,.022),p(.39,1.361,-.011),p(.371,1.356,-.055),p(.162,1.421,-.056),tint);
  // The wearer's left lapel covers the right one at the chest.
  const end=side<0?-.015:-.156,y=side<0?1.319:1.066;
  d.quad(p(.066,1.459,.051),p(.088,1.423,.054),p(end,y,.088),p(end-.022,y+.026,.097),cream,'linen');
  d.quad(p(.09,1.439,.051),p(.133,1.408,.052),p(end+.046,y-.033,.089),p(end,y,.093),tint,'linen',1.12,.78);
 }
 const silk=x<0?'#c99045':x>1.9?'#e9c75c':'#dbc89a';
 const stripe=x>1?'#86362d':'#72556b';
 for(let i=-1;i<=1;i++){
  for(const [l,h,depth,color]of [[.847,1.068,.147,silk],[.955,.974,.15,stripe]]){
   const edge=(j,y)=>at(j*.118,y,depth-.019*j*j);
   d.quad(edge(i-.5,l),edge(i+.5,l),edge(i+.5,h),edge(i-.5,h),color,'linen',.86,1);
  }
 }
 for(const j of [-1,1])d.quad(at(j*.177,.847,.104),at(j*.184,.847,-.048),at(j*.184,1.068,-.048),at(j*.177,1.068,.104),silk,'linen');
 d.block(x,.072,z,.379,.065,.238,sash);
 d.block(x,.806,z-.029,.056,1.431,.043,'#b89469','paper','post');
 d.block(x,1.497,z-.022,.15,.059,.094,'#ecdbc0');
}

function rental(d,w,h,kind){
 const pale=kind==='rental';
 ribbon(d,.127,h-1.413,w-.882,1.734,4,true);
 ribbon(d,-.068,4.43,w-.994,1.776,3);
 for(const y of [3.347,5.711])concrete(d,0,y,.14,w,pale?'#e0d7d0':'#68636a');
 const awning=pale?'#343d52':'#393534';
 screen(d,.161,2.664,w-.731,'glass','#b7a9a2');
 for(let j=0;j<5;j++)d.block((j-2)*(w-.871)/4,1.312,.099,.083,2.71,.074,iron,'paper','post');
 d.block(0,2.967,.248,w,.547,.678,awning,'linen');
 d.panel(0,2.892,.596,pale?2.042:1.897,.374,pale?'kimono':'textiles');
 for(const s of [-1,1])d.block(s*(w/2-.128),1.36,.071,.237,2.768,.164,awning,'paper','post');
 if(pale){
  d.blade(w/2-.218,4.419,'fabric',1.112,.491);
  for(let i=0;i<3;i++)clothes(d,.405+.838*i,.294,['#c65442','#efd3a7','#cf2933'][i]);
  d.panel(-1.943,1.235,.183,.894,1.96,'fabric','#dfbfc4');
 }else{
  for(const x of [-1.51,1.651])clothes(d,x,.171,x<0?'#756473':'#dfddd2');
  gardenPot(d,.102,.041,.329,.204,'#574036');
 }
}

function upper(d,w,h,tint,side=false){
 const n=w>9?2:1;
 const count=h>9.87?3:2;
 for(let i=0;i<count;i++){
  const y=(2.883+(h-3.034)*(i+.5)/count),s=w/n;
  for(let k=0;k<n;k++)ribbon(d,(k-.5*(n-1))*s+.085,y,s*.81,1.317,Math.max(2,Math.round(s/1.573)),side);
  if(side)continue;
  concrete(d,0,y-.871,.343,w,tint);
  d.block(0,y-.435,.652,w,.711,.064,tint,'limewash','post');
  d.block(0,y-.069,.661,w,.066,.106,'#817971','paper','rail');
  for(let j=0;j<4;j++)d.panel((j-1.5)*w/4,y-.391,.69,.026,.585,'paper',metal);
 }
}

function serviceFront(d,w,h,kind,tint){
 const green=kind==='stripe',linen=kind==='laundry';
 const mid=kind==='shed'?3.608:2.895;
 if(kind==='shed'){
  d.panel(0,1.328,.024,w-.271,2.612,'shutter','#837b70');
  for(let j=-1;j<=1;j++)d.block(j*w*.478,1.348,.057,.101,2.781,.106,metal,'paper','post');
  // The carport next to Futaba projects from the blank plaster wall.
  for(let i=-1;i<=1;i++){
   const a=(i-.5)*1.989,b=(i+.5)*1.989;
   d.quad([a,2.572,1.343],[b,2.572,1.343],[b,2.915,.017],[a,2.915,.017],'#605658','linen');
   d.block(a,2.532,1.339,.052,.121,.068,iron);
  }
  d.block(0,2.504,1.34,6,.071,.081,iron,'board');
  d.block(w/2-.114,h/2,.047,.08,h,.119,'#bab4ad','paper','post');
  return;
 }
 if(green||kind==='roller'||kind==='works'||kind==='garage'){
  const matte=kind==='garage'?'#6a6867':'#c6c0b9';
  screen(d,0,2.418,w-.429,'shutter',matte);
  d.block(0,1.178,.085,.079,2.361,.086,sash,'paper','post');
 }else{
  screen(d,w*.282,2.293,w*.264,'lattice','#867463');
  ribbon(d,-.193*w,1.518,w*.541,1.259,2,true);
  d.block(w*.327,1.079,.153,.035,.356,.064,metal,'paper','post');
 }
 concrete(d,0,mid-.143,.269,w,'#796654');
 if(h>7.36)ribbon(d,0,h-1.266,w-.959,1.349,2);
 ribbon(d,0,4.057,w-.722,1.542,3,kind==='roller');
 if(green){
  d.block(0,2.776,.216,w,.521,.54,'#205444','linen');
  for(let j=0;j<17;j++)d.panel((j-8)*.187,3.938,.496,.188,1.997,'linen',j%2?'#23644b':'#e5d9b5');
  d.block(0,4.929,.211,w,.086,.58,sash,'board','rail');
 }else if(linen){
  d.block(0,3.242,.449,w-.324,.066,.043,sash,'paper','rail');
  for(let j=-7;j<=7;j++)d.block(j*.268,3.026,.439,.035,.409,.036,sash,'paper','post');
  for(let i=0;i<3;i++){
   const x=-1.413+i*.996;
   d.block(x,3.535,.326,.839,.51,.241,'#bfb8ab');
   d.panel(x,3.537,.452,.691,.417,'blinds');
  }
  d.panel(-.847,1.526,.223,1.745,1.077,'reed','#b9906c');
 }else if(kind==='mail'){
  serviceRun(d,w*.32,h-.24);
  d.block(.123,.483,.363,1.228,.871,.621,'#ab2a25');
  d.block(.123,.951,.368,1.321,.139,.68,'#ad2b26');
  for(const x of [-.125,.389]){
   d.panel(x,.512,.678,.339,.368,'paper','#eadfce');
   d.panel(x,.543,.687,.218,.034,'paper',iron);
   d.panel(x,.799,.676,.296,.039,'paper',iron);
  }
 }else{
  serviceRun(d,w*.423,h-.234,!green);
  if(kind==='cedar'||kind==='ochre'){
   for(const x of [-1.267,-.58]){
    d.block(x,.067,.327,.318,.094,.318,'#493d37');
    turnedDish(d,x,.11,.327,[[.126,0],[.024,.536]],'#db512f',6);
   }
  }
 }
}

function olderShop(d,w,h,kind){
 if(kind==='porcelain'){
  screen(d,-.351,2.306,w-1.025,'blinds','#b0aaa0');
  screen(d,1.305,2.236,.734,'lattice','#b76b39');
  for(const x of [-1.411,-.572,.281,.974])d.block(x,1.392,.112,.033,1.751,.049,metal,'paper','post');
  d.block(-.358,.257,.087,w-1.109,.511,.117,'#76331e','terracotta');
  d.block(0,2.783,.113,w,.962,.326,'#ede2dc','limewash');
  d.block(0,3.289,.121,w,.122,.478,sash,'board');
  for(let j=0;j<3;j++)d.block(.513+j*.068,.132-j*.022,.432,.318,.181,.19,
   j%2?'#dad2bf':'#bb946b','board');
 }else{
  d.block(0,.384,.059,w,.783,.17,'#71655b','brickField');
  screen(d,-1.47,2.389,1.158,'lattice','#74625a');
  d.block(.589,1.439,.069,2.973,1.821,.196,'#49352d','slats');
  for(let j=-7;j<=7;j++)d.block(.589+j*.198,1.462,.172,.027,1.492,.047,'#633924','paper','post');
  ribbon(d,.058,3.523,w-.944,1.323,4,true);
  concrete(d,0,2.566,.248,w,'#453633');
  d.block(0,4.124,.244,w,.048,.061,'#564134','paper','rail');
 }
 for(const s of [-1,1])d.block(s*(w*.5-.054),2.257,.072,.109,4.506,.151,sash,'board','post');
 d.quad([-w/2,4.344,.446],[w/2,4.344,.446],[w/2,h,-.008],[-w/2,h,-.008],'#766c62','kyotoTile');
 d.block(0,4.306,.406,w,.116,.161,'#4c3b35','board');
}

function hashimoto(d,w,h,tint){
 upper(d,w,h,tint);
 const left=w*.361,step=w*.307;
 for(let i=-1;i<=1;i++)screen(d,i*step,2.684,step-.183,i>0?'shutter':'glass',i>0?'#9f988d':'#adacab');
 d.quad([left-3.421,2.451,.812],[left+1.674,2.451,.812],[left+1.674,3.07,.111],[left-3.421,3.07,.111],'#e7e6d9','linen');
 d.panel(left-1.038,2.736,.56,1.482,.476,'hashimoto','#fff',.274);
 d.block(left-.862,2.402,.775,5.08,.102,.103,'#c8c4ba','paper','rail');
 d.block(left,.371,.496,1.462,.094,.413,'#b48452','board');
 for(const x of [left-.574,left+.574])d.block(x,.218,.478,.059,.294,.312,wood,'paper','post');
 for(let j=0;j<8;j++)gardenPot(d,left-3.168-j*.293,.021,.656+(j%2)*.325,.176+.048*(j%3),j%2?'#ad8358':'#e2dfd3');
 d.blade(left+.944,3.371,'hashimoto',.631,.743);
 concrete(d,0,2.929,.229,w,'#857a75');
}

function corner(d,w,h,kind,tint){
 const bank=kind==='bank',office=kind==='sugita',tailor=kind==='tailor',lattice=kind==='lattice';
 if(office){
  for(const y of [1.832,5.025,7.921]){
   ribbon(d,-.96,y,2.629,1.225,2);ribbon(d,1.426,y,.579,1.565,1);
  }
  // The vertical office plate stands just beyond the tiled return.
  const k=-2.043;
  for(const y of [3.77,5.591])d.block(k,y,1.476,.082,.067,2.956,'#404a54');
  d.block(k,4.686,3.172,.139,2.791,.814,'#283954');
  for(const s of [-1,1]){
   const x=k+s*.073;
   const a=s<0?2.796:3.551,b=s<0?3.551:2.796;
   d.quad([x,3.341,a],[x,3.341,b],[x,6.039,b],[x,6.039,a],'#fff','sugita');
  }
  d.block(0,1.058,.153,3.328,1.793,.313,'#b98167','brickField');
  return;
 }
 const bays=Math.max(2,Math.floor(w/3.241));
 for(let i=0;i<bays;i++){
  const x=(i-(bays-1)/2)*(w-.4)/bays;
  screen(d,x,2.682,(w-.4)/bays-.131,lattice?'lattice':tailor?'shutter':'glass',lattice?'#60463c':'#d3ccc6');
 }
 concrete(d,0,2.872,.267,w,bank||lattice?sash:tint);
 const levels=h<8||kind==='white'?1:2;
 for(let i=0;i<levels;i++){
  const r=(h-3.25)/levels,y=3.17+r*(i+.5);
  ribbon(d,0,y,w*.829,Math.min(r*.676,2.25),Math.ceil(w/1.574),i%2===1);
 }
 if(bank){
  // Keep the board in front of the concrete fascia's projecting trim.
  d.panel(0,2.887,.588,3.212,.443,'shinkin');
  d.blade(-w*.44,5.621,'cooperative',3.892,.89);
 }else if(tailor){
  d.blade(-w*.442,4.169,'tailor',1.939,.606);
  d.panel(0,3.005,.447,w-.083,.96,'linen','#d49c9a',.18);
  d.noren(0,2.553,.643,w-.073,.103,15,'#b47a79');
 }else if(lattice){
  d.block(-1.106,2.14,.145,w*.428,.735,.127,'#803434','linen');
  serviceRun(d,w*.422,h-.141,false);
 }else if(kind==='peach'){
  for(const x of [-2.671,2.573])d.panel(x,h/2,.022,.04,h-.277,'paper','#8c6646');
 }
}

export function hommachiHome(d,lot){
 const {w,h,kind,tint}=lot,bond=['sugita','peach','lattice'].includes(kind);
 const n=Math.ceil(w/(bond?1.49:3.846)),tiers=Math.ceil(h/(bond?1.262:3.157));
 for(let j=0;j<n;j++)for(let k=0;k<tiers;k++){
  const a=j*w/n-w/2,b=a+w/n,c=(h+.766)*k/tiers-.766,y=c+(h+.766)/tiers;
  d.quad([a,c,0],[b,c,0],[b,y,0],[a,y,0],tint,bond?'brickField':'limewash',k===0?.418:.953,k===tiers-1?.767:.953);
 }
 d.block(0,h-.141,.067,w,.207,.183,'#665d54','board','rail');
 d.panel(0,.118,.022,w-.01,.271,'tile','#99928c');
 if(['textile','rental'].includes(kind))rental(d,w,h,kind);
 else if(['porcelain','darkTimber'].includes(kind))olderShop(d,w,h,kind);
 else if(kind==='balcony')hashimoto(d,w,h,tint);
 else if(['flats','bay'].includes(kind)){
  upper(d,w,h,tint);
  for(const x of [-.223*w,.223*w])screen(d,x,2.638,w*.434,'glass','#b5afa9');
  concrete(d,0,2.822,.386,w,metal);
 }else if(['peach','sugita','bank','white','tailor','lattice','garden'].includes(kind))corner(d,w,h,kind,tint);
 else serviceFront(d,w,h,kind,tint);
}

export function sideBays(lot,mid,n,w,h){
 const {kind,floor,normal,tint}=lot;
 if(['futaba','tea','spice','imoya','porcelain','darkTimber'].includes(kind))return;
 const d=merchantDisplay(mid,n,floor),x=Math.sign(n[1]*normal[0])*(w/2-1.829);
 if(kind==='barber'&&n[1]>.99&&w<2.34){
  barberReturn(lot,d);
 }else if(kind==='white'&&n[1]>0){
  // Chushin faces the approaching visitor across the side lane. The
  // smaller Shinkin on the opposite side has a projecting sign instead.
  const west=-w/2+.612;
  d.panel(west,6.482,.043,.714,4.836,'chushin');
  for(const y of [3.319,5.331,6.978,8.628])d.panel(0,y,.018,w-.011,.026,'paper','#a9a5a1');
  ribbon(d,.85,6.891,w*.876,2.211,Math.ceil(w/1.929));
  ribbon(d,0,1.648,w*.726,1.833,Math.ceil(w/2.683));
  concrete(d,0,3.493,.158,w,tint);
  for(const u of [-.391,-.107,.223,.453])d.block(u*w,3.071,.096,.072,6.14,.153,metal,'paper','post');
  for(const u of [-.354,.391])d.block(u*w,.826,.184,1.248,.96,.39,'#9a9793','blinds');
 }else if(kind==='lattice'&&n[1]<0){
  ribbon(d,-1.417,4.779,w*.589,1.491,4,true);
  ribbon(d,.72,7.878,w*.745,1.227,4);
  for(const u of [-.426,.14,.423])serviceRun(d,u*w,h-.31,false);
  for(const u of [-3.17,1.29]){
   d.block(u,2.014,.044,2.546,1.379,.116,sash,'board');
   d.panel(u,2.024,.109,2.391,1.241,'lattice','#72563c');
   d.block(u,2.775,.136,2.772,.116,.348,sash,'board','rail');
  }
 }else if(kind==='peach'&&n[1]>0){
  for(let j=-2;j<=2;j++)d.panel(j*3.115,4.483,.038,.048,8.442,'paper','#bb9077');
  ribbon(d,x,4.818,1.478,1.13,1);
 }else if(['flats','sugita','balcony','rental','bay'].includes(kind)){
  upper(d,w,h,tint,true);
 }else{
  if(w<4.211)return;
  d.block(x,h/2,.036,.064,h,.101,metal,'paper','post');
  if(h>6.2)ribbon(d,x-1.155*Math.sign(x),h-1.623,1.279,1.115,2,true);
 }
 d.block(0,h-.169,.054,w,.095,.146,sash,'board','rail');
 d.panel(0,.12,.021,w,.418,'tile','#878077');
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
