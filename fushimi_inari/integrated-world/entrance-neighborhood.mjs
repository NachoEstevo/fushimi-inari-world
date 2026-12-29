import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {entranceNeighborhoodLayout} from './entrance-neighborhood-layout.mjs';
import {pathWidth} from '../geography/geo-core.mjs';
import {clipConvex,subtractConvex,polygonArea} from './entrance-area-surfaces-layout.mjs';
import {approachBuilding,minamiReturn} from './omotesando-fronts.mjs';
import {merchantPrintTexture,merchantLitPrint,applyMerchantPrint} from './keihan-merchant-print.mjs';
import {parkingEdge} from './pilgrim-parking-edge.mjs';
import {southStreet} from './inari-south-street.mjs';
import {inaKiosk} from './npc-ina-kiosk.mjs';
import {shrineStreetCorner} from './inari-street-corner.mjs';
import {limePlaster} from './omotesando-finishes.mjs';
import {markGlazing} from './glazing-mark.mjs';

// Permanent map-backed context for the otherwise empty entrance surroundings.
// This is restrained footprint massing, not a verified facade reconstruction.
export function buildEntranceNeighborhood(root,features,ground,materials,colliders,surfaces=null,barriers=null,interactables=[]){
 const layout=entranceNeighborhoodLayout(features),group=new THREE.Group();group.name='Mapped entrance neighborhood context';
 const plaster=new THREE.MeshStandardMaterial({color:'#b9b5a8',roughness:.97,map:limePlaster()});
 const avenue=new THREE.MeshStandardMaterial({map:merchantPrintTexture(root),vertexColors:true,side:THREE.DoubleSide,roughness:.88});
 const roof=new THREE.MeshStandardMaterial({color:'#656963',roughness:.94,side:THREE.DoubleSide});
 const eave=new THREE.MeshStandardMaterial({color:'#777366',roughness:.96});
 const roofDetails=[],facadeDetails=[];
 const gishikidenRecess=new THREE.MeshStandardMaterial({color:'#52666b',roughness:.42,metalness:.18});
 const gishikidenConcrete=new THREE.MeshStandardMaterial({color:'#aeb4af',roughness:.94});
 const gishikidenPaving=new THREE.MeshStandardMaterial({color:'#999c94',roughness:.98,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const gishikidenFrame=new THREE.MeshStandardMaterial({color:'#777e78',roughness:.72,metalness:.18});
 const gishikidenEntranceGlass=markGlazing(new THREE.MeshStandardMaterial({color:'#40595d',roughness:.31,metalness:.24}),'facade','Gishikiden entrance glazing');
 const minamiRoof=new THREE.MeshStandardMaterial({color:'#69716f',roughness:.83,side:THREE.DoubleSide});
 const minamiTile=new THREE.MeshStandardMaterial({color:'#79817e',roughness:.82});
 const minamiTimber=new THREE.MeshStandardMaterial({color:'#554b3e',roughness:.95}),minamiScreen=new THREE.MeshStandardMaterial({color:'#b8b6a3',roughness:.73}),minamiAwning=new THREE.MeshStandardMaterial({map:avenue.map,vertexColors:true,side:THREE.DoubleSide,roughness:.95});
 const stone=materials.entryStoneMat,batches=new Map(),builtIds=[];
 const part=(geo,mat)=>{if(geo.index){const old=geo;geo=geo.toNonIndexed();old.dispose();}if(!batches.has(mat))batches.set(mat,[]);batches.get(mat).push(geo);};
 const box=(w,h,d,x,y,z,mat,yaw)=>{if(h<=0)return;part(new THREE.BoxGeometry(w,h,d).rotateY(yaw).translate(x,y,z),mat);};
 for(const spec of layout.records){
  const gishikiden=spec.id==='way/223276575',upperRailZone=gishikiden?spec.height*.103125:0;
  const heights=spec.points.map(p=>ground(p[0],p[2])),sorted=[...heights].sort((a,b)=>a-b),floor=spec.publicFacadeEdge!==null?(ground(spec.points[spec.publicFacadeEdge][0],spec.points[spec.publicFacadeEdge][2])+ground(spec.points[(spec.publicFacadeEdge+1)%spec.points.length][0],spec.points[(spec.publicFacadeEdge+1)%spec.points.length][2]))/2:sorted[Math.floor((sorted.length-1)/2)],overallTop=floor+spec.height;
  const study=spec.parking?parkingEdge(spec,floor,ground,barriers,colliders):approachBuilding(spec,floor);
  const top=study?.eaveHeight?floor+study.eaveHeight:overallTop-upperRailZone;
  if(study){
   for(const geometry of study.parts)part(geometry,avenue);
   for(const geometry of study.litParts??[])part(geometry,merchantLitPrint(root));
   facadeDetails.push(study.evidence);
  }
  // Wall bottoms follow local terrain; a shared roof plane never introduces
  // an artificial multi-metre stone podium on the sloping neighborhood.
  // The alley under the surveyed eaves retains both paved shoulders.
  const walls=study?.walls??spec.points;
  for(let i=0;i<walls.length;i++){
   const a=walls[i],b=walls[(i+1)%walls.length],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);if(length<.01)continue;
   // Along the gently graded parking edge a continuous panel seats at
   // the low end of each wall. Keep sectioned footings on the hill.
   const sections=spec.parking?1:Math.max(1,Math.ceil(length/2));
   for(let j=0;j<sections;j++){
    const t0=j/sections,t1=(j+1)/sections,x0=a[0]+dx*t0,z0=a[2]+dz*t0,x1=a[0]+dx*t1,z1=a[2]+dz*t1,cx=(x0+x1)/2,cz=(z0+z1)/2,base=Math.min(ground(x0,z0),ground(x1,z1),ground(cx,cz))-.04,yaw=Math.atan2(-dz,dx),w=length/sections;
    if(gishikiden){
     const sill=floor+2.85;
     box(w,Math.max(.1,sill-base),.12,cx,(sill+base)/2,cz,gishikidenConcrete,yaw);
     box(w,top-sill,.12,cx,(top+sill)/2,cz,gishikidenRecess,yaw);
    }else{
     const bottom=i===study?.openEdge?floor+2.84:base;
     box(w,Math.max(.1,top-bottom),.12,cx,(top+bottom)/2,cz,plaster,yaw);
    }
    box(w,.16,.16,cx,base+.06,cz,stone,yaw);
    colliders.push({type:'box',args:[cx,cz,w/2,.12,yaw,base,overallTop,'mapped_entrance_'+spec.id.split('/')[1]]});
   }
   const yaw=Math.atan2(-dz,dx);box(length,.14,.22,(a[0]+b[0])/2,top-.03,(a[2]+b[2])/2,gishikiden?gishikidenConcrete:eave,yaw);
   if(gishikiden){
    // Twenty closely spaced facade-screen fins are NOT twenty storeys.
    // All dimensions scale with the explicit overall-height estimate.
    const first=spec.height*.1875,last=spec.height-upperRailZone-.08;
    for(let band=0;band<20;band++){
     const level=floor+first+(last-first)*band/19;
     box(length+.26,.16,.62,(a[0]+b[0])/2,level,(a[2]+b[2])/2,gishikidenConcrete,yaw);
    }
    // The photographs show daylight between the upper rails; do not fill
    // that zone with an additional solid floor or white parapet box.
    for(const fraction of [.20,.56,.86])box(length+.26,.17,.50,(a[0]+b[0])/2,top+upperRailZone*fraction,(a[2]+b[2])/2,gishikidenConcrete,yaw);
    // Narrow aluminium divisions behind the projecting fins, observed in
    // the 2019 opposite view. Their spacing is estimated, not storey structure.
    const panes=Math.max(1,Math.round(length/1.15));
    for(let pane=1;pane<panes;pane++){const t=pane/panes;box(.042,last-first,.035,a[0]+dx*t+dz/length*.08,floor+(first+last)/2,a[2]+dz*t-dx/length*.08,gishikidenFrame,yaw);}
   }
  }
  if(gishikiden){
   const seen=new Set();
   for(let i=0;i<spec.points.length;i++){
    const previous=spec.points[(i+spec.points.length-1)%spec.points.length],p=spec.points[i],next=spec.points[(i+1)%spec.points.length],v0=[p[0]-previous[0],p[2]-previous[2]],v1=[next[0]-p[0],next[2]-p[2]],l0=Math.hypot(...v0),l1=Math.hypot(...v1),turn=Math.abs(v0[0]*v1[1]-v0[1]*v1[0])/Math.max(1e-8,l0*l1),key=p[0]+','+p[2];
    // Only substantial changes of direction receive projecting uprights;
    // tiny offsets in the OSM ring do not become invented structural piers.
    if(l0<3||l1<3||turn<.25||seen.has(key))continue;seen.add(key);
    const base=ground(p[0],p[2]),height=overallTop-base;
    box(.37,height,.37,p[0],base+height/2,p[2],gishikidenConcrete,0);
   }
   // The mapped open roof shares precisely edges20 and21 with this hall.
   // It locates the photographed glazed entrance without guessing a facade.
   const canopy=features.buildings.find(b=>b.id==='way/751194634'&&b.tags?.building==='roof');
   if(canopy){
    const entranceEdges=[20,21],canopyTop=floor+3.08;
    for(const edge of entranceEdges){
     const a=spec.points[edge],b=spec.points[(edge+1)%spec.points.length],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx),ux=dx/length,uz=dz/length,nx=uz,nz=-ux;
     const front=(w,h,d,u,y,out,mat)=>box(w,h,d,a[0]+ux*u+nx*out,floor+y,a[2]+uz*u+nz*out,mat,yaw);
     front(length-.12,2.44,.035,length/2,1.38,.09,gishikidenEntranceGlass);
     const bays=Math.max(2,Math.round(length/1.05));
     for(let bay=0;bay<=bays;bay++)front(.065,2.52,.08,bay*length/bays,1.40,.13,gishikidenFrame);
     for(const y of [.16,.75,2.64])front(length,.065,.08,length/2,y,.13,gishikidenFrame);
     // Closed glazed doors: no unsupported walkable interior is introduced.
     if(edge===21)for(const du of [-.12,.12])front(.025,.40,.065,length*.70+du,1.12,.20,gishikidenFrame);
    }
    const ring=canopy.points.slice(0,-1),shape=new THREE.Shape();
    ring.forEach((p,i)=>i?shape.lineTo(p[0],-p[2]):shape.moveTo(p[0],-p[2]));shape.closePath();
    const slab=new THREE.ExtrudeGeometry(shape,{depth:.18,bevelEnabled:false});slab.rotateX(-Math.PI/2);slab.translate(0,canopyTop-.18,0);part(slab,gishikidenConcrete);
    // Only the outer two supported corners; the mapped under-roof route stays open.
    for(const index of [1,3]){const p=ring[index],base=ground(p[0],p[2]),h=canopyTop-.18-base;box(.16,h,.16,p[0],base+h/2,p[2],gishikidenFrame,0);colliders.push({type:'box',args:[p[0],p[2],.08,.08,0,base,canopyTop,'mapped_entrance_canopy_post']});}
    // IMG7524 shows a mineral-paved entry under this mapped roof. Subtract
    // existing mapped corridors, including the route beneath the canopy, so
    // their raised path surfaces retain sole ownership and never z-fight.
    const ring2=ring.map(p=>[p[0],p[2]]),cuts=[];
    const minx=Math.min(...ring2.map(p=>p[0])),maxx=Math.max(...ring2.map(p=>p[0])),minz=Math.min(...ring2.map(p=>p[1])),maxz=Math.max(...ring2.map(p=>p[1]));
    for(const path of features.paths){
     const radius=pathWidth(path.tags)/2+.025;
     for(let i=1;i<path.points.length;i++){
      const a=path.points[i-1],b=path.points[i],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);if(length<.01)continue;
      if(Math.max(a[0],b[0])+radius<minx||Math.min(a[0],b[0])-radius>maxx||Math.max(a[2],b[2])+radius<minz||Math.min(a[2],b[2])-radius>maxz)continue;
      const nx=-dz/length*radius,nz=dx/length*radius;cuts.push([[a[0]+nx,a[2]+nz],[b[0]+nx,b[2]+nz],[b[0]-nx,b[2]-nz],[a[0]-nx,a[2]-nz]]);
     }
    }
    const paving=[],pavingUV=[],grid=.65,heightAt=surfaces?.height?surfaces.height.bind(surfaces):ground;
    for(const tri of THREE.ShapeUtils.triangulateShape(ring2.map(p=>new THREE.Vector2(...p)),[])){
     const triangle=tri.map(i=>ring2[i]);
     for(let x=Math.floor(minx/grid)*grid;x<maxx;x+=grid)for(let z=Math.floor(minz/grid)*grid;z<maxz;z+=grid){
      const cell=clipConvex(triangle,[[x,z],[x+grid,z],[x+grid,z+grid],[x,z+grid]]);if(!cell.length)continue;
      let pieces=[cell];for(const cut of cuts)pieces=pieces.flatMap(p=>subtractConvex(p,cut));
      for(let piece of pieces){if(polygonArea(piece)<0)piece=[...piece].reverse();for(let j=1;j<piece.length-1;j++)for(const p of [piece[0],piece[j+1],piece[j]]){paving.push(p[0],heightAt(p[0],p[1])+.022,p[1]);pavingUV.push(p[0]/2,p[1]/2);}}
     }
    }
    if(paving.length){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(paving,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(pavingUV,2));geo.computeVertexNormals();part(geo,gishikidenPaving);}
    roofDetails.push({id:canopy.id,paving:'photographed grey mineral entry; mapped roof footprint only',pavingGrid:grid,pavingOffset:.022,pathCorridorsSubtracted:true,terrainUnchanged:true});
    builtIds.push(canopy.id);roofDetails.push({id:canopy.id,form:'mapped open entrance canopy',estimatedTopAboveHallDatum:3.08,exactFootprint:true,entranceEdges,source:'IMG_7524_20210405; OSM shared edges'});
   }
   facadeDetails.push({id:spec.id,reference:'IMG_6470_20210313 and IMG_7524_20210405',overallHeight:spec.height,heightStatus:'photo-based estimate for two-view review',closedMassHeight:spec.height-upperRailZone,screenFinRows:20,estimatedFinDepth:.62,glazingMullionSpacing:'estimated1.15m',openUpperRails:3,entranceMapping:'canopy way/751194634 shared edges20/21',internalStoreys:'unverified; fins are not floor counts',footprintPreserved:true});
  }
  if(spec.id==='way/260121332'){
   // townphoto.net/kyoto/k01/k01202.jpg (2016) identifies Minami Shingu.
   // The mapped NE edge is the only shopfront here. Bay spacing,
   // storey height and fabric depth remain visual estimates; no text invented.
   const a=spec.points[1],b=spec.points[2],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),ux=dx/length,uz=dz/length,nx=uz,nz=-ux,yaw=Math.atan2(-dz,dx);
   const frontBox=(w,h,d,u,y,out,mat)=>box(w,h,d,a[0]+ux*u+nx*out,floor+y,a[2]+uz*u+nz*out,mat,yaw);
   frontBox(length,5.08,.035,length/2,2.57,.075,minamiTimber);
   for(let u=.12;u<length;u+=.30)frontBox(.035,5.02,.025,u,2.57,.10,eave);
   const bays=5,bw=length/bays;
   for(let i=0;i<bays;i++){
    const u=(i+.5)*bw;
    frontBox(bw-.20,1.27,.025,u,3.95,.125,minamiScreen);
    for(const du of [-.46,0,.46])frontBox(.055,1.36,.055,u+du*bw,3.95,.16,minamiTimber);
    frontBox(bw-.16,.05,.05,u,3.96,.16,minamiTimber);
    if(i%2===0)for(let k=0;k<7;k++)frontBox(.035,1.24,.04,u-bw*.40+k*bw*.133,3.95,.18,minamiTimber);
    for(let k=0;k<6;k++)frontBox(.045,2.20,.045,u-bw*.42+k*bw*.168,1.19,.14,minamiTimber);
   }
   for(const y of [2.55,3.24,4.64,5.08])frontBox(length,.11,.12,length/2,y,.15,minamiTimber);
   frontBox(length,.13,.055,length/2,2.43,.73,minamiAwning);
   // R63: the same 2016 image clearly exposes the Omotesando-facing gable
   // end (mapped edge2): timber boards, not a generic blank plaster wall.
   const sa=spec.points[2],sb=spec.points[3],sdx=sb[0]-sa[0],sdz=sb[2]-sa[2],sl=Math.hypot(sdx,sdz),syaw=Math.atan2(-sdz,sdx),snx=sdz/sl,snz=-sdx/sl;
   const sideBox=(w,h,d,u,y,out,mat)=>box(w,h,d,sa[0]+sdx/sl*u+snx*out,floor+y,sa[2]+sdz/sl*u+snz*out,mat,syaw);
   sideBox(sl,5.08,.035,sl/2,2.57,.075,minamiTimber);
   for(let u=.12;u<sl;u+=.24)sideBox(.027,5.00,.04,u,2.57,.105,eave);
   sideBox(sl,.12,.11,sl/2,.22,.12,minamiTimber);
   sideBox(sl,.14,.13,sl/2,5.04,.13,minamiTimber);
   // Recessed lower glazing behind the already authored timber uprights.
   // Beige reed blinds retain a readable grain instead of flat upper panels.
   for(let i=0;i<bays;i++){
    const u=(i+.5)*bw;
    for(let row=0;row<13;row++)frontBox(bw-.24,.018,.016,u,3.38+row*.088,.145,eave);
    frontBox(.065,1.42,.07,u,3.95,.19,minamiTimber);
    frontBox(bw-.14,.10,.10,u,.12,.19,minamiTimber);
   }
   // Canvas extends only to the existing .73m authored awning envelope.
   // Sloped bands and a short valance match the observed cream/brown cloth.
   const clothPart=(u0,u1,out0,out1,y0,y1,mat)=>{
    const vertices=[];
    for(const [u,out,y]of [[u0,out0,y0],[u1,out0,y0],[u0,out1,y1],[u1,out0,y0],[u1,out1,y1],[u0,out1,y1]])vertices.push(a[0]+ux*u+nx*out,floor+y,a[2]+uz*u+nz*out);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,0,1,1,0,1],2));g.computeVertexNormals();part(g,mat);
   };
   clothPart(0,length,.12,.73,2.585,2.425,minamiAwning);
   // Keep the returns in this local batch. Including them in the avenue
   // batch would extend its culling radius beyond the approach.
   const canvas=new THREE.Color('#b8aa88');
   for(const g of batches.get(minamiAwning)){
    applyMerchantPrint(g,'linen');
    const c=new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3),3);
    for(let k=0;k<c.count;k++)c.setXYZ(k,canvas.r,canvas.g,canvas.b);
    g.setAttribute('color',c);
   }
   for(const g of minamiReturn(spec.points,floor,spec.height))part(g,minamiAwning);
   for(let u=0;u<length;u+=.28){
    const end=Math.min(length,u+.14);
    clothPart(u,end,.12,.73,2.59,2.43,minamiScreen);
    frontBox(end-u,.12,.012,(u+end)/2,2.38,.754,minamiScreen);
   }
   facadeDetails.push({id:spec.id,reference:'https://townphoto.net/kyoto/k01/k01202.jpg',pass:'R63',observed:'vertical timber siding on avenue-facing gable end, reed upper blinds, striped short canvas awning',sideEdge:2,facadeDimensions:'estimated within unchanged mapped footprint',awningEnvelopePreserved:true,noInventedSignsOrMerchandise:true});

  }
  if(spec.id==='way/260121332'){
   // The photographed dark tiled gable runs parallel to the verified NE
   // frontage. Split the exact concave polygon at the ridge before triangulating:
   // no triangle bridges both pitches and no rectangular roof fills its notches.
   const a=spec.points[1],b=spec.points[2],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),ux=dx/length,uz=dz/length;
   const local=p=>[(p[0]-a[0])*ux+(p[2]-a[2])*uz,-(p[0]-a[0])*uz+(p[2]-a[2])*ux];
   const plan=spec.points.map(p=>local(p)),depth=Math.max(...plan.map(p=>p[1])),ridge=depth/2,rise=1.65,eaveY=top+.045;
   const world=(u,v)=>[a[0]+ux*u-uz*v,a[2]+uz*u+ux*v];
   const roofY=v=>eaveY+rise*(1-Math.abs(v-ridge)/ridge);
   const clip=(ring,bound,less)=>{
    const out=[];for(let i=0;i<ring.length;i++){
     const p=ring[i],q=ring[(i+1)%ring.length],pin=less?p[1]<=bound+1e-8:p[1]>=bound-1e-8,qin=less?q[1]<=bound+1e-8:q[1]>=bound-1e-8;
     if(pin)out.push(p);if(pin!==qin){const t=(bound-p[1])/(q[1]-p[1]);out.push([p[0]+t*(q[0]-p[0]),bound]);}
    }return out;
   };
   const surface=[];
   for(const less of [true,false]){
    const half=clip(plan,ridge,less),contour=half.map(p=>new THREE.Vector2(...p));
    for(const tri of THREE.ShapeUtils.triangulateShape(contour,[])){
     const points=tri.map(i=>{const p=half[i],w=world(...p);return [w[0],roofY(p[1]),w[1]];});
     const [p,q,r]=points,ny=(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2]);
     for(const index of ny>=0?[0,1,2]:[0,2,1])surface.push(...points[index]);
    }
   }
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(surface,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(surface.flatMap((_,i)=>i%3===0?[surface[i]/2,surface[i+2]/2]:[]),2));geo.computeVertexNormals();part(geo,minamiRoof);
   const beam=(p,q,radius,mat)=>{
    const av=new THREE.Vector3(...p),bv=new THREE.Vector3(...q),v=bv.clone().sub(av),g=new THREE.CylinderGeometry(radius,radius,v.length(),6);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()));g.translate(...av.add(bv).multiplyScalar(.5).toArray());part(g,mat);
   };
   const gables=[];
   for(let i=0;i<plan.length;i++){
    const p=plan[i],q=plan[(i+1)%plan.length],segments=[p];
    if((p[1]-ridge)*(q[1]-ridge)<0){const t=(ridge-p[1])/(q[1]-p[1]);segments.push([p[0]+t*(q[0]-p[0]),ridge]);}segments.push(q);
    for(let j=1;j<segments.length;j++){
     const p0=segments[j-1],p1=segments[j],w0=world(...p0),w1=world(...p1),v0=[w0[0],eaveY,w0[1]],v1=[w1[0],eaveY,w1[1]],t0=[w0[0],roofY(p0[1]),w0[1]],t1=[w1[0],roofY(p1[1]),w1[1]];
     if(t0[1]-eaveY>1e-5)gables.push(...v0,...t0,...v1);
     if(t1[1]-eaveY>1e-5)gables.push(...v1,...t0,...t1);
     // A bargeboard is straight between ridge cuts. One continuous span
     // preserves the roof outline without the old buried caps every 35 cm.
     beam([w0[0],t0[1]-.06,w0[1]],[w1[0],t1[1]-.06,w1[1]],.045,minamiTimber);
    }
   }
   const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(gables,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(gables.flatMap((_,i)=>i%3===0?[gables[i]/2,gables[i+1]/2]:[]),2));gg.computeVertexNormals();part(gg,minamiScreen);
   // Modest longitudinal ceramic ribs are clipped to the actual roof polygon.
   // Each ridge-parallel clipping strip yields only in-footprint tile courses.
   const umin=Math.min(...plan.map(p=>p[0])),umax=Math.max(...plan.map(p=>p[0]));
   for(let u=umin+.12;u<umax;u+=.26){
    const cuts=[];for(let i=0;i<plan.length;i++){const p=plan[i],q=plan[(i+1)%plan.length];if((p[0]<=u&&q[0]>u)||(q[0]<=u&&p[0]>u)){const t=(u-p[0])/(q[0]-p[0]);cuts.push(p[1]+t*(q[1]-p[1]));}}
    cuts.sort((a,b)=>a-b);
    for(let i=0;i+1<cuts.length;i+=2){const breaks=[cuts[i],...(cuts[i]<ridge&&cuts[i+1]>ridge?[ridge]:[]),cuts[i+1]];for(let j=1;j<breaks.length;j++){const v0=breaks[j-1],v1=breaks[j],p=world(u,v0),q=world(u,v1);beam([p[0],roofY(v0)+.018,p[1]],[q[0],roofY(v1)+.018,q[1]],.027,minamiTile);}}
   }
   const ridgeCuts=[];for(let i=0;i<plan.length;i++){const p=plan[i],q=plan[(i+1)%plan.length];if((p[1]<=ridge&&q[1]>ridge)||(q[1]<=ridge&&p[1]>ridge)){const t=(ridge-p[1])/(q[1]-p[1]);ridgeCuts.push(p[0]+t*(q[0]-p[0]));}}
   ridgeCuts.sort((a,b)=>a-b);for(let i=0;i+1<ridgeCuts.length;i+=2){const p=world(ridgeCuts[i],ridge),q=world(ridgeCuts[i+1],ridge);beam([p[0],eaveY+rise+.055,p[1]],[q[0],eaveY+rise+.055,q[1]],.075,minamiTile);}
   roofDetails.push({id:spec.id,form:'photographed grey tiled gable parallel to NE public facade',estimatedRise:rise,footprintClipped:true,splitAtRidge:true});
  }else{
   const shape=new THREE.Shape();spec.points.forEach((p,i)=>i?shape.lineTo(p[0],-p[2]):shape.moveTo(p[0],-p[2]));shape.closePath();const cap=new THREE.ShapeGeometry(shape);cap.rotateX(-Math.PI/2);cap.translate(0,top+.045,0);part(cap,roof);
  }
  builtIds.push(spec.id);
 }
 const ina=inaKiosk(layout.records,features.paths,ground,colliders);
 if(ina){
  const {x,y,z}=ina.counter;
  part(ina.geometry,avenue);
  facadeDetails.push({id:'ina_kiosk',reference:'https://kyotopi.jp/articles/Dnvop',merchantLight:[x-.754,y+2.307,z+1.465]});
 }
 const corner=shrineStreetCorner(group,features,ground,colliders,barriers,interactables,stone,facadeDetails);
 if(corner){
  for(const geometry of corner.parts)part(geometry,avenue);
  for(const geometry of corner.litParts)part(geometry,merchantLitPrint(root));
 }
 // Share the print material. A separate mesh keeps the southern lots in
 // cell (-2, 1) and the original avenue in (-1, 0) for independent culling.
 const south=southStreet(features.buildings,ground,colliders),sectors=[...batches];
 if(south.length)sectors.push([avenue,south]);
 for(const [material,parts]of sectors){const geometry=mergeGeometries(parts);parts.forEach(g=>g.dispose());const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);}
 group.userData={sourceIds:builtIds,roofDetails,facadeDetails,heights:layout.records.map(r=>({id:r.id,height:r.height,source:r.heightSource})),skippedLegacyShopOverlap:layout.skippedLegacyShopOverlap,provenance:'OSM outlines, alley walls inset under surveyed eaves. PLATEAU 2025, tag or estimated heights. Roof details and secondary faces inferred.'};
 root.add(group);return {group,builtIds,inaKiosk:ina?.counter,skippedLegacyShopOverlap:layout.skippedLegacyShopOverlap};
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
