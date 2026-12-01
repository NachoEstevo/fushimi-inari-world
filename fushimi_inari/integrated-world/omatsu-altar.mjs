import * as THREE from 'three';
import {curvedLintel,simpleOfferingTorii,staticParts} from './mountain-landmarks-geometry.mjs';

export const omatsuAltarId='way/626342326';
const name='Ōmatsu Ōkami · gourd stone';
const sources=['https://livingkyo.com/2145/','https://avantdoublier.blogspot.com/2016/04/blog-post_19.html'];

// Front and side photographs place the gourd above the offerings between
// two bibbed foxes, beyond a stone myōjin gate. The footprint and approach
// belong to OSM. The sculpture dimensions and pieces behind it are inferred.
function registration(features,surfaces){
 const site=features.buildings.find(b=>b.id===omatsuAltarId);
 const lane=features.paths.find(p=>p.id==='way/649037626');
 if(!site||!lane||site.tags.name!=='大松大神')return null;
 const ring=site.points.slice(0,-1);
 if(ring.length!==4)return null;
 const center=ring.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[2]/4],[0,0]);
 let road,min=Infinity;
 for(let i=1;i<lane.points.length;i++){
  const a=lane.points[i-1],b=lane.points[i],dx=b[0]-a[0],dz=b[2]-a[2];
  const t=THREE.MathUtils.clamp(((center[0]-a[0])*dx+(center[1]-a[2])*dz)/(dx*dx+dz*dz||1),0,1);
  const x=a[0]+t*dx,z=a[2]+t*dz,d=Math.hypot(x-center[0],z-center[1]);
  if(d<min){min=d;road=[x,z];}
 }
 if(!road||min<3||min>8)return null;
 const edges=ring.map((a,i)=>{
  const b=ring[(i+1)%4],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
  return {dx,dz,len};
 }).sort((a,b)=>a.len-b.len);
 if(edges[0].len<2.64||edges[2].len<3.14)return null;
 const e=edges[0];
 let fx=-e.dz/e.len,fz=e.dx/e.len;
 if(fx*(road[0]-center[0])+fz*(road[1]-center[1])<0){fx=-fx;fz=-fz;}
 const yaw=Math.atan2(fx,fz),world=(u,v)=>[center[0]+fz*u+fx*v,center[1]-fx*u+fz*v];
 const ground=surfaces.terrainHeight??surfaces.height;
 const grade=(u,v)=>ground(...world(u,v));
 // The gate stands at the downhill edge. Terrace courses rise up the hill.
 const floor=Math.max(grade(-1.16,1.22),grade(1.16,1.22));
 if(!Number.isFinite(floor)||!ring.every(q=>Number.isFinite(ground(q[0],q[2]))))return null;
 return {center,yaw,world,grade,floor,road};
}

function gourd(parts,stone,ink){
 // One continuous profile: broad foot, pinched shoulder, smaller round
 // upper bulb and short stopper. The waist binding is carved into the stone.
 const profile=[
  [0,1.07],[.19,1.07],[.30,1.12],[.36,1.24],[.365,1.35],
  [.33,1.46],[.26,1.55],[.17,1.60],[.168,1.64],[.20,1.66],
  [.167,1.69],[.209,1.73],[.25,1.81],[.264,1.92],[.242,2.02],
  [.182,2.10],[.092,2.15],[.062,2.155],[.065,2.23],[.048,2.26],[0,2.27]
 ];
 const geometry=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),24);
 const p=geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),s=1+.018*Math.sin(y*8+p.getX(i)*12);
  p.setXYZ(i,p.getX(i)*s+.024*(y-1.58),y,p.getZ(i)*s*.91-.73);
 }
 if(ink){
  // Copy the actual front facets so the four carved characters follow both
  // bulbs and the narrow belt; a flat decal would detach at oblique angles.
  const vertices=[],uv=[],raw=geometry.attributes.uv,index=geometry.index;
  for(let t=0;t<index.count;t+=3){
   const ids=[index.getX(t),index.getX(t+1),index.getX(t+2)];
   const turns=ids.map(i=>raw.getX(i)>.5?raw.getX(i)-1:raw.getX(i));
   if(turns.some(v=>Math.abs(v)>2/24+.00001))continue;
   for(let j=0;j<3;j++){
    const i=ids[j],a=turns[j]*2*Math.PI;
    vertices.push(p.getX(i)+.0015*Math.sin(a),p.getY(i),p.getZ(i)+.0015*Math.cos(a));
    uv.push(.75+turns[j]*2.88,.01+.98*(p.getY(i)-1.07)/1.20);
   }
  }
  const face=new THREE.BufferGeometry();face.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  face.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));face.computeVertexNormals();parts.put(face,ink,false);
 }
 parts.put(geometry,stone);
}

function fox(parts,side,stone,red,dark){
 const x=side*.86,z=.03,seat=.73;
 function oval(u,y,v,rx,ry,rz,angle=0,mat=stone){
  const g=new THREE.SphereGeometry(1,9,6).scale(rx,ry,rz).rotateX(angle);
  parts.put(g.translate(x+u,seat+y,z+v),mat);
 }
 oval(0,.22,-.02,.108,.215,.153,-.22);
 oval(0,.36,.036,.083,.183,.083,.13);
 for(const s of [-1,1]){
  parts.beam([x+s*.054,seat+.035,z+.114],[x+s*.059,seat+.30,z+.073],.025,stone,.032,7);
  oval(s*.052,.032,.126,.037,.025,.058);
 }
 oval(0,.48,.07,.080,.084,.087,.22);
 oval(0,.468,.154,.055,.044,.081,.12);
 oval(0,.478,.218,.027,.02,.02,0,dark);
 for(const s of [-1,1]){
  const ear=new THREE.ConeGeometry(.044,.117,4).scale(.86,1,1).rotateZ(-s*.17);
  parts.put(ear.translate(x+s*.048,seat+.568,z+.045),stone);
  oval(s*.056,.501,.122,.012,.008,.012,0,dark);
 }
 const tail=new THREE.CatmullRomCurve3([[x+side*.060,seat+.10,z-.077],[x+side*.13,seat+.14,z-.19],
  [x+side*.12,seat+.28,z-.23],[x+side*.09,seat+.39,z-.18]].map(v=>new THREE.Vector3(...v)));
 parts.put(new THREE.TubeGeometry(tail,8,.041,6,false),stone);
 // Folded cloth projects from the chest, with a pointed lower corner.
 const l=[x-.084,seat+.421,z+.128],r=[x+.084,seat+.421,z+.128],tip=[x+.012,seat+.222,z+.156];
 const fold=[x,seat+.37,z+.165];
 parts.sheet([...l,...tip,...fold,...fold,...tip,...r,...l,...fold,...r],red);
}

function lettering(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=192;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 ctx.fillStyle='#332c23';ctx.fillRect(0,0,64,192);
 ctx.strokeStyle='#987c45';ctx.lineWidth=2;ctx.strokeRect(3,4,58,184);
 ctx.fillStyle='#c3a161';ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='36px serif';
 [...'大松大神'].forEach((letter,i)=>ctx.fillText(letter,32,29+44*i));
 ctx.font='bold 29px serif';
 for(const [i,letter] of [...'大松大神'].entries()){
  const y=34+i*43;
  ctx.fillStyle='#b5b09e';ctx.fillText(letter,97,y+1);
  ctx.fillStyle='#4b4a40';ctx.fillText(letter,96,y);
 }
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 return new THREE.MeshStandardMaterial({map,roughness:.94,alphaTest:.36});
}

export function buildOmatsuAltar(root,features,surfaces,materials,colliders){
 const old=root.getObjectByName(name);if(old)return old.userData;
 const plan=registration(features,surfaces);
 const stone=materials.entryStoneMat,red=materials.vermilionMat,dark=materials.blackNemakiMat;
 if(!plan||!stone||!red||!dark)return null;
 // The stock ishigaki wall material prints joints and moss at wall scale,
 // much too large for a carved guardian. Share the gate's fine granite maps.
 const rough=stone.clone();rough.color.set('#969585');rough.roughness=.96;
 const ink=lettering();
 const {world,grade,yaw,floor,center,road}=plan;
 const group=new THREE.Group();group.name=name;group.position.set(center[0],floor,center[1]);group.rotation.y=yaw;
 const parts=staticParts(group),solids=[];
 function course(x,z,w,d,top,mat,solid=false){
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>grade(x+u*w/2,z+v*d/2)-floor);
  const bottom=Math.min(top-.12,...corners)-.035;
  parts.box(w,top-bottom,d,x,(top+bottom)/2,z,mat);
  if(solid){const [wx,wz]=world(x,z);solids.push({type:'box',args:[wx,wz,w/2,d/2,yaw,floor+bottom,floor+top,'omatsu_altar']});}
 }
 // Split joints and setback ledges are visible between the orange offerings.
 for(const [z,w,d,top] of [[-.32,2.18,1.83,.38],[-.57,2.03,1.31,.70],[-.79,1.88,.84,1.07]]){
  course(0,z,w,d,top,rough,true);
  for(const side of [-1,1])parts.box(w/2-.006,.092,d+.02,side*w/4,top+.022,z,stone);
 }
 gourd(parts,stone,ink);
 for(const side of [-1,1]){
  course(side*.86,.03,.45,.52,.716,stone,true);fox(parts,side,rough,red,dark);
  // Low flanking blocks bed into the hillside, below the rear altar.
  for(let i=0;i<4;i++)course(side*1.16,-1.19+i*.47,.217,.46,1.01-i*.16,rough,true);
 }
 for(const [v,y,count,scale] of [[-.59,1.136,4,1.28],[-.19,.766,3,1.31],[.32,.446,2,1.23]]){
  for(let i=0;i<count;i++)simpleOfferingTorii(parts,(i-(count-1)/2)*.44,y,v,scale,red,dark);
 }
 course(0,.55,.57,.41,.15,rough,true);
 parts.box(.43,.232,.26,0,.266,.54,rough);parts.box(.46,.030,.29,0,.391,.54,stone);
 parts.box(.34,.126,.014,0,.274,.677,dark);
 for(const y of [.231,.264,.297])parts.box(.31,.017,.02,0,y,.685,rough);
 for(const side of [-1,1]){
  const x=side*.86,z=.99,foot=grade(x,z)-floor-.06;
  parts.beam([x,foot,z],[side*.79,2.025,z],.112,stone,.099,12);
  const [wx,wz]=world(x,z);solids.push({type:'cylinder',args:[wx,wz,.121,floor+foot,floor+2.14,'omatsu_stone_gate']});
 }
 curvedLintel(parts,2.43,.112,.213,0,2.146,.99,stone,.104);
 curvedLintel(parts,2.29,.063,.185,0,2.060,.99,rough,.071);
 parts.box(2.18,.118,.146,0,1.788,.99,stone);
 parts.box(.267,.49,.093,0,1.986,1.123,dark);
 if(ink){
  const sign=new THREE.PlaneGeometry(.235,.45).translate(0,1.985,1.174),uv=sign.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*.49);
  parts.put(sign,ink,false);
 }
 const stats=parts.flush();group.userData={osm:omatsuAltarId,sources,center:group.position.toArray(),
  road,gateYaw:yaw,offerings:9,guardians:2,dimensionsInferred:true,...stats};
 root.add(group);colliders.push(...solids);return group.userData;
}
