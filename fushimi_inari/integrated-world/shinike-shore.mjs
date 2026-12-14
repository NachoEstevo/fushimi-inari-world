import * as THREE from 'three';

// Small groups of streamside sedges and weathered stone. Sample the *cut*
// collar instead of the original terrain; the two differ by metres on the
// far bank. A single local mesh, with contact shading baked into its roots.
export function buildShinikeShore({ring,waterLevel:level},soil,clearLand){
 if(!soil)return null;
 const positions=[],colors=[],indices=[];
 let seed=29573,tufts=0,stones=0;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const vertex=(x,y,z,c,light)=>{
  positions.push(x,y,z);
  colors.push(c.r*light,c.g*light,c.b*light);
 };
 const color=new THREE.Color();
 function sedge(x,y,z,h){
  const blades=7+Math.floor(rand()*5);
  const hue=rand();
  for(let i=0;i<blades;i++){
   const t=i/blades,a=2.4*i+rand()*.63,dx=Math.cos(a),dz=Math.sin(a);
   const len=h*(.67+.46*rand()),bend=len*(.16+t*.69),height=len*(1.05-.66*t*t);
   const w=Math.min(.021,len*(.022+.028*rand())),lean=rand()*.08;
   const j=positions.length/3;
   color.setHSL(.17+hue*.06+rand()*.028,.33+rand()*.28,.093+.17*rand());
   for(const side of [-1,1])vertex(x+dx*.026+side*dz*w,y-.041,z+dz*.026-side*dx*w,color,.17);
   for(const side of [-1,1])vertex(x+dx*bend*.39+side*dz*w*.72,y+height*.74,z+dz*bend*.39-side*dx*w*.72,color,.73);
   vertex(x+dx*bend+lean,y+height,z+dz*bend,color,1.26);
   indices.push(j,j+1,j+2,j+2,j+1,j+3,j+2,j+3,j+4);
  }
  tufts++;
 }
 const rock=new THREE.IcosahedronGeometry(1,0),pebble=new THREE.IcosahedronGeometry(1,1);
 function stone(x,y,z,r){
  const a=rand()*Math.PI,c=Math.cos(a),s=Math.sin(a),flatten=.41+rand()*.37;
  const tone=.045+rand()*.073,moss=rand();
  const p=(x<543&&z< -117?pebble:rock).attributes.position;
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getY(i),w=p.getZ(i);
   const grain=Math.cos(u*17+z*.44)*Math.sin(v*9+w*21-x);
   const h=v*flatten+u*.127+w*.07+.071*grain;
   const top=THREE.MathUtils.smoothstep(h,-.17,.58),wet=THREE.MathUtils.smoothstep(y+r*h,level-.08,level+.2);
   color.setRGB(tone*(.98-.19*top*moss),tone*(1+top*moss*.23),tone*(.91-.52*top*moss));
   indices.push(positions.length/3);
   vertex(x+(c*u-s*w*.76)*r,y+r*h,z+(s*u+c*w*.76)*r,color,(.17+top*.85+grain*.123)*(.52+.48*wet));
  }
  stones++;
 }
 // The first edge is the open, low bank. Leave the pier and altar clear.
 for(let edge=0;edge<ring.length;edge++){
  if(edge===1||edge===2)continue;
  const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
  const near=edge===0;
  for(let d=.48+rand();d<length-.3;d+=(near?.87:2.5)+rand()*(near?1.52:3.91)){
   const px=x+d*dx,pz=z+d*dz;
   if(!clearLand(px,pz,.43))continue;
   // Locate the wet edge even on very narrow sections of the bank.
   let dry=0,wet=4.1;
   for(let j=0;j<9;j++){
    const t=(dry+wet)*.5;
    if(soil(px-dz*t,pz+dx*t)>level)dry=t;
    else wet=t;
   }
   const openBank=near&&pz< -119;
   const crest=near&&(openBank||rand()<.65),patch=.24+.53*rand();
   const size=(openBank?.32:near?.18:.28)+.32*rand();
   const count=(openBank?5:2)+Math.floor(rand()*5);
   for(let i=0;i<count;i++){
    const t=crest?.022+rand()*.062:Math.max(.02,dry-rand()*.24);
    const along=(rand()-.5)*patch*2;
    const ax=px-dz*t+dx*along,az=pz+dx*t+dz*along,ay=soil(ax,az);
    if(!(ay>level-.105)||!clearLand(ax,az,.25))continue;
    if(i===0||rand()<.2)stone(ax,ay,az,(.1+rand()*.31)*(openBank?1.17:near?.82:1.29));
    else sedge(ax,ay,az,size*(.68+.52*rand()));
   }
  }
 }
 rock.dispose();pebble.dispose();
 if(!indices.length)return null;
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new THREE.Uint8BufferAttribute(colors.map(c=>Math.round(c*255)),3,true));
 geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const material=new THREE.MeshStandardMaterial({roughness:.94,side:THREE.DoubleSide,vertexColors:true});
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name='Shin-ike · sedges and mossy stones';
 mesh.receiveShadow=true;mesh.userData={tufts,stones,triangles:indices.length/3};
 return mesh;
}
