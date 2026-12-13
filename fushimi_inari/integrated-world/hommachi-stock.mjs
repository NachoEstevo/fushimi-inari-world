import {pottedPlant} from './mountain-stall-fittings.mjs';

// A curling model outside the tea shop, set on the gold display cone.
export function matchaModel(d,x,y,z){
 const point=(i,k)=>{
  const t=i/32,a=t*Math.PI*6.46+.74,b=k*Math.PI/3;
  const tip=Math.max(0,(t-.819)/.181);
  const radius=(.162-.125*t)*(1-tip)+Math.cos(b)*(.089-.033*t)*(1-tip*.954);
  const height=t*.34+t*t*.063+tip*tip*.046+Math.sin(b)*(.089-.03*t)*(1-tip*.93);
  return [x+Math.cos(a)*radius-.059*tip*tip,y+height,z+Math.sin(a)*radius];
 };
 for(let j=0;j<6;j++)for(let i=0;i<32;i++){
  d.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),j<3?'#a7c952':'#85a53e','paper',.91,1.09);
 }
}

export function gardenPot(d,x,y,z,s,clay){
 pottedPlant(d,x,y,z,s,clay);
 for(let i=0;i<7;i++){
  const a=i*2.41+x*2.546,h=1.64+.568*Math.sin(9.5*x+i*1.746);
  const leaf=(r,t,j)=>[x+s*(Math.cos(a)*r-Math.sin(a)*t),y+s*j,z+s*(Math.sin(a)*r+Math.cos(a)*t)];
  const color=i%3?'#779240':'#354e2e';
  d.quad(leaf(.21,0,1.37),leaf(.921,-.305,h+.697),leaf(1.413,.107,h+.219),leaf(.979,.281,h+.624),color,'linen',.42,.988);
 }
}

// Turned vessels, hand scales and merchandise in metres. Keep hollow
// openings dark and omit the unseen underside of each item on the counter.
export function turnedDish(d,x,y,z,profile,tint,n=8,id='paper'){
 const p=(i,[r,h])=>[x+Math.sin(2*i*Math.PI/n)*r,y+h,z+Math.cos(2*i*Math.PI/n)*r];
 for(let j=1;j<profile.length;j++){
  const a=profile[j-1],b=profile[j];
  for(let i=0;i<n;i++)d.quad(p(i,a),p(i+1,a),p(i+1,b),p(i,b),tint,id,j===1?.63:.86,1);
 }
 const rim=profile.at(-1);
 for(let i=1;i<n-1;i++)d.triangle(p(0,rim),p(i,rim),p(i+1,rim),rim[0]>.084?'#392821':tint);
}

// A low bevel catches daylight behind the brass rails of the two cases.
// Trays of three vary slightly in diameter, slope and glaze.
function sweets(d,x,y,z,r,tint,yam){
 const p=(i,size,h)=>{
  const a=i*Math.PI/3,u=Math.sin(a)*size,v=Math.cos(a)*size;
  return [x+u*r+(yam?v*.048:0),y+h*r,z+v*r*(yam?1.59:1)];
 };
 for(let i=0;i<6;i++)d.quad(p(i,1,0),p(i+1,1,0),p(i+1,.688,.68),p(i,.688,.68),tint,'paper',.58,.979);
 for(const i of [0,3])d.quad(p(i,.688,.68),p(i+1,.688,.68),p(i+2,.688,.68),p(i+3,.688,.68),tint);
}

const rice=['#ffeccc','#dfada6','#d6dca4','#dea965','#b78052','#502a25'];
const spices=['#c6431e','#e4943b','#a73b1b','#d89122','#d8ad56'];
export function hommachiStock(d,x,y,z,w,kind,n,tier){
 const step=w/n;
 for(let j=0;j<n;j++){
  const u=x+(j-(n-1)*.5)*step;
  if(kind==='spice'||kind==='tea'){
   const tea=kind==='tea',tint=tea?'#849152':spices[j%spices.length];
   const h=tea?.177:.108+.013*(j%2);
   turnedDish(d,u,y,z,[[.054,0],[.055,h],[.043,h+.013]],tint,6);
   d.block(u,y+h+.021,z,.084,.02,.082,tea?'#edc77a':'#352a22');
   d.panel(u,y+h/2,z+.056,.061,h*.623,tea?'teaLabel':'spiceLabel');
   continue;
  }
  const yam=kind==='yam',m=yam?4:Math.min(4,Math.floor(step/.138));
  d.block(u,y+.013,z,step-.036,.026,.316,yam?'#b68951':'#502421','board');
  for(let k=0;k<m;k++){
   const r=(yam?.064:.058)+.005*Math.sin(u*54+k);
   const a=u+(.82*step/m)*(k-(m-1)*.5);
   const color=yam?(k%2?'#6e3020':'#92452b'):rice[(j+3*tier)%rice.length];
   sweets(d,a,y+.026,z+.012*Math.cos(4*k+x),r,color,yam);
   if(yam&&k===2)d.panel(a+.013,y+.044,z+.071,.057,.031,'paper','#f1bc58');
  }
  d.panel(u,y+.05,z+.166,.124,.081,'paper','#f4e3c8',.012);
  d.panel(u,y+.057,z+.178,.087,.011,'paper','#855242');
  d.panel(u,y+.041,z+.181,.061,.007,'paper','#785043');
 }
}
