import {daifuku,grilledBite,strawberry} from './counter-food.mjs';
import {shopNoren} from './keihan-urasando-fabric.mjs';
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

function foxCookie(d,x,y,z){
 // A folded pair of ears above the cheeks. Tilt the biscuit into a
 // short rest so the toasted relief reads from the walking side.
 const p=(u,v,t=0)=>[x+.115*u,y+v*.175,z+.055-v*.086+t];
 const ear=[[-.99,1],[-.41,.82],[.41,.82],[.99,1],[.77,.38],[.25,0],[-.25,0],[-.77,.38]];
 for(let j=0;j<8;j++){
  const a=ear[j],b=ear[(j+1)%8];
  d.triangle(p(...b),p(...a),p(0,.42,.028),'#ffbf68','flour');
  if(j<4||j>6)d.quad(p(...b,-.019),p(...a,-.019),p(...a),p(...b),'#bd652e','soyGlaze');
 }
 for(const side of [-1,1]){
  const mark=(a,b,c,tint)=>d.triangle(side>0?a:b,side>0?b:a,c,tint);
  mark(p(side*.83,.88,.012),p(side*.62,.78,.013),p(side*.76,.65,.011),'#a94319');
  mark(p(side*.59,.53,.016),p(side*.16,.43,.029),p(side*.45,.41,.019),'#783317');
 }
 d.triangle(p(.15,.19,.016),p(-.15,.19,.016),p(0,.10,.01),'#752613');
 d.triangle(p(0,0,-.019),p(0,.61,-.019),p(0,0,-.132),wood);
}

function riceTrays(d,w,kind){
 for(let j=0;j<2;j++){
  const z=-.22-j*.259,y=.863+j*.198,step=(w-.18)/6;
  d.block(0,y-.03-j*.099,z,w-.15,.06+j*.198,.22,j?wood:dark,'board','rail');
  for(let i=0;i<6;i++){
   const x=(i-2.5)*step;
   if(kind==='sweets'){
    const p=(u,v,t)=>[x+u*step*.43,y+v,z+t];
    const a=p(-1,0,.08),b=p(1,0,.08),c=p(0,.099,-.049),back=p(0,.024,-.094);
    const tone=(i+j)%2?cream:'#aac970';
    d.triangle(a,b,c,tone,'flour');
    d.triangle(b,back,c,'#c68645','flour');
    d.triangle(back,a,c,'#dca95b','flour');
    d.triangle(p(-.84,.005,.085),p(.81,.005,.085),p(0,.035,.046),'#6d2f24');
    d.triangle(p(-.97,.01,.072),p(.95,.01,.072),p(0,.049,.02),tone,'flour');
   }else if(j){
    d.block(x,y+.093,z,step*.86,.186,.16,i%2?cream:'#fff6e2',kind==='mochi'?'gift':'foxPack');
   }else if(kind==='senbei')foxCookie(d,x,y,z);
   else{
    const tone=['#ffefd8','#eb9b99','#b8d078','#fff7ed','#d28a9c','#aaac65'][i];
    d.block(x,y+.004,z,step*.89,.008,.191,'#fff4da','linen','rail');
    for(const side of [-1,1])daifuku(d,x+side*step*.207,y+.008,z-.011*side,Math.min(.067,step*.2),tone);
   }
  }
  for(const x of [-.28,.28]){
   d.panel(x*w,y-.022,z+.119,.18,.061,kind==='senbei'?'foxPack':'cake','#fff0cb',.008);
  }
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
   d.block(x,y+h*1.095,-.32,h*1.4,h*.06,.092,dark);
   d.block(x,y+h*.867,-.312,h*.13,h*.176,.074,'#f8c457');
   for(const s of [-1,1]){
    d.block(x+s*h*.38,y+h*.124,-.32,h*.128,h*.148,.068,'#2f2724');
    d.panel(x+s*h*.38,y+h*.193,-.285,h*.129,h*.026,'paper','#eac16b');
   }
  }else{
   d.block(x,y+.167,-.32,.36,.32,.205,'#d5a369','lattice');
   d.triangle([x-.24,y+.32,-.2],[x+.24,y+.32,-.2],[x,y+.47,-.2],wood,'flour');
   for(const sign of [-1,1]){
    const u=x+sign*.242;
    const front=sign>0?-.19:-.435,back=sign>0?-.435:-.19;
    d.quad([u,y+.32,front],[u,y+.32,back],[x,y+.47,back],[x,y+.47,front],dark,'board');
    d.block(x+sign*.138,y+.181,-.212,.029,.295,.023,'#d89848','board','post');
    d.panel(x+sign*.093,y+.171,-.199,.091,.19,'board','#e4ab58');
    d.panel(x+sign*.093,y+.17,-.188,.058,.134,'floral',cream);
   }
   d.block(x,y+.052,-.219,.424,.049,.058,'#b44d29');
   d.block(x,y+.319,-.211,.486,.023,.047,'#f9c668');
  }
 }
}

function strawberryCase(d,w){
 d.panel(0,.443,-.031,w-.05,.695,'berries');
 d.panel(0,2.05,-.106,w-.15,.53,'berries');
 for(let j=0;j<2;j++){
  const y=.852+j*.23,z=-.19-j*.237;
  d.block(0,y-.024-j*.116,z,w-.091,.05+j*.232,.22,j?'#548764':'#f9e5b4','board','rail');
  for(let i=-3;i<3;i++){
   const x=(i+.5)*(w-.1)/6;
   const r=.052+.002*Math.cos(i*5+j);
   const tone=i%3===1?'#ffdbd8':i%3?'#fff6e8':'#d0de93';
   daifuku(d,x,y+.001,z,r,tone);
   strawberry(d,x,y+.001+r*1.25,z,r*.56,i%2?'#fff3d4':'#f7c2b6');
  }
 }
}

function edibleCase(d,w,kind){
 if(kind==='griddle'){
  d.block(0,.845,-.318,w-.15,.084,.405,'#423832','board');
  d.block(0,.901,-.525,w-.13,.089,.021,'#857970','shutter','rail');
  for(const s of [-1,1])d.block(s*(w/2-.09),.906,-.337,.033,.067,.423,'#b4a596');
  for(let j=0;j<5;j++)d.block(0,.891,-.169-j*.071,w-.198,.008,.018,'#887768','paper','rail');
  for(let i=0;i<6;i++){
   const x=(i-2.5)*(w-.32)/6;
   d.block(x,.913,-.287,.015,.013,.44,cream,'paper','rail');
   for(let j=0;j<3;j++)grilledBite(d,x,.895,-.199-j*.118,.067,.056,j===1?'#ffc86e':'#de8153',i%2?'seared':'soyGlaze');
  }
 }else if(kind==='bowls'){
  for(let i=0;i<3;i++){
   const z=-.23-i*.149,y=.803+i*.196;
   if(i)d.block(0,y-.10*i,z,w-.24,.20*i,.17,'#c59357','board');
   lacquerTray(d,0,y,z,w-.25,5,[red,cream,dark][i],['#ecd89c','#84a354','#eba946'][i],['broth','teaFoam','riceBowl'][i]);
  }
 }else{
  shopNoren(d,0,2.37,-.13,w-.16,.41,3,jade);
  lacquerTray(d,.04,.802,-.33,w*.77,4,dark,'#de9855','riceBowl');
  d.panel(w*.37,1.68,-.137,.245,.82,'rice');
 }
}

// A pair of straps holds each vertical placard clear of the folded noren.
function hangingTablet(d,x,id){
 for(const s of [-1,1])d.block(x+s*.085,2.272,-.045,.014,.308,.056,'#382b22','paper','post');
 const width=id==='giftSide'?.316:id==='mochiSide'?.268:.252;
 d.block(x,1.701,-.036,width+.056,.88,.049,dark,'board');
 d.panel(x,1.701,-.008,width,.811,id);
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
 for(const s of [-1,1]){
  const x=s*(w/2-.071),a=-.415-.355*s,b=-.415+.355*s;
  d.panel(s*(w/2-.037),1.235,-.06,.068,2.47,'board',wood);
  d.quad([x,0,a],[x,0,b],[x,2.47,b],[x,2.47,a],wood,'paper',.43,.75);
 }
 d.block(0,2.456,-.42,w,.116,.71,dark,'wall','rail');
 d.block(0,2.563,-.28,w,.135,.744,dark,'board','rail');
 if(ice){d.panel(0,2.216,-.14,1.15,.388,'ice');return;}
 if(kind==='rack'||kind==='table'){
  shopNoren(d,0,2.40,-.13,w-.14,.263,4,kind==='rack'?'#e1cca9':'#b9c7a5');return;
 }
 if(kind==='senbei')for(let j=-1;j<=1;j++){
  const x=j*w*.27;
  d.block(x,1.731,-.74,.455,.524,.104,dark,'board');
  d.panel(x,1.731,-.681,.377,.466,j?'foxPack':'senbei');
 }
 if(kind==='mochi')hangingTablet(d,w*.32,'mochiSide');
 const fabric=kind==='entry'?'#edb4c9':kind==='mochi'?'#efdfca':kind==='senbei'?red:kind==='sweets'?'#edb3c8':null;
 if(fabric){
  const blossom=kind==='sweets'||(kind==='entry'&&i%2===1);
  shopNoren(d,0,2.395,-.127,w-.18,kind==='mochi'?.364:.295,4,fabric,blossom?'floral':'linen');
 }
 const table=kind==='entry'?w-.17:w-.21,cloth=eating?kind==='eatery'?wood:'#e4e7de':textiles?'#e49795':kind==='senbei'||kind==='souvenirs'?red:kind==='mochi'?cream:wood;
 const face=kind==='entry'?-.43:-.352;
 // The counter skin returns into the side partitions. Both the rear and
 // the apron top are buried in the solid plinth or the work surface.
 const edge=w/2-.071,z=face+.27;
 d.quad([-edge,0,z],[edge,0,z],[edge,.772,z],[-edge,.772,z],cloth,cloth===wood?'wall':'linen',.57,.91);
 // Warm bevel and shadow under the projecting timber counter.
 d.quad([-edge,.686,z+.002],[edge,.686,z+.002],[edge,.739,z+.024],[-edge,.739,z+.024],wood,'linen',.35,.83);
 d.block(0,.771,face,w-.142,.064,.59,eating?cream:wood,'board','rail');
 d.panel(0,.054,face+.28,w-.142,.108,'board',cloth===wood?dark:'#67362f');
 if(textiles)textileStall(d,table,i);
 else if(['mochi','sweets','senbei'].includes(kind))riceTrays(d,table,kind);
 else if(eating)edibleCase(d,table,kind);
 else if(kind==='strawberries')strawberryCase(d,table);
 else if(souvenirs){
  for(let j=0;j<2;j++){
   const z=face+.134-j*.251;
   if(j)d.block(0,.90,z,table-.22,.201,.231,wood,'board','rail');
   const print=j&&kind==='entry'?(i===1?'foxPack':'floral'):null;
   boxedStock(d,0,.854+j*.198,z,table-.22,6,wraps.slice((j+i)%3),print,true);
  }
  if(kind==='entry'){
   if(i%2===0){
    for(const u of [-1,1])d.block(u*table*.416,.395,face+.277,.048,.596,.039,dark,'board','post');
    for(const u of [-1,1])d.block(0,.395+u*.277,face+.277,table*.813,.04,.039,dark,'board','rail');
    d.panel(0,.395,face+.281,table*.805,.523,'floral');
   }else{
    hangingTablet(d,-w*.349,'giftSide');
   }
   if(i%2)d.panel(0,.822,face+.307,.297,.072,'cake','#fff3d9',.009);
   else d.panel(0,.822,face+.307,.305,.072,'souvenir','#fff3d9',.009);
  }
  if(kind==='souvenirs')hangingTablet(d,w*.34,'giftBox');
 }else shrineGoods(d,table,kind);
}

export function chayaRecess(d,w){
 const x=w*.5-.88;
 d.panel(0,1.24,-1.53,w-.11,2.45,'board','#73513c');
 for(const u of [-w*.345,-w*.16,.12,.33*w])d.panel(u,1.55,-1.496,1.08,1.44,'screen','#deba86');
 d.block(0,2.68,-.72,w,.142,1.58,dark,'wall','rail');
 shopNoren(d,-.49,2.589,-1.389,3.65,.471,5,'#f1ebda');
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
 d.block(x,.395,-.223,1.092,.327,.077,dark,'board');
 d.panel(x,.395,-.178,.992,.25,'matcha');
 d.block(x,.087,-.218,1.30,.088,.055,dark,'board','rail');
 d.panel(-w*.34,1.674,-1.48,.527,.822,'chayaSide');
 d.block(0,.331,-1.441,1.213,.624,.157,dark,'board');
 d.block(0,.662,-1.442,1.246,.078,.159,red,'board','rail');
 for(const x of [-.35,0,.35])d.block(x,.778,-1.447,.19,.149,.129,cream,'teaWrap');
 d.panel(.02,1.739,-.823,.386,.615,'zenzai');
 d.block(.02,2.052,-.852,.405,.038,.05,dark);
 for(const u of [-.128,.168])d.block(u,2.236,-.86,.014,.354,.015,cream,'paper','post');
 for(const sign of [-1,1])d.block(x+sign*.626,.922,-.213,.033,.394,.037,'#caa076','board','post');
 d.block(x,1.12,-.466,1.30,.042,.535,'#cd9e68','board');
 lacquerTray(d,x,.74,-.48,1.12,4,'#a9472c','#b8c178','teaFoam');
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
