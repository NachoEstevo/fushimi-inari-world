import * as THREE from 'three';
import {carriageFinish} from './keihan-train-finishes.mjs';
import {carriageInterior,carriageBay,carriageSeat} from './keihan-train-interior.mjs';
import {keihanCarSeatSpans} from './keihan-seat-layout.mjs';
import {CABIN_DISPLAY,keihanCabinDisplays} from './keihan-cabin-display.mjs';

export function keihanServiceMaterial(){
 const m=new THREE.MeshStandardMaterial({color:'#eff2d9',roughness:.38,metalness:.12,emissive:'#ffffff',emissiveIntensity:.7,toneMapped:false});
 m.name='Keihan inferred service and carriage display atlas';
 m.userData={service:'Local / Yodoyabashi',provenance:'Interpretive P2 direction display, not an observed departure or scheduled service',carIdentifier:'Selected carriage position, not a surveyed fleet vehicle number'};
 if(globalThis.document?.createElement){const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');if(ctx){
  ctx.fillStyle='#142322';ctx.fillRect(0,0,1024,256);ctx.textAlign='center';ctx.textBaseline='middle';
  // Service tile uses a 512 x 128 crop matching the long LED panel.
  ctx.fillStyle='#ffb657';ctx.textAlign='left';ctx.font='bold 25px "Yu Gothic",sans-serif';ctx.fillText('\u666e\u901a',20,96);ctx.font='18px sans-serif';ctx.fillText('LOCAL',20,127);
  ctx.textAlign='center';ctx.font='bold 46px "Yu Gothic",sans-serif';ctx.fillText('\u6dc0\u5c4b\u6a4b',320,98);ctx.font='24px sans-serif';ctx.fillText('Yodoyabashi',320,147);
  ctx.fillStyle='#142322';for(let x=0;x<512;x+=4)ctx.fillRect(x,64,1,128);for(let y=64;y<192;y+=4)ctx.fillRect(0,y,512,1);
  ctx.strokeStyle='#a7b4a4';ctx.lineWidth=5;ctx.strokeRect(568,32,400,192);ctx.fillStyle='#f1f2dd';ctx.font='bold 62px sans-serif';ctx.fillText('KEIHAN',768,99);ctx.font='30px sans-serif';ctx.fillText('京阪電車',768,166);
  m.map=new THREE.CanvasTexture(c);m.map.colorSpace=THREE.SRGBColorSpace;m.map.anisotropy=4;m.emissiveMap=m.map;m.color.set('#ffffff');
 }}return m;
}

export function keihanDisplayPlane(parts,material,{x,y,z,width,height,side=0,identity=false,crop=[0,1]}){
 const g=new THREE.PlaneGeometry(width,height),uv=g.attributes.uv;
 for(let i=0;i<uv.count;i++){uv.setX(i,(crop[0]+uv.getX(i)*(crop[1]-crop[0])+(identity?1:0))*.5);if(!identity)uv.setY(i,.25+uv.getY(i)*.5);}
 if(side)g.rotateY(side*Math.PI/2);g.translate(x,y,z);parts.put(g,material,false);
}

// Keihan's official 13000 reference documents bucket longitudinal seating,
// curved stanchions, tall end dividers and orange entrance identification.
// https://www.keihan.co.jp/traffic/railfan/vehicle/13000.html
// Dimensions below are appearance estimates, not surveyed construction data.
export function detailKeihanCar(parts,spec,p,carIndex,center){
 const {carWidth:W,carLength:L}=spec.train,selected=carIndex===spec.train.selectedCar;
 const spans=keihanCarSeatSpans(spec.train,center,selected);
 if(selected)carriageInterior(parts,p,spec.train,center);
 if(selected&&p.cabinDisplay){
  const {bezel}=keihanCabinDisplays(parts,p.cabinDisplay,spec.train,center);
  for(const [x,z]of bezel)parts.box(.03,CABIN_DISPLAY.height+.05,CABIN_DISPLAY.width+.05,x,CABIN_DISPLAY.y,z,p.dark);
 }
 let seats=0,dividers=0,windows=0;
 for(const side of [-1,1]){
  // A recessed sill and upper rubber gasket give glazing a real section.
  for(const bay of spans){
   const {lo,span,mid,pitch,seats:centers}=bay;
   for(const y of [1.314,2.385]){
    if(selected)parts.box(.095,.038,span-.14,side*(W/2+.012),y,center+mid,p.dark);
    else carriageSide(parts,.095,.038,span-.14,side*(W/2+.012),y,center+mid,p.dark);
   }
   if(selected)parts.box(.13,.035,span-.16,side*(W/2-.025),1.29,center+mid,p.metal);
   const panes=Math.max(1,Math.round((span-.16)/1.35));
   for(let k=1;k<panes;k++)carriageSide(parts,.095,1.08,.045,side*(W/2+.012),1.85,center+lo+.08+(span-.16)*k/panes,p.dark,true);
   windows+=panes;
   if(!selected||span<=1)continue;
   for(const z of centers)carriageSeat(parts,p.seat,side,pitch,z);
   seats+=centers.length;
   carriageBay(parts,p,side,bay,center);dividers+=2;
  }
  for(const v of spec.train.doorOffsets){
   const x=side*(W/2-.13);
   if(selected)parts.box(.32,.012,1.28,x,.012,center+v,p.yellow);
   else{
    // Beyond the boarding car only the top of this 12 mm strip is visible.
    const tread=new THREE.PlaneGeometry(.32,1.28).rotateX(-Math.PI/2);
    parts.put(tread.translate(x,.018,center+v),p.yellow);
   }
   if(selected){parts.box(.05,.13,1.30,side*(W/2-.08),2.52,center+v,p.dark);parts.box(.054,.09,.72,side*(W/2-.08),2.52,center+v,p.cream);}
  }
  // Recessed panel joints and a stainless kick rail catch light differently
  // from painted bodywork, using the existing metal material batch.
  parts.box(.018,.045,L-.12,side*(W/2+.041),.11,center,p.metal);
  // Each horizontal reveal catches the station probe at a different angle.
  parts.box(.031,.026,L-.126,side*(W/2+.041),2.88,center,p.metal);
  if(selected){
   for(const {span,mid}of spans){
    parts.box(.014,.018,span-.075,side*(W/2+.045),1.075,center+mid,p.metal);
   }
   for(const door of spec.train.doorOffsets){
    const z=center+door;
    for(const edge of [-1,1]){
     const x=side*(W/2+.054),v=z+.651*edge;
     doorPocket(parts,p,side,W,z,edge);
     parts.box(.022,2.389,.026,x,1.199,v,p.dark);
     parts.box(.025,2.375,.024,x,1.205,v+edge*.026,p.metal);
     parts.box(.015,.019,.173,x+side*.018,.241,v+edge*.148,p.yellow);
    }
    parts.box(.103,.045,1.361,side*(W/2+.042),2.409,z,p.metal);
   }
  }
  if(p.service){
   keihanDisplayPlane(parts,p.service,{x:side*(W/2+.047),y:2.717,z:center,width:1.173,height:.27,side});
   if(selected)keihanDisplayPlane(parts,p.service,{x:side*(W/2+.047),y:1.13,z:center+spec.train.doorOffsets[0]+.94,width:.32,height:.16,side,identity:true});
   // Door-top strips: the next-stop panels in keihan-cabin-display.mjs replace them.
   if(selected&&!p.cabinDisplay)for(const v of spec.train.doorOffsets)keihanDisplayPlane(parts,p.service,{x:side*(W/2-.108),y:2.52,z:center+v,width:.71,height:.09,side:-side});
  }
 }
 // Two compact air-conditioning housings, rather than a featureless roof slab.
 for(const v of [-4.5,4.5]){
  parts.box(1.68,.22,2.85,0,3.40,center+v,p.metal);
  const grille=new THREE.PlaneGeometry(1.48,2.57).rotateX(-Math.PI/2).translate(0,3.513,center+v);
  carriageFinish(parts,p.seat,'grille',grille);
 }
 return {seats,dividers,windows};
}

// A pocket between the door and the main window hides each sliding leaf
// without altering its distance or the clear opening in the boarding plan.
function doorPocket(parts,p,side,W,z,edge){
 const at=z+edge*.997;
 const outer=new THREE.PlaneGeometry(.69,1.32).rotateY(side*Math.PI/2);
 parts.put(outer.translate(side*(W/2+.064),1.74,at),p.green??p.cream);
 const lower=new THREE.PlaneGeometry(.69,1.08).rotateY(side*Math.PI/2);
 parts.put(lower.translate(side*(W/2+.064),.54,at),p.cream);
 const lining=new THREE.PlaneGeometry(.69,2.395).rotateY(-side*Math.PI/2);
 carriageFinish(parts,p.seat,'lining',lining.translate(side*(W/2-.096),1.198,at));
 parts.box(.172,1.092,.042,side*(W/2-.015),1.85,z+edge*1.348,p.dark);
 if(edge<0){
  const art=new THREE.PlaneGeometry(.487,.221).rotateY(-side*Math.PI/2);
  carriageFinish(parts,p.seat,'water',art.translate(side*(W/2-.105),1.74,at));
 }
}

// The selected pair is seen at arm's length from both sides. Fit rounded
// bezels over the rectangular reveals without changing the moving glass.
export function boardingWindowTrim(parts,material,dx=0,dz=0,faces=[-1,1]){
 const vertices=[],uv=[],indices=[];
 const steps=6;
 for(const face of faces){
  const first=vertices.length/3;
  for(let corner=0;corner<4;corner++)for(let k=0;k<=steps;k++){
   const a=(corner+k/steps)*Math.PI/2;
   const z=(corner===0||corner===3) ? .189 : -.189,y=corner<2 ? .394 : -.394;
   for(const edge of [0,1]){
    const r=edge ? .073 : .046;
    vertices.push(face*(edge?.045:.042),1.66+y+r*Math.sin(a),z+r*Math.cos(a));
    uv.push(.5,1-edge);
   }
   const i=vertices.length/3-2,j=corner===3&&k===steps?first:i+2;
   if(face<0)indices.push(i,i+1,j+1,i,j+1,j);
   else indices.push(i,j+1,i+1,i,j,j+1);
  }
 }
 const bezel=new THREE.BufferGeometry();
 bezel.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 bezel.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 bezel.setIndex(indices);
 carriageFinish(parts,material,'bead',bezel.translate(dx,0,dz));
}

// Uses the leaf-local box callback, so seals and interior panels follow motion.
export function detailKeihanDoor(box,p,side,half=1){
 for(const edge of [-1,1])box(.081,.94,.018,0,1.66,edge*.245,p.dark);
 for(const y of [1.20,2.12])box(.081,.025,.51,0,y,0,p.dark);
 box(.018,1.14,.59,-side*.045,.61,0,p.metal);
 box(.02,.26,.59,-side*.045,2.25,0,p.metal);
 box(.085,2.398,.018,0,1.199,-half*.319,p.dark);
 box(.014,2.353,.032,-side*.059,1.201,-half*.286,p.yellow);
 box(.01,.086,.599,-side*.058,.099,0,p.dark);
 box(.018,.13,.055,-side*.058,.96,half*.222,p.dark);
}

// Glazing already renders both sides. A single pane avoids double tinting
// and redundant faces hidden inside the window gasket.
export function carriageWindow(parts,side,x,y,z,width,height,glass){
 const pane=new THREE.PlaneGeometry(width,height);
 pane.rotateY(side*Math.PI/2).translate(x,y,z);carriageFinish(parts,glass,'glazing',pane);
}

// Flush side panels share their top and bottom edges with the adjoining
// floor, roof and waist band. Keep the end reveals at the opening doors.
export function carriageSide(parts,depth,height,length,x,y,z,material,ends=false,lining=null){
 const panel=new THREE.BoxGeometry(depth,height,length);
 const indices=panel.index.array;
 let faces=indices.slice(0,12);
 if(lining){
  // Give the inside face its own finish without adding a second skin.
  // Only the positive-X boarding leaves use an origin local to the door.
  const side=x<0?-1:1;
  faces=side<0?faces.slice(6):faces.slice(0,6);
  const inner=new THREE.PlaneGeometry(length,height).rotateY(-side*Math.PI/2);
  parts.put(inner.translate(x-side*depth/2,y,z),lining);
 }
 panel.setIndex(new THREE.BufferAttribute(ends?new Uint16Array([...faces,...indices.slice(24)]):faces,1));
 panel.translate(x,y,z);parts.put(panel,material);
}
