// Lower rows of the shared shop sheet. The observed hardware, notices
// and products are redrawn locally. No photographs, addresses, schedules or
// advertising copy are baked in.
export const approachCells=new Map([
 ['daily',[0,1024,184,64]],['clinic',[0,1088,178,64]],
 ['mio',[184,1024,116,64]],['dentist',[178,1088,56,64]],['tickets',[234,1088,74,64]],
 ['nishi',[300,1024,185,64]],['kimono',[308,1088,126,64]],
 ['doraimon',[485,1024,123,64]],['platforms',[434,1088,174,64]],
 ['capsule',[608,1024,144,128]],['cabinet',[752,1024,192,128]],
 ['pastry',[944,1024,128,128]],['guide',[1072,1024,96,128]],
 ['groceries',[1168,1024,192,128]],['blinds',[1360,1024,48,64]],
 ['postOffice',[1408,1024,128,32]],['takeuchi',[1408,1056,128,32]],
 ['jrPlan',[1360,1088,88,64]],['deli',[1448,1088,88,64]]
]);

export const bridgeCells=new Map([
 ['honkeWall',[1464,808,72,216]],['picoPoster',[736,916,80,108]],
 ['picoBar',[816,916,200,54]],['picoMint',[816,970,100,54]],['taiyaki',[916,970,100,54]],
 ['picoMenu',[1016,916,80,108]],['miso',[1096,916,40,108]],['yuko',[1136,916,40,108]],
 ['omiya',[1176,916,102,54]],['omiyaDoor',[1176,970,102,54]],
 ['hto',[1278,916,104,54]],['yayoi',[1278,970,104,54]],
 ['olive',[1382,916,82,54]],['kyoshin',[1382,970,82,54]],
 ['terrace',[1368,1280,168,68]],['asahi',[1368,1348,84,60]],['burger',[1452,1348,84,60]]
]);

export function paintApproach(c,id,w,h){
 const white='#f8f7ec',red='#bd2c28',navy='#34424d',ink='#39302b',paper='#fff3d8';
 const sans='"Hiragino Sans", "Yu Gothic", "Noto Sans CJK JP", sans-serif';
 const rect=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b);};
 const disc=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 const label=(x,y,size,text,fill=ink,width=w-10,font=sans)=>{
  c.font='bold '+size+'px '+font;c.fillStyle=fill;c.fillText(text,x,y,width);
 };
 const gradient=(a,b)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);rect(0,0,w,h,g);
 };
 const mincho='"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", serif';
 const column=(text,x,y,pitch,size,color=ink)=>{
  for(const [j,ch]of [...text].entries())label(x,y+j*pitch,size,ch,color,size,mincho);
 };
 rect(0,0,w,h,white);
 if(id==='terrace'){
  gradient('#93dbd2','#fff3ce');
  label(84,17,15,'FOOD & DRINK',navy);
  label(84,36,18,'伏見稲荷テラス',ink);
  rect(14,49,140,1,red);
  label(84,56,8,'FUSHIMI INARI TERRACE',ink);
 }else if(id==='asahi'){
  gradient('#164990','#102e68');
  label(42,24,24,'Asahi',white,70,'Georgia, serif');
  rect(12,40,60,2,'#6987bd');
 }else if(id==='burger'){
  gradient('#252223','#3e2821');
  for(let i=0;i<10;i++)rect(14+i,17-i,56-i*2,4,'#e09948');
  rect(12,17,60,6,'#e7a354');
  for(let j=0;j<9;j++)disc(19+j*5.7,13+j%3*3,.99,paper);
  for(let i=0;i<2;i++){
   const y=25+i*10;
   rect(15,y,55,6,'#82432e');rect(14,y-3,56,3,'#c34428');
   for(let j=0;j<7;j++)disc(16+8.4*j,y+6,3,'#8aa03b');
  }
  rect(13,42,58,7,'#eeaf56');rect(21,49,42,2,'#c9863c');
 }else if(id==='honkeWall'){
  rect(0,0,w,h,'#ebe2cd');
  column('手焼き',57,16,15,14);
  column('稲荷せんべい処',39,26,14.4,15);
  column('いな里屋本家',19,91,20,23);
 }else if(id==='miso'){
  column('味噌せんべい',w/2,17,15,17);
  rect(26,7,6,20,red);
 }else if(id==='yuko'){
  rect(0,0,w,28,'#cf4f46');label(w/2,16,11,'京銘菓',white);
  column('夕子',w/2,47,32,26,red);
 }else if(id==='omiya'){
  gradient('#615d5d','#322e30');label(w/2,28,32,'近 江 家',white,w-18,mincho);
 }else if(id==='omiyaDoor'){
  label(w/2,26,30,'近 江 家',ink,w-17,mincho);
 }else if(id==='picoPoster'){
  gradient('#474249','#302f34');
  label(21,11,8,'Organic',paper);
  label(40,24,18,'COFFEE',white);
  rect(26,38,28,30,white);rect(28,40,24,26,'#393538');rect(23,36,34,6,white);
  label(40,54,12,'Pico',white,21,'Georgia, serif');
  label(40,80,11,'Take Out',white);rect(26,90,20,6,'#5edbae');
  for(let j=0;j<8;j++)rect(46+j,85+j,1,16-j*2,'#5edbae');
 }else if(id==='picoMint'){
  rect(0,0,w,h,'#27aa87');label(w/2,18,19,'Pico',white,70,'Georgia, serif');
  label(w/2,37,10,'Coffee & Smoothies',white);
 }else if(id==='picoMenu'){
  gradient('#363539','#273434');label(w/2,13,11,'Pico',white);
  for(let i=0;i<12;i++){
   const x=17+(i%3)*23,y=26+Math.floor(i/3)*21;
   rect(x-6,y,12,10,['#cc9570','#ebe3bf','#89b383','#d9898e'][i%4]);
   rect(x-7,y-2,14,2,white);rect(x-8,y+12,16,1,white);rect(x-5,y+14,10,1,white);
  }
 }else if(id==='taiyaki'){
  gradient('#8b4841','#bb8043');
  disc(27,28,17,'#f6cf7d');disc(22,25,2,'#86442c');
  for(let j=0;j<9;j++)rect(42+j,26-j,1,4+j*2,'#f6cf7d');
  label(74,28,16,'たい焼き',white,39,mincho);
 }else if(id==='picoBar'){
  gradient('#3b3437','#302d2d');
  label(100,14,17,'Pico',white,84,'Georgia, serif');
  label(100,34,15,'COFFEE     HOT CHOCOLATE',paper);
  for(let i=0;i<6;i++)rect(i*31+10,45,26,1,'#fff8e1af');
 }else if(id==='hto'){
  label(w/2,16,17,'HTOビル','#475d7f');rect(0,26,w,28,'#275597');
  label(w/2,40,15,'税理士事務所',white,w-17);
 }else if(id==='olive'){
  gradient('#5f775e','#354d45');
  label(w/2,15,11,'美 容 室',paper,w-18);
  label(w/2,35,18,'オリーブ',white,w-11,mincho);
 }else if(id==='kyoshin'){
  label(w/2,18,14,'京都信用金庫',ink);
  label(w/2,36,13,'稲荷支店','#504b46',w-20);
 }else if(id==='yayoi'){
  rect(0,0,w,h,'#282c30');label(w/2,16,12,'弥生刃物',white);label(w/2,36,18,'YAYOI KNIFE',white);
 }else if(id==='daily'){
  rect(0,0,w,h,'#373947');
  label(w/2,27,46,'Daily',white,w-16,'Georgia, serif');
  label(w/2,50,11,'Y A M A Z A K I',white);
 }else if(id==='mio'){
  label(w/2,h/2,30,'ミオパーク',red);
 }else if(id==='clinic'||id==='dentist'){
  rect(0,0,w,h,'#463335');label(w/2,h/2+1,id==='clinic'?32:41,id==='clinic'?'のぞえ歯科医院':'歯',white);
 }else if(id==='nishi'){
  rect(0,0,w,h,'#243448');label(w/2,h/2,21,'NISHI CLINIC BLDG.',white);
 }else if(id==='doraimon'){
  rect(0,0,w,h,'#c78e4e');
  for(let i=0;i<h;i+=4)rect(0,i,w,1,'#885a3e53');
  label(w/2,14,14,'伏見稲荷',ink,w-12);
  label(w/2,41,33,'土雷門',ink,w-18,'"Hiragino Mincho ProN", "Yu Mincho", serif');
 }else if(id==='platforms'){
  rect(0,0,w,h,'#34332e');
  for(let j=0;j<2;j++){
   const x=j*84+6;
   rect(x,8,16,24,'#925733');label(x+8,20,13,'D',white,13);
   label(x+48,19,13,j?'京都':'宇治・奈良',white,55);
   label(x+48,35,10,j?'Kyoto':'Uji, Nara',white,55);
   rect(x,49,76,4,j?'#588451':'#b27635');
  }
 }else if(id==='kimono'){
  rect(0,0,w,h,'#feeddb');label(w/2,h/2,26,'KIMONO RENTAL',red);
 }else if(id==='postOffice'||id==='takeuchi'){
  const post=id==='postOffice';
  label(w/2,h/2,post?17:19,post?'伏見稲荷郵便局':'竹内歯科医院',post?red:'#2e6e65');
 }else if(id==='blinds'){
  gradient('#626560','#c6cac2');
  for(let y=1;y<h;y+=3){
   rect(0,y,w,1,'#151f28b2');rect(0,y+1,w,1,'#f1efe076');
  }
  for(let x=17;x<w;x+=48)rect(x,0,1,h,'#293531a7');
  c.fillStyle='#2b42483a';c.beginPath();c.moveTo(0,23);c.lineTo(w*.68,0);c.lineTo(w*.53,h);c.lineTo(0,h);c.fill();
 }else if(id==='tickets'){
  rect(0,0,w,h,'#315986');label(w/2,23,21,'きっぷ',white);label(w/2,43,13,'Tickets',white);
 }else if(id==='jrPlan'){
  rect(0,0,w,16,navy);label(w/2,9,10,'路線案内',white);
  rect(11,25,w-20,3,'#5780b4');rect(54,22,3,29,'#5780b4');rect(12,43,w-22,3,'#aa5a37');
  for(let i=0;i<6;i++)for(let j=0;j<2;j++)disc(12+i*12,26+j*18,2,i===2&&j===0?red:'#213737');
 }else if(id==='guide'){
  gradient('#a8cfda','#ece9ce');
  rect(0,0,w,24,'#f4efde');label(w/2,14,15,'伏見稲荷大社');
  for(let j=0;j<3;j++)for(let i=-4;i<6;i++)disc(12*i+7,63+j*16+11*Math.sin(i*.7+j),17,['#8cad8f','#6f8974','#4f7056'][j]);
  rect(2,94,w-4,34,'#f5ead0');
  for(const s of [-1,1])rect(44+s*20,51,8,44,red);
  for(const y of [45,58])rect(16,y,64,6,red);
  rect(12,42,72,4,ink);label(48,110,15,'表参道');
 }else if(id==='pastry'||id==='deli'){
  const big=id==='pastry';
  rect(0,0,w,h,big?'#bc4743':'#e6ab34');label(w/2,big?19:10,big?20:13,big?'焼きたて':'おにぎり',white);
  if(big)for(let i=0;i<3;i++){
   const x=29+i*34,y=51+(i%2)*20;
   disc(x,y,24,'#954b24');disc(x-1,y-3,22,'#e5a24c');
   for(let j=-1;j<=1;j++)rect(x-12,y+7*j,24,3,'#f5dd95');
  }else for(let j=0;j<2;j++){
   const x=18+j*32;
   c.fillStyle=white;c.beginPath();c.moveTo(x+10,17);c.lineTo(x-6,52);c.lineTo(x+27,52);c.fill();rect(x+3,38,13,16,ink);
  }
  if(big){rect(0,94,w,28,paper);label(w/2,108,17,'BAKERY',ink,w-21);}
 }else if(id==='capsule'){
  gradient('#dcb5b0','#f0e4d5');
  rect(6,5,w-12,24,'#27496b');label(w/2,17,18,'カプセル',white);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   const x=28+i*43,y=53+j*43;
   disc(x,y,19,[red,'#477aa4','#c48429','#ac3b67','#419270','#7a57a7'][i+j*3]);
   disc(x-5,y-5,11,'#f7eed6');disc(x-7,y-5,2,ink);disc(x,y-5,2,ink);disc(x-3,y+1,2,red);
  }
 }else{
  const fridge=id==='cabinet',rows=fridge?3:5,n=fridge?7:14;
  gradient(fridge?'#c0d4de':'#464749',fridge?'#edf2f2':'#938d7a');
  const inks=[red,'#568693','#ecb036','#e9d3ae','#397845','#5080b5','#f3eff2'];
  for(let i=0;i<rows;i++){
   const v=(i+1)*(h-8)/rows+1;
   rect(0,v-3,w,3,white);rect(0,v,w,2,navy);
   for(let j=0;j<n;j++){
    const x=6+j*(w-9)/n,color=inks[(j*3+i*5)%7];
    if(fridge){
     rect(x+3,v-28,15,21,color);rect(x+6,v-33,9,5,color);rect(x+7,v-36,7,4,'#e4eef3');
     rect(x+3,v-22,15,8,(i+j)%2?white:navy);rect(x+5,v-25,2,16,'#f9f9dd7c');
     rect(x+4,v-6,13,3,'#386cb4');
    }else{
     const high=13+(i+j*5)%6;
     rect(x,v-high-3,11,high,color);rect(x,v-13,11,6,paper);rect(x+5,v-12,2,4,navy);
     rect(x+2,v-high-3,2,high,'#ffffff46');
    }
   }
  }
  rect(0,0,w,4,white);rect(0,18,w,9,'#dfedef26');
 }
}
