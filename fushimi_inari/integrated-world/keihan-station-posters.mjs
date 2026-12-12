import * as THREE from 'three';

// Original passenger information and travel prints. Routes and directions
// refer to the operator's KH34 page and April 2026 station diagram.
// https://www.keihan.co.jp/traffic/station/151/info.html
// https://inari.jp/en/access/
export const KEIHAN_POSTER_CONTENT=Object.freeze(['Keihan line guide','Platform 2 information','Shrine access']);
const cream='#fff7df',ink='#1f383b',teal='#11665a',red='#b43220';
function type(c,text,x,y,size,color=ink,weight=600,max=458){
 c.fillStyle=color;c.font=weight+' '+size+'px "Yu Gothic", "Hiragino Sans", sans-serif';
 c.fillText(text,x,y,max);
}
function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h);}
function disc(c,color,x,y,r){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();}
function mountain(c,top,amplitude,color){
 c.beginPath();c.moveTo(-5,640);
 for(let x=-5;x<=520;x+=5)c.lineTo(x,top+amplitude*(.58*Math.sin(x*.015+top)+.36*Math.cos(x*.041)+.085*Math.cos(x*1.3)));
 c.lineTo(520,640);c.fillStyle=color;c.fill();
}
function trees(c,base,scale,color){
 c.fillStyle=color;
 for(let i=0;i<24;i++){
  const x=i*22,h=scale*(.67+.25*Math.sin(i*.74)+.16*Math.cos(i*2.9));
  c.beginPath();c.moveTo(x,base-h);c.lineTo(x-17,base);c.lineTo(x+17,base);c.fill();
 }
}

function lineGuide(c){
 rect(c,teal,0,0,512,134);
 type(c,'京阪電車 路線案内',30,66,46,cream);
 type(c,'Keihan Main Line',31,105,27,cream,500);
 rect(c,'#f2efdf',0,134,512,506);
 for(let i=0;i<7;i++)rect(c,i%2?'#e7e8da':'#f7f4ea',0,138+i*63,512,63);
 const stops=[['三条','Sanjo'],['祇園四条','Gion-shijo'],['東福寺','Tofukuji'],['伏見稲荷','Fushimi-inari'],['丹波橋','Tambabashi'],['京橋','Kyobashi'],['淀屋橋','Yodoyabashi']];
 rect(c,'#ecbe88',0,327,512,63);rect(c,teal,58,168,12,385);
 for(const [i,[jp,en]]of stops.entries()){
  const y=168+i*63;
  disc(c,i===3?red:teal,64,y,i===3?19:14);disc(c,cream,64,y,8);
  type(c,jp,111,y+9,27);type(c,en,277,y+7,24,ink,500);
 }
 type(c,'主要駅のみ表示  /  Selected stops',33,617,20,teal);
}
function platform(c){
 rect(c,'#f8f4e6',0,0,512,640);
 rect(c,teal,0,0,512,22);rect(c,teal,29,51,96,96);
 c.textAlign='center';type(c,'KH',77,88,27,cream);type(c,'34',77,134,49,cream,700);
 type(c,'伏見稲荷',322,105,69,ink,700,329);type(c,'ふしみいなり',318,146,26);
 type(c,'Fushimi-inari',256,222,54,ink,650);
 rect(c,teal,0,249,512,94);
 type(c,'鳥羽街道',101,290,24,cream);type(c,'Tobakaido',101,320,18,cream,500);
 type(c,'龍谷大前深草',372,290,24,cream);type(c,'Ryukokudai-mae-fukakusa',374,320,17,cream,500,230);
 disc(c,cream,224,296,24);disc(c,teal,224,296,13);
 rect(c,'#ecdec3',32,373,448,184);
 rect(c,'#224479',32,373,107,184);
 type(c,'2',85,472,77,cream,700);type(c,'のりば',85,521,20,cream);
 c.textAlign='left';type(c,'淀屋橋・中之島線方面',159,431,26,ink,700,302);
 type(c,'Osaka',159,479,36,ink,700);
 type(c,'Yodoyabashi / Nakanoshima',159,520,20,ink,500,306);
 type(c,'京阪電車   KEIHAN',32,612,23,teal);rect(c,teal,289,595,191,7);
}

function shrine(c){
 const sky=c.createLinearGradient(0,0,0,462);
 sky.addColorStop(0,'#448486');sky.addColorStop(.75,'#ffd8a2');sky.addColorStop(1,cream);
 rect(c,sky,0,0,512,640);disc(c,cream,329,177,68);
 mountain(c,225,35,'#638278');mountain(c,268,51,'#345d59');
 trees(c,362,155,'#25504e');mountain(c,312,31,'#173e3c');
 c.fillStyle='#eacd99';c.beginPath();c.moveTo(245,324);c.lineTo(267,324);c.lineTo(411,495);c.lineTo(101,495);c.fill();
 for(const s of [-1,1]){
  for(let j=0;j<8;j++){
   const x=s===1?479-j*4:26+j*4;
   rect(c,ink,x,0,6,478);
   for(let i=0;i<11;i++)disc(c,['#204841','#376047','#819154'][i%3],x+41*Math.sin(i*17+j),20+i*31,21+6*Math.cos(i+j));
  }
 }
 // Nested lintels, inked caps and a pool of late light on the path.
 for(let i=6;i>=0;i--){
  const k=.697**i;
  c.save();c.translate(256,326);c.scale(k,k);
  for(const s of [-1,1]){
   rect(c,'#982615',s*171-20,-217,40,365);rect(c,'#f25122',s*171-20,-217,30,365);
   rect(c,'#ff8540',s*171-20,-217,6,365);rect(c,ink,s*171-22,107,44,42);
  }
  rect(c,red,-225,-181,450,23);rect(c,'#f67432',-225,-181,450,7);
  rect(c,'#eb4b20',-239,-232,478,35);rect(c,ink,-250,-242,500,14);
  rect(c,'#e14c23',-18,-204,36,39);rect(c,cream,-11,-200,22,34);
  c.restore();
 }
 rect(c,cream,0,473,512,167);rect(c,'#da4624',0,473,512,8);
 type(c,'伏見稲荷大社',25,534,43,red,700,310);
 type(c,'Fushimi Inari Taisha',25,575,29,ink,600);
 type(c,'東へ 徒歩約5分  /  5 minutes on foot · east',25,616,20,ink,500);
 disc(c,red,448,542,35);type(c,'稲荷',425,550,22,cream,700);
}

export function visitorPosterMaterial(){
 const material=new THREE.MeshStandardMaterial({color:'#f3f2eb',roughness:.52,emissive:'#fff4da',emissiveIntensity:.07});
 material.name='Keihan passenger information atlas';material.userData={label:'Interpretive passenger information',panels:KEIHAN_POSTER_CONTENT};
 if(!globalThis.document?.createElement)return material;
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=640;
 const c=canvas.getContext('2d');if(!c)return material;
 for(const [i,paint]of [lineGuide,platform,shrine].entries()){
  c.save();c.translate(i*512,0);c.beginPath();c.rect(0,0,512,640);c.clip();paint(c);
  const highlight=c.createLinearGradient(0,0,0,120);
  highlight.addColorStop(0,'#fffff445');highlight.addColorStop(1,'#fffff400');
  rect(c,highlight,0,0,512,120);c.restore();
 }
 material.map=new THREE.CanvasTexture(canvas);material.map.colorSpace=THREE.SRGBColorSpace;
 material.map.anisotropy=4;material.emissiveMap=material.map;material.color.set('#ffffff');
 return material;
}

export function drawPlatformExit(c){
 c.save();c.scale(c.canvas.width/1200,c.canvas.height/190);
 const black='#241f19';
 rect(c,'#ffd647',0,0,1200,190);
 rect(c,black,32,24,143,142);rect(c,'#ffd647',62,45,68,99);rect(c,black,69,51,54,93);rect(c,'#ffd647',94,94,52,9);
 c.textAlign='center';c.textBaseline='alphabetic';
 type(c,'出口',367,137,119,black,750);type(c,'Exit',713,136,116,black,650);
 c.lineWidth=24;c.lineCap='square';c.strokeStyle=black;
 c.beginPath();c.moveTo(935,95);c.lineTo(1123,95);c.moveTo(1068,40);c.lineTo(1123,95);c.lineTo(1068,150);c.stroke();c.restore();
}
