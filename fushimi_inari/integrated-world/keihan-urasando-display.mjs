import {boxedStock,lacquerTray} from './keihan-merchant-display.mjs';

const wood='#99603f',dark='#41271e',red='#c73930',cream='#ffeac2',jade='#48635a';
const wraps=['#eed4c2','#e59c9b','#ecd79e','#86a2a3','#c66a7d','#a85c62'];

function textileStall(d,w,index){
 // Short rolls wrapped in chirimen and a stack of folded pouches.
 const tones=index%2?[cream,'#dc6768','#54385c','#dcc1b7','#849785']:['#44375b','#a76787','#ffc799',cream,'#ac3558'];
 for(let j=0;j<5;j++){
  const x=(j-2)*w*.17,h=j===2?.58:1.14-j%3*.16;
  d.block(x,2.19-h/2,-.49,w*.157,h,.094,tones[j],'floral','post');
  d.block(x,2.23-h,-.434,w*.16,.044,.04,cream,'linen','rail');
 }
 d.block(0,2.21,-.50,w-.14,.052,.14,dark,'board','rail');
 for(let i=-1;i<=1;i++)for(let j=0;j<4;j++){
  const x=w*.27*i+.026*Math.sin(i*3+j),y=.84+j*.071;
  d.block(x,y,-.29,w*.23,.068,.24,tones[(i+j+1)%5],'floral');
 }
}

function riceTrays(d,w,kind){
 const front=.86;
 for(let j=0;j<2;j++){
  const z=-.22-j*.259,y=front+j*.198;
  d.block(0,y-.03-j*.09,z,w-.15,.06+j*.18,.22,j?wood:dark,'board');
  for(let i=0;i<6;i++){
   const x=(i-2.5)*(w-.18)/6,c=kind==='mochi'?i%3===1?'#f3b7b5':i%3?'#c3ca8e':'#f1e4c8':i%3?'#dc9856':'#af6e3e';
   if(kind==='sweets'){
    const a=[x-.13,y,z+.08],b=[x+.13,y,z+.08],c=[x,y+.14,z+.012],back=[x,y,z-.094];
    d.triangle(a,b,c,i%2?cream:'#86a357');
    d.triangle(b,back,c,i%2?'#c07e3d':'#769346');
    d.triangle(back,a,c,i%2?'#de9652':'#677a3f');
   }else{
    if(kind==='senbei'&&j){
     d.block(x,y+.101,z,(w-.31)/6,.20,.16,cream,'foxPack');
    }else{
     d.block(x,y+.055,z,(w-.25)/6,.11,.19,c,'paper');
     d.panel(x,y+.055,z+.097,.052,.11,'linen',i%2?'#ffe7b3':'#b77749');
    }
   }
  }
  for(const x of [-.28,.28])d.panel(x*w,y+.012,z+.115,.21,.097,'screen','#f4dec0',.024);
 }
}

function shrineGoods(d,w,kind){
 // Small devotional goods. Models stay on their own stands in the display,
 // wholly separate from the two full-scale site gates.
 for(let i=-1;i<=1;i++){
  const x=i*w*.28,y=.82,h=i?.32:.46;
  d.block(x,y,-.32,.52,.054,.27,dark,'board');
  if(kind==='torii'||!i){
   for(const sign of [-1,1])d.block(x+sign*h*.38,y+h*.5,-.32,h*.11,h,.06,'#e3481d','paper','post');
   d.block(x,y+h*.73,-.32,h*1.04,h*.09,.073,'#bc381f');
   d.block(x,y+h,-.32,h*1.33,h*.14,.084,'#cc4723');
   d.block(x,y+h*1.08,-.32,h*1.4,h*.06,.092,dark);
  }else{
   d.block(x,y+.167,-.32,.36,.32,.205,'#d5a369','lattice');
   d.triangle([x-.24,y+.32,-.2],[x+.24,y+.32,-.2],[x,y+.47,-.2],wood);
  }
 }
}

function strawberryCase(d,w){
 d.panel(0,.443,-.031,w-.05,.695,'berries');
 d.panel(0,2.05,-.106,w-.15,.53,'berries');
 for(let j=0;j<2;j++){
  const y=.845+j*.23,z=-.19-j*.237;
  d.block(0,y-.024-j*.116,z,w-.091,.05+j*.232,.22,j?'#548764':'#f9e5b4','board');
  for(let i=-3;i<=3;i++){
   const x=i*(w-.1)/7;
   for(let k=0;k<5;k++){
    const a=k*Math.PI*.4,b=a+Math.PI*.4,p=t=>[x+Math.sin(t)*.051,y+.03,z+Math.cos(t)*.05];
    d.triangle(p(a),p(b),[x,y+.117,z],i%2?'#ec3743':'#cb2926');
   }
   d.block(x,y+.015,z,.09,.031,.075,'#6d8f49','paper','rail');
  }
 }
}

function edibleCase(d,w,kind){
 if(kind==='griddle'){
  d.block(0,.847,-.318,w-.15,.085,.405,'#40403a','board');
  for(let i=0;i<6;i++){
   const x=(i-2.5)*(w-.32)/6;
   d.block(x,.905,-.32,.024,.021,.48,cream);
   for(let j=0;j<3;j++)d.block(x,.94,-.24-j*.108,.122,.082,.085,j===1?'#d58b38':'#964128');
  }
 }else if(kind==='bowls'){
  for(let i=0;i<3;i++){
   const z=-.23-i*.149,y=.803+i*.196;
   if(i)d.block(0,y-.10*i,z,w-.24,.20*i,.17,'#c59357','board');
   lacquerTray(d,0,y,z,w-.25,5,[red,cream,dark][i],['#ecd89c','#84a354','#eba946'][i]);
  }
 }else{
  d.noren(0,2.37,-.13,w-.16,.41,3,jade);
  lacquerTray(d,.04,.802,-.33,w*.77,4,dark,'#de9855');
  d.panel(w*.37,1.68,-.137,.245,.82,'rice');
 }
}

// w is the clear width after posts. Every product sits behind the blocker,
// with an open sightline over the counter to the registered rear plane.
export function merchandiseBay(d,w,kind,i){
 if(!kind){
  d.panel(0,1.25,-.006,w,2.49,'shutter',i%2?'#aab2b3':'#b3a697');
  d.block(0,.067,-.01,w,.071,.061,dark,'board','rail');
  return;
 }
 const eating=['griddle','eatery','bowls'].includes(kind),textiles=['fabric','fabrics'].includes(kind);
 const souvenirs=['souvenirs','entry','parcels'].includes(kind),ice=kind==='ice';
 const screen=eating?kind==='eatery'?'lattice':'kitchen':textiles?'wall':ice?'screen':kind==='mochi'?'reed':souvenirs?'shelf':i%2?'wall':'slats';
 d.panel(0,1.33,-.776,w,2.58,screen,eating?'#d9b588':screen==='wall'?'#9d6744':'#e5cfab');
 for(const s of [-1,1])d.block(s*(w/2-.037),1.235,-.415,.068,2.47,.71,wood,'board','post');
 d.block(0,2.456,-.42,w,.116,.71,dark,'wall','rail');
 d.block(0,2.563,-.28,w,.135,.744,dark,'board','rail');
 if(ice){d.panel(0,2.216,-.14,1.15,.388,'ice');return;}
 if(kind==='rack'||kind==='table'){
  d.noren(0,2.40,-.13,w-.14,.263,4,kind==='rack'?'#e1cca9':'#b9c7a5');return;
 }
 if(kind==='senbei')for(let j=-1;j<=1;j++){
  const x=j*w*.27;
  d.block(x,1.731,-.74,.455,.524,.104,dark,'board');
  d.panel(x,1.731,-.681,.377,.466,j?'foxPack':'senbei');
 }
 if(kind==='mochi')d.panel(w*.32,1.784,-.63,.29,.814,'mochiSide');
 const fabric=kind==='entry'?'#edb4c9':kind==='mochi'?'#efdfca':kind==='senbei'?red:kind==='sweets'?'#edb3c8':null;
 if(fabric)d.noren(0,2.389,-.127,w-.18,.278,4,fabric);
 const table=kind==='entry'?w-.17:w-.21,cloth=eating?kind==='eatery'?wood:'#e4e7de':textiles?'#e49795':kind==='senbei'||kind==='souvenirs'?red:kind==='mochi'?cream:wood;
 const face=kind==='entry'?-.43:-.352;
 d.block(0,.386,face,table,.772,.54,cloth,cloth===wood?'wall':'linen');
 d.block(0,.771,face,table+.035,.064,.59,eating?cream:wood,'board');
 d.block(0,.054,face+.005,table+.004,.108,.55,cloth===wood?dark:'#67362f','board','post');
 if(textiles)textileStall(d,table,i);
 else if(['mochi','sweets','senbei'].includes(kind))riceTrays(d,table,kind);
 else if(eating)edibleCase(d,table,kind);
 else if(kind==='strawberries')strawberryCase(d,table);
 else if(souvenirs){
  for(let j=0;j<2;j++){
   const z=face+.134-j*.251;
   if(j)d.block(0,.90,z,table-.22,.201,.231,wood,'board');
   boxedStock(d,0,.854+j*.198,z,table-.22,6,wraps.slice((j+i)%3),j&&kind==='entry'?'floral':null);
  }
  if(kind==='entry'&&i%2===0)d.panel(0,.437,face+.274,table*.82,.55,'floral');
  if(kind==='souvenirs')d.panel(w*.34,1.67,-.12,.28,.90,'giftBox');
 }else shrineGoods(d,table,kind);
}

export function chayaRecess(d,w){
 const x=w*.5-.88;
 d.panel(0,1.24,-1.53,w-.11,2.45,'board','#73513c');
 for(const u of [-w*.345,-w*.16,.12,.33*w])d.panel(u,1.55,-1.496,1.08,1.44,'screen','#deba86');
 d.block(0,2.68,-.72,w,.142,1.58,dark,'wall','rail');
 d.noren(-.49,2.589,-1.389,3.65,.471,5,'#f1ebda');
 d.panel(x-.204,1.97,-.117,.593,1.127,'reed','#e5af65',.04);
 d.block(x-.204,1.407,-.06,.612,.041,.067,wood);
 for(const [i,id]of ['amazake','cold','zenzai'].entries()){
  const u=x-1.29+i*.303;
  d.block(u,1.706,-.14,.297,.98,.05,wood);
  d.panel(u,1.706,-.11,.263,.92,id);
 }
 for(const u of [-w*.39,-w*.252,w*.334])d.lantern(u,2.112,-.506,'#ffdfa5',.129,2.69);
 d.block(-w*.5+.103,1.302,-.79,.151,2.55,1.451,wood,'board','post');
 d.block(w*.5-.103,1.302,-.79,.151,2.55,1.451,wood,'board','post');
 d.panel(-w*.315,.477,-.273,1.17,.152,'linen','#ba2e26');
 d.panel(-w*.34,1.674,-1.48,.527,.822,'chayaSide');
 d.block(0,.331,-1.441,1.213,.624,.157,dark,'board');
 d.block(0,.662,-1.442,1.246,.078,.159,red,'board','rail');
 for(const x of [-.35,0,.35])d.block(x,.778,-1.447,.19,.149,.129,cream,'teaWrap');
 d.panel(.02,1.739,-.823,.386,.615,'zenzai');
 d.block(.02,2.052,-.852,.405,.038,.05,dark);
 for(const u of [-.128,.168])d.block(u,2.236,-.86,.014,.354,.015,cream,'paper','post');
 for(const sign of [-1,1])d.block(x+sign*.626,.922,-.213,.033,.394,.037,'#caa076','board','post');
 d.block(x,1.12,-.466,1.30,.042,.535,'#cd9e68','board');
 lacquerTray(d,x,.74,-.48,1.12,4,'#a9472c','#b8c178');
 // The tea-room plant fits on the return of the case, leaving the bench
 // and the original public recess clear. Each folded leaf has a shaded half.
 const stem=x+.481;
 d.block(stem,1.222,-.512,.201,.16,.211,'#b67049','board');
 d.block(stem,1.305,-.512,.227,.033,.239,'#dc976a');
 d.block(stem,1.707,-.512,.023,.806,.023,'#826635','board','post');
 for(let j=0;j<19;j++){
  const a=j*2.4,y=1.54+j*.029,r=.257+.064*Math.sin(j*1.74);
  const leaf=(length,offset,v)=>[stem+Math.cos(a)*length+Math.sin(a)*offset,v,-.512+Math.sin(a)*length-Math.cos(a)*offset];
  const start=leaf(0,0,y),tip=leaf(r,0,y-.056),heart=leaf(r*.54,0,y+.066);
  for(const s of [-1,1]){
   const edge=leaf(r*.54,s*.045,y+.043);
   d.quad(start,edge,tip,heart,s>0?'#72863c':'#b2b453');
   d.quad(start,heart,tip,edge,s>0?'#98a944':'#6f853e');
  }
 }
}
