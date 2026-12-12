import * as THREE from 'three';
import {stationSightlines} from './keihan-station-sightlines.mjs';
import {wallX,wallYaw,posterZ,gateHeader} from './keihan-station-platform.mjs';

const steel='#6a747a',dark='#27333c',iron='#17252e',pale='#c1beb0',red='#ba331e',green='#195447';
const paint=new THREE.Color();

// Keep all fittings in the nearby station owner. Shared batches serve the
// complete platform, gate and ramp. No per-frame animation or extra lights.
export function addStationFittings(parts,map,station){
 const {spec,passengerPrint}=station;
 const enamel=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.64,metalness:.17});
 enamel.name='Keihan canopy and platform fittings';
 const graphics=new THREE.MeshStandardMaterial({map,roughness:.66,emissive:'#f1eee0',emissiveMap:map,emissiveIntensity:.065});
 graphics.name='Keihan platform prints and ceiling';
 const y=spec.platformFloor;
 function color(g,tint){
  paint.set(tint);const a=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<a.length;i+=3)paint.toArray(a,i);
  g.setAttribute('color',new THREE.BufferAttribute(a,3));
 }
 function box(w,h,d,x,Y,z,tint,yaw=0){
  const g=new THREE.BoxGeometry(w,h,d);if(yaw)g.rotateY(yaw);
  color(parts.put(g.translate(x,y+Y,z),enamel),tint);
 }
 function beam(a,b,r,tint,n=8){
  a[1]+=y;b[1]+=y;
  color(parts.beam(a,b,r,enamel,r,n),tint);
 }
 function panel([u,v,W,H],w,h,x,Y,z,yaw=0,flip=false,ceiling=false){
  const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++){
   const px=uv.getX(i),py=uv.getY(i);
   const a=W<0?1-py:flip?1-px:px,b=W<0?1-px:1-py;
   uv.setXY(i,(u+1.5+a*(Math.abs(W)-3))/1536,1-(v+1.5+b*(H-3))/768);
  }
  if(ceiling)g.rotateX(Math.PI/2);else g.rotateY(yaw);
  g.translate(x,y+Y,z);parts.put(g,graphics,false);
 }
 const f={box,beam,panel,parts,passengerPrint};
 stationWall(f);platformRoof(f);stationSightlines(f,spec);fareGateFaces(f,spec);approach(f,spec);
 return {enamel,graphics};
}

function stationWall({box,beam,panel}){
 const wall=(z,h,depth,w,t,d,tint)=>box(d,t,w,wallX(z)-depth,h,z,tint,wallYaw+Math.PI/2);
 const grid=(center,w,height,h)=>{
  wall(center,height,.149,w,h,.043,iron);
  const count=Math.round(w/.105);
  for(let i=1;i<count;i++)wall(center-w/2+w*i/count,height,.174,.049,h,.039,green);
  for(const sign of [-1,1]){
   wall(center,height+sign*h*.5,.19,w+.042,.045,.054,red);
   wall(center+sign*w*.5,height,.19,.042,h,.054,red);
  }
 };
 // The cream posters are separated from the seat wall by lipped frames.
 for(const z of posterZ){
  for(const sign of [-1,1]){
   wall(z,1.739+sign*.708,.159,1.25,.012,.012,steel);
   wall(z+sign*.62,1.739,.161,.013,1.424,.009,steel);
  }
 }
 for(const z of [posterZ[0],posterZ[2]]){
  grid(z,2.013,2.702,.469);
  panel([816,576,192,192],.414,.428,wallX(z)-.199,2.699,z,wallYaw,z===posterZ[0]);
 }
 // A second column frames the central opening without crossing the text.
 const extra=-180.65;
 beam([wallX(extra)-.176,0,extra],[wallX(extra)-.176,3.136,extra],.111,red,12);
 for(const z of [-194,-183.15,extra,-174,-164]){
  const x=wallX(z)-.17;
  beam([x,0,z],[x,.106,z],.136,steel,10);
  beam([x,2.942,z],[x,3.072,z],.143,iron,10);
  box(.46,.057,.35,x-.096,3.058,z,steel);
 }
 for(const [h,t,d,tint]of [[.087,.155,.021,'#817d74'],[1.05,.045,.057,dark],[2.425,.041,.053,iron],[3.019,.049,.069,steel]]){
  wall(-176.725,h,.102,49.12,t,d,tint);
 }
 // The locker bank and its doors have a single continuous curling fox print.
 panel([1152,0,-384,576],3.222,1.827,-300.184,.988,-194.7,-Math.PI/2);
 box(.712,.153,3.26,-299.82,.076,-194.7,dark);
 box(.751,.052,3.28,-299.82,1.931,-194.7,iron);
 for(const side of [-1,1]){
  const z=-194.7+side*1.635;
  box(.724,1.876,.034,-299.818,.99,z,'#343849');
  for(const h of [.532,1.371])panel([1008,576,172,192],.642,.714,-299.82,h,z+side*.02,side<0?Math.PI:0);
 }
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  const z=-195.754+i*.643,h=.342+j*.609;
  box(.021,.088,.028,-300.195,h,z,steel);
  box(.015,.072,.014,-300.208,h-.046,z,red);
 }

}

function platformRoof({box,beam,panel}){
 // Continuous closure from the straight roof to the oblique masonry wall.
 box(.80,.088,25.4,wallX(-188.6)-.317,3.222,-188.6,dark,wallYaw+Math.PI/2);
 for(let i=0;i<16;i++){
  const z=-200.121+i*3.125;
  panel([1180,576,270,192],6.7,3.125,-302.4,3.171,z,0,false,true);
 }
 for(const x of [-305.48,-304.23,-303.14,-301.66,-300.52]){
  box(.084,.087,49.98,x,3.123,-176.69,dark);
  box(.123,.014,49.98,x,3.082,-176.69,steel);
 }
 for(const x of [-305.777,-299.015])box(.092,.24,49.98,x,3.205,-176.69,steel);
 for(let z=-200;z<=-154;z+=3.2){
  box(6.58,.018,.186,-302.401,3.047,z,'#465259');
  for(const side of [-1,1]){
   box(.357,.077,.052,-302.4,3.004,z+side*.65,iron);
   box(.045,.019,.065,-302.4+side*.122,2.974,z,steel);
  }
 }
 for(const z of [-199,-190,-183.15,-174,-164,-155]){
  const x=wallX(z)-.19;
  beam([x,2.874,z],[x-.66,3.06,z],.033,dark,6);
  box(.18,.15,.24,x-.64,3.088,z,steel);
 }
 // Show the destination on both sides of the suspended sign.
 panel([0,0,1152,192],3.45,3.45/6,-302.5,2.70,-175.959);

}

function fareGateFaces({box,panel},spec){
 const z=spec.gate.center[2]-.05;
 // Fronts stay within their housings. Lane width, readers, contact timing and
 // moving leaves are still controlled by the fare-gate owner.
 for(const x of [-305,-303.4,-301.8]){
  for(const side of [-1,1]){
   const face=z+side*.729;
   const direction=x===-305?1:x===-301.8?-1:-side;
   const yaw=side<0?Math.PI:0;
   box(.301,.281,.012,x,.54,face,iron);
   panel([1452,576,84,96],.124,.149,x+direction*.069,.553,face+side*.009,yaw,direction!==side);
   panel([1452,672,84,96],.09,.109,x-direction*.077,.568,face+side*.009,yaw);
   box(.093,.031,.016,x-direction*.075,.465,face+side*.002,'#f4c44b');
   box(.338,.041,.009,x,.36,face,dark);
   box(.3,.064,.018,x,.075,face,iron);
   for(const offset of [-.11,.11])box(.048,.064,.018,x+offset,.075,face+side*.006,steel);
   box(.285,.043,.019,x,.716,face,'#f5d54b');
  }
 }
 // The narrow shoulder is a plinth beneath the outer gate only.
 box(1.81,.712,2.36,-304.72,-.366,-151.012,'#908e87');
}

function approach({box,beam,panel,parts,passengerPrint},spec){
 const {rampHead:a,rampFoot:b}=spec.gate;
 const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),rise=b[1]-a[1];
 const nx=dz/length,nz=-dx/length,yaw=Math.atan2(dx,dz);
 const point=(u,t,h)=>[a[0]+u*nx+t*dx,t*rise+h,a[2]+u*nz+t*dz];
 const deck=spec.publicExit.position[1]-spec.platformFloor;
 const top=deck+3.27;
 // Follow the sloped floor with the stone retaining courses and rails.
 for(const s of [-1,1]){
  const u=1.41*s;
  for(let i=0;i<18;i++){
   const t=(i+.5)/18,[x,y,z]=point(u,t,0);
   box(.24,.52,length/18-.004,x,y+.205,z,pale,yaw);
   box(.256,.052,length/18-.002,x,y+.466,z,'#8b8880',yaw);
   box(.041,.521,.043,x,y+.702,z,dark,yaw);
  }
  beam(point(u,0,.944),point(u,1,.944),.037,dark);
  beam(point(u,0,.545),point(u,1,.545),.02,steel);
 }
 // The lower ramp canopy starts beyond the transom. Two slim hangers
 // hold it under the higher platform roof, clear of beams and head height.
 const g=gateHeader;
 box(g.width+.068,g.height+.047,.069,g.x,g.y,g.z+.045,red);
 for(const side of [-1,1]){
  const x=g.x+side*1.414;
  box(.053,.688,.051,x,2.821,g.z+.034,iron);
  box(.82,.437,.036,x,g.y,g.z+.076,iron);
  for(let i=-4;i<=4;i++)box(.044,.43,.021,x+i*.087,g.y,g.z+.109,green);
 }
 panel([0,576,816,192],2.039,.421,g.x,g.y,g.z+.088);
 // Dark ventilated band and lacquer cross beams around the entrance.
 for(let i=0;i<7;i++)box(.044,.029,19.74,-300.321,top-.084-i*.091,-142.216,iron);
 for(let i=0;i<14;i++){
  const z=-150.7+1.35*i;
  const t=Math.max(0,Math.min(1,((-300.48-a[0])*dx+(z-a[2])*dz)/length**2));
  const depth=Math.min(1.301,-132.32-z);
  box(5.366,.035,depth,-302.56,top-.056,z+depth/2,'#275657');
  box(5.375,.08,.083,-302.55,top-.094,z,red);
  beam([-300.48,deck-.15,z],[-300.48,t*rise+.045,z],.101,red);
  beam([-300.48,t*rise,z],[-300.48,t*rise+.07,z],.114,steel);
 }
 for(const x of [-304.9,-303.23,-301.9,-300.48])box(.087,.082,19.9,x,top-.092,-142.22,red);
 for(let i=0;i<6;i++){
  const z=-149.995+i*2.7;
  for(const x of [-304.062,-301.071]){
   beam([x,top-.122,z],[x,top-.075,z],.092,dark);
   beam([x,top-.132,z],[x,top-.12,z],.064,'#fff1c2');
  }
 }
 // The base is visible between the column feet and the retaining wall.
 // Keep it below the ramp and on the far side of the handrail.
 for(let i=0;i<18;i++){
  const t=(i+.5)/18,[x,,z]=point(1.42,t,0);
  const width=-300.22-x;
  box(width,.32,.963,x+width/2,deck-.185,z,'#a6a398');
 }
 box(.133,.889,19.48,-299.83,deck+3.104,-142.347,'#36424c');
 for(let i=0;i<14;i++)box(.012,.882,.014,-299.761,deck+3.103,-132.92-i*1.35,iron);
 // The shop shutter and station fascia share a charcoal surround.
 box(9.708,.889,.423,-304.612,deck+3.104,-132.392,'#36424c');
 box(4.077,.691,9.835,-307.563,deck+2.923,-137.255,dark);
 box(.378,.174,9.861,-305.389,deck+3.344,-137.245,dark);
 box(.735,3.428,.522,-309.127,deck+1.629,-132.444,dark);
 box(3.957,.511,.561,-307.442,deck-.228,-132.398,dark);
 box(2.893,.538,.124,-307.29,deck+2.315,-132.332,steel);
 box(.185,2.87,.496,-305.534,deck+1.38,-132.677,dark);
 box(3.724,.54,.13,-307.568,deck+.234,-132.347,'#928b7d');
 box(3.52,.078,.084,-307.568,deck+.509,-132.284,steel);
 for(const side of [-1,1])box(.039,1.57,.07,-307.568+side*.565,deck+1.281,-132.236,steel);
 // Break up the blind side facing the ramp with recessed maintenance slats.
 for(const z of [-140.72,-138.55,-136.38,-134.21]){
  box(.045,1.97,2.099,-305.667,deck+1.49,z,iron);
  for(let i=0;i<10;i++)box(.053,.116,2.043,-305.634,deck+.885+i*.148,z,'#455661');
  box(.12,.464,2.08,-305.633,deck+.309,z,'#a19c90');
 }
 for(let i=0;i<9;i++)box(.011,.882,.013,-309.201+i*1.132,deck+3.103,-132.171,iron);
 for(let i=0;i<13;i++)box(.02,.48,.043,-305.679,deck+.37,-132.788-i*.748,steel);
 // Inset an information case behind the rail and reuse the station prints.
 if(passengerPrint){
  const [x,,z]=point(-1.503,.188,0);
  box(.12,2.425,3.916,x,.961,z,dark,yaw);
  for(const side of [-1,1]){
   const [px,,pz]=point(-1.503,.188+side*1.90/length,0);
   box(.076,2.65,.088,px,1.078,pz,dark,yaw);
  }
  for(let i=0;i<3;i++){
   const [bx,,bz]=point(-1.426,.188+(.99-i)*1.185/length,0);
   box(.055,1.283,1.17,bx,1.448,bz,red,yaw);
   const g=new THREE.PlaneGeometry(1.066,1.186),uv=g.attributes.uv;
   for(let j=0;j<uv.count;j++)uv.setX(j,(uv.getX(j)+i)/3);
   g.rotateY(yaw+Math.PI/2).translate(bx+.032,spec.platformFloor+1.448,bz+.003);
   parts.put(g,passengerPrint,false);
  }
 }
}
