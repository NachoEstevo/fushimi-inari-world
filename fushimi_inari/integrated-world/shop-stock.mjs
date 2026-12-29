import * as THREE from 'three';
import {applyBottleGlass} from './bottle-glass.mjs';
import {sampleShopLight} from './shop-light.mjs';

// Shelves behind the counters used to be one painted print of bottles. Each
// item is now a small turned model, merged with its neighbours into one mesh
// per block of street, so a whole shop front adds no draw calls of its own.
let queue=[],drinks=[],gifts=[],lamps=[],collecting=false;
export function collectShopStock(){queue=[];drinks=[];gifts=[];lamps=[];collecting=true;}
// A few builders draw around the origin and move the result afterwards.
const placed=({c:[x,z]})=>collecting&&Math.abs(x)+Math.abs(z)>1;
// One lamp under the soffit of each open front, in world metres.
export function queueShopLamp({c:[cx,cz],n:[nx,nz],floor},x,y,z){
 if(placed({c:[cx,cz]}))lamps.push([cx+nz*x+nx*z,floor+y,cz-nx*x+nz*z]);
}
// Wrapped souvenirs on a counter. The caller still prints any lettered label.
export function queueGift(frame,gift){
 if(!placed(frame))return false;
 gifts.push({frame,...gift});return true;
}
// Clear plastic cups on a counter, with tapioca at the bottom and a domed lid.
export function queueCup(frame,x,y,z,tint){
 if(!placed(frame))return false;
 drinks.push({frame,x,y,z,tint});return true;
}
export function queueStock(kind,frame,x,y,z,w,h){
 if(!placed(frame)||z>-.28||w<.7||h<.4)return false;
 // A second picture hung just in front of the first is already covered.
 const [a,b]=frame.c;
 if(queue.some(q=>q.frame.c[0]===a&&q.frame.c[1]===b&&Math.abs(q.z-z)<.2&&Math.abs(q.x-x)<(q.w+w)/2-.1&&Math.abs(q.y-y)<(q.h+h)/2-.1))return true;
 queue.push({kind,frame,x,y,z,w,h});return true;
}

const cream='#efe3c8',steel='#aeb2ae',brass='#b8934a';
// [radius,height] rows. `glass` rows share the bottle shading; `fill` is the
// height of the liquid. Label bands are solid paper just proud of the body.
const sake=(body,label,cap)=>({w:.112,parts:[
 {glass:body,rows:[[.037,0],[.040,.010],[.040,.178],[.034,.204],[.017,.232],[.0145,.284]]},
 {solid:label,rows:[[.0412,.052],[.0412,.150]]},{solid:'#a4382b',rows:[[.0415,.112],[.0415,.128]]},
 {solid:cap,rows:[[.0165,.280],[.0165,.304],[.0005,.305]]}]});
const syrup=(body,label)=>({w:.118,parts:[
 {glass:body,fill:.150,rows:[[.034,0],[.037,.008],[.037,.158],[.028,.182],[.015,.194],[.015,.206]]},
 {solid:label,rows:[[.0382,.045],[.0382,.120]]},
 {solid:'#2b2624',rows:[[.018,.204],[.018,.222],[.006,.224],[.006,.262],[.013,.264],[.013,.274],[.0005,.275]]}]});
const tin=(body,lid,label=cream)=>({w:.146,parts:[
 {solid:body,rows:[[.054,0],[.055,.004],[.055,.150]]},{solid:label,rows:[[.0562,.040],[.0562,.112]]},
 {solid:lid,rows:[[.0575,.146],[.0575,.176],[.053,.180],[.0005,.180]]}]});
const jar=(body,lid,fill=.118)=>({w:.140,parts:[
 {glass:body,fill,rows:[[.050,0],[.054,.008],[.054,.122],[.046,.138],[.044,.146]]},
 {solid:lid,rows:[[.048,.144],[.048,.164],[.0005,.166]]}]});
const cups=(body,band)=>({w:.112,parts:[
 {solid:body,rows:[[.047,0],[.047,.006],[.040,.080]]},
 ...[0,1,2,3,4,5].map(i=>({solid:i%2?band:body,rows:[[.0455,.080+i*.022],[.0475,.083+i*.022],[.042,.102+i*.022]]})),
 {solid:body,rows:[[.042,.212],[.030,.292],[.0005,.293]]}]});
const bag=(body,label)=>({w:.128,box:true,body,label});
const carton=(body,label)=>({w:.150,box:true,wide:true,body,label});

const bowls=(body,rim,n)=>({w:.158,parts:Array.from({length:n},(_,i)=>i*.030).flatMap(y=>[
 {solid:body,rows:[[.028,y],[.030,y+.008],[.058,y+.034],[.0665,y+.052]]},{solid:rim,rows:[[.0665,y+.052],[.068,y+.056],[.064,y+.057]]}])});
const plates=(body,n)=>({w:.178,parts:[...Array.from({length:n},(_,i)=>({solid:i%2?body:'#c9bfae',rows:[[.052,i*.012],[.079,i*.012+.010],[.078,i*.012+.013]]}))]});
const pot=(body,lid)=>({w:.190,parts:[{solid:body,rows:[[.066,0],[.080,.012],[.080,.110]]},{solid:lid,rows:[[.083,.108],[.083,.118],[.040,.136],[.012,.138],[.014,.156],[.0005,.158]]}]});
const stack=(body,label,n)=>({w:.176,box:true,stack:n,body,label});

const stock={
 kitchen:[bowls('#e9e4d6','#2f4d78',4),plates('#ece5d6',7),bowls('#7a2a20','#1d1614',3),pot('#a9aca6','#8d918c'),bowls('#2c3b45','#8a9aa2',4),syrup('#2a130c','#e4c169'),plates('#8fa7a4',5),bowls('#d8c49a','#8a5a30',3)],
 shelf:[stack('#a83c30',cream,2),stack('#e2cfa6','#9d3a2c',3),tin('#2f5247',brass),stack('#cfa24a','#5b2f1c',2),stack('#3b4a66',cream,2),stack('#d9a7a2','#f6ecdb',3),tin('#8a2f33',brass),stack('#7d8c5a',cream,2)],
 tea:[tin('#7d1f2b',brass),syrup('#7a2f12',cream),cups('#f4eee2','#9b3441'),jar('#3a1c12','#8f8a80'),tin('#3f5d34',brass),syrup('#c98a1c',cream),tin('#b98a3c','#6d2a22'),jar('#8fa244','#8f8a80'),syrup('#c8475a',cream)],
 sake:[sake('#2f5a35',cream,'#2a2523'),sake('#5a2c12','#e9d9b0','#b8934a'),sake('#c6d3cc','#f3eee0','#8d2c25'),sake('#1f3a44','#e6e0d0','#c9c4b6'),sake('#3f6b2f','#f1e4bd','#2a2523'),sake('#4a2212',cream,'#8d2c25')],
 cafe:[bag('#5c3b28',cream),cups('#f3ede0','#5a3826'),jar('#3b2014','#9b7a4c'),bag('#2f2a28','#cfa968'),syrup('#a65a1c',cream),tin('#8a8f8a','#5f635f'),cups('#efe6d6','#2f2a28'),jar('#4b2a18','#9b7a4c')],
 jars:[jar('#b4552a',brass),jar('#8a1f2a',brass),jar('#c99a2a',brass),carton('#e4d3ac','#9d3a2c'),jar('#5f7a34',brass),jar('#6c2340',brass)]
};
stock.mixed=[stock.sake[0],stock.tea[0],stock.jars[2],stock.sake[1],stock.jars[3],stock.tea[4],stock.sake[2]];
export const stockKinds=Object.keys(stock);

function writer(){
 const position=[],normal=[],color=[],uv=[],index=[],light=[],pigments=new Map(),lit=[0,0,0,0];
 // Where the current shelf sits in the traced shop: see shelf() and gift().
 let place=()=>[1.6,1,-.5];
 const ink=tint=>{if(!pigments.has(tint))pigments.set(tint,new THREE.Color(tint));return pigments.get(tint);};
 function vertex({c:[cx,cz],n:[nx,nz],floor},x,y,z,a,b,e,tint,shade,v,share){
  position.push(cx+nz*x+nx*z,floor+y,cz-nx*x+nz*z);normal.push(nz*a+nx*e,b,-nx*a+nz*e);
  const t=ink(tint),byte=n=>Math.min(255,Math.round(n*shade*255));color.push(byte(t.r),byte(t.g),byte(t.b),share*255);uv.push(.5,v);
  sampleShopLight(...place(x,y,z),a,b,e,lit);for(const l of lit)light.push(Math.min(255,Math.round(255*Math.sqrt(l))));
 }
 // Only the half that faces the shop is turned: the back stands on the wall.
 function turned(frame,x,y,z,{rows,glass,solid,fill},shade,sides=6,round=false){
  const start=position.length/3,columns=sides+1;
  for(let i=0;i<rows.length;i++){
   const [r,h]=rows[i],[p,q]=rows[Math.max(0,i-1)],[s,t]=rows[Math.min(rows.length-1,i+1)];
   const l=Math.hypot(t-q,p-s)||1,flat=(t-q)/l,up=(p-s)/l;
   for(let j=0;j<columns;j++){
    const a=(j/sides-.5)*Math.PI*(round?2:1.06),sin=Math.sin(a),cos=Math.cos(a);
    vertex(frame,x+sin*r,y+h,z+cos*r,sin*flat,up,cos*flat,glass??solid,shade,fill?h/fill:0,glass?1:0);
   }
  }
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<sides;j++){
   const a=start+i*columns+j,b=a+1,c=a+columns,d=c+1;index.push(a,b,d,d,c,a);
  }
 }
 function face(frame,corners,n,tint,shade,top=shade){
  const s=position.length/3;corners.forEach((p,i)=>vertex(frame,...p,...n,tint,i>1?top:shade,0,0));
  index.push(s,s+1,s+2,s+2,s+3,s);
 }
 function box(frame,x,y,z,w,h,d,tint,shade){
  const l=x-w/2,r=x+w/2,t=y+h,f=z+d/2,k=z-d/2;
  face(frame,[[l,y,f],[r,y,f],[r,t,f],[l,t,f]],[0,0,1],tint,shade);
  face(frame,[[l,t,f],[r,t,f],[r,t,k],[l,t,k]],[0,1,0],tint,shade);
  face(frame,[[l,y,k],[l,y,f],[l,t,f],[l,t,k]],[-1,0,0],tint,shade*.7);
  face(frame,[[r,y,f],[r,y,k],[r,t,k],[r,t,f]],[1,0,0],tint,shade*.7);
 }
 function geometry(){
  const g=new THREE.BufferGeometry(),set=(name,data,n)=>g.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
  set('position',position,3);set('normal',normal,3);set('uv',uv,2);
  g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(color),4,true));
  g.setAttribute('shopLight',new THREE.BufferAttribute(new Uint8Array(light),4,true));g.setIndex(index);return g;
 }
 return {turned,face,box,geometry,at(map){place=map;}};
}

function shelf(out,{kind,frame,x,y,z,w,h},seed){
 const half=frame.recess??w/2+.1;
 const items=stock[kind]??stock.mixed,bottom=y-h/2,top=y+h/2,l=x-w/2,r=x+w/2;
 const rows=Math.max(1,Math.floor(h/.385)),step=h/rows;
 // Keep each board aligned with one of the four traced boards.
 out.at((u,v,q)=>[half-Math.abs(u),.598+((v-bottom)/step+4-rows)*.4,-.93+(q-z)]);
 // Enough strips across and up for the light to fall off behind the stock.
 const columns=Math.max(2,Math.round(w/.42));
 // The lining runs a little past its shelf, up to the lining of the next bay.
 for(let row=0;row<rows;row++)for(let i=0;i<columns;i++)for(let j=0;j<4;j++){
  const b=bottom+(row+j*.25)*step,t=b+.25*step,a=i?l+w*i/columns:l-.04,c=i<columns-1?l+w*(i+1)/columns:r+.04;
  out.face(frame,[[a,b,z],[c,b,z],[c,t,z],[a,t,z]],[0,0,1],'#d8b184',1);
 }
 for(let row=0;row<rows;row++){
  const base=bottom+row*step;
  // The counter hides everything below its top.
  if(rows>2&&base+step<1.02)continue;
  out.box(frame,x,base,z+.085,w,.022,.17,'#8a5d3b',.9);
  let u=l+.075;const end=r-.06;
  for(let i=0;u<end;i++){
   // Two or three of the same item stand together, as on a real shelf.
   const group=Math.floor(i/(kind==='sake'?3:2)),item=items[(group*5+row*3+seed)%items.length];
   const jitter=Math.sin(i*12.9+row*7.3+seed*3.1),shade=.90+.08*Math.sin(i*5.1+row);
   if(u+item.w-.045>end+.035)break;
   const at=u+item.w*.5-.045+jitter*.004,front=z+.088+jitter*.012,foot=base+.022;
   if(item.box){
    const bw=item.w-.018,bh=item.stack?.074:item.wide?.105:.178;
    // Boxes in a pile never line up exactly; each keeps its own paper band.
    for(let k=0;k<(item.stack??1);k++){
     const u0=at+(k?.006*Math.sin(i*9+k*5):0),f0=foot+k*(bh+.001),face=front+.0435;
     out.box(frame,u0,f0,front,bw,bh,.085,item.body,shade*(1-.05*(k%2)));
     out.face(frame,[[u0-bw*.34,f0+bh*.24,face],[u0+bw*.34,f0+bh*.24,face],[u0+bw*.34,f0+bh*.72,face],[u0-bw*.34,f0+bh*.72,face]],[0,0,1],item.label,shade);
    }
   }else for(const part of item.parts)out.turned(frame,at,foot,front,part,shade);
   u+=item.w;
  }
 }
}

// A few pearls sit just proud of the wall, where they press against it.
function cup(out,{frame,x,y,z,tint},seed){
 const wall=h=>.051+.027*h/.19,half=frame.recess??1.6;out.at((u,v,q)=>[half-Math.abs(u),v,q]);
 out.turned(frame,x,y,z,{glass:tint,fill:.158,rows:[[.046,0],[wall(.004),.004],[wall(.08),.08],[wall(.158),.158],[wall(.19),.19]]},1,14,true);
 out.turned(frame,x,y,z,{solid:'#f6f1e4',rows:[[.0805,.186],[.0815,.190],[.0805,.194]]},1,14,true);
 out.turned(frame,x,y,z,{glass:'#dfe8e4',fill:.01,rows:[[.077,.193],[.071,.214],[.050,.234],[.020,.243],[.0005,.244]]},1,14,true);
 out.turned(frame,x+.006,y,z,{solid:'#2b2326',rows:[[.0072,.236],[.0072,.318]]},1,6,true);
 for(let i=0;i<34;i++){
  const row=i%3,a=i*2.4+seed,h=.013+row*.019+.004*Math.sin(i*7+seed),r=wall(h)-.0048;
  out.turned(frame,x+Math.sin(a)*r,y+h,z+Math.cos(a)*r,{solid:'#1d1210',rows:[[.0005,-.0088],[.0076,-.0044],[.0076,.0044],[.0005,.0088]]},1,5,true);
 }
}

// Bevelled carton: the lit edges are what makes paper over board read as such.
function wrapped(out,f,x,y,z,w,h,d,tint,shade=1,e=.006){
 const l=x-w/2,r=x+w/2,t=y+h,a=z+d/2,k=z-d/2,q=Math.SQRT1_2;
 out.face(f,[[l+e,y,a],[r-e,y,a],[r-e,t-e,a],[l+e,t-e,a]],[0,0,1],tint,shade);
 out.face(f,[[l+e,t,a-e],[r-e,t,a-e],[r-e,t,k],[l+e,t,k]],[0,1,0],tint,shade);
 out.face(f,[[l,y,k],[l,y,a-e],[l,t-e,a-e],[l,t-e,k]],[-1,0,0],tint,shade);
 out.face(f,[[r,y,a-e],[r,y,k],[r,t-e,k],[r,t-e,a-e]],[1,0,0],tint,shade);
 out.face(f,[[l+e,t-e,a],[r-e,t-e,a],[r-e,t,a-e],[l+e,t,a-e]],[0,q,q],tint,shade*1.12);
 out.face(f,[[l,y,a-e],[l+e,y,a],[l+e,t-e,a],[l,t-e,a-e]],[-q,0,q],tint,shade*1.06);
 out.face(f,[[r-e,y,a],[r,y,a-e],[r,t-e,a-e],[r-e,t-e,a]],[q,0,q],tint,shade*1.06);
 out.face(f,[[l,t-e,k],[l,t-e,a-e],[l+e,t,a-e],[l+e,t,k]],[-q,q,0],tint,shade*1.06);
 out.face(f,[[r,t-e,a-e],[r,t-e,k],[r-e,t,k],[r-e,t,a-e]],[q,q,0],tint,shade*1.06);
 const o=.577;
 out.face(f,[[l,t-e,a-e],[l+e,t-e,a],[l+e,t,a-e],[l+e,t,a-e]],[-o,o,o],tint,shade*1.1);
 out.face(f,[[r-e,t-e,a],[r,t-e,a-e],[r-e,t,a-e],[r-e,t,a-e]],[o,o,o],tint,shade*1.1);
}
// Strip of paper or cord that runs up the front and over the top.
function sash(out,f,x,y,z,w,h,d,tint,o=.0012){
 const a=z+d/2+o,t=y+h+o;
 out.face(f,[[x-w/2,y,a],[x+w/2,y,a],[x+w/2,t,a],[x-w/2,t,a]],[0,0,1],tint,1);
 out.face(f,[[x-w/2,t,a],[x+w/2,t,a],[x+w/2,t,z-d/2],[x-w/2,t,z-d/2]],[0,1,0],tint,1);
}
function bow(out,f,x,y,z,r,tint){
 for(const s of [-1,1]){
  out.face(f,[[x,y,z],[x+s*r*.75,y-r*.34,z+.002],[x+s*r,y+r*.10,z+.004],[x+s*r*.62,y+r*.40,z+.002]],[0,.25,.97],tint,s>0?1:.86);
  out.face(f,[[x-s*r*.08,y,z],[x+s*r*.12,y,z],[x+s*r*.62,y-r*.95,z+.001],[x+s*r*.40,y-r*.98,z+.001]],[0,.1,.99],tint,.78);
 }
 out.box(f,x,y-r*.13,z+.002,r*.28,r*.27,.006,tint,1.1);
}
function blossom(out,f,x,y,z,r,tint,heart,up=false){
 for(let i=0;i<5;i++){
  const p=(k,m)=>{const a=(i+k)*Math.PI*.4+.3,u=Math.sin(a)*r*m,v=Math.cos(a)*r*m;return up?[x+u,y,z-v]:[x+u,y+v,z];};
  out.face(f,[p(0,.16),p(-.36,.78),p(0,1),p(.36,.78)],up?[0,1,0]:[0,0,1],tint,1);
 }
 const c=r*.2;out.face(f,up?[[x-c,y+.0004,z+c],[x+c,y+.0004,z+c],[x+c,y+.0004,z-c],[x-c,y+.0004,z-c]]:[[x-c,y-c,z+.0004],[x+c,y-c,z+.0004],[x+c,y+c,z+.0004],[x-c,y+c,z+.0004]],up?[0,1,0]:[0,0,1],heart,1);
}
// Four ways a Kyoto counter wraps sweets: lidded box with noshi, patterned
// paper with a cord, a tied cloth, and a plain carton that takes a label.
function gift(out,{frame:f,x,y,z,w,h,d,tint,style},seed){
 const half=f.recess??1.6;out.at((u,v,q)=>[half-Math.abs(u),Math.max(v,.9),q]);
 const front=z+d/2,shade=.94+.06*Math.sin(seed*2.3);
 if(style==='box'){
  wrapped(out,f,x,y,z,w-.008,h*.70,d-.008,tint,shade*.86);wrapped(out,f,x,y+h*.58,z,w,h*.42,d,tint,shade);
  sash(out,f,x,y,z,w*.34,h,d,'#f7f1e2');
  for(const s of [-1,1])sash(out,f,x+s*w*.018,y,z,w*.018,h,d,s>0?'#c23428':'#d8ab4a',.0022);
  bow(out,f,x,y+h*.62,front+.004,w*.17,'#c23428');
 }else if(style==='paper'){
  wrapped(out,f,x,y,z,w,h,d,tint,shade);
  const dark=seed%2,petal=dark?'#fff3df':'#b8323a',heart='#e9b94c';
  for(let i=0;i<5;i++){
   const u=x+(i-2)*w*.205,v=y+h*(i%2?.70:.27),r=Math.min(w*.105,h*.2);
   blossom(out,f,u,v,front+.0014,r*(i%2?1:.82),i%3===1?'#e79a9c':petal,heart);
   blossom(out,f,u,y+h+.0014,z+(i%2?.24:-.2)*d,r*.8,i%3===1?'#e79a9c':petal,heart,true);
  }
  sash(out,f,x-w*.30,y,z,w*.05,h,d,'#d8ab4a',.0024);bow(out,f,x-w*.30,y+h*.70,front+.004,w*.15,'#d8ab4a');
 }else if(style==='cloth'){
  wrapped(out,f,x,y,z,w*.96,h*.80,d*.96,tint,shade*.92,.016);
  const t=y+h*.80,a=front-d*.02;
  // Folds gather from the lower corners to the knot.
  for(const s of [-1,1]){
   out.face(f,[[x+s*w*.46,y+.004,a+.001],[x+s*w*.30,y+.004,a+.003],[x,t+.002,a-.004],[x+s*w*.42,t-.012,a-.006]],[s*.2,.2,.95],tint,shade*(s>0?1.12:.78));
   out.face(f,[[x,t+.006,z+d*.06],[x+s*w*.24,t+h*.07,z+d*.17],[x+s*w*.40,t+h*.24,z+d*.04],[x+s*w*.12,t+h*.16,z-d*.05]],[0,.75,.65],tint,shade*(s>0?1.2:.95));
  }
  out.turned(f,x,t,z+d*.04,{solid:tint,rows:[[.018,-.004],[.024,.010],[.016,.024],[.0005,.027]]},shade*1.05,6,true);
 }else wrapped(out,f,x,y,z,w,h,d,tint,shade);
}

const GLOW={day:[.95,.62],gold:[1.25,.40],night:[1.55,.03]};
export function buildShopStock(root){
 const jobs=[...queue.map(job=>({...job,draw:shelf})),...drinks.map(job=>({...job,draw:cup})),...gifts.map(job=>({...job,draw:gift}))],emitters=lamps;
 queue=[];drinks=[];gifts=[];lamps=[];collecting=false;
 const group=new THREE.Group();group.name='Inari shop shelves';
 if(!jobs.length)return {group,count:0,triangles:0,lamps:emitters,setMode(){}};
 const material=applyBottleGlass(new THREE.MeshStandardMaterial({name:'Shop shelf stock',roughness:.42}),{mixed:true,glow:1});
 const blocks=new Map();let triangles=0;
 for(const job of jobs){const [x,z]=job.frame.c,key=Math.floor(x/60)+','+Math.floor(z/60);if(!blocks.has(key))blocks.set(key,[]);blocks.get(key).push(job);}
 for(const [key,items]of blocks){
  const out=writer();items.forEach((job,i)=>job.draw(out,job,i*2+1));
  const mesh=new THREE.Mesh(out.geometry(),material);mesh.name='Shop shelves '+key;mesh.receiveShadow=true;
  triangles+=mesh.geometry.index.count/3;group.add(mesh);
 }
 material.userData.setShopLight(...GLOW.day);root.add(group);
 return {group,count:jobs.length,triangles,lamps:emitters,setMode(mode){material.userData.setShopLight(...(GLOW[mode]??GLOW.day));}};
}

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
