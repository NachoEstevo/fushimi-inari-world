import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {appendEmaTablet} from './heritage-goods.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {amulets} from './reception-lettering.mjs';
import {receptionBounds} from './reception-finishes.mjs';
import {receptionCounters} from './reception-layout.mjs';

const wood='#bd8046',red='#d23615',paper='#fff6e4';
function tray(d,x,s,w,deep=.252){
 const {z,sill:y}=s,front=z+(s.legacy?.291:.39);
 const center=front-deep/2;
 // All racks meet the same surface. Give each foot a dark contact edge.
 d.block(x,y+.0012,center,w+.035,.0024,deep+.038,'#653c25');
 d.block(x,y+.012,center,w,.024,deep,'#48291c','cedar');
 d.block(x,y+.024,center,w-.022,.009,deep-.016,'#efd59d','cedar');
 d.block(x,y+.025,front,.984*w,.05,.017,'#af5e32','cedar');
 for(const u of [x-w/2,x+w/2])d.block(u,y+.025,center,.014,.05,deep,wood);
 return {z:center,y:y+.0285};
}

// The shrine's 7.5 × 5 cm cloth charms lean against linen-lined racks.
// Angled and bevelled faces keep the coloured tops distinct at eye level.
function charmCase(d,x,s,variation){
 const w=.721,{z,y}=tray(d,x,s,w);
 const front=z+.07,at=(u,h,f=0)=>[u,y+h,front-h*.355+f];
 d.quad(at(x-.344,0),at(x+.344,0),at(x+.344,.203),at(x-.344,.203),'#62352a','cedar',.62,.97);
 for(const side of [-1,1]){
  const u=x+side*.344;
  d.triangle(at(u,0),at(u,.203),[u,y,z-.088],wood);
 }
 d.block(x,y+.109,z-.047,.67,.225,.044,'#a36131','cedar');
 for(let row=0;row<2;row++){
  const base=.009+row*.096;
  d.block(x,y+base-.005,front-base*.355+.003,.69,.014,.036,'#924e25','cedar');
  for(let i=0;i<8;i++){
   const p=(variation*3+i+row*2)%amulets.length,id=amulets[p][0];
   const u=x+(i-3.5)*.081,r=id==='gold'?.026:.025;
   const top=base+(id==='gold'?.087:.073);
   const corner=(k,h,f)=>at(u+k*r,h,f);
   d.quad(corner(-1,base,.012),corner(1,base,.012),corner(.92,top,.012),corner(-.92,top,.012),'#fff9e9',id,.81,1.10);
   d.quad(corner(-.92,top,.012),corner(.92,top,.012),corner(.83,top+.004,.005),corner(-.83,top+.004,.005),paper);
   d.quad(corner(-1,base,.002),corner(-1,base,.012),corner(-.92,top,.012),corner(-.95,top,.002),'#906848');
  }
 }
 return 16;
}

function talismans(d,x,s){
 const {z,y}=tray(d,x,s,.58);
 d.block(x,y+.095,z-.076,.548,.19,.055,wood,'cedar');
 for(let j=0;j<5;j++){
  const h=j%2?.20:.26,width=j%2?.065:.075,u=x+.102*(j-2);
  d.block(u,y+h/2,z,width,h,.044,paper,'ofuda');
  d.block(u,y+.013,z,width+.016,.026,.092,'#754529','cedar');
 }
}

function ema(d,parts,x,s,m){
 const {z,y}=tray(d,x,s,.639);
 for(let j=-1;j<=1;j++){
  const u=x+j*.19,h=.151;
  appendEmaTablet(parts,{position:[u,y+s.rise,z],width:.165,height:h,depth:.013,wood:m.wood,cord:m.paper});
  d.panel(u,y+.054,z+.0074,.152,.094,'ema');
 }
 return 3;
}

function votiveGates(d,x,s){
 const {z,y}=tray(d,x,s,.651);
 for(let i=-1;i<=1;i++){
  const u=x+i*.191,h=i?.166:.208;
  d.block(u,y+.009,z,.161,.018,.094,'#8e4424','cedar');
  for(const t of [-1,1])d.block(u+t*.049,y+h/2+.009,z,.018,h-.009,.018,red);
  d.block(u,y+h,z,.159,.026,.025,red);
  d.block(u,y+h+.016,z,.171,.008,.035,'#32201c');
  d.block(u,y+h*.753,z,.137,.014,.017,red);
 }
}

function forms(d,x,s){
 const y=s.sill,v=s.z+.123;
 d.block(x,y+.02,v,.44,.04,.30,'#803519','cedar');
 for(const offset of [-.091,.091]){
  const u=x+offset,w=.079;
  d.block(u,y+.063,v,w*2,.046,.235,'#f7e6ce');
  d.quad([u-w,y+.087,v+.117],[u+w,y+.087,v+.117],[u+w,y+.087,v-.117],[u-w,y+.087,v-.117],paper,'form');
  d.block(u+w+.011,y+.044,v,.011,.014,.149,'#1d2122');
 }
}

function counterGoods(host,m,counters){
 const group=new THREE.Group();group.name='Reception amulets and votive tablets';host.add(group);
 const parts=staticParts(group);let pouches=0,tablets=0;
 for(const s of counters){
  const d=merchantDisplay([0,0],[0,1],s.rise,receptionBounds);
  const slots=s.legacy?
   [[-3.04,'tablet'],[-1.44,'pouches'],[-.629,'gates'],[.62,'ofuda'],[1.369,'pouches'],[3.035,'tablet']]:
   s.upper?
   [[13.2,'gates'],[15.45,'forms'],[16.4,'forms'],[18.83,'tablet'],[21.32,'ofuda'],[22.07,'ofuda'],
    [24.15,'pouches'],[25.01,'gates'],[26.75,'forms']]:
   [[4.02,'pouches'],[4.904,'tablet'],[6.72,'pouches'],[7.58,'ofuda'],[9.46,'gates'],[10.363,'tablet']];
  for(const [i,[x,kind]]of slots.entries()){
   if(kind==='tablet')tablets+=ema(d,parts,x,s,m);
   else if(kind==='pouches')pouches+=charmCase(d,x,s,i);
   else if(kind==='ofuda')talismans(d,x,s);
   else if(kind==='forms')forms(d,x,s);
   else votiveGates(d,x,s);
  }
  parts.put(d.finish(),m.cloth,false);
 }
 const stats={...parts.flush(),pouches,tablets,extraLights:0};
 for(const mesh of group.children){mesh.castShadow=false;mesh.name=group.name;}
 group.userData={...stats,reference:'https://inari.jp/grace/omamori/',placement:'Inferred display on existing service counters'};
 return stats;
}

export function buildReceptionCounterGoods(host,m){
 return counterGoods(host,m,receptionCounters(m.levels));
}

export function buildWestCounterGoods(host,m,s){
 return counterGoods(host,m,[s]);
}
