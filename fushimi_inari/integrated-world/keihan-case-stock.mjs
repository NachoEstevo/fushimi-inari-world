import * as THREE from 'three';
import {foxWaferOutline} from './keihan-street-food.mjs';

// The Fushimi shop's own menu lists soy doughnuts and pudding. The confectioners'
// association lists fox and fortune senbei for Hōgyokudō. These are display
// packs on stepped shelves; the commerce owner supplies the unwrapped orders.
const crust=new THREE.Color('#945326'),crumb=new THREE.Color('#e2ad65'),honey=new THREE.Color('#cb8842');

function baked(geometry,shading){
 const p=geometry.attributes.position,colors=[],color=new THREE.Color();
 for(let i=0;i<p.count;i++){
  const light=shading(p.getX(i),p.getY(i),p.getZ(i));
  color.copy(crust).lerp(crumb,THREE.MathUtils.clamp(light,0,1));
  colors.push(color.r,color.g,color.b);
 }
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));return geometry;
}

function pressedWafer(){
 const edge=foxWaferOutline().getPoints(2);edge.pop();
 const front=[],color=[],center=[0,.066,-.018];
 const put=(point,shade)=>{front.push(...point);color.push(shade.r,shade.g,shade.b);};
 for(let i=0;i<edge.length;i++){
  const a=edge[i],b=edge[(i+1)%edge.length];
  // A low convex die impression and thin, darker toasted rim. Local -Z
  // points through the glass to the public street.
  put([a.x,a.y,-.005],honey);put(center,crumb);put([b.x,b.y,-.005],honey);
  put([a.x,a.y,-.005],honey);put([b.x,b.y,.003],crust);put([a.x,a.y,.003],crust);
  put([a.x,a.y,-.005],honey);put([b.x,b.y,-.005],honey);put([b.x,b.y,.003],crust);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(front,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));g.computeVertexNormals();
 g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(front.length/3*2),2));
 return g;
}

function waferInk(){
 const v=[];
 for(const side of [-1,1]){
  const points=[[.009,.074],[.025,.083],[.045,.086],[.028,.087]].map(([x,y])=>[x*side,y,-.017]);
  const [a,b,c,d]=points;v.push(...a,...b,...d,...b,...c,...d);
 }
 v.push(-.005,.041,-.017,.005,.041,-.017,0,.035,-.017);
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
 // Both eye ridges wind toward the street. Face normals matter for the
 // solid, single-sided food batch.
 const p=geometry.attributes.position;
 for(let i=0;i<p.count;i+=3){
  const ax=p.getX(i),ay=p.getY(i),bx=p.getX(i+1),by=p.getY(i+1),cx=p.getX(i+2),cy=p.getY(i+2);
  if((bx-ax)*(cy-ay)-(by-ay)*(cx-ax)>0){p.setXY(i+1,cx,cy);p.setXY(i+2,bx,by);}
 }
 geometry.computeVertexNormals();geometry.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(v.length/3*2),2));
 return geometry;
}

function bellWafer(){
 const g=new THREE.LatheGeometry([[.039,0],[.052,.012],[.05,.025],[.039,.049],[.031,.075],[.017,.089],[0,.092]]
  .map(([x,y])=>new THREE.Vector2(x,y)),10).scale(1,1,.60);
 return baked(g,(x,y,z)=>.37+y*4.8+.18*Math.cos(x*95+z*75));
}

function doughnut(variant){
 const g=new THREE.TorusGeometry(.036,.017,6,12).scale(1,1,.78);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),a=Math.atan2(y,x),s=1+.038*Math.sin(a*3+variant)+.018*Math.cos(a*7);
  p.setXY(i,x*s,y*s);
 }
 g.computeVertexNormals();
 return baked(g,(x,y,z)=>.37+1.6*Math.abs(x)+.22*Math.sin(x*65+y*100+variant)+.25*Math.cos(z*91));
}

export function stockFoodCase(kind,u,bw,slot,{fb,shaped,palette}){
 const food=palette.food;
 // Shelves rise toward the back. The independent case lid and public-facing
 // order trays stay where they were.
 for(let row=0;row<2;row++){
  const level=.797+row*.179,v=-.34-row*.20;
  fb(bw-.12,.018,.19,u,level-.009,v,food,kind==='senbei'?'#ab7042':'#ebe5d5');
  fb(bw-.13,.026,.015,u,level-.008,v+.09,food,kind==='senbei'?'#69472f':'#b1b8b4');
  for(let col=0;col<4;col++){
   const x=u+(col-1.5)*bw*.197,phase=col+row*4+slot;
   if(kind==='senbei'){
    if((slot+col+row)%3===1){
     // A joined bell shell carries the tucked strip of the fortune slip.
     shaped(bellWafer(),x,level,v,food);
     fb(.013,.051,.013,x,level+.027,v+.025,food,'#95613a');
     const slip=new THREE.BoxGeometry(.041,.018,.006).rotateZ(.20);
     shaped(slip,x+.039,level+.028,v+.025,food,'#ece2c7');
    }else{
     const angle=-.17;
     shaped(pressedWafer().rotateX(angle),x,level,v,food);
     shaped(waferInk().rotateX(angle),x,level,v,food,'#5c3923');
    }
    // Crimp and paper band of the clear sleeve; the case glass already
    // supplies reflections, so there is no second transparent surface.
    fb(.145,.010,.018,x,level+.145,v-.013,food,'#eaddc7');
    fb(.071,.018,.026,x+.024,level+.013,v+.034,food,'#ae4738');
   }else if((slot+row)%2===0){
    shaped(doughnut(phase).rotateX(-.55),x,level+.048,v,food);
    fb(.139,.011,.119,x,level+.005,v+.004,food,'#e2cca8');
   }else{
    // Slightly tapered, filled takeaway pot with broad foil flange and
    // an independent folded pull-tab. No pretend scoops of soft serve.
    const pot=new THREE.CylinderGeometry(.052,.039,.076,10);
    shaped(pot,x,level+.038,v,food,'#e4d4b2');
    shaped(new THREE.CylinderGeometry(.055,.054,.008,10),x,level+.079,v,food,phase%3?'#f0e5d0':'#d6ccb5');
    fb(.024,.005,.023,x+.036,level+.082,v+.035,food,'#c2af88');
   }
  }
 }
}

// Same lettering atlas as the front signs. The bottom 46 pixels hold the
// eight menu illustrations plus two original, repeating paper patterns.
const menuWidth=192,atlasWidth=2048,atlasHeight=256;
export function menuPrintU(index,u){return (index+.01+.98*u)*menuWidth/atlasWidth;}

export function paintKyozuanMenu(ctx){
 const oval=(x,y,rx,ry,fill)=>{
  ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
 };
 for(const [index,kind] of ['matcha','tofu','pudding','doughnut','tofu','doughnut','matcha','pudding'].entries()){
  ctx.save();ctx.translate(index*menuWidth,210);ctx.scale(menuWidth/111,.92);
  ctx.fillStyle=kind==='matcha'?'#cdd0b6':'#e2d6c0';ctx.fillRect(0,0,111,50);
  oval(60,43,32,3.3,'#afa58d');
  if(kind==='doughnut'){
   for(const [x,y,r] of [[69,19,11],[47,30,16],[72,33,13]]){
    oval(x,y+1,r,r*.62,'#91572e');oval(x,y-1,r,r*.60,'#c78b47');
    oval(x,y-2,r*.34,r*.20,'#805234');oval(x,y-.6,r*.25,r*.11,'#d5c4ac');
   }
  }else if(kind==='pudding'){
   for(const [x,y] of [[70,23],[43,29]]){
    ctx.fillStyle='#ad9d86';ctx.beginPath();ctx.moveTo(x-12,y);ctx.lineTo(x-8,y+14);ctx.lineTo(x+8,y+14);ctx.lineTo(x+12,y);ctx.closePath();ctx.fill();
    oval(x,y,12,4,'#f4e5c7');oval(x+2,y-1,7,2.2,'#d8bf92');
   }
  }else{
   ctx.fillStyle='#ac7743';ctx.beginPath();ctx.moveTo(37,27);ctx.lineTo(48,46);ctx.lineTo(59,27);ctx.closePath();ctx.fill();
   const light=kind==='matcha'?'#99af75':'#fff0d4',shade=kind==='matcha'?'#61764f':'#c9ad87';
   for(const [x,y,r] of [[48,27,13],[48,22,11],[48,17,8],[49,12,5],[51,9,2.8]]){
    oval(x,y+1,r,r*.42,shade);oval(x-.8,y-1,r*.92,r*.40,light);
   }
  }
  ctx.restore();
 }
 const wrapLeft=8*menuWidth;
 for(let panel=0;panel<2;panel++){
  ctx.save();ctx.translate(wrapLeft+panel*256,210);ctx.scale(3.2,1);
  ctx.fillStyle=panel?'#bd4a2e':'#ad3a26';ctx.fillRect(0,0,80,46);
  // Original woodblock-style paper pattern with a small cream cartouche.
  ctx.strokeStyle='#db945b';ctx.lineWidth=.7;ctx.beginPath();
  for(let row=0;row<4;row++)for(let col=-1;col<8;col++){
   const x=col*13+(row%2)*6.5,y=row*14;
   ctx.moveTo(x,y+5);ctx.lineTo(x+6,y);ctx.lineTo(x+12,y+5);
  }
  ctx.stroke();ctx.fillStyle='#f1d8aa';ctx.fillRect(10,6,60,33);
  ctx.strokeStyle='#c39562';ctx.lineWidth=.7;ctx.strokeRect(12,8,56,29);
  ctx.fillStyle='#a53e28';ctx.fillRect(16,17,14,2.4);ctx.fillRect(17,21,12,1.6);
  ctx.fillRect(18,18,1.7,11);ctx.fillRect(26,18,1.7,11);
  ctx.fillStyle='#573b2b';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold 9px serif';ctx.fillText(panel?'鈴煎餅':'稲荷煎餅',48,21,33);
  ctx.font='5px serif';ctx.fillText('伏見稲荷',48,30);ctx.restore();
 }
}

// Left case: red take-home packets with loop handles. Right case: open red
// presentation boxes. See the storefront photograph at inari-kyoto.com/hogyokudo
// and the bought, cord-bound packet at kouji328.blog.fc2.com/blog-entry-4227.html.
export function stockGiftBoxes(slot,u,bw,{fb,shaped,palette}){
 const base=1.23,depth=-.49;
 function print(g,variant){
  const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++){
   const s=(8*menuWidth+variant*256+3+250*uv.getX(i))/atlasWidth;
   uv.setXY(i,s,(2+42*uv.getY(i))/atlasHeight);
  }
  return g;
 }
 for(let col=0;col<3;col++){
  const x=u+(col-1)*bw*.285;
  if(slot===1){
   const w=.226,d=.145,h=.089,levels=col===1?2:1;
   for(let row=0;row<levels;row++){
    const y=base+row*h;
    shaped(print(new THREE.BoxGeometry(w,h,d),(col+row)%2),x,y+h/2,depth,palette.labels);
    fb(.008,h+.002,d+.001,x+w*.24,y+h/2,depth,palette.food,'#edcf9b');
   }
   const y=base+levels*h;
   const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.049,0,0),new THREE.Vector3(-.008,.095,-.017),new THREE.Vector3(.049,0,0));
   shaped(new THREE.TubeGeometry(curve,8,.0025,4,false),x,y,depth,palette.food,'#b79c63');
  }else{
   const w=.27,d=.165,h=.034,back=depth-d*.5;
   fb(w,.009,d,x,base+.0045,depth,palette.food,'#ae402c');
   fb(w-.012,.004,d-.012,x,base+.011,depth,palette.food,'#ead5af');
   for(const sign of [-1,1])fb(.009,h,d,x+sign*(w-.009)/2,base+h/2,depth,palette.food,'#bf4830');
   fb(w,h,.009,x,base+h/2,depth+d*.5,palette.food,'#bd452a');
   const angle=.34,boxHeight=.146;
   const cover=print(new THREE.BoxGeometry(w,boxHeight,.009),col%2).rotateX(angle);
   // The lid tips away from the visitor. Its bottom edge sits on the hinge.
   shaped(cover,x,base+.012+Math.cos(angle)*boxHeight/2,back-Math.sin(angle)*boxHeight/2,palette.labels);
   for(const sign of [-1,1]){
    if(col%2){
     shaped(bellWafer().scale(.84,.84,.84),x+sign*.057,base+.013,depth,palette.food);
     fb(.035,.015,.004,x+sign*.057+.021,base+.030,depth+.021,palette.food,'#ede2ce');
     continue;
    }
    const angle=1.40,g=pressedWafer().scale(.81,.81,.81).rotateX(angle);
    shaped(g,x+sign*.057,base+.020,depth+.048,palette.food);
    shaped(waferInk().scale(.81,.81,.81).rotateX(angle),x+sign*.057,base+.020,depth+.048,palette.food,'#794527');
   }
  }
 }
}
