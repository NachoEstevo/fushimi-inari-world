import * as THREE from 'three';
import {approachCells,bridgeCells,paintApproach} from './keihan-merchant-approach-print.mjs';
import {inariStreetCells,paintInariStreet} from './inari-street-print.mjs';
import {hommachiCells,paintHommachi} from './hommachi-print.mjs';
import {marketCells,paintMarket} from './keihan-market-print.mjs';
import {signCells,signArt} from './keihan-sign-layout.mjs';
import {boardSpace,line,column,mincho,splitLabel} from './keihan-sign-type.mjs';

// One static sheet on the existing vertex-colour cloth batches. The boxes,
// cups, lanterns and display cases are geometry. Text and patterns are drawn
// locally without copying logos, price lists or pixels from the references.
const ink='#271f1d',paper='#fff2d5',gold='#edca82',indigo='#262633',red='#ae3025';
const signs=[
 ['ramen','京都翔龍','#eeeae0','#952621'],['tea','伊藤久右衛門','#dfa765',ink],['pharmacy','くすり','#fff8ed','#ba2124'],
 ['nezameya','祢ざめ家','#c58b57',ink],['suguki','稲荷すぐきや','#efe2c8','#392218'],['coffee','Vermillion',ink,paper],
 ['matcha','宇治抹茶','#486240',paper],['souvenir','京みやげ',indigo,paper],['okaki','お か き','#844c49',paper],
 ['chaya','参道茶屋','#efe8cc','#402824'],['inariya','いなり煎餅','#2a2422',gold],['mochi','末吉餅','#e8d7b2','#563322'],
 ['sake','日本酒','#a4382b',paper],['sushi','いなり寿し',indigo,paper],['chopsticks','遊 膳','#3e3030',gold],
 ['yatsuhashi','八ッ橋',red,paper],['textiles','ちりめん','#762b47',paper],['gifts','島田神具店','#353047',paper],
 ['senbei','稲荷せんべい','#362623',paper],['meal','御食事処','#403024',paper],['ice','ソフトクリーム','#ede3b9','#395b31'],
 ['cake','和菓子','#562a2a',paper],['takeout','COFFEE','#282220',paper],['strawberry','伏見稲荷 そらつき','#a45c60',paper]
];
const hangings=[
 ['noodles','ラーメン',red,paper],['teaSide','伊藤久右衛門',paper,ink],['drug','薬',paper,red],['nezameSide','祢ざめ家',paper,ink],
 ['giftSide','京みやげ',indigo,paper],['sweetSide','稲荷煎餅',paper,ink],['daruma','くすり',paper,red],['wafer','いなりや','#282227',paper],
 ['amazake','あまざけ',paper,'#642b22'],['cold','冷やしあめ',paper,ink],['zenzai','ぜんざい',red,paper],['mochiSide','末吉餅',paper,'#82312b'],
 ['teaBag','宇治茶',indigo,paper],['giftBox','御土産',paper,red],['chayaSide','参道茶屋','#332924',paper],['fabric','ちりめん','#f3dfcb','#9b3748'],
 ['rice','いなり寿し',paper,ink],['dango','焼きだんご',red,paper],['soy','お豆腐ソフト',paper,'#324e3b'],['fox','きつね煎餅',paper,ink],
 ['shrine','神具',paper,ink],['pickle','京つけもの','#343443',paper],['uji','抹茶','#486240',paper],['teahouse','甘味',paper,red]
];
const surfaces=['slats','screen','glass','brick','floral','shelf','lattice','teaWrap','window','board','berries','tile','wall',
 'paving','bottles','kitchen','wrappers','foxPack','oicy'];
// One additional 128px strip for the long street fascias. Day and night
// still use one texture each, shared by both quality settings.
export const printSize=[1536,1536];
const [W,H]=printSize;
const cells=new Map([...approachCells,...bridgeCells,...inariStreetCells,...signCells,...hommachiCells]);
const names=new Map([...signs,...hangings].map(([id,...style])=>[id,style]));
for(const [i,id]of surfaces.entries()){
 const slot=i<17?i:i+1;
 const pitch=slot<14?166:256;
 cells.set(id,[slot%6*pitch,592+Math.floor(slot/6)*108,id==='wrappers'?128:id==='foxPack'?112:pitch,108]);
}
// The crosswise patterns and white swatch need less horizontal resolution.
// Pack the narrow sign and the bridge shop boards next to these five cells.
for(const [id,x,y,w]of [
 ['linen',1280,808,96],['shutter',1376,808,32],['lantern',1408,808,32],
 ['paper',1440,808,24],['reed',512,916,32]
]){
 cells.set(id,[x,y,w,108]);surfaces.push(id);
}

// Padded bounds avoid colour bleeding into oblique views of projecting signs.
export function printBounds(id){
 // Tall tiled returns repeat the field without the dark perimeter that
 // belongs on a single recessed panel. Keep the original brick swatch.
 if(id==='brickField'){
  const [x,y,w,h]=cells.get('brick');
  return [(x+.14*w)/W,1-(y+81)/H,(x+.86*w)/W,1-(y+21)/H];
 }
 const [x,y,w,h]=cells.get(id);
 return [(x+3)/W,1-(y+h-3)/H,(x+w-3)/W,1-(y+3)/H];
}

export function applyMerchantPrint(g,id='linen'){
 const uv=g.attributes.uv,[u,v,s,t]=printBounds(id);
 for(let i=0;i<uv.count;i++)uv.setXY(i,u+uv.getX(i)*(s-u),v+uv.getY(i)*(t-v));
 return g;
}

function shade(c,w,h,vertical,stops){
 const g=c.createLinearGradient(0,0,vertical?0:w,vertical?h:0);
 for(const [k,color]of stops)g.addColorStop(k,color);
 c.fillStyle=g;c.fillRect(0,0,w,h);
}

function pattern(c,id,w,h){
 const rect=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b);};
 const grad=stops=>shade(c,w,h,true,stops);
 rect(0,0,w,h,'#fffdf6');
 if(id==='paving'){
  rect(0,0,w,h,'#827f79');
  for(let i=0;i<5;i++)for(let j=0;j<9;j++){
   const x=i*w/5,y=j*h/9;
   rect(x+.3,y+.3,w/5-.6,h/9-.6,['#eee9e2','#f3f0ea','#dfdfdb','#e7e8e5'][(i*7+j*3+i*j)%4]);
   rect(x+.5,y+.2,w/5-1,1,'#ffffff68');
  }
  for(let i=0;i<2064;i++)rect((i*111)%256,(i*i*13+i*5)%107,1.35,.43,i%2?'#60594d17':'#544f4021');
  return;
 }else if(id==='oicy'){
  rect(0,0,w,h,'#443029');
  c.save();const width=boardSpace(c,w,h,3.62);
  line(c,'伏見稲荷',0,-23,width*.7,27,paper,mincho,36);
  line(c,'OICY VILLAGE',0,15,width*.93,35,gold,'Georgia,serif',4);
  c.restore();
 }else if(id==='foxPack'){
  rect(0,0,w,h,'#f3d894');
  for(const x of [0,208])rect(x,0,48,h,'#b13627');
  c.fillStyle='#fff6df';c.beginPath();c.moveTo(78,7);c.lineTo(103,22);c.lineTo(153,22);c.lineTo(179,7);
  c.lineTo(166,69);c.lineTo(128,99);c.lineTo(90,69);c.fill();
  for(const sign of [-1,1]){
   c.save();c.translate(128+sign*21,51);c.rotate(-sign*.26);rect(-10,0,20,4,ink);rect(-11,-9,20,5,red);c.restore();
  }
  rect(121,68,14,7,ink);
 }else if(id==='wrappers'){
  rect(0,0,w,h,'#fff4d8');rect(0,0,w,32,'#cb2531');rect(0,84,w,24,'#445899');
  rect(20,39,106,39,'#9ad0e4');
  for(let j=0;j<5;j++)rect(145,40+j*8,94-j*7,3,'#624451');
  c.fillStyle=ink;c.font='bold 29px serif';c.fillText('薬',73,60);
 }else if(id==='shutter'||id==='reed'||id==='lantern'){
  const pitch=id==='reed'?3:id==='lantern'?6:5;
  for(let y=0;y<h;y+=pitch){rect(0,y,w,1,'#61575179');rect(0,y+1,w,1,'#eedcb88f');}
  if(id==='reed')for(let x=9;x<w;x+=32){rect(x,0,2,h,'#897660');rect(x+3,0,1,h,'#84684b');}
  if(id==='shutter')grad([[0,'#59422e49'],[.27,'#54342900'],[.8,'#91250711'],[1,'#622e0b4c']]);
 }else if(id==='glass'||id==='window'){
  grad([[0,'#3c4142'],[.14,'#687370'],[.55,'#566361'],[.82,'#363b3b'],[1,'#191d1a']]);
  for(let x=0;x<w;x+=19)rect(x,h*.68-(x%21),18,57,'#18120d36');
  if(id==='window')for(let i=0;i<10;i++)rect(5+i*25,12,24,h*.83,i%3?'#d0c6ac55':'#ddd1b466');
  for(let y=22;y<h*.82;y+=5)rect(0,y,w,1,'#17191c29');
  c.save();c.transform(1,0,-.4,1,0,0);
  for(const x of [37,70,188,201])rect(x,0,x===37?28:6,h,'#d8ebee14');
  c.restore();
 }else if(id==='brick'||id==='tile'){
  const tile=id==='tile',a=tile?20:26,b=tile?20:10;
  rect(0,0,w,h,'#887b72');
  for(let j=0;j<=h/b;j++)for(let i=-1;i<=w/a;i++){
   const x=i*a+(tile||j%2?0:a/2);
   rect(x,j*b,a-1,b-1,['#f4ebd6','#e8dac9','#d3bfaf','#e9d8c7'][(i+4+j*j*3+i*j+1600)%4]);
   rect(x,j*b,a-1,1,'#ffffff7a');
  }
 }else if(id==='slats'||id==='lattice'||id==='screen'){
  const lattice=id==='lattice',step=lattice?22:id==='screen'?30:7;
  rect(0,0,w,h,lattice?'#453b36':id==='screen'?'#fff1d3':'#584642');
  for(let x=0;x<w;x+=step){rect(x,0,step===7?4:3,h,'#cfb59b');rect(x,0,1,h,'#ffe7cc');rect(x+4,0,2,h,'#24181983');}
  if(step>7)for(let y=5;y<h;y+=24){rect(0,y,w,3,'#ad8b67');rect(0,y+3,w,1,'#251a1359');}
 }else if(id==='floral'||id==='teaWrap'){
  const flower=id==='floral';
  rect(0,0,w,h,flower?'#f1dadb':'#87a25d');
  for(let j=-1;j<5;j++)for(let i=-1;i<9;i++){
   c.save();c.translate(i*32+j%2*16,16+j*32);c.rotate((i+j)*.32);
   for(let k=0;k<5;k++){
    c.rotate(2*Math.PI/5);c.fillStyle=flower?(i+j)%2?'#fff8df':'#b63f46':'#537746';
    c.beginPath();c.ellipse(0,6,4,7,0,0,Math.PI*2);c.fill();
   }
   rect(-2,-2,4,4,'#f3c681');c.restore();
  }
  if(!flower){rect(98,0,60,h,'#ecddb0');c.fillStyle=ink;c.font='bold 30px serif';for(const [i,ch]of [...'宇治茶'].entries())c.fillText(ch,128,34+i*38);}
 }else if(id==='berries'){
  for(let i=0;i<5;i++){
   const x=30+49*i,y=74+Math.cos(i*2)*28;
   c.beginPath();c.moveTo(x,y+29);
   c.bezierCurveTo(x-66,y-46,x+66,y-46,x,y+29);c.fillStyle='#ed3c42';c.fill();
   for(let k=-1;k<=1;k++){
    rect(x-3+k*6,y-35+Math.abs(k)*3,6,13,'#63904a');rect(x+k*10,y-11,2,4,'#ffc5a2');rect(x+k*6,y,2,4,'#fece99');
   }
  }
 }else if(['shelf','kitchen','bottles'].includes(id)){
  rect(0,0,w,h,'#251913');
  const n=id==='bottles'?11:id==='kitchen'?5:7;
  for(let j=0;j<2;j++){
   const y=46+j*53;
   for(let i=0;i<n;i++){
    const x=6+i*244/n,tint=['#95572e','#ad592d','#829568','#c89851','#638998','#daaf74'][(i+3*j)%6];
    if(id==='shelf'){
     for(let k=0;k<1+(i+j)%3;k++){
      const l=x+k*1.5,t=y-13-k*13;
      rect(l,t,29,12,tint);rect(l,t,29,3,'#edc397');rect(l+17,t,4,12,'#fff3da');
      rect(l+6,t+5,5,4,'#9a4b34');
     }
    }else if(id==='bottles'){
     const t=y-23-((i+j)%5)*2;
     rect(x+3,t,15,y-t,tint);rect(x+6,t-7,9,7,tint);rect(x+7,t-14,7,7,tint);
     rect(x+6,t-15,9,4,'#deba78');rect(x+4,t+6,13,11,'#f1ddc2');rect(x+9,t+7,3,8,ink);
     rect(x+5,t+1,2,y-t-3,'#fff4cb60');
    }else{
     const count=2+(i+j)%3;
     for(let k=0;k<count;k++){
      const t=y-10-k*5;
      c.fillStyle=i%2?'#9a4933':'#dbd0b4';c.beginPath();c.moveTo(x,t);c.lineTo(x+43,t);c.lineTo(x+34,t+10);c.lineTo(x+9,t+10);c.fill();
      rect(x,t,43,2,i%2?'#efb792':'#788ba3');rect(x+6,t+2,2,4,'#fff6ec86');
     }
    }
   }
   rect(0,y,w,2,'#b28561');rect(0,y+2,w,4,'#603b2d');
  }
 }else if(id==='wall'||id==='board'){
  for(let x=2;x<w;x+=id==='wall'?23:56){rect(x,0,2,h,'#6a392e7d');rect(x+2,0,1,h,'#c49a74');}
  for(let x=0;x<w;x+=2)rect(x,0,1,h,'rgba(67,26,15,'+(.05+.04*Math.sin(x*16))+')');
 }else{
  for(let y=0;y<h;y+=3)rect(0,y,w,1,'#785d4c12');
  for(let x=0;x<w;x+=4)rect(x,0,1,h,'#51372f10');
 }
 if(id!=='linen'&&id!=='paper'){
  shade(c,w,h,false,[[0,'#190e08aa'],[.10,'#14080113'],[.75,'#210e0200'],[1,'#1a0c0683']]);
  grad([[0,'#180e09b8'],[.20,'#2b150714'],[.83,'#230e0100'],[1,'#27160a65']]);
 }
}

function paint(c){
 c.textAlign='center';c.textBaseline='middle';
 for(const [id,bounds]of cells){
  const [x,y,w,h]=bounds;c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  if(approachCells.has(id)||bridgeCells.has(id))paintApproach(c,id,w,h);
  else if(hommachiCells.has(id))paintHommachi(c,id,w,h);
  else if(inariStreetCells.has(id))paintInariStreet(c,id,w,h);
  else if(marketCells.has(id)||id==='pharmacy'||id==='drug'||id==='daruma')paintMarket(c,id,w,h);
  else if((w===166||id==='wrappers'||id==='reed'||id==='foxPack')&&surfaces.includes(id)){
   // Preserve the original pattern pitch on the compressed swatches.
   const full=id==='reed'?128:256;
   c.transform(w/full,0,0,1,0,0);pattern(c,id,full,h);
  }
  else if(surfaces.includes(id))pattern(c,id,w,h);
  else{
   const {id:owner,aspect}=signArt.get(id);
   const [text,bg,fg]=names.get(owner);
   c.fillStyle=bg;c.fillRect(0,0,w,h);
   for(let j=3;j<h;j+=3){c.fillStyle=j%2?'#ffffff15':'#3518060e';c.fillRect(0,j,w,1);}
   shade(c,w,h,true,[[0,'#46200252'],[.25,'#6f380900'],[.8,'#b7701500'],[1,'#3418042c']]);
   const width=boardSpace(c,w,h,aspect),latin=/[A-Za-z]/.test(text);
   if(owner==='takeout'&&aspect<1){
    c.rotate(-Math.PI/2);line(c,text,0,0,90,width*.74,fg,'Georgia,serif',3);
   }else if(aspect<1&&!['matcha','senbei'].includes(owner)){
    column(c,text,0,0,width*.82,91,fg);
   }else if(aspect>=2.7||!splitLabel(c,owner,width,fg,mincho)){
    const track=latin?5:Math.min(28,Math.max(2,aspect*97/text.length-86));
    line(c,text,0,0,width*.91,latin?61:73,fg,latin?'Georgia,serif':mincho,track);
   }
  }
  c.restore();
 }
}

const atlases=new WeakMap();
const luminousPrints=new WeakMap();

// One mode-controlled material for the two sides of the station street.
// The MIO owner runs the existing day/night transition for the shared map.
export function merchantLitPrint(root){
 if(luminousPrints.has(root))return luminousPrints.get(root);
 const map=merchantPrintTexture(root);
 const lit=new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.8,side:THREE.DoubleSide,
  emissiveMap:map,emissive:'#fffaef',emissiveIntensity:.12});
 luminousPrints.set(root,lit);return lit;
}

export function merchantPrintTexture(root){
 if(atlases.has(root))return atlases.get(root);
 const canvas=typeof document==='undefined'?null:document.createElement('canvas');
 if(canvas){canvas.width=W;canvas.height=H;}
 const ctx=canvas?.getContext?.('2d'),c=ctx?.clip&&ctx?.arc&&ctx?.bezierCurveTo&&ctx?.createLinearGradient?ctx:null;
 if(c)paint(c);
 const map=c?new THREE.CanvasTexture(canvas):new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);
 map.name='Keihan and Urasando shop signs and woven stock';map.colorSpace=THREE.SRGBColorSpace;
 map.anisotropy=4;map.needsUpdate=true;atlases.set(root,map);return map;
}
