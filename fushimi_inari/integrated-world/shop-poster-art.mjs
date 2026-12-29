// Original menu and poster artwork for the food shops around Inari. Drawn
// here from general categories sold on the street; no photographed pixels,
// copied logos or invented prices.
import {line,column,gothic,mincho} from './keihan-sign-type.mjs';

const cream='#fff6e4',ink='#2a1d1a',wine='#8d1f2c',gold='#d9a94e',leaf='#5f8a3c',red='#c5342b';
const latin='"Avenir Next","Helvetica Neue",Arial,sans-serif',serif='Georgia,"Times New Roman",serif';

const fill=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
const disc=(c,x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();};
const oval=(c,x,y,a,b,color,turn=0)=>{c.beginPath();c.ellipse(x,y,a,b,turn,0,Math.PI*2);c.fillStyle=color;c.fill();};
function rounded(c,x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();}
function blend(c,x0,y0,x1,y1,...colors){
 const g=c.createLinearGradient(x0,y0,x1,y1);
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
}
// Paper with a slight falloff; `rays` puts a soft burst behind the product.
function ground(c,w,h,inner,outer,cx=w/2,cy=h/2){
 const g=c.createRadialGradient(cx,cy,0,cx,cy,Math.hypot(w,h)*.62);
 g.addColorStop(0,inner);g.addColorStop(1,outer);c.fillStyle=g;c.fillRect(0,0,w,h);
}
function pill(c,text,x,y,w,h,back,front,font=gothic){
 rounded(c,x-w/2,y-h/2,w,h,h/2,back);line(c,text,x,y,w*.82,h*.54,front,font,3);
}

export function owlMark(c,x,y,r,face=cream,mark=wine){
 disc(c,x,y,r,face);
 c.strokeStyle=mark;c.lineWidth=r*.045;c.beginPath();c.arc(x,y,r*.91,0,Math.PI*2);c.stroke();
 c.save();c.translate(x,y+r*.04);c.scale(r,r);
 c.fillStyle=mark;c.beginPath();c.moveTo(-.55,-.56);c.quadraticCurveTo(-.22,-.36,0,-.36);c.quadraticCurveTo(.22,-.36,.55,-.56);
 c.quadraticCurveTo(.68,.1,.42,.46);c.quadraticCurveTo(0,.80,-.42,.46);c.quadraticCurveTo(-.68,.1,-.55,-.56);c.fill();
 for(const s of [-1,1]){
  disc(c,s*.235,-.07,.215,face);disc(c,s*.225,-.06,.115,mark);disc(c,s*.19,-.10,.036,face);
 }
 c.fillStyle=gold;c.beginPath();c.moveTo(-.075,.09);c.lineTo(.075,.09);c.lineTo(0,.24);c.fill();
 c.strokeStyle=face;c.lineWidth=.035;c.lineCap='round';
 for(let j=0;j<3;j++)for(let i=-(2-j);i<=2-j;i++){c.beginPath();c.arc(i*.15,.30+j*.105,.062,.15*Math.PI,.85*Math.PI);c.stroke();}
 c.restore();
}

const drinks={
 brown:{name:'黒糖タピオカミルク',en:'Brown sugar milk',top:'#f5e2c4',low:'#b87b4b',streak:'#6b3319'},
 matcha:{name:'宇治抹茶ラテ',en:'Uji matcha latte',top:'#6f9440',low:'#eee7c8'},
 hojicha:{name:'ほうじ茶ミルク',en:'Hojicha milk',top:'#a4683c',low:'#d9ae7f'},
 berry:{name:'いちごミルク',en:'Strawberry milk',top:'#fbe5e2',low:'#db4b5b'},
 milk:{name:'タピオカミルクティー',en:'Classic milk tea',top:'#cf9f70',low:'#bd8553'},
 mango:{name:'マンゴーティー',en:'Mango tea',top:'#f3bc42',low:'#e98f25'}
};
// Clear cup with a domed film lid, pearls, ice and a wide straw.
function cup(c,x,y,h,id){
 const d=drinks[id],a=h*.27,b=h*.20,top=y-h*.5,low=y+h*.5;
 oval(c,x+h*.03,low,b*1.4,h*.035,'#3a1d1230');
 c.save();c.translate(x+h*.05,top);c.rotate(.12);rounded(c,-h*.032,-h*.24,h*.064,h*.62,h*.012,id==='matcha'?'#365a2c':'#2f2523');c.restore();
 const outline=()=>{c.beginPath();c.moveTo(x-a,top);c.lineTo(x+a,top);c.lineTo(x+b,low-h*.03);c.quadraticCurveTo(x+b,low,x+b-h*.03,low);c.lineTo(x-b+h*.03,low);c.quadraticCurveTo(x-b,low,x-b,low-h*.03);c.closePath();};
 c.save();outline();c.clip();
 c.fillStyle=blend(c,0,top,0,low,d.top,d.top,d.low,d.low);c.fillRect(x-a,top,a*2,h);
 if(d.streak)for(let i=0;i<5;i++){
  c.fillStyle=d.streak+'b0';const u=x-a+a*2*(i+.5)/5;
  c.beginPath();c.moveTo(u-h*.03,top+h*.06);c.quadraticCurveTo(u+h*.05,top+h*.30,u-h*.01,top+h*(.55+.1*(i%2)));c.quadraticCurveTo(u-h*.05,top+h*.30,u-h*.03,top+h*.06);c.fill();
 }
 for(let i=0;i<5;i++){c.save();c.translate(x-a*.7+i*a*.36,top+h*(.12+.05*(i%2)));c.rotate(i*.7);rounded(c,-h*.045,-h*.045,h*.09,h*.09,h*.015,'#ffffff52');c.restore();}
 for(let j=0;j<4;j++)for(let i=0;i<6;i++){
  const u=x-b*.86+i*b*.35+(j%2)*b*.16,v=low-h*.045-j*h*.062;
  disc(c,u,v,h*.034,'#1d0f0c');disc(c,u-h*.010,v-h*.011,h*.009,'#8d6250');
 }
 c.fillStyle=blend(c,x-a,0,x+a,0,'#ffffff88','#ffffff10','#ffffff00','#00000024');c.fillRect(x-a,top,a*2,h);
 c.restore();
 c.strokeStyle='#ffffffc4';c.lineWidth=h*.012;outline();c.stroke();
 rounded(c,x-a*1.07,top-h*.03,a*2.14,h*.05,h*.02,'#fdfcf6');
 owlMark(c,x,y+h*.02,h*.095);
}

// Round Belgian-style waffle with a real recess and highlight per cell.
function waffle(c,x,y,r,topping){
 oval(c,x,y+r*.13,r*1.04,r*.98,'#3a1d1238');
 for(let i=0;i<16;i++)disc(c,x+Math.cos(i*Math.PI/8)*r*.90,y+Math.sin(i*Math.PI/8)*r*.90,r*.16,'#a35a22');
 const g=c.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r);g.addColorStop(0,'#f7c876');g.addColorStop(.7,'#dc943f');g.addColorStop(1,'#b46a28');
 disc(c,x,y,r*.95,g);
 for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++)if(u*u+v*v<11.5){
  const s=r*.185,a=x+u*r*.255-s/2,b=y+v*r*.255-s/2;
  rounded(c,a,b,s,s,s*.18,'#8c4a1a');rounded(c,a+s*.10,b+s*.24,s*.86,s*.74,s*.16,'#c57c30');fill(c,'#ffe0a066',a,b+s*.92,s,s*.10);
 }
 if(topping==='berry'){
  oval(c,x-r*.05,y-r*.05,r*.50,r*.40,'#fffaf0');oval(c,x+r*.12,y-r*.14,r*.34,r*.28,'#ffffff');
  for(const [u,v,t]of [[-.34,.02,-.5],[.02,-.20,.1],[.34,.05,.6],[.0,.20,.2]])strawberry(c,x+u*r,y+v*r,r*.23,t);
 }else if(topping==='matcha'){
  oval(c,x,y-r*.03,r*.42,r*.36,'#6f9440');oval(c,x-r*.09,y-r*.13,r*.22,r*.16,'#93b45d');
  for(let i=0;i<13;i++)oval(c,x+Math.cos(i*2.4)*r*(.40+.13*(i%2)),y+r*.17+Math.sin(i*2.4)*r*.26,r*.062,r*.045,i%3?'#5d2224':'#7f3231',i);
 }else if(topping==='choco'){
  c.strokeStyle='#4a2013';c.lineWidth=r*.085;c.lineCap=c.lineJoin='round';c.beginPath();
  for(let i=0;i<9;i++){const u=x-r*.68+i*r*.17,v=y+(i%2?r*.55:-r*.55);i?c.lineTo(u,v):c.moveTo(u,v);}c.stroke();
  for(let i=0;i<4;i++){const u=x+(i-1.5)*r*.33,v=y+(i%2?.16:-.12)*r;disc(c,u,v,r*.19,'#f0cd6c');disc(c,u,v,r*.165,'#fff0bd');for(let k=0;k<3;k++)disc(c,u+Math.cos(k*2.1)*r*.05,v+Math.sin(k*2.1)*r*.05,r*.013,'#7e5a2a');}
 }else{
  c.fillStyle='#f7dc83';c.save();c.translate(x,y-r*.04);c.rotate(.2);rounded(c,-r*.17,-r*.13,r*.34,r*.26,r*.04,'#fbe69a');c.restore();
  oval(c,x+r*.06,y+r*.24,r*.34,r*.09,'#c9781f8c',.15);
 }
}
function strawberry(c,x,y,r,turn=0){
 c.save();c.translate(x,y);c.rotate(turn);
 c.beginPath();c.moveTo(0,r*1.15);c.bezierCurveTo(-r*1.45,r*.1,-r*.95,-r*.95,0,-r*.62);c.bezierCurveTo(r*.95,-r*.95,r*1.45,r*.1,0,r*1.15);
 c.fillStyle=blend(c,-r,-r,r,r,'#f1564e','#d6262f','#a81523');c.fill();
 for(let i=0;i<9;i++)oval(c,(i%3-1)*r*.42+((i/3|0)%2)*r*.12,-r*.25+(i/3|0)*r*.40,r*.045,r*.075,'#ffd98f');
 for(let i=-2;i<=2;i++)oval(c,i*r*.20,-r*.72,r*.10,r*.30,i%2?'#6f9f3e':'#4f7f2f',i*.55);
 oval(c,-r*.42,-r*.18,r*.12,r*.28,'#ffffff55',.4);c.restore();
}

function softCream(c,x,y,h,kind){
 const pair=kind==='mix'?['#7c9f4a','#fff6df']:kind==='matcha'?['#7c9f4a','#93b45f']:kind==='hojicha'?['#b27c4f','#c99768']:['#fff6df','#fffdf4'];
 oval(c,x,y+h*.5,h*.13,h*.022,'#3a1d1230');
 c.save();c.beginPath();c.moveTo(x-h*.155,y+h*.04);c.lineTo(x+h*.155,y+h*.04);c.lineTo(x+h*.035,y+h*.5);c.lineTo(x-h*.035,y+h*.5);c.closePath();
 c.fillStyle=blend(c,x-h*.15,0,x+h*.15,0,'#c98436','#f0b863','#b8722b');c.fill();c.clip();
 c.strokeStyle='#9a5a23b0';c.lineWidth=h*.008;for(let i=-9;i<10;i++)for(const s of [-1,1]){c.beginPath();c.moveTo(x+i*h*.045,y);c.lineTo(x+i*h*.045+s*h*.22,y+h*.52);c.stroke();}
 c.restore();rounded(c,x-h*.17,y+h*.005,h*.34,h*.06,h*.02,'#e0a04c');
 const tiers=[[.17,-.02],[.155,-.095],[.125,-.17],[.092,-.24],[.055,-.305]];
 for(const [i,[r,v]]of tiers.entries()){
  oval(c,x,y+v*h,r*h,h*.056,pair[i%2],-.13);
  oval(c,x-r*h*.32,y+v*h-h*.014,r*h*.50,h*.018,'#ffffff50',-.13);
  oval(c,x+r*h*.42,y+v*h+h*.022,r*h*.48,h*.016,'#4a3a1a26',-.13);
 }
 c.beginPath();c.moveTo(x-h*.045,y-h*.31);c.quadraticCurveTo(x-h*.005,y-h*.35,x+h*.028,y-h*.43);c.quadraticCurveTo(x+h*.05,y-h*.35,x+h*.045,y-h*.30);c.closePath();c.fillStyle=pair[1];c.fill();
}

function skewer(c,x,y,l,turn=0){
 c.save();c.translate(x,y);c.rotate(turn);
 rounded(c,-l*.5,-l*.011,l,l*.022,l*.01,'#e4c184');
 for(let i=0;i<4;i++){
  const u=-l*.18+i*l*.165,s=l*.155;
  oval(c,u,s*.52,s*.52,s*.13,'#1a0b0755');
  rounded(c,u-s/2,-s*.5,s,s,s*.17,blend(c,0,-s*.5,0,s*.5,'#8b4629','#5b2617','#3c170f'));
  for(let k=0;k<3;k++)rounded(c,u-s*.40,-s*.32+k*s*.27,s*.80,s*.065,s*.03,'#1f0b07aa');
  rounded(c,u-s*.36,-s*.44,s*.66,s*.10,s*.05,'#f0a86f8c');
  for(let k=0;k<4;k++)oval(c,u-s*.3+k*s*.2,-s*.1+(k%2)*s*.28,s*.035,s*.02,'#fff1cf',k);
 }
 c.restore();
}

function bowl(c,x,y,r){
 oval(c,x,y+r*.72,r*.72,r*.10,'#3a1d1238');
 c.beginPath();c.moveTo(x-r,y);c.bezierCurveTo(x-r*.92,y+r*.62,x-r*.45,y+r*.72,x,y+r*.72);c.bezierCurveTo(x+r*.45,y+r*.72,x+r*.92,y+r*.62,x+r,y);c.closePath();
 c.fillStyle=blend(c,x-r,0,x+r,0,'#151a2a','#33405f','#10131f');c.fill();
 c.strokeStyle='#d8c08a';c.lineWidth=r*.02;c.beginPath();c.moveTo(x-r*.93,y+r*.23);c.bezierCurveTo(x-r*.5,y+r*.40,x+r*.5,y+r*.40,x+r*.93,y+r*.23);c.stroke();
 oval(c,x,y,r,r*.36,'#0d1019');oval(c,x,y,r*.93,r*.32,'#fbf4e2');
 for(let i=0;i<70;i++){const a=i*2.4,q=Math.sqrt(i/70);oval(c,x+Math.cos(a)*q*r*.88,y+Math.sin(a)*q*r*.29,r*.035,r*.016,i%2?'#ffffff':'#e6dcc2',a);}
 for(let i=0;i<8;i++){
  const u=x-r*.56+i*r*.155,v=y-r*(.10+.10*Math.sin(i/7*Math.PI));
  c.save();c.translate(u,v);c.rotate(-.42);oval(c,0,0,r*.135,r*.25,blend(c,-r*.1,0,r*.1,0,'#f7a06e','#ee6f3b'));
  c.strokeStyle='#ffd9bd';c.lineWidth=r*.016;for(let k=-2;k<=2;k++){c.beginPath();c.arc(0,k*r*.085-r*.07,r*.15,.2*Math.PI,.8*Math.PI);c.stroke();}
  c.restore();
 }
 for(let i=0;i<26;i++)disc(c,x+r*.50+Math.cos(i*2.4)*r*.036*Math.sqrt(i),y+r*.05+Math.sin(i*2.4)*r*.026*Math.sqrt(i),r*.033,i%3?'#ef6a1e':'#ffa24d');
 oval(c,x-r*.62,y+r*.08,r*.10,r*.055,'#8fae4e');
 for(let i=0;i<10;i++)oval(c,x-r*.1+Math.cos(i*2.4)*r*.2,y-r*.02+Math.sin(i*2.4)*r*.09,r*.035,r*.015,'#568a3a',i);
}

// Kitsune udon, the fox's own noodle bowl: sweet fried tofu over white udon.
function udonBowl(c,x,y,r){
 oval(c,x,y+r*.74,r*.72,r*.10,'#3a1d1238');
 c.beginPath();c.moveTo(x-r,y);c.bezierCurveTo(x-r*.92,y+r*.62,x-r*.45,y+r*.72,x,y+r*.72);c.bezierCurveTo(x+r*.45,y+r*.72,x+r*.92,y+r*.62,x+r,y);c.closePath();
 c.fillStyle=blend(c,x-r,0,x+r,0,'#7b2418','#c04a30','#5e1a12');c.fill();
 oval(c,x,y,r,r*.38,'#f1e2c4');oval(c,x,y,r*.93,r*.335,'#c98f45');
 c.save();c.beginPath();c.ellipse(x,y,r*.92,r*.33,0,0,Math.PI*2);c.clip();
 for(let i=0;i<17;i++){
  c.beginPath();c.moveTo(x-r+i*r*.10,y+r*.38);c.bezierCurveTo(x-r*.75+i*r*.11,y+r*.05,x-r*.95+i*r*.12,y-r*.06,x-r*.60+i*r*.10,y-r*.36);
  c.strokeStyle='#b98a4f';c.lineWidth=r*.076;c.stroke();c.strokeStyle='#fdf4dd';c.lineWidth=r*.054;c.stroke();
 }
 c.restore();
 for(const [u,v,t]of [[-.30,-.07,-.16],[.14,-.12,.12]]){
  c.save();c.translate(x+u*r,y+v*r);c.rotate(t);c.beginPath();c.moveTo(-r*.36,r*.13);c.lineTo(r*.34,r*.15);c.lineTo(r*.05,-r*.25);c.closePath();
  c.lineJoin='round';c.lineWidth=r*.08;c.strokeStyle='#b26a22';c.stroke();c.fillStyle=blend(c,0,-r*.25,0,r*.15,'#eeb35c','#cf8630');c.fill();c.restore();
 }
 for(const u of [.50,.64]){oval(c,x+u*r,y+r*.03,r*.13,r*.085,'#ef7f96',-.3);oval(c,x+u*r+r*.01,y+r*.045,r*.108,r*.064,'#fffaf2',-.3);}
 for(let i=0;i<15;i++)oval(c,x+r*.18+Math.cos(i*2.4)*r*.17,y+r*.12+Math.sin(i*2.4)*r*.06,r*.034,r*.020,i%3?'#5f9b3c':'#a8cc78',i);
 for(const [u,p]of [[-.34,0],[.05,1.7],[.40,3]]){c.beginPath();c.moveTo(x+u*r,y-r*.40);c.bezierCurveTo(x+(u+.12*Math.cos(p))*r,y-r*.55,x+(u-.10)*r,y-r*.68,x+(u+.03)*r,y-r*.84);c.strokeStyle='#ffffff88';c.lineWidth=r*.035;c.stroke();}
}

function inariSushi(c,x,y,r){
 oval(c,x,y+r*.42,r*.92,r*.16,'#3a1d1230');
 rounded(c,x-r*.8,y-r*.5,r*1.6,r*.95,r*.42,blend(c,0,y-r*.5,0,y+r*.45,'#e9ad5a','#c67d2c','#9a5a1c'));
 oval(c,x,y-r*.30,r*.60,r*.15,'#fffaf0');
 for(let i=0;i<9;i++)oval(c,x+Math.cos(i*2.4)*r*.4*Math.sqrt(i/9),y-r*.30+Math.sin(i*2.4)*r*.09,r*.035,r*.02,'#3b2a1e',i);
}

function sandwich(c,x,y,w,kind){
 const h=w*.62,layers=kind==='egg'?['#f8d768','#fff2b4','#7da14a']:kind==='fruit'?['#fffaf0','#e2454d','#fffaf0']:['#e79a8c','#f6c94e','#7da14a'];
 oval(c,x,y+h*.52,w*.52,h*.07,'#3a1d1230');
 rounded(c,x-w/2,y+h*.18,w,h*.32,h*.10,blend(c,0,y+h*.18,0,y+h*.5,'#f0c98a','#c98b46'));
 layers.forEach((color,i)=>{c.beginPath();c.moveTo(x-w*.48,y+h*(.20-i*.115));for(let k=0;k<=8;k++)c.lineTo(x-w*.48+k*w*.12,y+h*(.20-i*.115)+(k%2?h*.035:0));c.lineTo(x+w*.48,y+h*(.06-i*.115));c.lineTo(x-w*.48,y+h*(.06-i*.115));c.closePath();c.fillStyle=color;c.fill();});
 rounded(c,x-w/2,y-h*.48,w,h*.36,h*.16,blend(c,0,y-h*.48,0,y-h*.12,'#f6d598','#d39a53'));
 for(let i=0;i<5;i++)rounded(c,x-w*.40+i*w*.17,y-h*.46,w*.045,h*.30,w*.02,'#8d4f22a0');
}

function lattice(c,w,h,step,color){
 c.save();c.strokeStyle=color;c.lineWidth=1.5;
 for(let y=0;y<h+step;y+=step)for(let x=0;x<w+step*2;x+=step*2)for(let k=1;k<4;k++){c.beginPath();c.arc(x+(y/step%2?step:0),y+step*.5,step*k/3,Math.PI,2*Math.PI);c.stroke();}
 c.restore();
}

const drinkRow=(c,ids,w,y,h,size)=>ids.forEach((id,i)=>{
 const x=w*(i+.5)/ids.length;cup(c,x,y,h,id);
 if(size){line(c,drinks[id].name,x,y+h*.62,w/ids.length*.90,size,ink,gothic);line(c,drinks[id].en,x,y+h*.62+size*1.25,w/ids.length*.82,size*.62,'#7a4a3a',latin);}
});

const art={
 owl(c,w,h){
  c.fillStyle=blend(c,0,0,0,h,'#a3283a',wine,'#6f1420');c.fillRect(0,0,w,h);
  fill(c,gold,0,h*.05,w,h*.018);fill(c,gold,0,h*.932,w,h*.018);
  if(w<h*1.7){
   owlMark(c,w*.5,h*.37,h*.25);line(c,'OWL TEA',w*.5,h*.745,w*.80,h*.135,cream,serif,10);
   line(c,'台湾茶とタピオカの店',w*.5,h*.87,w*.72,h*.055,'#f0cfa0',gothic,8);return;
  }
  const r=h*.36;owlMark(c,h*.56,h*.5,r);
  const left=h*1.05,span=w-left-h*.25;
  line(c,'OWL TEA',left+span*.36,h*.43,span*.70,h*.42,cream,serif,14);
  line(c,'TAIWAN TEA & TAPIOCA',left+span*.36,h*.765,span*.66,h*.10,'#f0cfa0',latin,12);
  fill(c,'#ffffff55',left+span*.755,h*.22,h*.012,h*.56);
  line(c,'台湾茶',left+span*.885,h*.36,span*.19,h*.24,cream,mincho,8);
  line(c,'タピオカ専門',left+span*.885,h*.66,span*.20,h*.12,'#f0cfa0',gothic,4);
 },
 boba(c,w,h){
  if(w>h*2){
   ground(c,w,h,'#fff3dc','#f0cba0',w*.62,h*.45);
   c.fillStyle=blend(c,0,0,0,h,'#a3283a',wine);c.beginPath();c.moveTo(0,0);c.lineTo(w*.325,0);c.quadraticCurveTo(w*.375,h*.5,w*.30,h);c.lineTo(0,h);c.fill();
   owlMark(c,w*.055,h*.20,h*.115);line(c,'OWL TEA',w*.195,h*.20,w*.17,h*.095,cream,serif,8);
   line(c,'もちもち',w*.155,h*.41,w*.23,h*.145,'#ffdf9e',gothic,4);line(c,'生タピオカ',w*.155,h*.62,w*.265,h*.175,cream,gothic,2);
   pill(c,'TAPIOCA MILK TEA',w*.152,h*.84,w*.25,h*.115,gold,ink,latin);
   c.save();c.translate(w*.335,0);drinkRow(c,['brown','matcha','hojicha','berry'],w*.655,h*.43,h*.56,h*.066);c.restore();
  }else if(w>h){
   ground(c,w,h,'#fff3dc','#efc79c',w*.5,h*.55);
   fill(c,wine,0,0,w,h*.20);line(c,'生タピオカドリンク',w*.5,h*.10,w*.82,h*.095,cream,gothic,4);
   drinkRow(c,['brown','matcha','berry'],w,h*.525,h*.47,h*.058);
   fill(c,wine,0,h*.955,w,h*.045);
  }else{
   ground(c,w,h,'#fff8ea','#f3dcb8',w*.5,h*.4);fill(c,wine,0,0,w,h*.155);
   owlMark(c,w*.17,h*.078,h*.055);line(c,'MENU',w*.6,h*.078,w*.44,h*.06,cream,serif,14);
   cup(c,w*.29,h*.315,h*.21,'brown');cup(c,w*.71,h*.315,h*.21,'matcha');
   Object.values(drinks).forEach((d,i)=>{
    const y=h*(.505+i*.074);disc(c,w*.095,y,h*.013,i===0?red:gold);
    c.textAlign='left';c.textBaseline='middle';c.fillStyle=ink;c.font=`bold ${h*.030}px ${gothic}`;c.fillText(d.name,w*.15,y-h*.011,w*.76);
    c.fillStyle='#8a5847';c.font=`${h*.0195}px ${latin}`;c.fillText(d.en,w*.15,y+h*.018,w*.7);
    fill(c,'#8d1f2c2e',w*.07,y+h*.036,w*.86,1.5);
   });c.textAlign='center';
   pill(c,'HOT / ICE  ・  甘さ選べます',w*.5,h*.958,w*.84,h*.052,wine,cream);
  }
 },
 waffle(c,w,h){
  const wide=w>h*2;
  ground(c,w,h,'#fff4d9','#efbf83',w*(wide?.65:.5),h*.55);
  if(wide){
   c.fillStyle='#5a2a18';c.beginPath();c.moveTo(0,0);c.lineTo(w*.31,0);c.quadraticCurveTo(w*.36,h*.5,w*.29,h);c.lineTo(0,h);c.fill();
   line(c,'焼きたて',w*.15,h*.25,w*.20,h*.135,'#ffd58d',gothic,4);line(c,'ワッフル',w*.15,h*.50,w*.26,h*.20,cream,gothic,2);
   pill(c,'FRESHLY BAKED',w*.15,h*.76,w*.24,h*.125,gold,ink,latin);
   [['','プレーンバター','Butter'],['berry','いちごクリーム','Strawberry'],['matcha','抹茶あずき','Matcha & red bean']].forEach(([top,ja,en],i)=>{
    const x=w*(.435+i*.215);waffle(c,x,h*.42,h*.31,top);line(c,ja,x,h*.835,w*.195,h*.072,ink,gothic);line(c,en,x,h*.928,w*.17,h*.044,'#7a4a3a',latin);});
  }else if(w>h){
   line(c,'焼きたてワッフル',w*.5,h*.115,w*.84,h*.11,'#5a2a18',gothic,3);line(c,'FRESHLY BAKED WAFFLES',w*.5,h*.215,w*.62,h*.045,red,latin,10);
   waffle(c,w*.285,h*.54,h*.255,'berry');waffle(c,w*.715,h*.54,h*.255,'choco');
   line(c,'いちごクリーム',w*.285,h*.895,w*.40,h*.062,ink,gothic);line(c,'チョコバナナ',w*.715,h*.895,w*.36,h*.062,ink,gothic);
  }else{
   fill(c,'#5a2a18',0,0,w,h*.17);line(c,'焼きたてワッフル',w*.5,h*.075,w*.86,h*.062,cream,gothic,2);line(c,'WAFFLE',w*.5,h*.135,w*.34,h*.026,'#ffd58d',latin,16);
   waffle(c,w*.5,h*.385,w*.355,'berry');
   ['プレーンバター','いちごクリーム','抹茶あずき','チョコバナナ'].forEach((t,i)=>{const y=h*(.67+i*.074);disc(c,w*.13,y,h*.012,[gold,red,leaf,'#5a2a18'][i]);c.textAlign='left';c.textBaseline='middle';c.fillStyle=ink;c.font=`bold ${h*.034}px ${gothic}`;c.fillText(t,w*.20,y,w*.72);});c.textAlign='center';
  }
 },
 cone(c,w,h){
  ground(c,w,h,'#f8f6df','#b9cf93',w*.5,h*.45);lattice(c,w,h,h*.09,'#5f8a3c20');
  if(w>h){
   fill(c,'#365a2c',0,0,w,h*.21);line(c,'宇治抹茶ソフト',w*.5,h*.105,w*.78,h*.11,cream,mincho,4);
   [['matcha','抹茶'],['mix','ミックス'],['vanilla','バニラ']].forEach(([k,t],i)=>{const x=w*(i+.5)/3;softCream(c,x,h*.575,h*.60,k);line(c,t,x,h*.945,w*.24,h*.058,'#27401f',gothic);});
  }else{
   fill(c,'#365a2c',0,0,w,h*.18);line(c,'宇治抹茶',w*.5,h*.065,w*.72,h*.062,cream,mincho,6);line(c,'ソフトクリーム',w*.5,h*.135,w*.70,h*.036,'#dbe5b4',gothic,2);
   softCream(c,w*.5,h*.52,h*.62,'matcha');
   pill(c,'SOFT CREAM',w*.5,h*.885,w*.72,h*.058,'#365a2c',cream,latin);line(c,'抹茶・ミックス・ほうじ茶',w*.5,h*.955,w*.84,h*.030,'#27401f',gothic);
  }
 },
 sandwich(c,w,h){
  ground(c,w,h,'#fffaf0','#f1d9ad');fill(c,'#2f5a4c',0,0,w,h*.22);line(c,'ホットサンド',w*.40,h*.11,w*.62,h*.115,cream,gothic,4);line(c,'HOT SAND',w*.85,h*.11,w*.22,h*.06,gold,latin,8);
  [['ham','ハム&チーズ'],['egg','たまごサラダ'],['fruit','いちご&クリーム']].forEach(([k,t],i)=>{const x=w*(i+.5)/3;sandwich(c,x,h*.55,w*.27,k);line(c,t,x,h*.88,w*.29,h*.065,ink,gothic);});
 },
 steak(c,w,h){
  ground(c,w,h,'#6a2418','#1c0d0a',w*.5,h*.6);
  for(let i=0;i<34;i++)disc(c,(i*137)%w,h*(.72+.26*((i*61)%97)/97),h*.004+(i%3)*h*.002,'#ff9a45'+(i%2?'90':'50'));
  if(w>h*.95){
   line(c,'黒毛和牛',w*.5,h*.135,w*.66,h*.125,'#f3cf86',mincho,14);line(c,'炭火焼き 牛串',w*.5,h*.29,w*.76,h*.10,cream,mincho,4);
   for(let i=0;i<3;i++)skewer(c,w*.5,h*(.47+i*.135),w*.82,-.07);
   pill(c,'WAGYU BEEF SKEWER',w*.5,h*.915,w*.82,h*.095,red,cream,latin);
  }else{
   column(c,'炭火牛串',w*.80,h*.33,w*.24,h*.54,cream,mincho);column(c,'黒毛和牛',w*.56,h*.25,w*.13,h*.32,'#f3cf86',mincho);
   for(let i=0;i<3;i++)skewer(c,w*(.17+i*.135),h*.36,h*.56,Math.PI/2+.05);
   line(c,'WAGYU BEEF',w*.5,h*.77,w*.84,h*.062,'#f3cf86',latin,8);line(c,'SKEWER',w*.5,h*.845,w*.5,h*.045,cream,latin,14);pill(c,'その場で焼き上げ',w*.5,h*.935,w*.84,h*.062,red,cream);
  }
 },
 salmonBowl(c,w,h){
  ground(c,w,h,'#fff9ec','#ead0a5',w*.5,h*.6);lattice(c,w,h,h*.075,'#b7793a1e');
  line(c,'炙りサーモン',w*.5,h*.11,w*.84,h*.085,'#c94a22',mincho,3);line(c,'いくら丼',w*.5,h*.215,w*.60,h*.085,ink,mincho,8);
  bowl(c,w*.5,h*.52,w*.43);line(c,'SEARED SALMON & ROE BOWL',w*.5,h*.815,w*.84,h*.034,'#7a4a3a',latin,4);
  pill(c,'味噌汁付き',w*.5,h*.905,w*.56,h*.068,'#c94a22',cream);
 },
 salmonMenu(c,w,h){
  ground(c,w,h,'#fdf6e6','#ecd9b6');fill(c,'#1f2f4b',0,0,w,h*.19);line(c,'お品書き',w*.36,h*.095,w*.48,h*.10,cream,mincho,16);line(c,'MENU',w*.80,h*.095,w*.24,h*.05,gold,serif,10);
  bowl(c,w*.76,h*.40,w*.19);
  [['炙りサーモン丼','Seared salmon bowl'],['サーモンいくら丼','Salmon & roe bowl'],['海鮮ちらし','Assorted sashimi bowl'],['いなり寿司','Inari sushi'],['味噌汁','Miso soup']].forEach(([a,b],i)=>{
   const y=h*(.29+i*.145);c.textAlign='left';c.textBaseline='middle';c.fillStyle=ink;c.font=`bold ${h*.058}px ${mincho}`;c.fillText(a,w*.06,y,w*(i<2?.47:.86));
   c.fillStyle='#8a5847';c.font=`${h*.034}px ${latin}`;c.fillText(b,w*.06,y+h*.052,w*(i<2?.45:.8));fill(c,'#1f2f4b2e',w*.05,y+h*.080,w*(i<2?.48:.90),1.5);});c.textAlign='center';
 },
 udon(c,w,h){
  ground(c,w,h,'#fff8e8','#ecd0a2',w*.30,h*.55);udonBowl(c,w*.235,h*.56,h*.40);
  line(c,'きつねうどん',w*.71,h*.19,w*.50,h*.20,'#8f2a1c',mincho,2);line(c,'KITSUNE UDON',w*.71,h*.35,w*.34,h*.078,'#7a4a3a',latin,3);
  fill(c,'#c9a25a',w*.50,h*.44,w*.42,2);
  line(c,'いなり寿し',w*.71,h*.57,w*.40,h*.155,ink,mincho,2);
  for(const x of [.59,.71,.83])inariSushi(c,w*x,h*.80,h*.125);
 },
 berries(c,w,h){
  ground(c,w,h,'#fffafa','#f5bfc2',w*.5,h*.6);
  if(w<h){
   line(c,'いちご飴',w*.5,h*.10,w*.80,h*.085,red,mincho,4);
   for(const [i,x]of [.3,.7].entries()){rounded(c,w*x-w*.012,h*.24,w*.024,h*.58,3,'#dcb679');for(let k=0;k<3;k++)strawberry(c,w*x,h*(.32+k*.155),w*.135,i?.08:-.08);}
   line(c,'CANDIED STRAWBERRY',w*.5,h*.91,w*.86,h*.034,'#8d2b36',latin);return;
  }
  line(c,'いちご大福 ・ いちご飴',w*.5,h*.15,w*.86,h*.125,'#a3232f',mincho,2);
  for(let i=0;i<2;i++){const x=w*(.20+i*.27),y=h*.56,r=h*.215;oval(c,x,y+r*.72,r*1.1,r*.18,'#3a1d1226');oval(c,x,y,r*1.08,r*.86,i?'#ffe3e4':'#fffaf4');oval(c,x-r*.3,y-r*.35,r*.42,r*.2,'#ffffff');strawberry(c,x,y-r*.52,r*.50,i?.2:-.15);}
  rounded(c,w*.63,h*.55,w*.34,h*.024,3,'#dcb679');for(let k=0;k<4;k++)strawberry(c,w*(.69+k*.07),h*.56,h*.115,-1.45);
  line(c,'STRAWBERRY MOCHI  /  CANDIED STRAWBERRY',w*.5,h*.90,w*.88,h*.055,'#8d2b36',latin,2);
 },
 // Walking map of the approach: Keihan line, JR line, two streets, shrine.
 visitorMap(c,w,h){
  fill(c,'#dfe8cf',0,0,w,h);fill(c,'#fffaf0',0,h*.165,w,h*.70);fill(c,'#b8cf98',w*.72,h*.165,w*.28,h*.70);
  for(let i=0;i<26;i++)disc(c,w*(.75+.24*((i*37)%50)/50),h*(.19+.63*((i*23)%41)/41),h*.022,i%2?'#8fb06b':'#a3c07d');
  fill(c,'#a3283a',0,0,w,h*.15);line(c,'伏見稲荷 参道マップ',w*.5,h*.075,w*.76,h*.075,cream,gothic,4);
  c.lineCap='butt';
  const road=(pts,lw,color)=>{c.strokeStyle=color;c.lineWidth=lw;c.lineJoin='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(w*x,h*y):c.moveTo(w*x,h*y));c.stroke();};
  for(const x of [.12,.47]){road([[x,.17],[x+.02,.86]],h*.030,'#5c6470');c.setLineDash([h*.02,h*.02]);road([[x,.17],[x+.02,.86]],h*.014,'#ffffff');c.setLineDash([]);}
  road([[.13,.42],[.30,.40],[.47,.42],[.74,.38]],h*.045,'#e6c98d');road([[.48,.66],[.62,.65],[.78,.60]],h*.055,'#dcb06a');road([[.30,.40],[.31,.74]],h*.022,'#e9dcc0');
  for(const [x,y,s]of [[.63,.65,.05],[.76,.60,.065],[.80,.36,.05]]){const u=w*x,v=h*y,q=h*s;fill(c,'#d4432c',u-q,v-q*1.2,q*2,q*.26);fill(c,'#d4432c',u-q*.8,v-q*.72,q*1.6,q*.18);for(const k of [-1,1])fill(c,'#d4432c',u+k*q*.62-q*.11,v-q*1.1,q*.22,q*1.8);}
  for(const [t,x,y,ww,color]of [['京阪 伏見稲荷駅',.165,.255,.27,'#234a40'],['JR 稲荷駅',.56,.80,.19,'#1f6fb4'],['稲荷新道',.31,.325,.16,'#7a4a3a'],['表参道',.62,.735,.12,'#7a4a3a'],['裏参道',.62,.31,.12,'#7a4a3a'],['伏見稲荷大社',.86,.49,.24,'#a3283a']]){rounded(c,w*(x-ww/2)-4,h*y-h*.033,w*ww+8,h*.066,6,'#fffffff0');line(c,t,w*x,h*y,w*ww*.94,h*.045,color,gothic);}
  for(const [x,y,color]of [[.20,.47,wine],[.27,.47,leaf],[.36,.47,gold],[.40,.36,red],[.68,.44,leaf]])disc(c,w*x,h*y,h*.018,color);
  [['お茶',wine],['甘味',leaf],['お食事',gold],['みやげ',red]].forEach(([t,color],i)=>{const x=w*(.09+i*.235);disc(c,x,h*.93,h*.022,color);line(c,t,x+w*.085,h*.93,w*.12,h*.050,ink,gothic);});
 }
};

export function paintPoster(c,id,w,h){
 c.textAlign='center';c.textBaseline='middle';
 art[id](c,w,h);
 // Laminated print: a faint sheen and a darker cut edge.
 c.fillStyle=blend(c,0,0,w,h,'#ffffff1c','#ffffff00','#ffffff00','#00000014');c.fillRect(0,0,w,h);
 c.strokeStyle='#2a1d1a40';c.lineWidth=3;c.strokeRect(1.5,1.5,w-3,h-3);
}
export const posterIds=Object.keys(art);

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
