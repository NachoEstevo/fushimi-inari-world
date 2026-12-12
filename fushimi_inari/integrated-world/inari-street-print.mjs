// Two shop strips and a 60 × 216 engraving on the existing sheet. The names
// and product categories are sourced. No prices, logos or copied imagery.
export const inariStreetCells=new Map([
 ['shagohyo',[996,592,60,216]],
 ['salmon',[1056,592,248,79]],['salmonCloth',[1056,671,248,29]],
 ['salmonMenu',[1304,592,148,108]],['salmonBowl',[1452,592,84,108]],
 ['kamiya',[1056,700,142,58]],['kamiWrap',[1198,700,65,58]],
 ['kamiCloth',[1263,700,62,58]],['kirin',[1325,700,105,58]],['matsui',[1430,700,106,58]],
 ['cosmo',[1056,758,137,50]],['colour',[1193,758,144,50]],
 ['oldLine',[1337,758,123,50]],['lampYear',[1460,758,76,50]]
]);

export function paintInariStreet(c,id,w,h){
 const white='#f8f4df',red='#b5202e',ink='#2d2725',tan='#ba945e';
 const rect=(x,y,a,b,fill)=>{c.fillStyle=fill;c.fillRect(x,y,a,b);};
 const sans='"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
 const mincho='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
 const text=(x,y,size,value,fill=ink,width=w-12,family=sans)=>{
  c.font='bold '+size+'px '+family;c.fillStyle=fill;c.fillText(value,x,y,width);
 };
 const oval=(x,y,r,s,fill)=>{c.beginPath();c.ellipse(x,y,r,s,0,0,2*Math.PI);c.fillStyle=fill;c.fill();};
 function bowl(x,y,r){
  oval(x,y+r*.15,r*.99,r*.85,'#34180683');
  oval(x,y,r,r*.86,white);oval(x,y,r*.887,r*.747,'#b67d53');
  oval(x,y,r*.846,r*.718,'#f1b880');
  for(let j=0;j<7;j++){
   const dx=Math.cos(j*2.3)*r*.5,dy=Math.sin(j*2.3)*r*.42;
   oval(x+dx,y+dy,r*.26,r*.182,['#a94d2c','#e3914e','#81974b','#f0df94'][j%4]);
  }
  oval(x+r*.46,y-r*.24,r*.202,r*.23,white);
  oval(x+r*.46,y-r*.24,r*.128,r*.154,'#ec782a');
  for(let j=0;j<5;j++)rect(x-r*.245,y+r*.085*j,r*.498,1.66,j%2?'#dc6329':'#fff3ca');
 }
 rect(0,0,w,h,white);
 if(id==='shagohyo'){
  rect(0,0,w,h,'#c4bdb3');
  // Chiselled, recessed lettering has a dark upper cut and a lit lower lip.
  for(let i=0;i<1750;i++)rect((i*3.75433)%w,(i*i*.04355)%h,.74,.61,i%2?'#51474140':'#fdf2dd66');
  for(const [i,letter]of [...'伏見稲荷大社'].entries()){
   const y=24+i*33.65;
   text(30,y+1.8,32,letter,'#f4ede1',37,mincho);
   text(30,y-1.2,32,letter,'#302a2b',37,mincho);
   text(30,y,32,letter,'#655b56',37,mincho);
  }
 }else if(id==='salmon'){
  rect(0,0,w,h,ink);rect(5,5,w-10,h-10,'#fffdf3');
  text(132,23,13,'サーモンnoodle 伏見稲荷店',ink,164);
  text(113,51,24,'SALMON NOODLE',ink,180);
  text(217,53,18,'京都',ink,37,mincho);
  oval(25,22,11,9,'#dd6540');
  for(let j=0;j<4;j++)rect(16,16+3*j,7+j*2,1,white);
 }else if(id==='salmonCloth'){
  rect(0,0,w,h,'#c82629');
  for(let j=0;j<w;j+=16)rect(j,0,3,h,'#5f1d192a');
  text(69,18,10,'SALMON NOODLE',white,115);
 }else if(id==='salmonMenu'){
  for(const i of [0,1])for(const j of [0,1]){
   const x=5+i*70,y=5+j*50;
   rect(x,y,68,47,['#d3462b','#4d6762','#a99264','#3b322e'][i+j*2]);
   bowl(x+22,y+24,19);
   for(let n=0;n<5;n++)rect(x+44,y+8+6*n,18-n%2*4,2,white);
  }
 }else if(id==='salmonBowl'){
  rect(0,0,w,h,'#e7743b');rect(4,4,w-8,h-8,'#462320');
  bowl(42,44,35);text(42,89,13,'サーモン',white);
 }else if(id==='kamiya'){
  rect(0,0,w,h,'#a8967c');
  for(let i=0;i<h;i+=2)rect(0,i,w,1,i%3?'#c8bcaa':'#907e6c');
  text(w/2+1,h/2+2,38,'加 美 屋','#e6d5b5',w-22,mincho);
  text(w/2,h/2,38,'加 美 屋','#433c37',w-22,mincho);
 }else if(id==='kamiCloth'||id==='kamiWrap'){
  rect(0,0,w,h,id==='kamiCloth'?red:'#fce1bc');
  for(let a=0;a<6;a++)oval(w*.5+Math.cos(a*Math.PI/3)*12,h*.5+Math.sin(a*Math.PI/3)*12,6,6,id==='kamiCloth'?white:'#d36965');
  oval(w*.5,h*.5,6,6,tan);
 }else if(id==='kirin'){
  rect(0,0,w,h,'#e5dcc8');rect(5,5,w-10,4,'#ba593a');
  text(w/2,33,18,'きりん画房','#544138');
 }else if(id==='matsui'){
  rect(0,0,w,h,'#313747');text(w/2,31,23,'松井酒店',white,w-14,mincho);
 }else if(id==='cosmo'){
  rect(0,0,w,h,'#ab865f');text(w/2,24,16,'コ ス モ 稲 荷',ink,w-24);
 }else if(id==='colour'){
  for(let j=0;j<14;j++){
   const x=j*10+4;
   rect(x,2,9,h-5,['#397c8d','#da6846','#6d8242','#dab348','#884e6e'][j%5]);
   rect(x+2,9,5,16,white);rect(x+1,30,7,5,ink);
  }
 }else if(id==='oldLine'){
  rect(1,0,w-2,h,'#dedbcc');text(w/2,26,19,'旧東海道本線',ink,w-28,mincho);
 }else if(id==='lampYear'){
  text(w/2,16,12,'明治十二年',ink);
  text(w/2,34,16,'1879',ink,w-20,'Georgia,serif');
 }
}
