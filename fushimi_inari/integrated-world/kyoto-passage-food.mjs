// Printed menus, sample meals and a local line diagram. The full-width
// panels and the food in the tray use the very same painted cells.
export const meals=[
 ['makunouchi','幕の内弁当','Makunouchi','#aa372a'],
 ['gyumeshi','牛 め し','Gyūmeshi','#be8c49'],
 ['chirashi','海老ちらし','Chirashizushi','#477068']
];
export const counterCells={
 railMap:[512,812,300,204],lockerHead:[820,812,196,52],
 lockerDoor:[820,872,86,144],matcha:[914,872,102,144]
};
for(const [i,[key]]of meals.entries()){
 counterCells[key]=[512+168*i,640,162,114];
 counterCells[key+'Name']=[512+168*i,760,162,46];
}

const paper='#fcf3dc',ink='#23323b',green='#305b45';
function tray(c,kind,rim){
 let seed=33+kind*409;
 const noise=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h);};
 function oval(x,y,w,h,t,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=t;c.fill();
 }
 function rice(x,w){
  rect(x,9,w,96,'#eee1c4');
  for(let j=0;j<w*4;j++){
   oval(x+2+noise()*(w-4),11+noise()*92,2,1,j%4?'#fffced':'#dccbb0',noise()*5);
  }
 }
 function leaf(x,y){
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3;
   oval(x+4*Math.sin(a),y+4*Math.cos(a),6,3,i%2?'#508341':'#699645',-a+1.57);
  }
  oval(x,y,4,4,'#8bad48');
 }
 function egg(x,y){
  for(let j=0;j<3;j++){
   const v=y+j*8;
   rect(x+1,v,23,9,'#bd7720');rect(x,v-2,23,8,'#f7b52e');rect(x,v-1,22,4,'#ffdf60');
  }
 }
 rect(5,5,152,104,rim);rect(8,8,146,98,'#40241d');
 if(kind===0){
  rice(9,67);
  for(let j=0;j<29;j++)oval(18+noise()*47,17+noise()*75,1.8,.9,'#473331',noise()*5);
  oval(42,59,11,11,'#a42b16');oval(40,56,8,7,'#c74124');
  rect(76,6,4,102,rim);rect(80,62,74,4,rim);rect(116,66,4,40,rim);
  leaf(92,23);leaf(138,47);
  c.save();c.translate(115,35);c.rotate(-.287);
  oval(0,4,33,12,'#803a1c');oval(0,0,32,12,'#f48d57');
  for(let j=-23;j<=26;j+=9)oval(j,0,1,9,'#ffd5a1',.35);
  c.restore();
  egg(86,74);leaf(139,79);
  for(const [u,t]of [[129,'#e46929'],[145,'#cb954f']])oval(u,94,7,8,t);
 }else if(kind===1){
  rice(9,144);
  // Thin folded slices, onion slivers and a corner of pickled ginger.
  for(let i=0;i<24;i++){
   const x=25+i%5*25+noise()*6,y=24+Math.floor(i/5)*15+noise()*5;
   c.save();c.translate(x,y);c.rotate(noise()*1.08-.83);
   const k=noise()*6;
   c.fillStyle=['#ad522f','#86442a','#9e492d','#b5673d'][i%4];
   c.beginPath();c.moveTo(-17,4);
   c.bezierCurveTo(-20,-10,4,-k,12,-10);c.lineTo(17,3);
   c.bezierCurveTo(6,1,-7,k+4,-17,4);c.fill();
   c.lineWidth=1.5;c.strokeStyle='#773621';c.stroke();
   c.beginPath();c.moveTo(-14,1);c.bezierCurveTo(-2,-5,4,3,12,-5);
   c.strokeStyle='#e6a165';c.stroke();c.restore();
  }
  for(let i=0;i<7;i++){
   const x=23+noise()*98,y=16+noise()*56;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+5,y+14,x+23,y+10);
   c.lineWidth=2;c.strokeStyle='#e4bb74';c.stroke();
  }
  for(let i=0;i<22;i++)oval(23+noise()*110,19+noise()*48,1,2,'#f8d591',noise()*5);
  for(let i=0;i<12;i++)oval(109+noise()*34,84+noise()*11,9,2,i%2?'#d3423a':'#ef8276',noise()*5);
  leaf(140,84);
 }else{
  rice(9,144);
  for(let i=0;i<99;i++)oval(18+noise()*124,16+noise()*81,5,1.7,i%3?'#eeb42c':'#ffc131',noise()*5);
  for(const [x,y]of [[27,26],[125,72],[80,43],[50,92]])leaf(x,y);
  for(const [x,y,r]of [[35,57,.43],[81,73,-.67],[122,33,.14]]){
   c.save();c.translate(x,y);c.rotate(r);
   oval(0,0,22,11,'#df5f39');oval(-2,2,18,8,'#fff1d4');
   for(let i=0;i<4;i++)oval(-13+9*i,0,2.5,8,'#ed6d44',-.16);
   for(const a of [-.5,.5])oval(24,3*Math.sign(a),7,3,'#dc532c',a);
   c.restore();
  }
  for(let j=0;j<43;j++)oval(15+noise()*132,14+noise()*86,2.1,2.1,'#cf4820');
 }
}

export function counterArtwork(c,area,type){
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h);};
 const label=(s,x,y,size,w,t=paper)=>type(s,x,y,size,w,t,670,'center');
 for(const [i,[key,ja,en,tint]]of meals.entries()){
  area(key,'#362320',()=>tray(c,i,tint));
  area(key+'Name',paper,()=>{
   rect(2,3,8,40,tint);label(ja,86,15,21,138,ink);label(en,86,34,13,139,'#714832');
  });
 }
 area('matcha','#284832',()=>{
  label('宇治茶',51,23,22,85);label('UJI MATCHA',51,43,11,87,'#f0d398');
  for(let i=0;i<22;i++){
   const x=i<11?8:94;c.fillStyle=i%2?'#4b753c':'#657c3c';
   c.beginPath();c.ellipse(x,64+8*(i%11),5,13,i%2?.76:-.76,0,7);c.fill();
  }
  for(const [h,w,d,t]of [[123,15,6,'#d3b58d'],[101,32,21,paper],[91,33,16,'#ebdbc0'],
   [88,34,16,paper],[89,29,13,'#71942c'],[86,26,9,'#a9bb51']]){
   c.fillStyle=t;c.beginPath();c.ellipse(51,h,w,d,0,0,7);c.fill();
  }
 });
 area('lockerHead',ink,()=>{
  rect(6,6,41,40,'#63987b');rect(19,12,14,10,paper);rect(22,15,8,6,green);rect(13,20,27,18,paper);
  type('ロッカー',57,17,20,130);type('Coin lockers',57,36,14,128);
 });
 area('lockerDoor','#cdd4d3',()=>{
  rect(3,3,80,139,'#ebefe6');rect(3,138,80,3,'#abb9bd');
  rect(8,9,21,12,ink);rect(12,13,13,4,paper);
  for(let j=0;j<4;j++)rect(16,115+j*4,51,2,'#788687');
  rect(61,41,17,48,ink);rect(65,48,9,9,'#bdedbe');rect(65,64,7,21,'#8e9997');
 });
 area('railMap','#fcf7ee',()=>{
  rect(0,0,300,35,ink);type('路線図',12,18,20,83);type('Rail lines',94,18,16,179);
  rect(0,112,300,6,'#0076b1');rect(66,56,6,62,'#865591');
  rect(147,115,6,78,'#b58939');rect(155,118,4,75,'#c23635');
  for(const [x,y]of [[33,115],[68,115],[69,72],[151,115],[150,151],[151,184],[252,115]]){
   c.fillStyle=ink;c.beginPath();c.arc(x,y,7,0,7);c.fill();
   c.fillStyle=paper;c.beginPath();c.arc(x,y,4,0,7);c.fill();
  }
  label('嵯峨嵐山',69,49,16,94,ink);label('大阪',32,134,17,53,ink);
  label('Osaka',32,150,13,49,ink);label('山科',252,96,17,53,ink);
  label('稲荷',187,149,17,48,ink);label('Inari',226,150,14,46,ink);
  label('奈良',187,184,17,48,ink);label('Nara',227,184,14,46,ink);
  rect(110,58,83,44,'#ae3e29');label('京 都',151,72,21,76);label('Kyoto',151,92,14,73);
 });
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
