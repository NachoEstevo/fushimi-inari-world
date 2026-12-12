import {boxedStock,lacquerTray} from './keihan-merchant-display.mjs';

// Estimated presentation from pzqrZKD0eR8 (01:25–02:35, 04:55–05:28,
// 15:08–15:43). Keep the anchor on the photographed street, including
// corner returns. A moved or subdivided parcel falls back to a plain facade.
const shops=[
 // way, edge, X, Z, display, awning, upper wall, board, projecting sign
 [305213544,0,-295.6,-121.9,'skewers','#8c3039','#bbb4a0','grill','roast'],
 [305213542,0,-293.8,-110.9,'packages','#de863d','#947159','souvenir'],
 [305213549,3,-291.8,-119.3,'ramen','#3e434d','#d3d4cb','ramen','noodles'],
 [305213540,0,-287.6,-117.2,'screen','#3aa6c2','#e0d6c6'],
 [305213561,5,-284.7,-107.1,'cafe','#ede0bf','#c99d78','takeout'],
 [305213534,3,-282.1,-114.5,'rice','#b78379','#c8b097','okaki'],
 [626177640,1,-280.6,-105.4,'confections','#614059','#634969','cake'],
 [305213545,0,-276.6,-103.9,'cafe','#56463a','#926954'],
 [305213537,2,-276.2,-112.1,'pharmacy','#ee4027','#dec697','pharmacy','drug'],
 [305213555,0,-272.2,-102.1,'screen','#365892','#4c5973'],
 [305213548,2,-267,-108,'meal','#dfd7c3','#eee6d8','meal'],
 [305213559,1,-261.6,-97.7,'uji','#343333','#3b3633','tea','teaSide'],
 [305213539,2,-261.4,-105.7,'takeaway','#f0d6a9','#ede3c9','ice'],
 [305213551,3,-195,-88.5,'cafe','#e8cd87','#cfbc9e','takeout'],
 [305213557,2,-189.2,-80.4,'rice','#915f45','#d7bea3','senbei','fox'],
 [305214374,2,-170.1,-80.8,'sushi','#40604a','#574535','nezameya','nezameSide'],
 [305214374,4,-161.5,-75.9,'meal','#40604a','#574535','sushi'],
 [305213553,3,-168.5,-88,'chopsticks','#5c4a39','#352a26','chopsticks'],
 [305213553,2,-162,-89.9,'preserves','#503743','#514237','suguki','pickle'],
 [305214363,1,-161.6,-72.2,'preserves','#c52b25','#efe8d5'],
 [305214838,3,-161.8,-46,'espresso','#392e2c','#33302e','coffee'],
 [795552031,1,-163.49,-9.64,'nishi','#243448','#abaeb4','nishi'],
 [795552039,1,-161.90,-30.45,'doraimon','#514640','#bd967f','doraimon']
];
export function streetMerchant(s,edge){
 const found=shops.find(a=>s.id==='way/'+a[0]&&a[1]===edge);
 if(!found||s.height<4||s.finishOnly)return null;
 const [,,x,z,kind,awning,wall,board,blade]=found,a=s.points[edge],b=s.points[(edge+1)%s.points.length];
 if((kind==='nishi'||kind==='doraimon')&&(s.height!==9||Math.abs(b[2]-a[2]-(kind==='nishi'?6.902:5.811))>.08))return null;
 if(Math.hypot((a[0]+b[0])/2-x,(a[2]+b[2])/2-z)>.11)return null;
 return {kind,awning,wall,board,blade};
}

const wood='#805037',ink='#312522',paper='#ffebc5',brass='#b47e42',red='#c64534';
const sweets=['#e38788','#ecd8bb','#f0b055','#839761','#eeae91','#b83232'];
const stock=['#c54939','#eddbbf','#e6a640','#4785b2','#e3d9ab','#aa5267'];

function teaShop(d,w){
 // A dark-tiled frame, warm display joinery, printed matcha packets and
 // a separate counter for wrapped frozen bars.
 d.panel(0,1.31,-.86,w-.14,2.46,'wall','#c9945b');
 for(const s of [-1,1]){
  const x=s*w*.245;
  d.block(x,1.31,-.80,w*.44,1.89,.085,paper,'board');
  if(s<0){
   d.panel(x,1.73,-.744,w*.365,.78,'reed','#e5c18c');
   for(const i of [-1,1])d.panel(x+i*.33,1.78,-.73,.51,.51,'teaWrap');
  }
  for(let j=0;j<(s>0?3:1);j++){
   boxedStock(d,x,.81+j*.312,-.6,w*.40,7,j%2?[paper,'#b3c85f','#9ba460']:['#e8b04b','#698348',brass],j%2?'teaWrap':null);
   d.panel(x,.74+j*.312,-.45,w*.40,.022,'paper','#fff6d1');
  }
 }
 for(const x of [.67,1.24,1.78])d.panel(x,1.961,-.717,.455,.52,x===.67?'matcha':'teaWrap');
 d.block(w*.24,.44,-.32,w*.42,.72,.48,'#935f43','wall');
 boxedStock(d,w*.24,.85,-.30,w*.4,6,[paper],'teaWrap');
 d.block(-w*.23,.48,-.32,w*.41,.79,.47,'#b3b2a3','tile');
 d.block(-w*.23,.90,-.32,w*.42,.065,.50,'#e4d6b4');
 d.panel(-w*.23,.54,-.079,1.04,.40,'matcha');
 for(let j=0;j<8;j++){
  const x=-w*.23+(j-3.5)*.20;
  d.block(x,.974,-.28,.13,.08,.24,['#678444','#daa25b','#aeb669',paper][j%4]);
  d.block(x,.965,-.13,.027,.02,.09,'#e4b181');
 }
 d.noren(0,2.425,-.09,w-.40,.345,6,'#302722');
 for(const i of [-2,0,2])d.panel(.35+i*.724,2.236,-.047,.32,.159,'tea');
}

function pharmacy(d,w){
 for(const side of [-1,1]){
  const x=side*w*.28;
  d.block(x,.20,-.37,w*.36,.22,.48,'#942f28');
  for(let i=0;i<4;i++){
   const y=.35+i*.315,z=-.25-i*.11;
   boxedStock(d,x,y,z,w*.35,8,stock.slice(i),i%2?'wrappers':null);
   d.panel(x,y-.044,z+.15,w*.35,.065,'paper',i%2?'#d42b21':'#ffe16e');
  }
  for(const s of [-1,1])d.block(x+s*w*.182,.98,-.44,.043,1.77,.20,'#e7e4d7','board','post');
 }
 d.block(0,1.96,-.11,w-.28,.29,.10,'#cf3229','paper','rail');
 d.panel(0,1.96,-.053,.91,.24,'pharmacy');
 for(let i=-2;i<=2;i++)if(i)d.panel(i*1.15,1.96,-.05,.78,.22,i%2?'wrappers':'screen',i%2?'#ffefd5':'#f7ba3a');
}

function kitchen(d,w,kind){
 const izakaya=kind==='skewers',sushi=kind==='sushi',ramen=kind==='ramen';
 const x=w*(sushi?.07:-.05),width=w*(sushi?.70:.77);
 d.block(x,.48,-.34,width,.76,.53,izakaya?red:wood,izakaya?'brick':'wall');
 d.block(x,.87,-.34,width+.05,.08,.57,izakaya?'#b1aaa0':'#ca905c');
 d.panel(x,.47,-.065,1.11,.40,sushi?'sushi':ramen?'ramen':izakaya?'grill':'meal');
 if(sushi){
  for(let i=0;i<3;i++){
   const u=x+(i-1)*width/3;
   d.block(u,.95,-.33,width*.3,.08,.38,'#532d1e');
   boxedStock(d,u,1.045,-.32,width*.28,9,['#ce8337','#eb9d4e','#dc8a36']);
  }
  d.noren(0,2.45,-.175,w-.55,.56,14,'#eee1bd');
  for(let i=-2;i<=2;i++)d.panel(i*1.63,2.15,-.145,.31,.24,'nezameya');
  for(const i of [-1,1])d.lantern(i*(w/2-.43),1.94,-.23,'#fff1bc',.19);
 }else if(izakaya){
  d.block(x,.94,-.32,width-.2,.08,.37,ink);
  for(let i=-4;i<=4;i++){
   d.block(x+i*.24,1,-.31,.019,.02,.51,paper);
   for(const z of [-.2,-.33,-.46])d.block(x+i*.24,1.031,z,.125,.08,.11,i%2?'#ce743b':'#a43e29');
  }
 }else{
  lacquerTray(d,x-width*.22,.91,-.32,width*.39,4,ramen?paper:'#97412c','#c68f4f');
  lacquerTray(d,x+width*.25,.91,-.32,width*.35,3,ramen?ink:paper,'#e2cd90');
  d.noren(x,2.39,-.14,width,.39,6,ramen?'#f1e8d2':'#426453');
  d.lantern(w/2-.39,1.89,-.23,ramen?'#ed4531':'#f9deaa',.164);
  if(ramen)d.panel(w/2-.39,1.89,-.061,.125,.27,'noodles');
 }
 if(!ramen)for(let i=0;i<6;i++)d.panel((i-2.5)*.205-w*.19,1.71,-.87,.16,.55,sushi&&i===1?'rice':'reed',sushi&&i===1?paper:'#e6bb89');
 else d.block(-w*.2,1.61,-.62,1.27,.19,.478,'#a9aaa3','shutter');
}

function chopsticks(d,w){
 for(let j=0;j<3;j++){
  const x=(j-1)*w*.30;
  d.block(x,.49,-.34,w*.27,.79,.53,wood,'wall');
  d.block(x,.92,-.34,w*.28,.09,.57,'#bf8e61');
  for(let i=0;i<12;i++){
   const u=x+(i-5.5)*w*.022;
   d.block(u,1.05,-.32,.15,.17,.19,ink,'board');
   d.panel(u,1.26,-.32,.119,.26,'slats',[red,ink,paper,brass][(j+i)%4]);
  }
  d.noren(x,2.4,-.2,w*.27,.47,4,j===1?'#e6d5bf':'#443341');
 }
}

function coffeeBar(d,w,espresso){
 const x=w*.21;
 if(espresso){
  d.panel(-w*.275,1.28,-.79,w*.41,2.40,'glass');
  d.block(-w*.17,1.28,-.77,.07,2.40,.15,ink,'board','post');
  d.block(-w*.30,1.04,-.68,.035,.38,.06,'#bb9975');
 }
 d.block(x,.51,-.35,w*.43,.84,.5,espresso?'#423633':wood,'wall');
 d.block(x,.96,-.35,w*.44,.09,.55,'#c29266');
 d.block(x+.25,1.22,-.39,.74,.43,.34,'#abb7b3','board');
 d.panel(x+.25,1.24,-.214,.63,.21,'takeout');
 lacquerTray(d,x-.46,1.005,-.30,.58,3,paper,'#6c4332');
 d.panel(-.12,1.71,-.83,.54,.76,'reed',ink);
 for(const u of [-.32,.27])d.lantern(u*w,2.01,-.29,paper,.094);
}

function counter(d,w,kind){
 const rice=kind==='rice',sweetsStall=kind==='confections',wrapped=kind==='packages',takeout=kind==='takeaway';
 const x=w*(rice?-.13:sweetsStall?-.05:.09),width=w*(rice?.58:.7);
 d.block(x,.44,-.35,width,.71,.53,wrapped?paper:rice?wood:sweetsStall?'#58334c':'#7a4634','wall');
 d.block(x,.835,-.35,width+.03,.08,.56,'#d7ae74');
 for(let i=0;i<2;i++){
  const z=-.24-i*.26;
  if(i)d.block(x,.977,z,width-.10,.21,.2,'#7c4b35','board');
  if(kind==='preserves')lacquerTray(d,x,.875+i*.21,z,width-.18,6,['#9e6e3a','#ac8138'][i],i?'#9e8f49':'#959235');
  else boxedStock(d,x,.925+i*.21,z,width-.18,Math.min(10,Math.round(width/.25)),rice?[paper,'#e7b568',brass]:sweetsStall||wrapped?sweets:stock,sweetsStall?'floral':rice&&i?'foxPack':null);
 }
 if(takeout){
  d.panel(x,.52,-.077,width-.10,.56,'berries');
  d.panel(0,2.05,-.32,w-.37,.41,'berries');
 }else{
  d.noren(x,2.41,-.12,width,rice?.71:.47,5,rice?'#e5d8b3':wrapped?'#d6a381':'#efdfd2',sweetsStall?'floral':null);
  if(!wrapped)d.panel(-w*.37,1.54,-.10,.30,.87,rice?'sweetSide':sweetsStall?'teahouse':'pickle');
 }
}

export function streetShop(d,shop,w,h){
 const {kind,awning,wall,board,blade}=shop,espresso=kind==='espresso',uji=kind==='uji';
 const trim=espresso||uji?ink:kind==='pharmacy'?'#e9e3d7':wood;
 const upper=['packages','cafe','pharmacy'].includes(kind)?'brick':espresso||kind==='sushi'?'slats':uji?'tile':null;
 if(upper)d.panel(0,(h+2.50)/2,.068,w-.03,h-2.51,upper,wall);
 if(!espresso&&!uji){
  const bays=Math.max(1,Math.round(w/3.7)),width=(w-.42)/bays;
  for(let i=0;i<bays;i++){
   const x=(i-(bays-1)/2)*width,y=Math.min(4.31,h-.77),v=width*.80;
   d.panel(x,y,.086,v,1.15,kind==='sushi'?'lattice':i%2?'glass':'window');
   for(const s of [-1,0,1])d.block(x+s*v/2,y,.106,.062,1.18,.06,trim,'board','post');
   for(const s of [-1,1])d.block(x,y+s*.59,.117,v+.13,.071,.12,trim,'board','rail');
  }
 }
 // Sheltered display alcove with low sill, side reveals, a central structural
 // post on the existing collision edge and a dark, continuous soffit.
 const bays=Math.max(2,Math.ceil(w/2.4)),bw=w/bays;
 for(let i=0;i<bays;i++){
  const x=(i-(bays-1)/2)*bw;
  d.panel(x,1.29,-.95,bw+.002,2.47,'board','#403328');
  const back=kind==='screen'?'lattice':['ramen','sushi','meal'].includes(kind)?'kitchen':
   ['cafe','espresso','preserves','skewers'].includes(kind)?'bottles':kind==='chopsticks'?'slats':'shelf';
  d.panel(x,1.398,-.91,bw-.23,1.60,back,kind==='ramen'?'#c4a877':'#f4ddbe');
  if(back==='kitchen'||back==='bottles')d.block(x,1.467,-.823,bw-.157,.046,.188,trim,'board','rail');
 }
 for(const s of [-1,1])d.block(s*(w/2-.096),1.28,-.43,.19,2.43,1.02,trim,'wall','post');
 d.block(0,.104,-.42,w-.24,.064,1,ink,'tile','rail');
 d.block(0,2.44,-.4,w-.18,.15,1.15,trim,'board','rail');
 d.block(0,1.27,.054,.12,2.38,.04,trim,'board','post');
 for(const s of [-1,1]){
  d.block((w*.5-.227)*s,1.226,.046,.074,2.381,.075,trim,'board','post');
  d.block((w*.5-.224)*s,.235,.052,.107,.253,.089,'#3b342d','board','post');
 }
 if(kind==='screen'){
  d.panel(0,1.30,-.055,w-.40,2.23,'glass');
  d.block(-.35,1.30,-.015,.048,2.23,.05,trim,'board','post');
  d.block(-.21,1.09,.006,.022,.36,.08,'#c8bd9a');
  d.panel(w*.30,1.88,-.04,.54,.32,'reed');
 }else if(kind==='uji')teaShop(d,w);
 else if(kind==='pharmacy')pharmacy(d,w);
 else if(['sushi','skewers','meal','ramen'].includes(kind))kitchen(d,w,kind);
 else if(kind==='chopsticks')chopsticks(d,w);
 else if(kind==='cafe'||espresso)coffeeBar(d,w,espresso);
 else counter(d,w,kind);
 const high=['ramen','packages','pharmacy','uji','sushi','chopsticks'].includes(kind);
 const width=Math.min(w*.83,espresso?1.9:high?3.05:1.68),x=espresso?w*.21:0;
 if(board){
  const y=high?3.29:espresso?3.05:2.45;
  d.block(x,y,.117,width+.10,high?.65:.41,.14,trim,'board');
  d.panel(x,y,.191,width,high?.58:.355,board);
 }
 if(blade)d.blade((w/2-.25)*((uji||kind==='sushi')?1:-1),4.03,blade,kind==='pharmacy'?1.84:1.57,.46);
 if(kind==='takeaway'||kind==='confections'||kind==='cafe')for(let i=0;i<8;i++)d.panel((i-3.5)*w/8,2.668,.603,w*.062,.125,'linen',i%2?paper:awning);
}
