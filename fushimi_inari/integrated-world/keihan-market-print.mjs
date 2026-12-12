// Two extra 64 px rows in the common merchant sheet. June 2025 press
// photographs give the menu groups, March 2026 footage gives the corner
// displays. Illustrations and lettering here are original, prices omitted.
const white='#fff8e8',red='#c5352b',ink='#222123',cream='#ffebb5';
const row=[
 [
  ['beef',156,'KOBE BEEF',ink,white],['yuba',125,'生ゆばチーズ','#9c2720',cream],
  ['nigiri',78,'寿 司',white,ink],['seaStick',91,'海鮮串','#22405b',white],
  ['gyoza',77,'餃 子',red,white],['seaGrill',90,'海鮮焼','#283639',cream],
  ['daifuku',122,'いちご大福','#f7dede','#8c1635'],['sweets',82,'SWEETS','#fff0da','#9b325b'],
  ['takoyaki',106,'たこ焼き','#e9cc83','#461720'],['yakitori',94,'焼き鳥','#352422',cream],
  ['tempura',93,'天ぷら','#fff6da','#462328'],['steak',119],['chouchin',30],['barrel',76],
  ['visitorMap',86],['sandwich',111]
 ],[
  ['yomeiri',223,'きつねの嫁入り',white,'#3c211e'],['owl',116,'OWL TEA','#a52331',white],
  ['boba',89],['inariBar',155,'御食事処いなり',white,'#1f4264'],
  ['mako',105,'Sometime',white,ink],['gou',108,'Cafe グー','#4c4445',white],
  ['ippachi',135,'一八屋酒店',white,'#332724'],['ohanabatake',166,'OHANABATAKE',ink,white],
  ['cone',83],['waffle',87],['maru',138,'まるもち家','#eac59a',ink],['kanoko',131,'kanoko cafe',ink,white]
 ]
];
export const marketCells=new Map();
const lettering=new Map();
for(const [i,items]of row.entries()){
 let x=0;
 for(const [id,w,...colors]of items){
  const y=1152+i*64;
  marketCells.set(id,[x,y,w,id==='maru'?31:64]);
  if(id==='maru')marketCells.set('mochiCloth',[x,y+31,w,33]);
  x+=w;
  if(colors.length)lettering.set(id,colors);
 }
}

export function paintMarket(c,id,w,h){
 const sans='"Hiragino Sans", "Yu Gothic", "Noto Sans CJK JP", sans-serif';
 const serif='"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", serif';
 const label=(s,x,y,max,size,color,font=sans)=>{
  c.font='bold '+size+'px '+font;c.fillStyle=color;c.fillText(s,x,y,max);
 };
 const rect=(x,y,a,b,tint)=>{c.fillStyle=tint;c.fillRect(x,y,a,b);};
 const disc=(x,y,r,tint)=>{c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=tint;c.fill();};
 const sign=lettering.get(id);
 if(id==='pharmacy'||id==='drug'){
  const navy='#2a428b',orange='#f87528';
  rect(0,0,w,h,navy);rect(3,3,w-6,h-6,white);
  if(id==='drug'){
   label('薬',w/2,25,47,37,red);
   rect(6,44,w-12,120,orange);
   for(const [j,ch]of [...'ダイコク'].entries())label(ch,w/2,62+j*28,38,31,navy);
   label('免税',w/2,178,50,19,red);label('Tax Free',w/2,193,49,11,red);
  }else{
   label('薬',32,50,48,67,red);
   rect(58,7,135,82,orange);label('ダイコク',124,51,135,61,navy);
   label('免税',222,40,51,37,red);label('Tax Free',222,71,51,17,red);
  }
 }else if(id==='daruma'){
  rect(0,0,w,h,white);
  for(const [j,ch]of [...'くすり'].entries())label(ch,w/2,38+j*51,49,52,'#c22d45');
  label('ダルマ薬局',w/2,186,52,13,ink);
 }else if(id==='mochiCloth'){
  rect(0,0,w,h,white);
  // Centre one character on each leaf, clear of the splits and the
  // three-pixel bleed cropped from the top and bottom of the print.
  for(const [j,ch]of [...'水まる餅'].entries())label(ch,20+j*32.5,15.5,26,23,ink,serif);
  for(const x of [37,69,101])rect(x,8,1,25,'#5b393136');
 }else if(id==='visitorMap'){
  rect(0,0,w,h,'#272729');rect(7,15,w-14,h-23,'#297bad');
  for(const [x,y,r]of [[21,27,11],[32,38,6],[35,47,4],[51,26,9],[54,39,7],[66,26,10],[72,48,4]]){
   disc(x,y,r,'#82a662');disc(x+1,y-2,r*.61,'#b9cc72');
  }
  for(let i=0;i<35;i++)disc(14+i*17%59,23+i*13%26,1.12,i%2?red:white);
  label('K O B E   B E E F',w/2,10,w-11,8,white);
 }else if(id==='sandwich'){
  rect(0,0,w,h,'#fff4d8');
  for(const i of [-1,1]){
   const x=52+i*23;
   rect(x-20,19,45,33,'#e59847');
   for(let j=0;j<3;j++)rect(x-18,23+j*8,44,8,['#869b3f','#873514','#f1c05b'][j]);
   for(let j=0;j<12;j++)disc(x-16+j*3.6,37+3*Math.sin(j*2.3),3.02,j%2?'#903d21':'#c75c2f');
   rect(x-18,42,45,6,'#fce7b7');
  }
  label('HOT SAND',w/2,12,w-12,13,red);rect(4,53,w-8,11,'#435647');
 }else if(id==='steak'){
  rect(0,0,w,h,'#281e1a');
  c.save();c.translate(15,1);c.rotate(-.12);
  for(let j=0;j<9;j++){
   const x=j*10;
   rect(x,18,12,43,j%3?'#a42c20':'#be3928');
   rect(x,18,11,4,'#f4ae85');
   for(let i=0;i<6;i++){
    const y=20+i*6;
    rect(x+2*Math.sin(i+j),y,7,1.33,'#f6bd8e');
    rect(x+4,y,1.7,3,'#efbc97');
   }
  }
  c.restore();rect(5,45,w-10,16,'#290f09a1');
  label('K O B E   B E E F',w/2,53,w-21,10,cream,serif);
 }else if(id==='chouchin'){
  rect(0,0,w,h,'#e72d15');
  for(let y=0;y<h;y+=4){rect(0,y,w,1,'#a4241b');rect(0,y+1,w,1,'#ff6037');}
 }else if(id==='barrel'){
  rect(0,0,w,h,'#deb273');
  for(let x=1;x<w;x+=8){
   rect(x,0,7,h,x%3?'#eabd77':'#ca9550');rect(x,0,.8,h,'#634428');
   for(let y=0;y<h;y+=6)rect(x+3+Math.sin(x+y),y,1,6,'#80572744');
  }
  for(const y of [5,10,46,53]){rect(0,y,w,5,'#553414');rect(0,y,w,3,'#e0bb6f');}
 }else if(sign){
  const [s,bg,fg]=sign;
  rect(0,0,w,h,bg);
  if(id==='yomeiri'){
   for(const side of [-1,1]){
    c.save();c.translate(w/2+side*103,31);
    for(let k=0;k<23;k++)disc(17*Math.sin(k*1.33),31*Math.cos(k*.56),9,[red,'#7f526b','#bf865e','#da8358'][k%4]);
    c.beginPath();c.moveTo(-13,-14);c.lineTo(0,-6);c.lineTo(13,-14);c.lineTo(11,5);c.lineTo(0,13);c.lineTo(-11,5);c.closePath();c.fillStyle=white;c.fill();
    for(const x of [-6,6])rect(x-2,1,4,2,red);
    disc(0,6,2,ink);c.restore();
   }
   label(s,w/2,39,w-82,30,fg,serif);label('KITSUNE NO YOMEIRI',w/2,14,w-100,10,fg);
  }else if(id==='mako'){
   label(s,w/2,17,w-13,21,fg,serif);label('Mako',w/2,43,w-25,32,fg,serif);
  }else if(id==='maru'){
   label(s,w/2,17,w-17,26,fg,serif);
  }else{
   const serifName=['inariBar','ippachi','nigiri','gyoza','yakitori','daifuku'].includes(id);
   label(s,w/2,h/2+2,w-15,id==='beef'?43:34,fg,serifName?serif:sans);
  }
 }else{
  rect(0,0,w,h,id==='cone'?'#fff5de':'#ffe0c6');
  for(let i=0;i<3;i++){
   const x=w/2+(i-1)*w*.27;
   if(id==='waffle'){
    disc(x,31,14,'#9b4726');disc(x,30,13,'#e7a44f');
    for(let u=-8;u<=8;u+=4)for(let v=-8;v<=8;v+=4)rect(x+u-1,30+v-1,2.7,2.7,'#b05a2b');
    for(const v of [-5,0,5])disc(x+v,28+Math.sin(v)*6,3,i===0?'#4b2c1c':i===1?white:red);
   }else if(id==='boba'){
    rect(x-9,20,18,27,['#acc786','#e3b678','#bc8892'][i]);
    rect(x-11,18,22,3,white);rect(x-1,11,2,7,ink);
    for(let j=0;j<8;j++)disc(x+j%4*4-6,44-4*(j>>2),1.88,ink);
   }else{
    for(let j=0;j<16;j++)rect(x-8+j*.49,32+j,16-j,1.1,'#dd9f54');
    for(let j=0;j<4;j++)disc(x+(j%2?1:-1),30-j*5,10-1.5*j,['#534436','#7e9a51','#df907e'][i]);
   }
  }
  label(id==='cone'?'SOFT CREAM':id==='boba'?'ICE & HOT':'WAFFLE',w/2,54,w-17,9,ink);
 }
 const shade=c.createLinearGradient(0,0,0,h);
 for(const [k,t]of [[0,'#240c0366'],[.17,'#3c130000'],[.73,'#ffffff09'],[1,'#2d130444']])shade.addColorStop(k,t);
 rect(0,0,w,h,shade);
}
