import * as THREE from 'three';
import {applyBottleGlass} from './bottle-glass.mjs';

// Shelves behind the counters used to be one painted print of bottles. Each
// item is now a small turned model, merged with its neighbours into one mesh
// per block of street, so a whole shop front adds no draw calls of its own.
let queue=[],drinks=[],collecting=false;
export function collectShopStock(){queue=[];drinks=[];collecting=true;}
// Clear plastic cups on a counter, with tapioca at the bottom and a domed lid.
export function queueCup(frame,x,y,z,tint){
 if(!collecting)return false;
 drinks.push({frame,x,y,z,tint});return true;
}
export function queueStock(kind,frame,x,y,z,w,h){
 if(!collecting||z>-.28||w<.7||h<.4)return false;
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
 const position=[],normal=[],color=[],uv=[],index=[],pigments=new Map();
 const ink=tint=>{if(!pigments.has(tint))pigments.set(tint,new THREE.Color(tint));return pigments.get(tint);};
 function vertex({c:[cx,cz],n:[nx,nz],floor},x,y,z,a,b,e,tint,shade,v,share){
  position.push(cx+nz*x+nx*z,floor+y,cz-nx*x+nz*z);normal.push(nz*a+nx*e,b,-nx*a+nz*e);
  const t=ink(tint),byte=n=>Math.min(255,Math.round(n*shade*255));color.push(byte(t.r),byte(t.g),byte(t.b),share*255);uv.push(.5,v);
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
  g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(color),4,true));g.setIndex(index);return g;
 }
 return {turned,face,box,geometry};
}

function shelf(out,{kind,frame,x,y,z,w,h},seed){
 const items=stock[kind]??stock.mixed,bottom=y-h/2,top=y+h/2,l=x-w/2,r=x+w/2;
 const rows=Math.max(1,Math.floor(h/.385)),step=h/rows;
 // A lamp strip under each board washes the panel behind the stock.
 for(let row=0;row<rows;row++){
  const b=bottom+row*step,t=b+step;
  out.face(frame,[[l,b,z],[r,b,z],[r,t,z],[l,t,z]],[0,0,1],'#c79866',.42,1.45);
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
 const wall=h=>.051+.027*h/.19;
 out.turned(frame,x,y,z,{glass:tint,fill:.158,rows:[[.046,0],[wall(.004),.004],[wall(.08),.08],[wall(.158),.158],[wall(.19),.19]]},1,14,true);
 out.turned(frame,x,y,z,{solid:'#f6f1e4',rows:[[.0805,.186],[.0815,.190],[.0805,.194]]},1,14,true);
 out.turned(frame,x,y,z,{glass:'#dfe8e4',fill:.01,rows:[[.077,.193],[.071,.214],[.050,.234],[.020,.243],[.0005,.244]]},1,14,true);
 out.turned(frame,x+.006,y,z,{solid:'#2b2326',rows:[[.0072,.236],[.0072,.318]]},1,6,true);
 for(let i=0;i<34;i++){
  const row=i%3,a=i*2.4+seed,h=.013+row*.019+.004*Math.sin(i*7+seed),r=wall(h)-.0048;
  out.turned(frame,x+Math.sin(a)*r,y+h,z+Math.cos(a)*r,{solid:'#1d1210',rows:[[.0005,-.0088],[.0076,-.0044],[.0076,.0044],[.0005,.0088]]},1,5,true);
 }
}

const GLOW={day:.36,gold:.42,night:.50};
export function buildShopStock(root){
 const jobs=[...queue,...drinks.map(d=>({...d,drink:true}))];queue=[];drinks=[];collecting=false;
 const group=new THREE.Group();group.name='Inari shop shelves';
 if(!jobs.length)return {group,count:0,triangles:0,setMode(){}};
 const material=applyBottleGlass(new THREE.MeshStandardMaterial({name:'Shop shelf stock',roughness:.42}),{mixed:true,glow:GLOW.day});
 const blocks=new Map();let triangles=0;
 for(const job of jobs){const [x,z]=job.frame.c,key=Math.floor(x/60)+','+Math.floor(z/60);if(!blocks.has(key))blocks.set(key,[]);blocks.get(key).push(job);}
 for(const [key,items]of blocks){
  const out=writer();items.forEach((job,i)=>(job.drink?cup:shelf)(out,job,i*2+1));
  const mesh=new THREE.Mesh(out.geometry(),material);mesh.name='Shop shelves '+key;mesh.receiveShadow=true;
  triangles+=mesh.geometry.index.count/3;group.add(mesh);
 }
 root.add(group);
 return {group,count:jobs.length,triangles,setMode(mode){material.userData.setBottleGlow(GLOW[mode]??GLOW.day);}};
}
