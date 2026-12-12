import * as THREE from 'three';

// Original patterns based on the 13000's green longitudinal seats, woven
// navy backs, pale ceiling, luggage racks and dark tiled aisle.
// https://www.keihan.co.jp/traffic/railfan/vehicle/13000.html
const width=1024,height=768;
const tiles={
 aisle:[0,0,384,384],ceiling:[384,0,640,384],back:[0,384,256,256],
 cushion:[256,384,256,256],partition:[512,384,128,256],gangway:[640,384,192,384],
 hills:[832,384,192,192],water:[832,576,192,192],grille:[0,640,256,128],
 glazing:[256,640,256,128],grip:[512,640,64,64],sill:[512,704,64,64],cab:[576,640,64,128]
};
const white='#f3f1e8',slate='#344248';
function rect(c,color,x,y,w,h){
 c.fillStyle=color;c.fillRect(x,y,w,h);
}
function shade(c,colors,w,h){
 const paint=c.createLinearGradient(0,0,w,h);
 colors.forEach((color,i)=>paint.addColorStop(i/(colors.length-1),color));
 return paint;
}

function aisle(c){
 const side=shade(c,['#20242a','#3c444d','#51565b','#55595f','#55595f','#51565b','#3c444d','#20242a'],384,0);
 rect(c,side,0,0,384,384);
 for(let i=0;i<=8;i++){
  rect(c,'#a1a6b039',0,i*47.5+2,384,1);
  rect(c,'#a1a6b039',i*47.5+2,0,1,384);
 }
 // Fine mottling is baked once and is stable at every camera distance.
 let seed=17;
 for(let i=0;i<1800;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  rect(c,i%2?'#d6d8d813':'#1b29331b',seed%384,(seed>>>12)%384,2,1);
 }
}

function ceiling(c){
 rect(c,'#dad8c8',0,0,640,384);
 for(let x=9;x<640;x+=7){
  rect(c,'#c4c3b6',x,0,1,384);rect(c,'#e5e1d8',x+1,0,2,384);
 }
 for(const side of [-1,1]){
  const mid=320+side*138;
  rect(c,'#b7b9b3',mid-10,0,20,384);
  for(let i=0;i<16;i++){
   rect(c,'#677273',mid-6,3+i*24,12,19);
   rect(c,'#3e4847',mid-4,3+i*24,2,19);
  }
 }
 rect(c,'#999d98',227,34,186,316);rect(c,'#ebe9dd',230,36,180,312);
 for(let i=0;i<2;i++)for(let j=0;j<8;j++){
  const x=234+i*88,y=41+j*38;
  rect(c,'#475052',x,y,84,35);
  for(let k=1;k<=8;k++)rect(c,'#757d7a',x+1,y+4*k,82,2);
 }
 for(const y of [3,378]){
  rect(c,'#9c9f97',0,y,640,2);rect(c,white,0,y+2,640,1);
 }
}

function fabric(c,green){
 const base=green?['#509644','#82b853','#7db84b','#77b44c','#4d933f']:['#101a29','#293646','#263446','#182438','#111a2c'];
 rect(c,shade(c,base,0,256),0,0,256,256);
 if(!green){
  c.strokeStyle='#b6734e';c.lineWidth=2.4;
  for(const [x,y]of [[9,-12],[-200,111],[84,151]]){
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+39,y+78,x+113,y+56,x+192,y+116);c.stroke();
  }
 }
 for(let i=0;i<256;i+=4){
  rect(c,'#f1efde0d',0,i,256,1);rect(c,'#0000000d',i,0,1,256);
 }
 const seam=shade(c,['#06141367','#00000000','#00000000','#00000000','#00000000','#00000000','#06141367'],256,0);
 rect(c,seam,0,0,256,256);
}

function gangway(c){
 const metal=shade(c,['#6f807e','#e5e6e1','#8b9191','#babeba','#dfdfd8','#7e8581'],192,0);
 rect(c,'#3c464a',0,0,192,384);rect(c,metal,5,6,182,374);
 rect(c,'#d7d7cf',15,18,162,352);rect(c,'#6f7877',25,33,142,336);
 rect(c,metal,29,36,134,332);rect(c,slate,36,60,120,211);
 rect(c,shade(c,['#384c56','#5d706b','#839187','#485a5d'],96,204),40,64,112,203);
 for(const x of [48,132])rect(c,'#edf5e748',x,67,10,198);
 rect(c,'#e4dfd4',42,207,108,5);rect(c,slate,32,281,8,32);
 for(let i=0;i<5;i++)rect(c,'#55625d',52,329+i*5,88,2);
 rect(c,'#df943c',31,356,131,5);
}

// Small in-car panels use original landscape prints, not timetables.
function scenery(c,water){
 rect(c,shade(c,water?['#1b596b','#79bdb4']:['#eca268','#ffe6aa'],0,160),0,0,192,192);
 c.fillStyle=water?'#f1eedc':'#cb5531';c.beginPath();c.ellipse(144,63,13,31,0,0,Math.PI*2);c.fill();
 for(let i=0;i<3;i++){
  c.fillStyle=water?['#4c8889','#3c6f75','#164a59'][i]:['#c68b5d','#8c5855','#53424e'][i];
  c.beginPath();c.moveTo(0,192);
  for(let x=0;x<=192;x+=8)c.lineTo(x,92+i*26+Math.sin(x*.04+i*3)*24);
  c.lineTo(192,192);c.closePath();c.fill();
 }
 rect(c,white,13,20,29,132);
 c.font='bold 22px "Hiragino Mincho ProN",serif';c.fillStyle=slate;c.textAlign='center';c.textBaseline='middle';
 c.save();c.scale(1,2.4);c.fillText('京',27,23);c.fillText('都',27,46);c.restore();
}

function draw(c,tile,w,h){
 switch(tile){
  case 'aisle':return aisle(c);
  case 'ceiling':return ceiling(c);
  case 'back':case 'cushion':return fabric(c,tile==='cushion');
  case 'partition':return rect(c,shade(c,['#243044','#19212d','#202f3c','#141e28'],0,h),0,0,w,h);
  case 'gangway':return gangway(c);
  case 'hills':case 'water':return scenery(c,tile==='water');
  case 'glazing':{
   // An opacity field leaves the live station environment as the reflection.
   rect(c,shade(c,['#ffffff','#f1f1f1','#bdbdbd','#c8c8c8','#ededed'],0,h),0,0,w,h);
   c.transform(1,0,-.26,1,0,0);
   for(const [x,width]of [[63,7],[73,27],[211,12]])rect(c,'#ffffff7a',x,0,width,h);
   return;
  }
  case 'cab':
   rect(c,shade(c,['#233945','#315d6a','#1f404b','#17313a','#10252d'],0,h),0,0,w,h);
   c.transform(1,0,.24,1,0,0);
   for(const [x,a]of [[-8,17],[12,3],[47,7]])rect(c,'#adc8d026',x,0,a,h);
   return;
  case 'sill':return rect(c,'#d6a036',0,0,w,h);
  case 'grip':return rect(c,'#7db432',0,0,w,h);
  case 'grille':
   rect(c,slate,0,0,w,h);
   for(let y=4;y<h;y+=9)rect(c,'#9aa5a3',3,y,w-6,5);
   for(let x=0;x<w;x+=50)rect(c,'#68787b',x,0,4,h);
 }
}

export function carriageFinishMaterial(){
 const m=new THREE.MeshStandardMaterial({color:'#42677a',roughness:.78});
 m.name='Keihan 13000 upholstery and carriage fittings';
 if(!globalThis.document?.createElement)return m;
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const c=canvas.getContext('2d');if(!c)return m;
 for(const [tile,[x,y,w,h]]of Object.entries(tiles)){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();draw(c,tile,w,h);c.restore();
 }
 m.map=new THREE.CanvasTexture(canvas);m.map.colorSpace=THREE.SRGBColorSpace;m.map.anisotropy=4;
 m.color.set('#ffffff');m.emissiveMap=m.map;m.emissive.set('#fff4e8');m.emissiveIntensity=.09;
 return m;
}

export function carriageFinish(parts,material,tile,geometry){
 const [x,y,w,h]=tiles[tile],uv=geometry.attributes.uv;
 for(let i=0;i<uv.count;i++){
  const u=x+2+(w-4)*uv.getX(i),v=y+2+(h-4)*(1-uv.getY(i));
  uv.setXY(i,u/width,1-v/height);
 }
 parts.put(geometry,material,false);
}
